import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import test from 'node:test';
import { RealmInputManager } from '../systems/baseline-recreation/games/baseline-realm/shared/js/realm-input-manager.js';

test('Realm reserves context menus only inside its scene while input is active', () => {
  // Node's EventTarget needs an options object to remove a capture listener.
  class SceneRoot extends EventTarget {
    removeEventListener(type, listener, options) {
      super.removeEventListener(type, listener, typeof options === 'boolean' ? { capture: options } : options);
    }
  }
  const root = new SceneRoot();
  const manager = new RealmInputManager({ root });

  function requestMenu(inside) {
    root.closest = selector => inside && selector === '#realmSceneFrame' ? root : null;
    const event = new Event('contextmenu', { cancelable: true, bubbles: true });
    root.dispatchEvent(event);
    assert.equal(event.cancelBubble, false, 'other listeners must still receive the event');
    return event.defaultPrevented;
  }

  manager.start();
  manager.start();
  assert.equal(getEventListeners(root, 'contextmenu').length, 1);
  assert.equal(requestMenu(true), true);
  assert.equal(requestMenu(false), false);

  manager.stop();
  assert.equal(getEventListeners(root, 'contextmenu').length, 0);
  assert.equal(requestMenu(true), false);

  manager.start();
  assert.equal(requestMenu(true), true);
  manager.stop();
});
