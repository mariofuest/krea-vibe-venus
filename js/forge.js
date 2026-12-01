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

  // Guesses for fighters forged before Claude said this itself (and for test mode, which has no description).
  var FLYING = /wing|bird|dragon|bat\b|angel|fairy|plane|jet|helicopter|ufo|ghost|bee\b|butterfly|owl|eagle|pegasus|phoenix|griffin/i;
  var RANGED = /gun|pistol|rifle|blaster|laser|cannon|bow\b|arrow|crossbow|wand|staff|wizard|mage|witch|sorcer|slingshot|dragon|fire.?breath|spit|turret|tank/i;

  Game.cleanSpec = function (s, pix) {
    s = s || {};
    var st = s.stats || {};
    var desc = (s.what || "") + " " + (s.name || "");
    var canFly = typeof s.canFly === "boolean" ? s.canFly : (s.bodyType === "flyer" || FLYING.test(desc));
    var ranged = typeof s.ranged === "boolean" ? s.ranged : RANGED.test(desc);
    var moves = (Array.isArray(s.moves) ? s.moves : []).filter(function (m) {
      return m && MOVE_TYPES.indexOf(m.type) >= 0;
    }).slice(0, 3).map(function (m) {
      // No ranged weapon, no shooting: a shot becomes a charge.
      if (m.type === "projectile" && !ranged) m = { name: "Charge", type: "dash", style: "headbutt" };
      var d = MOVE_DEFAULTS[m.type];
      return {
        name: text(m.name, m.type, 20),
        type: m.type,
        pose: POSE_NAMES.indexOf(m.pose) >= 0 ? m.pose : "strike",
        style: typeof m.style === "string" ? m.style : null,
        damage: clamp(m.damage, 1, 40, d.damage),
        range: clamp(m.range, 10, 250, d.range),
        cooldown: clamp(m.cooldown, 0.3, 6, d.cooldown),
        knockback: clamp(m.knockback, 0, 10, d.knockback)
      };
    });
    if (!moves.length) moves.push({ name: "Bonk", type: "melee", damage: 8, range: 24, cooldown: 1.2, knockback: 3 });
    var sup = s.super && typeof s.super === "object" && ["rush", "barrage", "quake"].indexOf(s.super.kind) >= 0 ?
      { name: text(s.super.name, "Super Move", 24), kind: s.super.kind } : null;
    if (sup && sup.kind === "barrage" && !ranged) sup.kind = "rush"; // no ranged weapon, no shower of shots
    return {
      id: typeof s.id === "string" ? s.id : null,
      super: sup,
      name: text(s.name, "Nameless", 24),
      what: text(s.what, "", 80),
      bodyType: typeof s.bodyType === "string" ? s.bodyType : "biped",
      sound: s.sound && typeof s.sound === "object" ? s.sound : null,
      canFly: canFly,
      ranged: ranged,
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
    if (sh("yellow") > 0.1) moves.push({ name: "Sun Flare", type: "area", damage: 9 + sh("red") * 20, range: 50, cooldown: 2.5, knockback: 4 });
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

  // ---- Claude forge, through the local helper (server.py) ----

  // Is the helper running? Checked once at start-up; without it the game stays in test mode.
  Game.claudeReady = fetch("api/health", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { Game.claudeOn = !!(j && j.ok); return Game.claudeOn; })
    .catch(function () { Game.claudeOn = false; return false; });

  function drawingPng(drawing) {
    var c = document.createElement("canvas");
    c.width = drawing.width;
    c.height = drawing.height;
    var g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(drawing, 0, 0);
    return c.toDataURL("image/png");
  }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  // Sends the drawing to Claude and polls until the puppet is forged.
  // progress (an object the forge screen reads) gets: status, spec.
  function claudeForge(drawing, progress) {
    return fetch("api/forge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: drawingPng(drawing) })
    }).then(function (r) { return r.json(); }).then(function (job) {
      if (!job.id) throw new Error(job.error || "forge refused");
      function poll() {
        return fetch("api/forge/" + job.id, { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (st) {
          progress.status = st.status;
          progress.spec = st.spec;
          if (st.status === "error") throw new Error(st.error);
          if (st.status === "done") return st;
          return wait(1000).then(poll);
        });
      }
      return poll();
    }).then(function (st) {
      var raw = st.spec;
      raw.facing = "right";
      return Game.rigPix(raw).then(function (rigged) {
        if (!rigged) throw new Error("the puppet parts could not be drawn");
        return { spec: Game.cleanSpec(raw, rigged), pix: rigged };
      });
    });
  }

  // Returns a Promise of { spec, pix }. Uses Claude when the helper runs, otherwise (or if Claude fails) test mode.
  Game.forge = function (pix, drawing, progress) {
    progress = progress || {};
    var offline = function () { return { spec: Game.cleanSpec(offlineSpec(pix), pix), pix: pix }; };
    return Game.claudeReady.then(function (on) {
      if (!on || !drawing) return offline();
      progress.claude = true;
      return claudeForge(drawing, progress).catch(function (e) {
        console.warn("Claude forge failed, using test mode:", e);
        progress.failed = true;
        return offline();
      });
    });
  };
})();
