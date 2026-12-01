// One fighter: health, physics, a simple "brain" that picks moves, and drawing with wobble/squash/flash.

var Game = window.Game || (window.Game = {});

Game.WORLD = { W: 400, H: 300, FLOOR: 268, GRAVITY: 1000, SCALE: 2 };

(function () {
  var WORLD = Game.WORLD;

  function primaryRange(spec) {
    var best = null;
    spec.moves.forEach(function (m) {
      if (m.type === "heal" || m.type === "shield") return;
      if (!best || m.damage / m.cooldown > best.damage / best.cooldown) best = m;
    });
    if (!best) return 20;
    if (best.type === "projectile") return Math.min(best.range * 0.6, 160);
    if (best.type === "slam") return best.range * 1.2;
    return best.range * 0.7;
  }

  // opts.human: controlled with the keyboard (Game.Input). opts.thinkEvery: how often the AI decides (lower = sharper).
  Game.Fighter = function (spec, pix, side, bonus, opts) {
    opts = opts || {};
    this.human = !!opts.human;
    this.thinkEvery = opts.thinkEvery || 0.1;
    this.spec = spec;
    this.pix = pix;
    this.maxHp = Math.round(spec.stats.health * (bonus || 1));
    this.hp = this.maxHp;
    var scale = pix.scale || WORLD.SCALE;
    this.w = (pix.box.x1 - pix.box.x0 + 1) * scale;
    this.h = (pix.box.y1 - pix.box.y0 + 1) * scale;
    this.x = side === 0 ? 100 : WORLD.W - 100;
    this.y = WORLD.FLOOR;
    this.vx = 0;
    this.vy = 0;
    this.onGround = true;
    this.dir = side === 0 ? 1 : -1;
    this.walk = 30 + spec.stats.speed * 14;
    this.cool = spec.moves.map(function () { return 0.6 + Math.random() * 0.8; });
    this.action = null;
    this.dash = null;
    this.slam = null;
    this.shieldT = 0;
    this.strikeT = 0;
    this.strikeTotal = 0.3;
    this.strikePose = "strike";
    this.strikeStyle = null;
    // Puppet animation state.
    this.walkPhase = 0;
    this.landT = 0;
    this.tauntT = 0;
    this.koT = 0;
    this.won = false;
    this.trail = [];
    this.tipWorld = null;
    // Sounds: the fighter's voice/weapon/footsteps, and which move gets the signature sound (the hardest-hitting one).
    this.sound = Game.soundProfile(spec);
    this.stepCount = 0;
    var sig = 0;
    spec.moves.forEach(function (m, i) { if (m.damage > spec.moves[sig].damage) sig = i; });
    this.signatureMove = sig;
    this.flashT = 0;
    this.squashT = 0;
    this.retreatT = 0;
    this.thinkT = 0;
    this.t = Math.random() * 10;
    // Flyers hover above the ground (out of reach of most ground attacks) and swoop down to attack.
    this.flies = !!spec.canFly;
    this.hover = Math.max(45, this.h * 0.9);
    this.climbT = 0; // after a dive, flyers climb back up before diving again
    if (this.flies) { this.y = WORLD.FLOOR - this.hover; this.onGround = false; }
    this.desired = primaryRange(spec) * (spec.personality === "aggressive" ? 0.6 : 1);
    var share = pix.colorShare;
    this.mainColor = Object.keys(share).sort(function (a, b) { return share[b] - share[a]; })[0] || "#fff";
    Game.Specials.init(this); // super meter, blocking, dizzy, rage... (js/specials.js)
  };

  var P = Game.Fighter.prototype;

  P.think = function (enemy, arena) {
    if (this.blockT > 0) return;
    if (Game.Specials.aiThink(this, enemy, arena)) return;
    var best = -1, bestScore = -1, self = this;
    this.spec.moves.forEach(function (m, i) {
      if (self.cool[i] > 0) return;
      if (self.flies && self.climbT > 0 && m.type !== "projectile" && m.type !== "heal" && m.type !== "shield") return;
      if (self.flies && (m.type === "melee" || m.type === "area") && self.y < WORLD.FLOOR - self.hover * 0.7 && Math.random() < 0.7) return;
      if (!Game.Moves[m.type].canUse(self, enemy, m, arena)) return;
      var score = m.damage + Math.random() * 6;
      if (m.type === "heal" || m.type === "shield") score += 20;
      if (score > bestScore) { bestScore = score; best = i; }
    });
    if (best >= 0) this.startAction(best, Game.Specials.aiVariant(this));
  };

  // variant (optional): "lunge", "ex" or "sweep" (index -1), see js/specials.js.
  P.startAction = function (index, variant) {
    var S = Game.Specials, base = index >= 0 ? this.spec.moves[index] : null;
    var move = variant ? S.variantMove(this, base, variant) : null;
    if (!move) { move = base; variant = null; }
    if (variant === "ex") { this.meter -= S.EX_COST; Game.Sound.fx("ex"); }
    var windup = Game.Moves[move.type].windup, style = null;
    if (this.pix.rigged) {
      style = Game.rigStyle(this.pix.rig.bodyType, move.sweep ? { type: "melee", style: S.sweepStyle(this) } : move);
      windup = Math.max(windup, this.human ? 0.2 : 0.3); // puppets get a readable wind-up (snappier for the player)
    }
    if (move.lunge) this.vx = this.dir * 220;
    this.action = { move: move, index: index, t: windup, total: windup, style: style, variant: variant, startedAt: Game.now(), key: null };
    if (index >= 0 && index === this.signatureMove) Game.Sound.signature(this);
  };

  // The player's fighter: arrows move, Space (or up) jumps; flyers fly up with Space/up and down with down. A / S / D use moves 1-3.
  // Extras (js/specials.js): F super, forward + key lunge, down + key sweep, down, forward + key EX, A+S throw, hold back to block.
  P.humanControl = function (dt, enemy, arena) {
    var In = Game.Input, S = Game.Specials, free = !this.action && !this.dash && !this.slam && this.squashT <= 0;
    ["a", "s", "d"].forEach(function (key, i) {
      if (!In.take(key)) return;
      // A and S together throw, also when the second key comes a moment after the first one started a move.
      var early = this.action && (this.action.key === "a" || this.action.key === "s") && this.action.key !== key && Game.now() - this.action.startedAt < 0.12;
      if (key !== "d" && (free || early) && S.humanThrow(this, enemy, arena, key)) { free = false; return; }
      if (!free || !this.spec.moves[i]) return;
      var variant = S.humanVariant(this);
      if (variant === "sweep") { this.startAction(-1, "sweep"); }
      else if (this.cool[i] <= 0) { this.startAction(i, variant); }
      else return;
      this.action.key = key;
      free = false;
    }, this);
    if (In.take("f") && free && this.meter >= S.METER_MAX && !this.superOn) { S.startSuper(this, enemy, arena); free = false; }
    S.humanBlock(this, free);
    var tx = (In.down.ArrowRight ? 1 : 0) - (In.down.ArrowLeft ? 1 : 0);
    if (this.blocking) tx *= 0.5; // backing off while blocking is slower
    if (this.flies) {
      this.alt = Math.max(0, Math.min(WORLD.FLOOR - this.h - 40, (this.alt === undefined ? this.hover : this.alt) +
        ((In.down.ArrowUp || In.down[" "] ? 1 : 0) - (In.down.ArrowDown ? 1 : 0)) * 140 * dt));
      this.vy += ((WORLD.FLOOR - this.alt - this.y) * 30 - this.vy * 7) * dt;
      if (free) this.vx += (tx * this.walk * 1.2 - this.vx) * Math.min(1, dt * 8);
    } else if (free && this.onGround) {
      this.vx += (tx * this.walk * 1.2 - this.vx) * Math.min(1, dt * 12);
      var jump = In.take(" "), up = In.take("ArrowUp");
      if (jump || up) { this.vy = -380; this.onGround = false; }
    } else if (free) {
      this.vx += (tx * this.walk - this.vx) * Math.min(1, dt * 3); // a little air steering
    }
    In.take("ArrowUp");
    In.take(" ");
    return free;
  };

  P.update = function (dt, enemy, arena) {
    this.t += dt;
    this.flashT -= dt;
    this.squashT -= dt;
    this.shieldT -= dt;
    this.strikeT -= dt;
    this.retreatT -= dt;
    this.landT -= dt;
    this.tauntT -= dt;
    this.climbT -= dt;
    Game.Specials.tick(this, dt);
    var stunned = Game.Specials.stunned(this);
    if (stunned) { this.action = null; this.blocking = false; this.squashT = Math.max(this.squashT, 0.05); }
    if (!this.human) this.blocking = this.blockT > 0 && !stunned && this.hp > 0;
    if (this.hp <= 0) this.koT += dt;
    this.walkPhase += Math.abs(this.vx) * dt * 0.12;
    var stepNow = Math.floor(this.walkPhase / Math.PI);
    if (stepNow !== this.stepCount && this.onGround && Math.abs(this.vx) > 10) Game.Sound.step(this);
    this.stepCount = stepNow;
    for (var i = 0; i < this.cool.length; i++) this.cool[i] -= dt;

    var alive = this.hp > 0 && enemy.hp > 0;
    var controlled = false;

    if (alive && !this.dash && !this.slam) this.dir = enemy.x >= this.x ? 1 : -1;

    if (alive && this.action) {
      this.action.t -= dt;
      if (this.action.t <= 0) {
        var a = this.action;
        this.action = null;
        if (a.index >= 0) this.cool[a.index] = a.move.cooldown;
        else this.sweepCool = a.move.cooldown;
        this.strikeTotal = this.strikeT = this.pix.rigged ? 0.45 : 0.3;
        this.strikePose = a.move.pose || "strike";
        this.strikeStyle = a.style;
        if (this.flies) this.climbT = 0.6 + a.move.cooldown * 0.3;
        Game.Sound.attack(this, a.style || a.move.style || (a.move.type === "projectile" ? "shoot" : a.move.type));
        if (a.move.sweep) Game.Specials.sweepFire(this, enemy, arena, a.move);
        else Game.Moves[a.move.type].fire(this, enemy, arena, a.move);
        if (this.spec.personality === "defensive" && a.move.type !== "dash") this.retreatT = 0.5;
      }
    } else if (alive && !stunned && !this.dash && !this.slam && !this.human) {
      this.thinkT -= dt;
      if (this.thinkT <= 0) {
        this.thinkT = this.thinkEvery;
        this.think(enemy, arena);
      }
    }
    if (alive && this.human && !stunned) controlled = this.humanControl(dt, enemy, arena);
    else if (this.human) this.blocking = false;

    // Flying: steer toward the preferred distance at hover height; dive to the enemy's level to attack.
    var flying = this.flies && this.hp > 0;
    if (flying && !this.dash && !this.slam && (!this.human || stunned)) {
      var swoop = this.action && this.action.move.type !== "projectile" && this.action.move.type !== "shield" && this.action.move.type !== "heal";
      var targetY = swoop ? enemy.y - (enemy.flies ? 0 : 4) : WORLD.FLOOR - this.hover + Math.sin(this.t * 2) * 6;
      if (this.climbT > 0) targetY = WORLD.FLOOR - this.hover * 1.3;
      targetY = Math.min(WORLD.FLOOR, Math.max(this.h + 40, targetY));
      this.vy += ((targetY - this.y) * 30 - this.vy * 7) * dt;
      if (alive && !this.human && !this.action && this.squashT <= 0 && this.blockT <= 0) {
        var gf = Game.gap(this, enemy), tx = 0;
        if (this.retreatT > 0) tx = -this.dir * this.walk;
        else if (gf > this.desired + 8) tx = this.dir * this.walk;
        else if (gf < this.desired - 20) tx = -this.dir * this.walk * 0.6;
        this.vx += (tx - this.vx) * Math.min(1, dt * 6);
        controlled = true;
      }
    }

    // Walking toward the preferred distance (only when not stunned, attacking or in the air).
    if (!this.flies && !this.human && alive && !this.action && !this.dash && !this.slam && this.squashT <= 0 && this.blockT <= 0 && this.onGround) {
      var g = Game.gap(this, enemy), target = 0;
      if (this.pix.rigged && this.tauntT <= 0 && g > 110 && Math.random() < dt * 0.12) this.tauntT = 0.9;
      if (this.tauntT > 0) target = 0;
      else if (this.retreatT > 0) target = -this.dir * this.walk;
      else if (g > this.desired + 8) target = this.dir * this.walk;
      else if (g < this.desired - 20) target = -this.dir * this.walk * 0.6;
      var p = this.spec.personality;
      if (p === "chaotic" && Math.random() < dt * 1.5) this.retreatT = 0.4;
      if ((p === "tricky" ? 0.8 : 0.12) * dt > Math.random()) { this.vy = -320; this.onGround = false; }
      this.vx += (target - this.vx) * Math.min(1, dt * 10);
      controlled = true;
    }

    // Dash: hits once on contact.
    if (this.dash) {
      if (this.dash.special) Game.Specials.updateSuper(this, enemy, arena, dt);
      this.dash.t -= dt;
      if (!this.dash.hit && Game.gap(this, enemy) <= 2 && Math.abs(this.y - enemy.y) < Math.max(this.h, enemy.h) * 0.7) {
        this.dash.hit = true;
        Game.hit(this, enemy, this.dash.move.damage, this.dash.move.knockback, arena);
        this.vx *= -0.3;
      }
      if (this.dash && this.dash.t <= 0) this.dash = null; // (a parry can already have stopped the charge)
    }

    // Physics (flyers ignore gravity unless knocked out or diving in a slam).
    if (!flying || this.slam) this.vy += WORLD.GRAVITY * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.flies && this.y < WORLD.FLOOR - 1) this.onGround = false;
    if (this.y >= WORLD.FLOOR) {
      if (!this.onGround && this.vy > 250) arena.dust(this.x, this.w);
      if (!this.onGround && this.vy > 150) { this.landT = 0.12; Game.Sound.land(this); }
      this.y = WORLD.FLOOR;
      this.vy = 0;
      if (!this.onGround) Game.Specials.landed(this, arena);
      if (!this.onGround && this.slam) {
        var m = this.slam;
        this.slam = null;
        Game.Moves.slam.land(this, enemy, arena, m);
      }
      this.onGround = true;
    }
    if ((this.onGround || flying) && !controlled && !this.dash) this.vx *= Math.max(0, 1 - dt * 8);
    if (this.y < this.h + 10) { this.y = this.h + 10; if (this.vy < 0) this.vy = 0; } // ceiling
    var half = this.w / 2 + 4;
    if (this.x < half) { this.x = half; this.vx = Math.abs(this.vx) * 0.3; }
    if (this.x > WORLD.W - half) { this.x = WORLD.W - half; this.vx = -Math.abs(this.vx) * 0.3; }
  };

  // Which AI-drawn pose fits what the fighter is doing right now.
  P.poseName = function () {
    var poses = this.pix.poses, want;
    if (this.hp <= 0 || this.squashT > 0) want = "hurt";
    else if (this.shieldT > 0) want = "block";
    else if (this.strikeT > 0 || this.dash || this.slam) want = this.strikePose === "idle" ? "strike" : this.strikePose;
    else if (this.action) want = this.action.move.type === "shield" ? "block" : "windup";
    else if (Math.abs(this.vx) > 10 && this.onGround) want = Math.floor(this.t * 6) % 2 ? "walk1" : "walk2";
    else want = "idle";
    return poses[want] ? want : "idle";
  };

  P.drawPosed = function (ctx) {
    var R = this.pix.R, pose = this.pix.poses[this.poseName()];
    var ko = this.hp <= 0;
    var bob = ko || this.action ? 0 : Math.sin(this.t * 4) * 1;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(Math.round(this.x - this.w / 2), WORLD.FLOOR, Math.round(this.w), 3);
    ctx.save();
    ctx.translate(Math.round(this.x), Math.round(this.y - bob));
    if (ko) ctx.rotate(-Math.PI / 2 * this.dir);
    ctx.scale(this.dir, 1);
    ctx.drawImage(this.flashT > 0 ? pose.flash : pose.img, -R / 2, -R * 94 / 96, R, R);
    ctx.restore();
    if (this.shieldT > 0) {
      ctx.strokeStyle = "rgba(140,200,255,0.6)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(this.x, this.y - this.h / 2, this.w / 2 + 6, this.h / 2 + 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  function fallEase(p) { return p < 0.7 ? (p / 0.7) * (p / 0.7) : 1 - 0.08 * Math.sin((p - 0.7) / 0.3 * Math.PI); }

  // Puppet fighters: pose the parts, then add afterimages, weapon trails, glow and the shield bubble.
  P.drawRig = function (ctx) {
    var self = this, rig = this.pix.rig, k = rig.k, pose = Game.rigPose(this);
    var fall = this.hp <= 0 ? fallEase(Math.min(1, this.koT / 0.45)) : 0;
    var lift = Math.max(0.3, 1 - (WORLD.FLOOR - this.y) / 150);
    ctx.fillStyle = "rgba(0,0,0," + (0.35 * lift) + ")";
    ctx.beginPath();
    ctx.ellipse(this.x, WORLD.FLOOR + 1, this.w / 2 * lift, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    function one(offset, alpha, flash) {
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.globalAlpha = alpha;
      ctx.translate(self.x + offset, self.y);
      if (fall) ctx.rotate(-Math.PI / 2 * self.dir * fall);
      ctx.scale(self.dir * k, k);
      ctx.translate(-48, -94);
      var mats = Game.drawRig(ctx, rig, pose, flash);
      ctx.restore();
      return mats;
    }
    if (this.dash || (this.slam && !this.onGround)) {
      for (var i = 3; i >= 1; i--) one(-this.dir * i * 10, 0.12 * (4 - i), true);
    }
    var mats = one(0, 1, this.flashT > 0);

    var tipId = rig.parts.weapon ? "weapon" : (rig.parts.appendage ? "appendage" : "head");
    var tip = Game.rigTip(rig, mats, tipId);
    this.tipWorld = tip && !fall ? { x: this.x + this.dir * (tip[0] - 48) * k, y: this.y + (tip[1] - 94) * k } : null;

    var info = this.strikeT > 0 && this.strikeStyle ? Game.rigStyleInfo(rig.bodyType, this.strikeStyle) : {};
    if (info.trail && this.tipWorld) this.trail.push({ x: this.tipWorld.x, y: this.tipWorld.y, t: this.t });
    this.trail = this.trail.filter(function (p) { return self.t - p.t < 0.14; });
    for (var j = 1; j < this.trail.length; j++) {
      var a = this.trail[j - 1], b = this.trail[j], f = j / this.trail.length;
      ctx.strokeStyle = "rgba(255,255,255," + (0.85 * f) + ")";
      ctx.lineWidth = 1 + 5 * f;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    var casting = this.action && this.action.style && Game.rigStyleInfo(rig.bodyType, this.action.style).glow;
    if (casting && this.tipWorld) {
      var r = 4 + 6 * (1 - this.action.t / this.action.total) + Math.sin(this.t * 40);
      ctx.fillStyle = "rgba(255,240,120,0.5)";
      ctx.beginPath();
      ctx.arc(this.tipWorld.x, this.tipWorld.y, r + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(this.tipWorld.x, this.tipWorld.y, r * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this.shieldT > 0) {
      ctx.strokeStyle = "rgba(140,200,255," + (0.4 + 0.2 * Math.sin(this.t * 20)) + ")";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(this.x, this.y - this.h / 2, this.w / 2 + 6, this.h / 2 + 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  P.draw = function (ctx) {
    if (this.pix.rigged) return this.drawRig(ctx);
    if (this.pix.posed) return this.drawPosed(ctx);
    var box = this.pix.box;
    var bw = box.x1 - box.x0 + 1, bh = box.y1 - box.y0 + 1;
    var ko = this.hp <= 0;
    var moving = this.onGround && Math.abs(this.vx) > 10;
    var bob = ko ? 0 : (moving ? Math.abs(Math.sin(this.t * 12)) * 3 : Math.sin(this.t * 3));
    var sq = Math.max(0, this.squashT) / 0.2;
    var lean = 0;
    if (this.action) lean = -0.15 * this.dir;
    if (this.dash) lean = 0.25 * this.dir;
    if (ko) lean = -Math.PI / 2 * this.dir;
    var mirror = (this.spec.facing === "right" ? 1 : -1) === this.dir ? 1 : -1;

    // Shadow.
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(Math.round(this.x - this.w / 2), WORLD.FLOOR, Math.round(this.w), 3);

    ctx.save();
    ctx.translate(Math.round(this.x), Math.round(this.y - bob));
    ctx.rotate(lean);
    ctx.scale((1 + sq * 0.2) * mirror, 1 - sq * 0.25);
    ctx.drawImage(this.flashT > 0 ? this.pix.flash : this.pix.sprite, box.x0, box.y0, bw, bh, -this.w / 2, -this.h, this.w, this.h);
    ctx.restore();

    if (this.shieldT > 0) {
      ctx.strokeStyle = "rgba(140,200,255,0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(this.x, this.y - this.h / 2, this.w / 2 + 8, this.h / 2 + 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  };
})();
