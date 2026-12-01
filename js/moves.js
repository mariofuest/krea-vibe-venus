// The fixed menu of move types. The forge (test mode or Claude) picks types and numbers; this file makes them happen.
// Each move has a short wind-up, then fire(fighter, enemy, arena, move) runs once.

var Game = window.Game || (window.Game = {});

(function () {
  // Gap between the two bodies' edges (0 = touching).
  function gap(a, b) {
    return Math.abs(a.x - b.x) - (a.w + b.w) / 2;
  }
  // Are the two at a height where a close attack can connect? (Flyers hovering high are out of reach.)
  function sameLevel(a, b) {
    return Math.abs(a.y - b.y) < Math.max(a.h, b.h) * 0.6;
  }

  // Deals damage with blocking, parrying, shield, rage, defense and knockback applied. Returns the damage done.
  // opts (optional): unblockable (throws), ranged (projectiles), super (super moves).
  Game.hit = function (attacker, target, damage, knockback, arena, opts) {
    opts = opts || {};
    if (target.hp <= 0) return 0;
    var S = Game.Specials, guard = opts.unblockable ? null : S.guard(target);
    if (guard === "parry" && !opts.super) { S.parry(target, attacker, arena, opts.ranged); return 0; }
    var dir = target.x >= attacker.x ? 1 : -1, blocked = target.shieldT > 0 || !!guard;
    if (attacker.rageT > 0) damage *= 1.3;
    if (target.shieldT > 0) { damage *= 0.2; knockback *= 0.3; }
    else if (guard) { damage *= opts.super ? 0.5 : 0.25; knockback *= 0.4; }
    damage *= 1 - target.spec.stats.defense * 0.05;
    damage = Math.max(1, Math.round(damage));
    target.hp = Math.max(0, target.hp - damage);
    var push = knockback * 45 / (0.6 + target.spec.stats.weight * 0.14);
    target.vx += dir * push;
    if (knockback > 0) target.vy = Math.min(target.vy, -knockback * 25);
    Game.Sound.impact(attacker, target, damage, blocked);
    target.flashT = 0.12;
    if (!blocked) { target.squashT = 0.2; target.action = target.action && target.action.move.ex ? target.action : null; } // a clean hit interrupts (EX moves power through)
    arena.shake = Math.min(10, arena.shake + 1 + damage / 5);
    arena.hitstop = Math.max(arena.hitstop, 0.04 + damage / 300);
    arena.burst(target.x - dir * target.w * 0.3, target.y - target.h * 0.55, attacker.mainColor, 6 + Math.round(damage / 2));
    if (damage >= 15) {
      arena.flash = 0.08;
      arena.zoom = { t: 0.3, x: target.x, y: target.y - target.h / 2 };
    }
    arena.popup("-" + damage, target.x, target.y - target.h - 6, blocked ? "#8cf" : "#ff5050");
    S.afterHit(attacker, target, damage, blocked, arena, opts);
    return damage;
  };

  Game.Moves = {
    melee: {
      windup: 0.18,
      // Flyers start their swoop from further up; ground fighters wait until the target is in reach.
      canUse: function (f, e, m) { return gap(f, e) <= m.range && (f.flies || sameLevel(f, e)); },
      fire: function (f, e, arena, m) {
        f.vx += f.dir * 90; // lunge into the swing
        arena.slash(f, m.range);
        if (gap(f, e) <= m.range + 4 && sameLevel(f, e)) Game.hit(f, e, m.damage, m.knockback, arena);
      }
    },
    projectile: {
      windup: 0.25,
      canUse: function (f, e, m) { return gap(f, e) <= m.range; },
      fire: function (f, e, arena, m) {
        var from = f.tipWorld || { x: f.x + f.dir * f.w / 2, y: f.y - f.h * 0.6 };
        // Aim at the target's middle, so shots can reach flyers (and flyers can shoot down).
        var flight = Math.max(0.15, Math.abs(e.x - from.x) / 240);
        arena.projectiles.push({
          owner: f, x: from.x, y: from.y, vx: f.dir * 240, vy: Math.max(-200, Math.min(200, (e.y - e.h / 2 - from.y) / flight)),
          left: m.range + 40, damage: m.damage, knockback: m.knockback, color: f.mainColor, orb: f.strikeStyle === "cast", big: !!m.ex
        });
        arena.effects.push({ kind: "muzzle", x: from.x, y: from.y, dir: f.dir, t: 0.08 });
      }
    },
    dash: {
      windup: 0.2,
      canUse: function (f, e, m) { var g = gap(f, e); return g > 15 && g <= m.range; },
      fire: function (f, e, arena, m) {
        f.dash = { t: 0.3, move: m, hit: false };
        f.vx = f.dir * (m.range / 0.3 + 60);
        if (f.flies) f.vy = (e.y - f.y) / 0.3; // flyers dive straight at the target
      }
    },
    shield: {
      windup: 0.05,
      canUse: function (f, e, m, arena) {
        var incoming = arena.projectiles.some(function (p) { return p.owner !== f && Math.abs(p.x - f.x) < 90; });
        return incoming || (e.action && gap(f, e) < 80);
      },
      fire: function (f) { f.shieldT = 1.4; }
    },
    area: {
      windup: 0.3,
      canUse: function (f, e, m) { return gap(f, e) <= m.range; },
      fire: function (f, e, arena, m) {
        arena.ring(f, m.range);
        if (gap(f, e) <= m.range + 4) Game.hit(f, e, m.damage, m.knockback, arena);
      }
    },
    heal: {
      windup: 0.4,
      canUse: function (f) { return f.hp < f.maxHp * 0.6; },
      fire: function (f, e, arena, m) {
        var amount = Math.round(Math.min(m.damage, f.maxHp - f.hp));
        f.hp += amount;
        arena.popup("+" + amount, f.x, f.y - f.h - 6, "#5f5");
      }
    },
    slam: {
      windup: 0.2,
      canUse: function (f, e, m) { return (f.onGround || f.flies) && gap(f, e) <= m.range * 2.5; },
      fire: function (f, e, arena, m) {
        f.slam = m;
        f.vy = f.flies ? 200 : -380; // flyers dive-bomb from above
        f.vx = f.dir * Math.min(260, Math.max(0, gap(f, e)) * 1.6 + 40);
        f.onGround = false;
      },
      // Called by the fighter when it lands after a slam.
      land: function (f, e, arena, m) {
        arena.ring(f, m.range);
        arena.shake = Math.min(m.quake ? 14 : 8, arena.shake + (m.quake ? 12 : 3));
        if (m.quake) {
          // Super quake: a wide shockwave and flying rocks; hits anyone low enough.
          arena.flash = 0.12;
          arena.ring(f, m.range * 0.5);
          arena.dust(f.x, f.w * 3);
          for (var i = 0; i < 14; i++) arena.burst(f.x + (i - 7) * 26, Game.WORLD.FLOOR - 4, "#8a7050", 1);
          if (gap(f, e) <= m.range && (e.onGround || e.y > Game.WORLD.FLOOR - 90)) {
            Game.hit(f, e, m.damage, m.knockback, arena, { super: true });
            e.stunT = Math.max(e.stunT, 0.5);
          }
          return;
        }
        if (gap(f, e) <= m.range && e.onGround) Game.hit(f, e, m.damage, m.knockback, arena);
      }
    }
  };

  Game.gap = gap;
})();
