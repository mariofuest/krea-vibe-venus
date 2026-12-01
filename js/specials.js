// Arcade extras on top of the normal moves:
//   super meter + super move (F), EX moves (down, forward + attack), lunge (forward + attack), sweep (down + attack),
//   throws (A+S up close), blocking and parrying (hold back), combo counter, dizzy, rage.
// fighter.js, moves.js and arena.js call into this file; the numbers that tune the feel are at the top.

var Game = window.Game || (window.Game = {});

(function () {
  var WORLD = Game.WORLD;

  var METER_MAX = 100;
  var EX_COST = 25;            // meter an EX move costs
  var PARRY_WINDOW = 0.15;     // seconds after pressing "back" in which a hit is parried
  var COMBO_WINDOW = 1.1;      // seconds between hits that still count as one combo
  var THROW_RANGE = 16;
  var RAGE_AT = 0.25;          // share of health left when rage kicks in (once per round)

  // Super moves of the ladder opponents (by roster id). Fighters without one get one made up from their moves.
  var ROSTER_SUPERS = {
    slime: { name: "Gelatin Apocalypse", kind: "quake" },
    bee: { name: "Thousand Stings", kind: "rush" },
    wolf: { name: "Full Moon Frenzy", kind: "rush" },
    swordfighter: { name: "Hundred Blade Storm", kind: "rush" },
    archer: { name: "Rain of Arrows", kind: "barrage" },
    pirate: { name: "Broadside Barrage", kind: "barrage" },
    ninja: { name: "Shadow Star Storm", kind: "barrage" },
    wizard: { name: "Meteor Shower", kind: "barrage" },
    robot: { name: "Omega Laser Grid", kind: "barrage" },
    bear: { name: "Avalanche Maul", kind: "quake" },
    elephant: { name: "Stampede Quake", kind: "quake" },
    dragon: { name: "Cataclysm Inferno", kind: "barrage" }
  };
  var KINDS = ["rush", "barrage", "quake"];

  function gap(a, b) { return Game.gap(a, b); }
  function sameLevel(a, b) { return Math.abs(a.y - b.y) < Math.max(a.h, b.h) * 0.6; }

  // The fighter's super: { name, kind } from Claude, the roster table, or made up from its moves and size.
  function superFor(spec) {
    var s = spec.super && KINDS.indexOf(spec.super.kind) >= 0 ? spec.super : ROSTER_SUPERS[spec.id];
    if (s) return { name: String(s.name || "Super Move").slice(0, 24), kind: s.kind };
    var best = spec.moves.slice().sort(function (a, b) { return b.damage - a.damage; })[0];
    var big = spec.size >= 1.5 || spec.moves.some(function (m) { return m.type === "slam"; });
    return { name: ("Ultra " + (best ? best.name : "Smash")).slice(0, 24), kind: spec.ranged ? "barrage" : (big ? "quake" : "rush") };
  }

  // Extra per-fighter state, set up when a Fighter is made.
  function init(f) {
    f.meter = 0;
    f.superMove = superFor(f.spec);
    f.stunT = 0;          // can't act (parried, tripped, thrown)
    f.dizzyT = 0;
    f.dizzyImmune = 0;
    f.stun = 0;           // dizzy build-up
    f.rageT = 0;
    f.rageUsed = false;
    f.blocking = false;
    f.blockStart = -1;
    f.blockT = 0;         // AI: how long it keeps blocking
    f.sweepCool = 0;
    f.combo = 0;
    f.comboClock = -9;
    f.thrown = false;
    f.superOn = false;
  }

  function tick(f, dt) {
    f.stunT -= dt;
    f.dizzyT -= dt;
    f.dizzyImmune -= dt;
    f.rageT -= dt;
    f.blockT -= dt;
    f.sweepCool -= dt;
    f.stun = Math.max(0, f.stun - dt * 10);
    if (!f.dash && !f.slam && f.superOn && !f.superQueued) f.superOn = false;
  }

  function stunned(f) { return f.stunT > 0 || f.dizzyT > 0; }

  // ---- Variants of a normal move: lunge, EX and sweep ----

  // Returns the move to use for this variant (a changed copy), or null if the variant does not apply.
  function variantMove(f, move, variant) {
    if (variant === "sweep") {
      return { name: "Sweep", type: "melee", damage: 7, range: 26, cooldown: 0.9, knockback: 1, sweep: true };
    }
    var m = {}, k;
    for (k in move) m[k] = move[k];
    if (variant === "ex") {
      m.name = "EX " + move.name;
      m.damage = move.damage * 1.6;
      m.knockback = Math.min(10, move.knockback + 3);
      if (m.type === "melee" || m.type === "area") m.range = move.range * 1.2;
      m.ex = true;
      return m;
    }
    if (variant === "lunge" && (m.type === "melee" || m.type === "area")) {
      m.range = move.range + 30;
      m.damage = move.damage * 1.15;
      m.lunge = true;
      return m;
    }
    return null;
  }

  function sweepStyle(f) {
    var b = f.pix.rigged ? f.pix.rig.bodyType : "biped";
    return { biped: "kick", quadruped: "kick", blob: "bodyslam", flyer: "stomp" }[b] || "kick";
  }

  // A low kick: only hits a fighter standing on the ground, and trips it.
  function sweepFire(f, e, arena, m) {
    arena.slash(f, m.range);
    if (gap(f, e) <= m.range + 4 && e.onGround && sameLevel(f, e)) {
      var before = e.hp;
      Game.hit(f, e, m.damage, m.knockback, arena);
      if (e.hp < before && !e.blocking && e.shieldT <= 0) {
        e.stunT = Math.max(e.stunT, 0.5);
        e.action = null;
        e.vy = -160;
        e.onGround = false;
        arena.popup("TRIP!", e.x, e.y - e.h - 18, "#ffd23f");
        Game.Sound.fx("trip");
      }
    }
  }

  // ---- Throws ----

  function canThrow(f, e) {
    return e.hp > 0 && !e.thrown && gap(f, e) <= THROW_RANGE && sameLevel(f, e) && (e.onGround || e.flies);
  }

  function doThrow(f, e, arena) {
    f.action = null;
    f.strikeStyle = f.pix.rigged ? Game.rigStyle(f.pix.rig.bodyType, { style: "punch", type: "melee" }) : null;
    f.strikeT = f.strikeTotal = 0.45;
    f.strikePose = "strike";
    Game.Sound.fx("throw");
    if (!canThrow(f, e)) return false;
    Game.hit(f, e, 14, 0, arena, { unblockable: true });
    // Over the thrower's head to the other side; heavy fighters don't fly as far.
    e.vx = -f.dir * 260 / (0.7 + e.spec.stats.weight * 0.1);
    e.vy = -380;
    e.onGround = false;
    e.thrown = true;
    e.action = null;
    e.stunT = Math.max(e.stunT, 0.9);
    arena.popup("THROW!", f.x, f.y - f.h - 18, "#ffd23f");
    return true;
  }

  // Called by the fighter when it touches the ground.
  function landed(f, arena) {
    if (!f.thrown) return;
    f.thrown = false;
    f.stunT = Math.max(f.stunT, 0.35);
    arena.dust(f.x, f.w);
    arena.shake = Math.min(10, arena.shake + 4);
    Game.Sound.land(f);
  }

  // ---- Blocking and parrying ----

  // "parry", "block" or null: how the target meets an incoming hit.
  function guard(target) {
    if (!target.blocking || stunned(target)) return null;
    return Game.now() - target.blockStart <= PARRY_WINDOW ? "parry" : "block";
  }

  // Parrying a close attack leaves the attacker open for a moment; a parried shot just fizzles.
  function parry(target, attacker, arena, ranged) {
    if (!ranged) {
      attacker.stunT = Math.max(attacker.stunT, 0.6);
      attacker.action = null;
      if (attacker.dash && !attacker.dash.special) attacker.dash = null;
      attacker.vx = -attacker.dir * 120;
    }
    target.flashT = 0.15;
    arena.flash = 0.06;
    arena.hitstop = Math.max(arena.hitstop, 0.12);
    arena.popup("PARRY!", target.x, target.y - target.h - 18, "#fff");
    target.meter = Math.min(METER_MAX, target.meter + 12);
    Game.Sound.fx("parry");
    if (target.human) Game.Score.add(300);
  }

  // ---- After every hit: meter, combo, dizzy, rage, score ----

  function afterHit(attacker, target, damage, blocked, arena, opts) {
    if (!attacker.superOn) attacker.meter = Math.min(METER_MAX, attacker.meter + damage * (blocked ? 0.5 : 1.2));
    target.meter = Math.min(METER_MAX, target.meter + damage * 0.8);

    if (blocked) { attacker.combo = 0; return; }
    attacker.combo = arena.clock - attacker.comboClock < COMBO_WINDOW ? attacker.combo + 1 : 1;
    attacker.comboClock = arena.clock;
    target.combo = 0;
    var n = attacker.combo;
    if (n >= 2) {
      arena.comboShow = { side: arena.fighters.indexOf(attacker), n: n, t: 1.3 };
      Game.Sound.fx("combo", n);
      if (n === 3) Game.Sound.announce("Combo!");
      if (n === 5) Game.Sound.announce("Super combo!");
      if (n === 8) Game.Sound.announce("Ultra combo!");
    }

    if (target.hp > 0 && target.dizzyT <= 0 && target.dizzyImmune <= 0) {
      target.stun += damage;
      if (target.stun > Math.max(25, target.maxHp * 0.25)) {
        target.dizzyT = 1.8;
        target.dizzyImmune = 5;
        target.stun = 0;
        target.action = null;
        arena.popup("DIZZY!", target.x, target.y - target.h - 18, "#ffd23f");
        Game.Sound.fx("dizzy");
      }
    }

    if (target.hp > 0 && !target.rageUsed && target.hp < target.maxHp * RAGE_AT) {
      target.rageUsed = true;
      target.rageT = 7;
      arena.popup("RAGE!", target.x, target.y - target.h - 30, "#ff4040");
      Game.Sound.fx("rage");
      Game.Sound.announce("Rage mode!");
    }

    if (attacker.human) Game.Score.add(damage * 10 + (n >= 2 ? n * 50 : 0));
    if (target.hp <= 0 && opts.super) {
      arena.popup("SUPER FINISH!", WORLD.W / 2, 90, "#ffd23f");
      if (attacker.human) Game.Score.add(2000);
    }
  }

  // ---- Super moves ----

  function superReady(f, e) {
    if (f.meter < METER_MAX || f.superOn) return false;
    var kind = f.superMove.kind;
    if (kind === "rush") return gap(f, e) < 170;
    if (kind === "quake") return gap(f, e) < 150 && (e.onGround || e.y > WORLD.FLOOR - 90);
    return true;
  }

  // Freeze the fight, show the super banner, then launch the move (see launch).
  function startSuper(f, e, arena) {
    f.meter = 0;
    f.superOn = true;
    f.superQueued = true;
    f.action = null;
    f.blocking = false;
    arena.superFreeze = { t: 1.1, total: 1.1, f: f, e: e };
    Game.Sound.fx("super");
    Game.Sound.announce(f.superMove.name);
    if (f.human) Game.Score.add(500);
  }

  function strongestStyle(f, kinds) {
    var best = null;
    f.spec.moves.forEach(function (m) { if (kinds.indexOf(m.type) >= 0 && (!best || m.damage > best.damage)) best = m; });
    if (!f.pix.rigged) return null;
    return Game.rigStyle(f.pix.rig.bodyType, best || { type: "melee" });
  }

  function launch(f, e, arena) {
    f.superQueued = false;
    var kind = f.superMove.kind;
    if (kind === "rush") {
      f.dash = { t: 0.8, hit: true, special: "rush", hits: 0, gapT: 0, move: { damage: 0 } };
      f.vx = f.dir * 460;
      if (f.flies) f.vy = (e.y - f.y) / 0.25;
      f.rushStyle = strongestStyle(f, ["melee", "dash"]);
    } else if (kind === "barrage") {
      f.dash = { t: 0.9, hit: true, special: "barrage", shots: 0, gapT: 0, move: { damage: 0 } };
      f.vx = 0;
      f.rushStyle = strongestStyle(f, ["projectile"]);
    } else {
      f.slam = { name: f.superMove.name, damage: 30, range: 200, knockback: 8, quake: true };
      f.vy = f.flies ? 260 : -520;
      f.vx = f.dir * Math.min(200, Math.max(0, gap(f, e)) * 1.2);
      f.onGround = false;
    }
  }

  // Runs every frame while a rush or barrage is going (called from the fighter's dash code).
  function updateSuper(f, e, arena, dt) {
    var d = f.dash;
    d.gapT -= dt;
    if (d.special === "rush") {
      var touching = gap(f, e) <= 6 && Math.abs(f.y - e.y) < Math.max(f.h, e.h) * 0.8;
      if (touching || d.hits > 0) {
        // Locked in: a flurry of hits, the last one launches.
        f.vx = 0;
        if (f.flies) f.vy = 0;
        e.vx = 0;
        d.t = Math.max(d.t, 0.1);
        if (d.gapT <= 0 && d.hits < 6) {
          d.hits++;
          d.gapT = 0.09;
          var last = d.hits === 6;
          f.strikeStyle = f.rushStyle;
          f.strikeT = f.strikeTotal = 0.2;
          Game.Sound.attack(f, f.rushStyle || "punch");
          Game.hit(f, e, last ? 12 : 5, last ? 9 : 0.3, arena, { super: true });
          e.stunT = Math.max(e.stunT, last ? 0.4 : 0.2);
          if (last) { arena.flash = 0.12; d.t = 0.15; }
        }
      }
    } else if (d.special === "barrage") {
      f.vx = 0;
      if (d.gapT <= 0 && d.shots < 6) {
        d.shots++;
        d.gapT = 0.12;
        f.strikeStyle = f.rushStyle;
        f.strikeT = f.strikeTotal = 0.2;
        Game.Sound.attack(f, f.rushStyle || "shoot");
        var from = f.tipWorld || { x: f.x + f.dir * f.w / 2, y: f.y - f.h * 0.6 };
        var aimY = e.y - e.h / 2 + (d.shots % 3 - 1) * 14;
        var flight = Math.max(0.15, Math.abs(e.x - from.x) / 300);
        arena.projectiles.push({
          owner: f, x: from.x, y: from.y, vx: f.dir * 300, vy: Math.max(-260, Math.min(260, (aimY - from.y) / flight)),
          left: 500, damage: d.shots === 6 ? 10 : 6, knockback: d.shots === 6 ? 7 : 1, color: f.mainColor, big: true, super: true
        });
        arena.effects.push({ kind: "muzzle", x: from.x, y: from.y, dir: f.dir, t: 0.08 });
      }
    }
  }

  // ---- The player's extra controls (called from Fighter.humanControl) ----

  // Which variant an attack key gets from the arrows: EX (down, then forward, then the key), lunge (forward) or sweep (down).
  function humanVariant(f) {
    var In = Game.Input, now = Game.now();
    var fwd = f.dir > 0 ? "ArrowRight" : "ArrowLeft";
    var tF = In.lastPress(fwd), tD = In.lastPress("ArrowDown");
    if (now - tF < 0.35 && tF - tD >= 0 && tF - tD < 0.35 && f.meter >= EX_COST) return "ex";
    if (In.down.ArrowDown && !f.flies && f.onGround && f.sweepCool <= 0) return "sweep";
    if (In.down[fwd]) return "lunge";
    return null;
  }

  // Throw when A and S are pressed together (or the second follows within a moment).
  function humanThrow(f, e, arena, key) {
    var In = Game.Input, other = key === "a" ? "s" : "a";
    if (Game.now() - In.lastPress(other) > 0.12 || !canThrow(f, e)) return false;
    return doThrow(f, e, arena);
  }

  // Hold the arrow pointing away from the opponent to block; tapping it just before a hit parries.
  function humanBlock(f, free) {
    var back = f.dir > 0 ? "ArrowLeft" : "ArrowRight";
    var was = f.blocking;
    f.blocking = free && !!Game.Input.down[back] && (f.onGround || f.flies);
    if (f.blocking && !was) f.blockStart = Math.max(Game.Input.lastPress(back), Game.now() - 1);
  }

  // ---- The AI's extra choices (called from Fighter.think) ----

  // How good this AI is at the extras (0..1), from how often it thinks.
  function skill(f) { return Math.max(0, Math.min(1, (0.55 - f.thinkEvery) / 0.45)); }

  // Returns true if the AI did something special instead of a normal move.
  function aiThink(f, e, arena) {
    var sk = skill(f);
    if (superReady(f, e) && Math.random() < 0.3 + sk * 0.5) { startSuper(f, e, arena); return true; }
    // Block when the opponent winds up close by, or a shot is coming.
    var threat = (e.action && gap(f, e) < 90 && sameLevel(f, e)) ||
      arena.projectiles.some(function (p) { return p.owner !== f && Math.abs(p.x - f.x) < 70; });
    if (threat && Math.random() < 0.15 + sk * 0.45) {
      f.blockT = 0.5;
      f.blockStart = Game.now() - (Math.random() < sk * 0.3 ? 0 : 1);
      return true;
    }
    if (canThrow(f, e) && Math.random() < 0.1 + sk * 0.15) { doThrow(f, e, arena); return true; }
    if (!f.flies && f.onGround && e.onGround && f.sweepCool <= 0 && gap(f, e) < 26 && Math.random() < 0.08 + sk * 0.1) {
      f.startAction(-1, "sweep");
      return true;
    }
    return false;
  }

  function aiVariant(f) {
    return f.meter >= 50 && Math.random() < 0.25 ? "ex" : null;
  }

  // ---- Drawing ----

  // Behind the fighter: the red rage aura and the golden EX / super glow.
  function drawBehind(ctx, f) {
    if (f.hp <= 0) return;
    var glow = f.rageT > 0 ? "255,50,40" : ((f.action && f.action.move.ex) || f.superOn ? "255,220,80" : null);
    if (!glow) return;
    var pulse = 0.25 + 0.15 * Math.sin(f.t * 18);
    ctx.fillStyle = "rgba(" + glow + "," + pulse + ")";
    ctx.beginPath();
    ctx.ellipse(f.x, f.y - f.h / 2, f.w / 2 + 8, f.h / 2 + 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // In front: dizzy stars and the block flash.
  function drawFront(ctx, f) {
    if (f.dizzyT > 0 && f.hp > 0) {
      for (var k = 0; k < 3; k++) {
        var a = f.t * 6 + k * 2.1;
        var x = Math.round(f.x + Math.cos(a) * Math.max(10, f.w * 0.35)), y = Math.round(f.y - f.h - 6 + Math.sin(a) * 3);
        ctx.fillStyle = "#ffd23f";
        ctx.fillRect(x - 1, y - 3, 2, 6);
        ctx.fillRect(x - 3, y - 1, 6, 2);
        ctx.fillStyle = "#fff";
        ctx.fillRect(x, y, 1, 1);
      }
    }
    if (f.blocking && f.hp > 0) {
      ctx.strokeStyle = "rgba(140,200,255," + (Game.now() - f.blockStart <= PARRY_WINDOW ? 0.9 : 0.35) + ")";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(f.x + f.dir * f.w * 0.35, f.y - f.h / 2, f.h * 0.45, -0.9, 0.9);
      if (f.dir < 0) { ctx.beginPath(); ctx.arc(f.x + f.dir * f.w * 0.35, f.y - f.h / 2, f.h * 0.45, Math.PI - 0.9, Math.PI + 0.9); }
      ctx.stroke();
    }
  }

  // The super banner while the fight is frozen.
  function drawSuperBanner(ctx, sf) {
    var f = sf.f, p = 1 - sf.t / sf.total, slide = Math.min(1, p / 0.25);
    var left = f.dir > 0;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(0, 0, WORLD.W, WORLD.H);
    // A slanted stripe across the screen with speed lines.
    ctx.save();
    ctx.translate(WORLD.W / 2, 130);
    ctx.rotate(-0.12);
    ctx.fillStyle = f.rageT > 0 ? "#a01818" : "#20184a";
    ctx.fillRect(-260, -38, 520, 76);
    ctx.fillStyle = "#ffd23f";
    ctx.fillRect(-260, -40, 520, 3);
    ctx.fillRect(-260, 37, 520, 3);
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    for (var i = 0; i < 14; i++) {
      var lx = ((i * 73 + p * 900) % 560) - 280;
      ctx.fillRect(left ? -lx : lx, -30 + (i * 11) % 60, 40, 1);
    }
    ctx.restore();
    // The fighter's portrait slides in from its side.
    var size = 96, px = left ? -size + slide * (size + 20) : WORLD.W - slide * (size + 20);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.translate(px + size / 2, 0);
    if (!left) ctx.scale(-1, 1);
    ctx.drawImage(f.pix.sprite, -size / 2, 80, size, size);
    ctx.restore();
    var tx = left ? 250 : 150;
    Game.UI.text(ctx, "SUPER!", tx, 112, 12, "#ffd23f", "center");
    Game.UI.text(ctx, f.superMove.name.toUpperCase(), tx, 134, Math.min(18, Math.floor(300 / Math.max(8, f.superMove.name.length))), "#fff", "center");
  }

  Game.Specials = {
    METER_MAX: METER_MAX,
    EX_COST: EX_COST,
    ROSTER_SUPERS: ROSTER_SUPERS,
    superFor: superFor,
    init: init,
    tick: tick,
    stunned: stunned,
    variantMove: variantMove,
    sweepStyle: sweepStyle,
    sweepFire: sweepFire,
    canThrow: canThrow,
    doThrow: doThrow,
    landed: landed,
    guard: guard,
    parry: parry,
    afterHit: afterHit,
    superReady: superReady,
    startSuper: startSuper,
    launch: launch,
    updateSuper: updateSuper,
    humanVariant: humanVariant,
    humanThrow: humanThrow,
    humanBlock: humanBlock,
    aiThink: aiThink,
    aiVariant: aiVariant,
    drawBehind: drawBehind,
    drawFront: drawFront,
    drawSuperBanner: drawSuperBanner
  };
})();
