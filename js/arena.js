// The stage: two fighters, projectiles, effects, the round clock and the background.
// update(dt) returns null while the round runs, then { winner: 0 | 1 | -1 (draw), ko: true/false }.

var Game = window.Game || (window.Game = {});

(function () {
  var WORLD = Game.WORLD;
  var background = null;

  function buildBackground() {
    var c = document.createElement("canvas");
    c.width = WORLD.W;
    c.height = WORLD.H;
    var g = c.getContext("2d");
    var bands = ["#1a1430", "#241a40", "#2e2050", "#3a2860", "#4a3070"];
    for (var i = 0; i < bands.length; i++) {
      g.fillStyle = bands[i];
      g.fillRect(0, i * 40, WORLD.W, 40);
    }
    g.fillStyle = "#4a3070";
    g.fillRect(0, 200, WORLD.W, 70);
    // Stars and a moon.
    g.fillStyle = "#fff";
    for (var s = 0; s < 40; s++) g.fillRect((s * 97) % WORLD.W, (s * 53) % 120, 1, 1);
    g.fillStyle = "#f4e8c0";
    g.fillRect(320, 30, 24, 24);
    g.fillStyle = "#1a1430";
    g.fillRect(332, 30, 12, 8);
    // Skyline.
    g.fillStyle = "#140f26";
    var x = 0, k = 7;
    while (x < WORLD.W) {
      var bw = 20 + (k * 13) % 30, bh = 40 + (k * 29) % 70;
      g.fillRect(x, WORLD.FLOOR - bh, bw, bh);
      g.fillStyle = "#f0d02055";
      for (var wy = WORLD.FLOOR - bh + 6; wy < WORLD.FLOOR - 8; wy += 10) {
        for (var wx = x + 4; wx < x + bw - 4; wx += 8) if ((wx + wy + k) % 3 === 0) g.fillRect(wx, wy, 3, 4);
      }
      g.fillStyle = "#140f26";
      x += bw + 2;
      k++;
    }
    // Floor tiles.
    g.fillStyle = "#5a3a2a";
    g.fillRect(0, WORLD.FLOOR, WORLD.W, WORLD.H - WORLD.FLOOR);
    g.fillStyle = "#3e2618";
    for (var fx = 0; fx < WORLD.W; fx += 16) g.fillRect(fx, WORLD.FLOOR, 1, WORLD.H - WORLD.FLOOR);
    g.fillRect(0, WORLD.FLOOR + 14, WORLD.W, 1);
    g.fillStyle = "#8a5a3a";
    g.fillRect(0, WORLD.FLOOR, WORLD.W, 2);
    return c;
  }

  Game.Arena = function (f0, f1, seconds) {
    this.fighters = [f0, f1];
    this.projectiles = [];
    this.effects = [];
    this.time = seconds;
    this.shake = 0;
    this.endT = null;
    this.result = null;
  };

  var A = Game.Arena.prototype;

  A.popup = function (text, x, y, color) {
    this.effects.push({ kind: "text", text: text, x: x, y: y, color: color, t: 0.8 });
  };
  A.slash = function (f, range) {
    this.effects.push({ kind: "slash", x: f.x + f.dir * f.w / 2, y: f.y - f.h * 0.6, dir: f.dir, range: range, color: f.mainColor, t: 0.15 });
  };
  A.ring = function (f, range) {
    this.effects.push({ kind: "ring", x: f.x, y: f.y - f.h / 2, r: f.w / 2 + range, color: f.mainColor, t: 0.3 });
  };
  A.announce = function (text) {
    this.effects.push({ kind: "announce", text: text, t: 0.9 });
  };

  A.update = function (dt) {
    var f = this.fighters;
    if (!this.endT) this.time = Math.max(0, this.time - dt);
    for (var i = 0; i < 2; i++) {
      var before = f[i].action;
      f[i].update(dt, f[1 - i], this);
      if (before && !f[i].action && before.move.name) this.announce(before.move.name);
    }

    // Keep bodies from overlapping.
    var g = Game.gap(f[0], f[1]);
    if (g < 0 && Math.abs(f[0].y - f[1].y) < Math.min(f[0].h, f[1].h)) {
      var push = -g / 2, d = f[0].x < f[1].x ? -1 : 1;
      f[0].x += d * push;
      f[1].x -= d * push;
    }

    var self = this;
    this.projectiles = this.projectiles.filter(function (p) {
      var step = p.vx * dt;
      p.x += step;
      p.left -= Math.abs(step);
      var target = f[0] === p.owner ? f[1] : f[0];
      if (Math.abs(p.x - target.x) < target.w / 2 && p.y > target.y - target.h && p.y < target.y) {
        Game.hit(p.owner, target, p.damage, p.knockback, self);
        return false;
      }
      return p.left > 0 && p.x > -10 && p.x < WORLD.W + 10;
    });

    this.effects = this.effects.filter(function (e) {
      e.t -= dt;
      if (e.kind === "text") e.y -= 20 * dt;
      return e.t > 0;
    });
    this.shake = Math.max(0, this.shake - dt * 20);

    // Round end: a knockout, or the clock runs out (higher share of health left wins).
    if (!this.endT) {
      var ko0 = f[0].hp <= 0, ko1 = f[1].hp <= 0;
      if (ko0 || ko1) {
        this.result = { winner: ko0 && ko1 ? -1 : (ko0 ? 1 : 0), ko: true };
      } else if (this.time <= 0) {
        var r0 = f[0].hp / f[0].maxHp, r1 = f[1].hp / f[1].maxHp;
        this.result = { winner: Math.abs(r0 - r1) < 0.005 ? -1 : (r0 > r1 ? 0 : 1), ko: false };
      }
      if (this.result) this.endT = 1.5;
    } else {
      this.endT -= dt;
      if (this.endT <= 0) return this.result;
    }
    return null;
  };

  A.draw = function (ctx) {
    if (!background) background = buildBackground();
    ctx.save();
    if (this.shake > 0) ctx.translate(Math.round((Math.random() - 0.5) * this.shake), Math.round((Math.random() - 0.5) * this.shake));
    ctx.drawImage(background, 0, 0);
    // The fighter who is knocked out is drawn first so the winner stands in front.
    var order = this.fighters.slice().sort(function (a, b) { return (a.hp > 0) - (b.hp > 0); });
    order.forEach(function (f) { f.draw(ctx); });

    this.projectiles.forEach(function (p) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x) - 4, Math.round(p.y) - 3, 8, 6);
      ctx.fillStyle = "#fff";
      ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 1, 4, 2);
    });

    this.effects.forEach(function (e) {
      if (e.kind === "slash") {
        ctx.fillStyle = e.color;
        ctx.globalAlpha = e.t / 0.15;
        var x = e.dir > 0 ? e.x : e.x - e.range;
        ctx.fillRect(Math.round(x), Math.round(e.y), Math.round(e.range), 3);
        ctx.globalAlpha = 1;
      } else if (e.kind === "ring") {
        ctx.strokeStyle = e.color;
        ctx.globalAlpha = e.t / 0.3;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * (1.3 - e.t), 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (e.kind === "text") {
        Game.UI.text(ctx, e.text, e.x, e.y, 12, e.color, "center");
      }
    });
    ctx.restore();

    var ann = this.effects.filter(function (e) { return e.kind === "announce"; }).pop();
    if (ann) Game.UI.text(ctx, ann.text + "!", WORLD.W / 2, 70, 14, "#ffd23f", "center");
  };
})();
