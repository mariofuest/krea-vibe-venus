// Turns a player's drawing into a small pixel-art sprite.
// Crop to the ink, scale so the figure fills the grid (feet at the bottom), and give each cell
// the most common paint colour inside it. Thin lines survive because any ink in a cell counts.

var Game = window.Game || (window.Game = {});

(function () {
  function hexToRgb(h) {
    return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
  }

  function nearest(palette, r, g, b) {
    var best = 0, bestD = Infinity;
    for (var i = 0; i < palette.length; i++) {
      var p = palette[i], d = (p[0] - r) * (p[0] - r) + (p[1] - g) * (p[1] - g) + (p[2] - b) * (p[2] - b);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  // Returns { sprite, flash, n, box, colorShare, inkCells, facing, aspect, empty }.
  Game.pixelate = function (drawing, n) {
    n = n || 32;
    var hexes = Game.Paint.COLORS;
    var palette = hexes.map(hexToRgb);
    var W = drawing.width, H = drawing.height;
    var data = drawing.getContext("2d").getImageData(0, 0, W, H).data;

    // Palette index per source pixel (-1 = no ink), plus the ink bounding box.
    var idx = new Int8Array(W * H).fill(-1);
    var x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var o = (y * W + x) * 4;
        if (data[o + 3] < 128) continue;
        idx[y * W + x] = nearest(palette, data[o], data[o + 1], data[o + 2]);
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }

    var grid = new Int8Array(n * n).fill(-1);
    var empty = x1 < 0;
    var aspect = 1;
    if (!empty) {
      var bw = x1 - x0 + 1, bh = y1 - y0 + 1;
      aspect = bw / bh;
      var s = Math.max(bw, bh), cell = s / n;
      var sx = (x0 + x1) / 2 - s / 2; // centred horizontally
      var sy = y1 + 1 - s;            // feet on the bottom row
      for (var j = 0; j < n; j++) {
        for (var i = 0; i < n; i++) {
          var counts = {}, bestC = -1, bestN = 0;
          var ya = Math.floor(sy + j * cell), yb = Math.floor(sy + (j + 1) * cell);
          var xa = Math.floor(sx + i * cell), xb = Math.floor(sx + (i + 1) * cell);
          for (var yy = Math.max(0, ya); yy < Math.min(H, Math.max(yb, ya + 1)); yy++) {
            for (var xx = Math.max(0, xa); xx < Math.min(W, Math.max(xb, xa + 1)); xx++) {
              var c = idx[yy * W + xx];
              if (c < 0) continue;
              counts[c] = (counts[c] || 0) + 1;
              if (counts[c] > bestN) { bestN = counts[c]; bestC = c; }
            }
          }
          grid[j * n + i] = bestC;
        }
      }
    } else {
      // Nothing drawn: a sad little grey block person.
      for (var k = 0; k < n * n; k++) {
        var gx = k % n, gy = Math.floor(k / n);
        if (gx >= 12 && gx < 20 && gy >= 8) grid[k] = 6;
      }
    }

    // Build the sprite, a white "hit flash" copy, and some shape facts for test mode.
    var sprite = document.createElement("canvas");
    var flash = document.createElement("canvas");
    sprite.width = flash.width = n;
    sprite.height = flash.height = n;
    var sc = sprite.getContext("2d"), fc = flash.getContext("2d");
    var box = { x0: n, x1: -1, y0: n, y1: -1 };
    var colorCount = {}, inkCells = 0, colCount = new Array(n).fill(0);
    fc.fillStyle = "#fff";
    for (var q = 0; q < n * n; q++) {
      var ci = grid[q];
      if (ci < 0) continue;
      var px = q % n, py = Math.floor(q / n);
      sc.fillStyle = hexes[ci];
      sc.fillRect(px, py, 1, 1);
      fc.fillRect(px, py, 1, 1);
      colorCount[hexes[ci]] = (colorCount[hexes[ci]] || 0) + 1;
      colCount[px]++;
      inkCells++;
      if (px < box.x0) box.x0 = px;
      if (px > box.x1) box.x1 = px;
      if (py < box.y0) box.y0 = py;
      if (py > box.y1) box.y1 = py;
    }
    var colorShare = {};
    Object.keys(colorCount).forEach(function (h) { colorShare[h] = colorCount[h] / inkCells; });

    // Facing guess: the body is the column with the most ink; the longer side sticking out is the front.
    var torso = 0;
    for (var t = 0; t < n; t++) if (colCount[t] > colCount[torso]) torso = t;
    var facing = (box.x1 - torso) >= (torso - box.x0) ? "right" : "left";

    return {
      sprite: sprite, flash: flash, n: n, box: box, colorShare: colorShare,
      inkCells: inkCells, facing: facing, aspect: aspect, empty: empty
    };
  };
})();
