// Single commit boundary: expedition progress, shared wallet, gathered materials
// and Rowan's roster progress are written together through the Realm profile.
import { MATERIALS } from '../data/meridian-grove.js';

const copy = (value) => JSON.parse(JSON.stringify(value));
const positive = (value) => Math.max(0, Math.round(Number(value) || 0));

export function loadExpedition(inventoryService, legacyProfile) {
  const current = inventoryService?.read()?.realm?.meridianGrove;
  // Preserve the previous account-backed profile as a migration fallback only.
  return current?.zoneId === 'meridian-grove' ? current : legacyProfile;
}

export function commitExpedition(inventoryService, state, pending, reason) {
  const produce = Object.entries(pending.materials || {})
    .map(([id, amount]) => ({ bucket: 'materials', id: MATERIALS[id]?.sharedId, amount: positive(amount) }))
    .filter((operation) => operation.id && operation.amount > 0);
  const coins = positive(pending.coins);
  return inventoryService.transact({
    produce,
    mutate: (save) => {
      const realm = save.realm;
      realm.wallet.coins += coins;
      realm.meridianGrove = copy(state);
      for (const member of state.party) {
        const existing = realm.party.characters[member.id] || {};
        const { id, name, role, level, xp, hp, maxHp, mp, maxMp, attack, magic, defence, speed, abilities } = member;
        realm.party.characters[id] = {
          ...existing, id, name, role, level, xp, hp, maxHp, mp, maxMp,
          attack, magic, defence, speed, abilities: copy(abilities),
          sources: ['exploration'],
          // Preserve actual shared equipment instances; original journey gear is
          // tracked separately and remains available when a shared item is removed.
          equipment: existing.equipment || {},
          moduleEquipment: { ...existing.moduleEquipment, exploration: copy(member.equipment) }
        };
      }
    }
  }, { type: 'meridian-expedition', reason });
}

export function refreshSharedEquipment(state, inventoryService) {
  const realm = inventoryService?.read()?.realm;
  if (!realm) return state;
  for (const member of state.party) {
    const entries = Object.entries(realm.party.characters[member.id]?.equipment || {});
    member.sharedEquipment = Object.fromEntries(entries.filter(([, record]) =>
      record?.usableBy?.includes('exploration') && record.effects
    ).map(([slot, record]) => [slot, copy(record)]));
  }
  return state;
}

// D-pad input is independent of analogue stick axes (including both axes at 0).
export function explorationDirection(gamepad) {
  if (!gamepad) return null;
  const pressed = (index) => gamepad.buttons?.[index]?.pressed;
  const horizontal = Number(Boolean(pressed(15))) - Number(Boolean(pressed(14)));
  const vertical = Number(Boolean(pressed(13))) - Number(Boolean(pressed(12)));
  if (horizontal) return [horizontal, 0];
  if (vertical) return [0, vertical];
  const x = gamepad.axes?.[0] || 0;
  const y = gamepad.axes?.[1] || 0;
  if (Math.max(Math.abs(x), Math.abs(y)) < 0.55) return null;
  return Math.abs(x) >= Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)];
}
