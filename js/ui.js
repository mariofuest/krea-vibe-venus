// Text, health bars and the in-between screens (title, intro cards, results).

var Game = window.Game || (window.Game = {});

(function () {
  var WORLD = Game.WORLD;
  var PLAYER_COLORS = ["#4fc3ff", "#ff6b6b"];

  function text(ctx, str, x, y, size, color, align) {
    ctx.font = "bold " + size + "px 'Courier New', monospace";
    ctx.textAlign = align || "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#000";
    ctx.fillText(str, x - 1, y);
    ctx.fillText(str, x + 1, y);
    ctx.fillText(str, x, y - 1);
    ctx.fillText(str, x, y + 1);
    ctx.fillText(str, x + 1, y + 1);
    ctx.fillStyle = color || "#fff";
    ctx.fillText(str, x, y);
  }

  // Splits text into lines that fit `width` pixels.
  function wrap(ctx, str, width, size) {
    ctx.font = "bold " + size + "px 'Courier New', monospace";
    var words = str.split(" "), lines = [], line = "";
    words.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > width && line) { lines.push(line); line = w; } else line = test;
    });
    if (line) lines.push(line);
    return lines;
  }

  function hud(ctx, arena, players) {
    arena.fighters.forEach(function (f, i) {
      var w = 160, x = i === 0 ? 10 : WORLD.W - 10 - w, y = 10;
      ctx.fillStyle = "#000";
      ctx.fillRect(x - 2, y - 2, w + 4, 12);
      ctx.fillStyle = "#552";
      ctx.fillRect(x, y, w, 8);
      var fill = Math.round(w * f.hp / f.maxHp);
      // Recent damage shows as a white chunk that drains away.
      f.chipHp = f.chipHp === undefined ? f.hp : Math.max(f.hp, f.chipHp - f.maxHp * 0.006);
      var chip = Math.round(w * f.chipHp / f.maxHp);
      ctx.fillStyle = "#fff";
      ctx.fillRect(i === 0 ? x : x + w - chip, y, chip, 8);
      ctx.fillStyle = f.hp / f.maxHp > 0.3 ? "#5f5" : "#f55";
      ctx.fillRect(i === 0 ? x : x + w - fill, y, fill, 8);
      // Super meter: fills from hits; flashes when the super is ready.
      var mw = 100, mx = i === 0 ? x : x + w - mw, full = f.meter >= Game.Specials.METER_MAX;
      ctx.fillStyle = "#000";
      ctx.fillRect(mx - 1, y + 10, mw + 2, 6);
      var mf = Math.round(mw * Math.min(1, f.meter / Game.Specials.METER_MAX));
      ctx.fillStyle = full ? (Math.floor(performance.now() / 120) % 2 ? "#fff" : "#ffd23f") : "#3a8cff";
      ctx.fillRect(i === 0 ? mx : mx + mw - mf, y + 11, mf, 4);
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      for (var q = 1; q < 4; q++) ctx.fillRect(mx + q * mw / 4, y + 11, 1, 4);
      if (full) text(ctx, "SUPER!", i === 0 ? mx + mw + 4 : mx - 4, y + 13, 8, "#ffd23f", i === 0 ? "left" : "right");
      text(ctx, f.spec.name, i === 0 ? x : x + w, y + 26, 11, PLAYER_COLORS[i], i === 0 ? "left" : "right");
      if (f.rageT > 0 && Math.floor(performance.now() / 200) % 2) text(ctx, "RAGE!", i === 0 ? x + 40 : x + w - 40, y + 39, 9, "#ff4040", "center");
      for (var r = 0; r < players[i].wins; r++) {
        ctx.fillStyle = "#ffd23f";
        ctx.fillRect(i === 0 ? x + r * 10 : x + w - 8 - r * 10, y + 36, 7, 7);
      }
    });
    text(ctx, String(Math.ceil(arena.time)), WORLD.W / 2, 16, 18, arena.time <= 5 ? "#f55" : "#fff", "center");
    if (players[0] && players[0].label === "YOU") text(ctx, ("000000" + Game.Score.run).slice(-7), WORLD.W / 2, 34, 9, "#fff", "center");
  }

  // Big sprite + name + stats + moves for one player, used on the intro screen.
  function card(ctx, player, x, i) {
    var spec = player.spec, pix = player.pix, w = 180;
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(x, 40, w, 230);
    ctx.strokeStyle = PLAYER_COLORS[i];
    ctx.strokeRect(x + 0.5, 40.5, w - 1, 229);
    text(ctx, player.label, x + w / 2, 52, 10, PLAYER_COLORS[i], "center");
    ctx.save();
    var mirror = spec.facing === (i === 0 ? "right" : "left") ? 1 : -1;
    ctx.translate(x + w / 2, 62);
    ctx.scale(mirror, 1);
    preview(ctx, pix, 0, 66, 68, performance.now() / 1000 + i, "idle");
    ctx.restore();
    text(ctx, spec.name, x + w / 2, 138, 12, "#fff", "center");
    wrap(ctx, "\"" + spec.taunt + "\"", w - 16, 9).slice(0, 2).forEach(function (l, k) {
      text(ctx, l, x + w / 2, 154 + k * 11, 9, "#ccc", "center");
    });
    var s = spec.stats;
    var lines = [
      "HP " + Math.round(player.bonus * s.health) + "  SPD " + Math.round(s.speed),
      "WGT " + Math.round(s.weight) + "  DEF " + Math.round(s.defense),
      spec.personality.toUpperCase()
    ];
    spec.moves.forEach(function (m) { lines.push("> " + m.name + " (" + m.type + ")"); });
    lines.push("* SUPER: " + Game.Specials.superFor(spec).name);
    lines.forEach(function (l, k) { text(ctx, l, x + 10, 184 + k * 12, 9, k < 3 || k === lines.length - 1 ? "#ffd23f" : "#fff"); });
  }

  // The forge screen: both players' drawings, what Claude made of them, and poses popping in one by one.
  function forgeScreen(ctx, players, t) {
    var cx = WORLD.W / 2;
    text(ctx, "THE FORGE", cx, 22, 22, "#ffd23f", "center");
    players.forEach(function (p, i) {
      var x = i === 0 ? 10 : WORLD.W - 190, w = 180, pr = p.progress || {};
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillRect(x, 40, w, 220);
      ctx.strokeStyle = PLAYER_COLORS[i];
      ctx.strokeRect(x + 0.5, 40.5, w - 1, 219);
      text(ctx, p.label, x + w / 2, 52, 10, PLAYER_COLORS[i], "center");
      if (p.drawing) {
        ctx.fillStyle = "#fff";
        ctx.fillRect(x + 10, 62, 56, 56);
        ctx.drawImage(p.drawing, x + 10, 62, 56, 56);
      }
      var status, sub = "";
      if (p.ai) status = "Your first";
      else if (p.spec && (!pr.claude || pr.failed)) status = "Ready! (test mode)";
      else if (p.spec) status = "Ready to fight!";
      else if (!pr.claude) status = "Waiting...";
      else { status = "Forging"; sub = "your fighter" + ".".repeat(1 + Math.floor(t * 3) % 3); }
      if (p.ai) sub = "opponent";
      text(ctx, status, x + 72, 78, 10, p.ai ? "#ff6b6b" : (p.spec ? "#5f5" : "#fff"));
      if (sub) text(ctx, sub, x + 72, 92, 10, "#fff");
      if (pr.startedAt && !p.spec) text(ctx, Math.floor((performance.now() - pr.startedAt) / 1000) + "s", x + 72, 108, 9, "#888");
      if (p.spec) {
        text(ctx, p.spec.name, x + w / 2, 132, 12, "#ffd23f", "center");
        wrap(ctx, p.spec.what || "", w - 16, 9).slice(0, 2).forEach(function (l, k) {
          text(ctx, l, x + w / 2, 147 + k * 11, 9, "#ccc", "center");
        });
      }
      // The finished fighter shows off; until then, sparks fly in its spot.
      if (p.spec && p.pix.rigged) {
        ctx.save();
        ctx.translate(x + w / 2, 0);
        if (i === 1) ctx.scale(-1, 1);
        Game.drawRigPreview(ctx, p.pix, 0, 254, 92, t + i, Math.floor(t / 2.5) % 2 ? "won" : "taunt");
        ctx.restore();
      } else if (p.spec) {
        ctx.drawImage(p.pix.sprite, x + w / 2 - 40, 172, 80, 80);
      } else {
        for (var k = 0; k < 6; k++) {
          ctx.fillStyle = k % 2 ? "#ffd23f" : "#ff8030";
          ctx.fillRect(x + w / 2 + Math.round(Math.cos(t * 3 + k) * 30), 214 + Math.round(Math.sin(t * 5 + k * 2) * 22), 3, 3);
        }
      }
    });
    // A hammer striking sparks off an anvil in the middle.
    var hit = (t * 1.5) % 1 < 0.15;
    ctx.fillStyle = "#555";
    ctx.fillRect(cx - 16, 160, 32, 10);
    ctx.fillRect(cx - 8, 170, 16, 14);
    ctx.fillRect(cx - 14, 184, 28, 6);
    ctx.save();
    ctx.translate(cx + 14, 150);
    ctx.rotate(hit ? 0.3 : -0.9);
    ctx.fillStyle = "#8a5020";
    ctx.fillRect(-2, -26, 4, 26);
    ctx.fillStyle = "#a0a0b0";
    ctx.fillRect(-8, -32, 16, 9);
    ctx.restore();
    if (hit) {
      for (var k = 0; k < 8; k++) {
        ctx.fillStyle = k % 2 ? "#ffd23f" : "#ff8030";
        ctx.fillRect(cx + Math.round(Math.cos(k) * 18 * ((t * 10) % 1.5)), 156 - Math.round(Math.abs(Math.sin(k * 3)) * 16), 2, 2);
      }
    }

  }

  // A fighter showing off: puppets animate, other fighters show their still sprite.
  function preview(ctx, pix, x, feetY, height, t, mood) {
    if (pix.rigged) Game.drawRigPreview(ctx, pix, x, feetY, height, t, mood);
    else ctx.drawImage(pix.sprite, x - height / 2, feetY - height, height, height);
  }

  // The ladder: all opponents in a 6x2 grid, beaten ones crossed out, the next one blinking.
  function ladder(ctx, roster, stage, t) {
    text(ctx, "THE LADDER", WORLD.W / 2, 20, 20, "#ffd23f", "center");
    text(ctx, "Stage " + (stage + 1) + " of " + roster.length, WORLD.W / 2, 40, 11, "#fff", "center");
    roster.forEach(function (o, i) {
      var col = i % 6, row = Math.floor(i / 6), x = 12 + col * 63, y = 56 + row * 112, cur = i === stage;
      ctx.fillStyle = cur ? "rgba(255,210,63,0.25)" : "rgba(0,0,0,0.45)";
      ctx.fillRect(x, y, 59, 104);
      ctx.strokeStyle = cur && Math.floor(t * 3) % 2 === 0 ? "#ffd23f" : (i < stage ? "#5f5" : "#555");
      ctx.strokeRect(x + 0.5, y + 0.5, 58, 103);
      text(ctx, String(i + 1), x + 6, y + 9, 9, "#aaa");
      ctx.save();
      ctx.translate(x + 29, 0);
      ctx.scale(-1, 1);
      if (i < stage) ctx.globalAlpha = 0.35;
      preview(ctx, o.pix, 0, y + 80, Math.min(64, 40 * Math.sqrt(o.spec.size)), cur ? t : 0, cur ? "taunt" : "idle");
      ctx.restore();
      wrap(ctx, o.spec.name, 56, 7).slice(0, 2).forEach(function (l, k) { text(ctx, l, x + 29, y + 88 + k * 8, 7, cur ? "#ffd23f" : "#ddd", "center"); });
      if (i < stage) text(ctx, "X", x + 29, y + 44, 30, "#5f5", "center");
    });
  }

  // During a fight: the player's moves with their keys and a cooldown bar.
  function moveKeys(ctx, f) {
    var keys = ["A", "S", "D"], w = 96, y = WORLD.H - 22;
    // The super: F, lights up when the meter is full.
    var sx = 8 + 3 * (w + 4), sw = WORLD.W - 8 - sx, sready = f.meter >= Game.Specials.METER_MAX;
    ctx.fillStyle = sready ? (Math.floor(performance.now() / 150) % 2 ? "rgba(255,210,63,0.5)" : "rgba(255,120,40,0.5)") : "rgba(0,0,0,0.6)";
    ctx.fillRect(sx, y, sw, 16);
    ctx.fillStyle = sready ? "#ffd23f" : "#666";
    ctx.fillRect(sx + 2, y + 2, 12, 12);
    text(ctx, "F", sx + 8, y + 8, 9, "#000", "center");
    text(ctx, "SUPER", sx + 18, y + 8, 8, sready ? "#fff" : "#888");
    f.spec.moves.forEach(function (m, i) {
      var x = 8 + i * (w + 4), ready = f.cool[i] <= 0;
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(x, y, w, 16);
      if (!ready) {
        ctx.fillStyle = "rgba(255,255,255,0.15)";
        ctx.fillRect(x, y, w * (1 - Math.max(0, f.cool[i]) / m.cooldown), 16);
      }
      ctx.fillStyle = ready ? "#ffd23f" : "#666";
      ctx.fillRect(x + 2, y + 2, 12, 12);
      text(ctx, keys[i], x + 8, y + 8, 9, "#000", "center");
      text(ctx, m.name.slice(0, 13), x + 18, y + 8, 8, ready ? "#fff" : "#888");
    });
  }

  Game.UI = {
    PLAYER_COLORS: PLAYER_COLORS,
    preview: preview,
    ladder: ladder,
    moveKeys: moveKeys,
    forgeScreen: forgeScreen,
    text: text,
    hud: hud,
    card: card
  };
})();
