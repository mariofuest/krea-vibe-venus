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

  Game.UI = {
    PLAYER_COLORS: PLAYER_COLORS,
    text: text,
    hud: hud,
    card: card
  };
})();
