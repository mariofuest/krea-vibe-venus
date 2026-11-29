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
      text(ctx, f.spec.name, i === 0 ? x : x + w, y + 20, 11, PLAYER_COLORS[i], i === 0 ? "left" : "right");
      for (var r = 0; r < players[i].wins; r++) {
        ctx.fillStyle = "#ffd23f";
        ctx.fillRect(i === 0 ? x + r * 10 : x + w - 8 - r * 10, y + 30, 7, 7);
      }
    });
    text(ctx, String(Math.ceil(arena.time)), WORLD.W / 2, 16, 18, arena.time <= 5 ? "#f55" : "#fff", "center");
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
    ctx.drawImage(pix.sprite, -32, 0, 64, 64);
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
    lines.forEach(function (l, k) { text(ctx, l, x + 10, 184 + k * 13, 9, k < 3 ? "#ffd23f" : "#fff"); });
  }

  var POSE_ORDER = ["idle", "walk1", "walk2", "windup", "strike", "block", "hurt"];

  // Turns pose SVGs into images as they arrive, so the forge screen can show them.
  function thumbs(progress) {
    progress.thumbs = progress.thumbs || {};
    Object.keys(progress.poses || {}).forEach(function (k) {
      if (progress.thumbs[k] !== undefined) return;
      progress.thumbs[k] = null;
      Game.loadSvg(progress.poses[k]).then(function (img) { progress.thumbs[k] = img; });
    });
    return progress.thumbs;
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
      var tb = thumbs(pr), done = p.spec ? 7 : Object.keys(pr.poses || {}).length;
      var status, sub = "";
      if (p.spec && (!pr.claude || pr.failed)) status = "Ready! (test mode)";
      else if (p.spec) status = "Ready to fight!";
      else if (!pr.claude) status = "Waiting...";
      else if (!pr.spec) { status = "Reading your"; sub = "drawing" + ".".repeat(1 + Math.floor(t * 3) % 3); }
      else { status = "Drawing poses"; sub = done + " / 7"; }
      text(ctx, status, x + 72, 78, 10, p.spec ? "#5f5" : "#fff");
      if (sub) text(ctx, sub, x + 72, 92, 10, "#fff");
      if (pr.startedAt && !p.spec) text(ctx, Math.floor((performance.now() - pr.startedAt) / 1000) + "s", x + 72, 108, 9, "#888");
      if (pr.spec) {
        text(ctx, pr.spec.name || "", x + w / 2, 132, 12, "#ffd23f", "center");
        wrap(ctx, pr.spec.what || "", w - 16, 9).slice(0, 2).forEach(function (l, k) {
          text(ctx, l, x + w / 2, 147 + k * 11, 9, "#ccc", "center");
        });
      }
      // Pose slots: 4 on top, 3 below; each fills in when its pose arrives.
      POSE_ORDER.forEach(function (k, j) {
        var sx = x + 12 + (j < 4 ? j : j - 4 + 0.5) * 40, sy = j < 4 ? 172 : 214, img = tb[k];
        ctx.fillStyle = img ? "#2e2050" : "#1a1430";
        ctx.fillRect(sx, sy, 36, 38);
        if (img) {
          var pop = Math.min(1, (pr.popT = pr.popT || {}, pr.popT[k] = pr.popT[k] || t, (t - pr.popT[k]) * 5));
          var s = 36 * (0.6 + 0.4 * pop);
          ctx.drawImage(img, sx + 18 - s / 2, sy + 19 - s / 2, s, s);
        } else if (pr.spec) {
          ctx.fillStyle = "#ffd23f";
          ctx.fillRect(sx + 16, sy + 17 + Math.round(Math.sin(t * 8 + j) * 3), 4, 4);
        }
      });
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
    text(ctx, "Claude is forging your fighters", cx, 280, 10, "#aaa", "center");
  }

  Game.UI = {
    PLAYER_COLORS: PLAYER_COLORS,
    forgeScreen: forgeScreen,
    text: text,
    hud: hud,
    card: card
  };
})();
