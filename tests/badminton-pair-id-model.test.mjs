import assert from "node:assert/strict";
import test from "node:test";
import { readSession, loadSessionModule } from "./support/badminton-session.mjs";

const php = readSession("api/badminton_session.php");

function createRatings(players, pairRatings = {}, oneVsTwoRatings = {}) {
  const state = { players, pairRatings, oneVsTwoRatings };
  const ratings = loadSessionModule("badminton-session-ratings.js", "BASELINE_BADMINTON_RATINGS").create({
    getState: () => state,
    getPlayer: id => players.find(player => player.id === id),
    // All fixture ratings are valid and in range. These callbacks are controller dependencies.
    clampRating: Number,
    average: values => values.reduce((sum, value) => sum + value, 0) / values.length,
  });
  return { state, ratings };
}

test("doubles ratings use canonical Pair IDs made from two Player IDs", () => {
  const players = [{ id: "b", name: "Alpha" }, { id: "a", name: "Beta" }];
  const { ratings } = createRatings(players);
  assert.equal(ratings.getPairIdFromPlayers(players), "pair:a::b");
  assert.equal(ratings.getPairIdFromPlayers(players.slice(0, 1)), "");
  assert.match(php, /function bl_badminton_pair_id\(string \$a, string \$b\): string/);
  assert.match(php, /'pair:' \. implode\('::', \$ids\)/);
});

test("legacy name-keyed pair ratings migrate to Pair IDs", () => {
  const { state, ratings } = createRatings(
    [{ id: "b", name: "Alpha" }, { id: "a", name: "Beta" }],
    { "Alpha / Beta": 23, "Unknown / Beta": 10 },
  );
  ratings.normalizePairRatingKeys();
  assert.deepEqual({ ...state.pairRatings }, { "pair:a::b": 23 });
  assert.match(php, /\$playersByName\[bl_badminton_normalize/);
  assert.match(php, /\$pairRatings\[\$pairId\] = \$rating/);
});

test("solo 1v2 ratings use Player IDs rather than names", () => {
  const player = { id: "p1", name: "Alpha", playerRating: 25 };
  const { state, ratings } = createRatings([player], {}, { Alpha: 21 });
  ratings.normalizeOneVsTwoRatingKeys();
  assert.deepEqual({ ...state.oneVsTwoRatings }, { p1: 21 });
  player.name = "Renamed";
  assert.equal(ratings.getOneVsTwoRatingForPlayer(player), 21);
  ratings.setOneVsTwoRatingForPlayer(player, 22);
  assert.equal(state.oneVsTwoRatings.p1, 22);
  assert.equal(ratings.getPlayerRating(player), 25);
  assert.match(php, /\$state\['oneVsTwoRatings'\]\[\$player\['id'\]\]/);
});

test("25 players imply exactly 300 unique unordered Pair IDs", () => {
  const players = Array.from({ length: 25 }, (_, i) => ({ id: `player-${i + 1}`, playerRating: 25 }));
  const { state, ratings } = createRatings(players);
  ratings.ensureRatingStores();
  assert.equal(Object.keys(state.pairRatings).length, 300);
  for (let i = 0; i < players.length; i += 1) {
    for (let j = i + 1; j < players.length; j += 1) {
      const key = "pair:" + [players[i].id, players[j].id].sort().join("::");
      assert.equal(state.pairRatings[key], 25);
    }
  }
});

test("Pair IDs are order-independent", () => {
  const players = [{ id: "p1" }, { id: "p2" }];
  const { ratings } = createRatings(players);
  assert.equal(ratings.getPairIdFromPlayers(players), ratings.getPairIdFromPlayers([...players].reverse()));
  ratings.setPairRatingForPlayers(players, 24);
  assert.equal(ratings.getPairRatingForPlayers([...players].reverse()), 24);
});
