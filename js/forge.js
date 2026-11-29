// The "forge" turns a drawing into a fighter description (name, stats, moves).
// Test mode works it out from the pixel art's shape and colours. Later, Claude (via the local helper) replaces this.
// Whatever the source, Game.cleanSpec() keeps every value in a range the fight engine can handle.

var Game = window.Game || (window.Game = {});

(function () {
  var MOVE_TYPES = ["melee", "projectile", "dash", "shield", "area", "heal", "slam"];
  var PERSONALITIES = ["aggressive", "defensive", "tricky", "chaotic"];
  var POSE_NAMES = ["idle", "walk1", "walk2", "windup", "strike", "block", "hurt"];
  // Used when the forge names a move but leaves out its numbers.
  var MOVE_DEFAULTS = {
    melee: { damage: 12, range: 28, cooldown: 1.2, knockback: 4 },
    projectile: { damage: 9, range: 200, cooldown: 1.6, knockback: 2 },
    dash: { damage: 12, range: 120, cooldown: 4, knockback: 6 },
    shield: { damage: 1, range: 10, cooldown: 5, knockback: 0 },
    area: { damage: 10, range: 50, cooldown: 4, knockback: 5 },
    heal: { damage: 15, range: 10, cooldown: 8, knockback: 0 },
    slam: { damage: 16, range: 60, cooldown: 5, knockback: 7 }
  };

  function clamp(v, lo, hi, def) {
    v = Number(v);
    if (!isFinite(v)) v = def;
    return Math.max(lo, Math.min(hi, v));
  }

  function text(v, def, max) {
    v = typeof v === "string" ? v.trim() : "";
    return (v || def).slice(0, max);
  }

  Game.cleanSpec = function (s, pix) {
    s = s || {};
    var st = s.stats || {};
    var moves = (Array.isArray(s.moves) ? s.moves : []).filter(function (m) {
      return m && MOVE_TYPES.indexOf(m.type) >= 0;
    }).slice(0, 3).map(function (m) {
      var d = MOVE_DEFAULTS[m.type];
      return {
        name: text(m.name, m.type, 20),
        type: m.type,
        pose: POSE_NAMES.indexOf(m.pose) >= 0 ? m.pose : "strike",
        damage: clamp(m.damage, 1, 40, d.damage),
        range: clamp(m.range, 10, 250, d.range),
        cooldown: clamp(m.cooldown, 0.3, 6, d.cooldown),
        knockback: clamp(m.knockback, 0, 10, d.knockback)
      };
    });
    if (!moves.length) moves.push({ name: "Bonk", type: "melee", damage: 8, range: 24, cooldown: 1.2, knockback: 3 });
    return {
      name: text(s.name, "Nameless", 24),
      what: text(s.what, "", 80),
      size: clamp(s.size, 0.3, 2.2, 1),
      taunt: text(s.taunt, "...", 80),
      facing: s.facing === "left" ? "left" : (s.facing === "right" ? "right" : (pix ? pix.facing : "right")),
      personality: PERSONALITIES.indexOf(s.personality) >= 0 ? s.personality : "chaotic",
      stats: {
        health: clamp(st.health, 30, 300, 100),
        speed: clamp(st.speed, 1, 10, 5),
        weight: clamp(st.weight, 1, 10, 5),
        defense: clamp(st.defense, 0, 10, 2)
      },
      moves: moves
    };
  };

  // ---- Test mode: guess a fighter from shape and colour ----

  var C = {
    black: "#222222", red: "#e03030", blue: "#3050e0", green: "#30b040",
    yellow: "#f0d020", brown: "#8a5020", grey: "#a0a0b0", skin: "#f0c8a0"
  };
  var ADJ = { black: "Shadow", red: "Furious", blue: "Iron", green: "Wild", yellow: "Sparky", brown: "Rusty", grey: "Steel", skin: "Bare-Knuckle" };
  var NOUN = ["Doodle", "Scribble", "Brawler", "Knight", "Goblin", "Champ", "Smudge", "Gremlin"];
  var TAUNTS = [
    "I was drawn for this.",
    "You look like a first draft.",
    "Prepare to be erased!",
    "My lines are sharper than yours.",
    "I've got 60 seconds of training!",
    "Nice scribble. Shame about it."
  ];

  function offlineSpec(pix) {
    var sh = function (c) { return pix.colorShare[C[c]] || 0; };
    var bulk = pix.inkCells / (pix.n * pix.n);       // roughly 0.05 (stick figure) .. 0.5 (blob)
    var seed = pix.inkCells * 7 + pix.box.x1 * 13;
    var pick = function (arr) { return arr[seed++ % arr.length]; };

    var main = Object.keys(C).sort(function (a, b) { return sh(b) - sh(a); })[0];
    var weight = 2 + bulk * 20;
    var stats = {
      health: 60 + bulk * 400,
      weight: weight,
      speed: 9 - weight * 0.6 + (pix.aspect < 0.6 ? 1 : 0),
      defense: sh("blue") * 15 + sh("grey") * 5
    };

    var moves = [];
    var reach = (pix.box.x1 - pix.box.x0) * 0.8;
    if (sh("yellow") > 0.1) moves.push({ name: "Sun Spark", type: "projectile", damage: 7 + sh("red") * 20, range: 220, cooldown: 1.4, knockback: 2 });
    else if (sh("grey") > 0.08) moves.push({ name: "Big Swing", type: "melee", damage: 12 + sh("red") * 30, range: 20 + reach, cooldown: 1.3, knockback: 5 });
    else moves.push({ name: "Punch", type: "melee", damage: 8 + sh("red") * 30, range: 20, cooldown: 0.9, knockback: 3 });

    if (sh("red") > 0.2) moves.push({ name: "Rage Rush", type: "dash", damage: 10, range: 120, cooldown: 4, knockback: 6 });
    else if (sh("green") > 0.1) moves.push({ name: "Leaf Snack", type: "heal", damage: 12, range: 10, cooldown: 7, knockback: 0 });
    else if (sh("blue") > 0.15) moves.push({ name: "Wall Up", type: "shield", damage: 1, range: 10, cooldown: 5, knockback: 0 });
    else if (bulk > 0.25) moves.push({ name: "Belly Flop", type: "slam", damage: 14, range: 50, cooldown: 5, knockback: 7 });
    else moves.push({ name: "Ink Burst", type: "area", damage: 9, range: 45, cooldown: 4, knockback: 5 });

    return {
      name: ADJ[main] + " " + pick(NOUN),
      taunt: pick(TAUNTS),
      facing: pix.facing,
      personality: sh("red") > 0.2 ? "aggressive" : sh("blue") > 0.15 ? "defensive" : sh("yellow") > 0.1 ? "tricky" : "chaotic",
      stats: stats,
      moves: moves
    };
  }

  // Returns a Promise so the Claude version can drop in without changing the callers.
  Game.forge = function (pix) {
    return Promise.resolve(Game.cleanSpec(offlineSpec(pix), pix));
  };
})();
