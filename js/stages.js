// The arenas: one pixel-art stage per ladder opponent (by roster id), plus the old night city as default.
//   Game.Stages.name(id)                -> the stage's name for the intro screen
//   Game.Stages.background(id)         -> a 400x300 canvas (drawn once, then cached)
//   Game.Stages.fx(ctx, id, t, layer)  -> moving details; layer "back" (behind the fighters) or "front"

var Game = window.Game || (window.Game = {});

(function () {
  var W = 400, H = 300, FLOOR = 268;
  var cache = {};

  // ---- Small drawing helpers (everything in chunky rectangles for the pixel look) ----

  function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s % 10000) / 10000; }; }
  function bands(g, colors, top, bottom) {
    var h = (bottom - top) / colors.length;
    colors.forEach(function (c, i) { g.fillStyle = c; g.fillRect(0, Math.round(top + i * h), W, Math.ceil(h) + 1); });
  }
  function rect(g, c, x, y, w, h) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function disc(g, c, x, y, r) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  function poly(g, c, pts) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.closePath();
    g.fill();
  }
  // A wavy ridge (hills, mountains) filled down to the floor.
  function ridge(g, c, base, amp, freq, seed, jag) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(0, FLOOR);
    for (var x = 0; x <= W; x += 4) {
      var y = base - amp * (0.5 + 0.5 * Math.sin(x * freq + seed)) - (jag ? amp * 0.4 * Math.abs(Math.sin(x * freq * 3.7 + seed * 2)) : 0);
      g.lineTo(x, Math.round(y));
    }
    g.lineTo(W, FLOOR);
    g.closePath();
    g.fill();
  }
  function pine(g, c, x, base, h, snow) {
    rect(g, "#2a1a10", x - 1, base - h * 0.2, 3, h * 0.2);
    for (var i = 0; i < 3; i++) {
      var w = h * (0.45 - i * 0.1), y = base - h * 0.15 - i * h * 0.27;
      poly(g, c, [x - w, y, x + w, y, x, y - h * 0.4]);
      if (snow) poly(g, snow, [x - w * 0.4, y - h * 0.24, x + w * 0.4, y - h * 0.24, x, y - h * 0.4]);
    }
  }
  function floorTiles(g, top, base, line, light, step) {
    rect(g, base, 0, top, W, H - top);
    g.fillStyle = line;
    for (var x = 0; x < W; x += step) g.fillRect(x, top, 1, H - top);
    g.fillRect(0, top + 14, W, 1);
    rect(g, light, 0, top, W, 2);
  }
  function stars(g, n, maxY, seed) {
    var r = rnd(seed);
    for (var i = 0; i < n; i++) rect(g, r() < 0.2 ? "#ffe8a0" : "#fff", r() * W, r() * maxY, 1, 1);
  }

  // ---- The stages ----

  var STAGES = {
    city: {
      name: "Neon Alley",
      build: function (g) {
        bands(g, ["#1a1430", "#241a40", "#2e2050", "#3a2860", "#4a3070"], 0, 200);
        rect(g, "#4a3070", 0, 200, W, 70);
        stars(g, 40, 120, 3);
        rect(g, "#f4e8c0", 320, 30, 24, 24);
        rect(g, "#1a1430", 332, 30, 12, 8);
        var x = 0, k = 7;
        while (x < W) {
          var bw = 20 + (k * 13) % 30, bh = 40 + (k * 29) % 70;
          rect(g, "#140f26", x, FLOOR - bh, bw, bh);
          g.fillStyle = "#f0d02055";
          for (var wy = FLOOR - bh + 6; wy < FLOOR - 8; wy += 10)
            for (var wx = x + 4; wx < x + bw - 4; wx += 8) if ((wx + wy + k) % 3 === 0) g.fillRect(wx, wy, 3, 4);
          x += bw + 2;
          k++;
        }
        floorTiles(g, FLOOR, "#5a3a2a", "#3e2618", "#8a5a3a", 16);
      }
    },

    slime: {
      name: "Gloopy Swamp",
      build: function (g) {
        bands(g, ["#16241c", "#1c2e22", "#223a28", "#2a462e", "#335436"], 0, 220);
        disc(g, "#c8e070", 90, 60, 18);
        disc(g, "#223a28", 98, 54, 16);
        ridge(g, "#1a2a1e", 215, 30, 0.02, 1);
        var r = rnd(11);
        for (var i = 0; i < 6; i++) {
          // Dead, twisted trees.
          var x = 20 + i * 70 + r() * 20, h = 70 + r() * 50;
          rect(g, "#0f1a12", x, FLOOR - h, 6, h);
          rect(g, "#0f1a12", x - 14, FLOOR - h * 0.7, 16, 3);
          rect(g, "#0f1a12", x + 4, FLOOR - h * 0.85, 18, 3);
          rect(g, "#0f1a12", x - 14, FLOOR - h * 0.7 - 8, 3, 9);
          rect(g, "#0f1a12", x + 19, FLOOR - h * 0.85 - 10, 3, 11);
        }
        rect(g, "#2c4a3c", 0, 236, W, 32);
        for (i = 0; i < 12; i++) rect(g, "#4a7058", r() * W, 240 + r() * 24, 10 + r() * 16, 1);
        for (i = 0; i < 5; i++) { var lx = r() * W, ly = 244 + r() * 18; rect(g, "#3d8a3a", lx, ly, 10, 3); rect(g, "#2c4a3c", lx + 4, ly, 2, 2); }
        floorTiles(g, FLOOR, "#4a3a22", "#3a2c18", "#6a5a32", 23);
        for (i = 0; i < 20; i++) rect(g, "#3d6a2a", r() * W, FLOOR - 4, 2, 4 + r() * 4);
      },
      fx: function (ctx, t, layer) {
        if (layer !== "back") return;
        for (var i = 0; i < 7; i++) {
          var p = (t * 0.4 + i * 0.37) % 1, x = (i * 61 + 23) % W, y = 262 - p * 24;
          ctx.strokeStyle = "rgba(170,230,150," + (1 - p) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x, y, 1 + p * 3, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (var k = 0; k < 10; k++) {
          var a = t * 0.6 + k * 1.7, fx = (k * 41 + Math.sin(a) * 30 + 400) % W, fy = 120 + (k * 23) % 90 + Math.cos(a * 1.3) * 10;
          if (Math.sin(t * 3 + k) > 0) rect(ctx, "#d8ff70", fx, fy, 2, 2);
        }
      }
    },

    bee: {
      name: "Buzzing Meadow",
      build: function (g) {
        bands(g, ["#5aa8f0", "#68b4f4", "#78c0f6", "#8acbf8", "#9fd8fa"], 0, 200);
        disc(g, "#fff4a0", 330, 50, 22);
        disc(g, "#ffe860", 330, 50, 17);
        ridge(g, "#6cc060", 215, 30, 0.012, 0.5);
        ridge(g, "#4ca844", 240, 26, 0.018, 2);
        var r = rnd(5), colors = ["#ff6fa0", "#ffd23f", "#ff8a3d", "#c080ff", "#fff"];
        for (var i = 0; i < 9; i++) {
          // Giant flowers.
          var x = 15 + i * 45 + r() * 10, h = 40 + r() * 50, c = colors[i % colors.length];
          rect(g, "#2f8a2c", x, FLOOR - h, 3, h);
          rect(g, "#2f8a2c", x - 7, FLOOR - h * 0.5, 7, 3);
          for (var p = 0; p < 6; p++) disc(g, c, x + 1 + Math.cos(p) * 7, FLOOR - h + Math.sin(p) * 7, 5);
          disc(g, "#8a5020", x + 1, FLOOR - h, 4);
        }
        // A beehive hanging from a branch.
        rect(g, "#5a3a1a", 0, 36, 70, 5);
        for (var b = 0; b < 5; b++) rect(g, b % 2 ? "#e0a020" : "#f0c040", 40 - (8 - Math.abs(b - 2) * 2), 41 + b * 8, 2 * (8 - Math.abs(b - 2) * 2) + 4, 8);
        rect(g, "#3a2410", 42, 66, 6, 5);
        floorTiles(g, FLOOR, "#4caa3c", "#3c8a30", "#7ad060", 400);
        for (i = 0; i < 60; i++) rect(g, r() < 0.5 ? "#3c8a30" : "#6ac850", r() * W, FLOOR + 3 + r() * 28, 2, 3);
      },
      fx: function (ctx, t, layer) {
        if (layer === "back") {
          for (var i = 0; i < 4; i++) {
            var x = ((i * 120 + t * (6 + i * 2)) % 520) - 60, y = 25 + i * 22;
            rect(ctx, "#fff", x, y, 40, 8);
            rect(ctx, "#fff", x + 8, y - 6, 22, 8);
            rect(ctx, "#e4f2ff", x, y + 6, 40, 2);
          }
        } else {
          for (var k = 0; k < 8; k++) {
            var px = (k * 53 + t * 25) % W, py = (k * 37 + t * 18 + Math.sin(t + k) * 10) % FLOOR;
            rect(ctx, k % 2 ? "#ff9ac0" : "#fff", px, py, 2, 2);
          }
        }
      }
    },

    wolf: {
      name: "Howling Pines",
      build: function (g) {
        bands(g, ["#0a0f24", "#0f1630", "#141e3c", "#1a2648", "#203054"], 0, 230);
        stars(g, 70, 160, 9);
        disc(g, "#fff8dc", 290, 70, 34);
        disc(g, "#e8e0c0", 280, 62, 6);
        disc(g, "#e8e0c0", 302, 82, 8);
        disc(g, "#e8e0c0", 296, 56, 4);
        var r = rnd(17), i;
        for (i = 0; i < 14; i++) pine(g, "#101a2a", i * 30 + r() * 10, 240, 70 + r() * 40);
        for (i = 0; i < 9; i++) pine(g, "#0a1018", i * 48 + r() * 16, FLOOR, 90 + r() * 60);
        floorTiles(g, FLOOR, "#2a3426", "#1e281c", "#3c4a34", 400);
        for (i = 0; i < 40; i++) rect(g, "#3c5034", r() * W, FLOOR + 2 + r() * 28, 3, 2);
      },
      fx: function (ctx, t, layer) {
        if (layer === "back") {
          for (var k = 0; k < 12; k++) {
            var a = t * 0.5 + k * 2.3, x = (k * 37 + Math.sin(a) * 25 + 400) % W, y = 150 + (k * 29) % 100 + Math.cos(a) * 8;
            if (Math.sin(t * 2.5 + k * 1.3) > 0.2) rect(ctx, "#f0ff90", x, y, 2, 2);
          }
        } else {
          for (var i = 0; i < 5; i++) {
            ctx.fillStyle = "rgba(180,200,230,0.07)";
            ctx.fillRect(((i * 110 + t * 12) % 560) - 80, 240 + (i % 3) * 8, 120, 10);
          }
        }
      }
    },

    swordfighter: {
      name: "Castle Courtyard",
      build: function (g) {
        bands(g, ["#7aa4d4", "#86b0dc", "#94bce2", "#a4c8e8", "#b4d4ee"], 0, 170);
        // Back wall with towers and battlements.
        rect(g, "#8a8a9a", 0, 120, W, FLOOR - 120);
        for (var x = 0; x < W; x += 20) rect(g, "#8a8a9a", x, 110, 12, 10);
        [[30, 60], [330, 50]].forEach(function (tw) {
          rect(g, "#7a7a8a", tw[0], tw[1], 44, FLOOR - tw[1]);
          for (var bx = tw[0]; bx < tw[0] + 44; bx += 12) rect(g, "#7a7a8a", bx, tw[1] - 10, 8, 10);
          rect(g, "#2a2a38", tw[0] + 18, tw[1] + 20, 8, 14);
        });
        g.fillStyle = "#6e6e80";
        for (var y = 124; y < FLOOR; y += 10) for (x = (y / 10) % 2 ? 0 : 10; x < W; x += 20) g.fillRect(x, y, 1, 10);
        for (y = 130; y < FLOOR; y += 10) g.fillRect(0, y, W, 1);
        // The gate.
        rect(g, "#3a2a1a", 170, 170, 60, FLOOR - 170);
        disc(g, "#3a2a1a", 200, 172, 30);
        g.fillStyle = "#2a1a0e";
        for (x = 174; x < 230; x += 8) g.fillRect(x, 150, 2, FLOOR - 150);
        // Torch holders.
        rect(g, "#4a3a2a", 120, 180, 4, 14);
        rect(g, "#4a3a2a", 276, 180, 4, 14);
        floorTiles(g, FLOOR, "#9a8a72", "#7a6a52", "#bcae94", 24);
      },
      fx: function (ctx, t, layer) {
        if (layer !== "back") return;
        // Waving banners.
        [[52, 140, "#c02828"], [100, 140, "#2848c0"], [300, 140, "#c02828"], [348, 140, "#2848c0"]].forEach(function (b, i) {
          rect(ctx, "#4a3a2a", b[0] - 1, b[1] - 4, 2, 4);
          for (var s = 0; s < 8; s++) {
            var wob = Math.round(Math.sin(t * 4 + s * 0.6 + i) * 2 * s / 8);
            rect(ctx, b[2], b[0] - 8 + wob, b[1] + s * 5, 16, 5);
          }
          rect(ctx, "#ffd23f", b[0] - 3 + Math.round(Math.sin(t * 4 + 2 + i) * 1.5), b[1] + 12, 6, 6);
        });
        // Flickering torch flames.
        [122, 278].forEach(function (x, i) {
          var f = Math.sin(t * 20 + i * 3) * 2;
          rect(ctx, "#ff8030", x - 3, 170 - f, 8, 10 + f);
          rect(ctx, "#ffd23f", x - 1, 174 - f, 4, 6 + f);
        });
      }
    },

    archer: {
      name: "Outlaw Greenwood",
      build: function (g) {
        bands(g, ["#3a6a2a", "#447a30", "#508a36", "#5c983c", "#68a444"], 0, FLOOR);
        var r = rnd(23), i;
        // Canopy blobs at the top.
        for (i = 0; i < 26; i++) disc(g, i % 2 ? "#2a5020" : "#345e26", r() * W, r() * 60, 20 + r() * 20);
        // Back and front tree trunks.
        for (i = 0; i < 8; i++) rect(g, "#4a3a24", i * 52 + r() * 20, 40, 10 + r() * 6, FLOOR - 40);
        for (i = 0; i < 4; i++) {
          var x = i * 110 + 10 + r() * 30;
          rect(g, "#5a3e22", x, 20, 22, FLOOR - 20);
          rect(g, "#4a3018", x + 4, 60, 3, 120);
          rect(g, "#6a4a2a", x + 14, 30, 3, 200);
        }
        // An archery target on a tree.
        disc(g, "#fff", 340, 170, 16);
        disc(g, "#d03030", 340, 170, 12);
        disc(g, "#fff", 340, 170, 8);
        disc(g, "#d03030", 340, 170, 4);
        rect(g, "#6a4a2a", 344, 168, 14, 2);
        floorTiles(g, FLOOR, "#5a4a2a", "#4a3a20", "#7a6a3a", 400);
        for (i = 0; i < 40; i++) rect(g, r() < 0.5 ? "#4a7a2a" : "#8a6a3a", r() * W, FLOOR + 2 + r() * 28, 3, 2);
      },
      fx: function (ctx, t, layer) {
        if (layer === "back") {
          // Sunbeams.
          ctx.fillStyle = "rgba(255,240,160," + (0.08 + 0.03 * Math.sin(t)) + ")";
          [60, 200, 300].forEach(function (x) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 30, 0); ctx.lineTo(x + 90, FLOOR); ctx.lineTo(x + 50, FLOOR); ctx.fill(); });
        } else {
          for (var k = 0; k < 9; k++) {
            var p = (t * 0.12 + k * 0.111) % 1, x = (k * 47 + Math.sin(t * 2 + k) * 14) % W, y = p * FLOOR;
            rect(ctx, k % 3 ? "#c8a030" : "#80b040", x, y, 3, 2);
          }
        }
      }
    },

    pirate: {
      name: "Deck of the Rusty Gull",
      build: function (g) {
        bands(g, ["#3a2a5a", "#6a3a6a", "#b05a6a", "#e88a5a", "#f8b860"], 0, 190);
        disc(g, "#ffe080", 200, 192, 30);
        rect(g, "#2a4a7a", 0, 190, W, 50);
        // Mast, sail and ropes.
        rect(g, "#5a3a1e", 60, 0, 10, 230);
        rect(g, "#5a3a1e", 20, 40, 90, 5);
        poly(g, "#eadcc0", [24, 46, 106, 46, 112, 150, 18, 150]);
        poly(g, "#d4c4a0", [65, 46, 106, 46, 112, 150, 65, 150]);
        g.strokeStyle = "#3a2a18";
        g.lineWidth = 1;
        g.beginPath(); g.moveTo(65, 0); g.lineTo(0, 230); g.moveTo(65, 0); g.lineTo(150, 230); g.stroke();
        // Railing.
        rect(g, "#6a421e", 0, 222, W, 6);
        for (var x = 0; x < W; x += 18) rect(g, "#5a3618", x, 228, 5, 40);
        rect(g, "#4a2a12", 0, 228, W, 2);
        // Barrels.
        [300, 330].forEach(function (bx) { rect(g, "#7a4a22", bx, 236, 24, 32); rect(g, "#3a2a1a", bx, 242, 24, 3); rect(g, "#3a2a1a", bx, 258, 24, 3); });
        // Deck planks.
        rect(g, "#8a5a2e", 0, FLOOR, W, H - FLOOR);
        g.fillStyle = "#6a4220";
        for (var y = FLOOR + 7; y < H; y += 8) g.fillRect(0, y, W, 1);
        for (var k = 0; k < 20; k++) g.fillRect((k * 53) % W, FLOOR + (k % 4) * 8, 1, 8);
        rect(g, "#aa7a40", 0, FLOOR, W, 2);
      },
      fx: function (ctx, t, layer) {
        if (layer !== "back") return;
        for (var row = 0; row < 4; row++) {
          var y = 196 + row * 7, off = (t * (10 + row * 6)) % 24;
          for (var x = -24; x < W; x += 24) rect(ctx, row % 2 ? "#5a8ac0" : "#7aaad8", x + (row % 2 ? off : -off), y, 10, 1);
        }
        for (var k = 0; k < 3; k++) {
          var gx = ((t * 20 + k * 150) % 520) - 60, gy = 60 + k * 25 + Math.sin(t * 2 + k) * 6, flap = Math.sin(t * 8 + k) > 0 ? -2 : 1;
          rect(ctx, "#fff", gx, gy, 3, 1);
          rect(ctx, "#fff", gx - 4, gy + flap, 4, 1);
          rect(ctx, "#fff", gx + 3, gy + flap, 4, 1);
        }
      }
    },

    ninja: {
      name: "Moonlit Rooftops",
      build: function (g) {
        bands(g, ["#120c24", "#1c1232", "#281840", "#341e4c", "#40245a"], 0, 230);
        stars(g, 50, 140, 31);
        disc(g, "#f8ecd0", 80, 60, 24);
        disc(g, "#1c1232", 92, 54, 22);
        // Pagodas in the distance.
        [[250, 150, 60], [340, 170, 46], [150, 190, 40]].forEach(function (p) {
          for (var i = 0; i < 3; i++) {
            var w = p[2] - i * 12, y = p[1] + i * -24;
            poly(g, "#0e0a1a", [p[0] - w, y + 22, p[0] + w, y + 22, p[0] + w * 0.6, y + 10, p[0] - w * 0.6, y + 10]);
            rect(g, "#0e0a1a", p[0] - w * 0.4, y + 22, w * 0.8, 10);
          }
          rect(g, "#0e0a1a", p[0] - 1, p[1] - 80, 2, 20);
        });
        rect(g, "#0e0a1a", 0, 230, W, 40);
        // Tiled roof as the floor.
        rect(g, "#3a3448", 0, FLOOR, W, H - FLOOR);
        g.fillStyle = "#2a2438";
        for (var x = 0; x < W; x += 10) g.fillRect(x, FLOOR, 2, H - FLOOR);
        for (var y = FLOOR + 8; y < H; y += 8) g.fillRect(0, y, W, 1);
        rect(g, "#5a5070", 0, FLOOR, W, 3);
      },
      fx: function (ctx, t, layer) {
        if (layer === "back") {
          ctx.strokeStyle = "#1a1a1a";
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(0, 30); ctx.quadraticCurveTo(200, 70, 400, 30); ctx.stroke();
          for (var i = 0; i < 6; i++) {
            var x = 30 + i * 68, y = 30 + Math.sin(x / 400 * Math.PI) * 30, sway = Math.sin(t * 2 + i) * 2;
            rect(ctx, "#1a1a1a", x, y, 1, 6);
            rect(ctx, "#e03030", x - 5 + sway, y + 6, 11, 12);
            rect(ctx, "#ff9050", x - 3 + sway, y + 9, 7, 6);
            rect(ctx, "#2a1a1a", x - 5 + sway, y + 6, 11, 2);
          }
        } else {
          for (var k = 0; k < 12; k++) {
            var p = (t * 0.1 + k * 0.083) % 1, px = (k * 59 + Math.sin(t * 1.5 + k) * 20 + p * 80) % W;
            rect(ctx, "#ffb0d0", px, p * FLOOR, 2, 2);
          }
        }
      }
    },

    wizard: {
      name: "Starcaller's Tower",
      build: function (g) {
        bands(g, ["#241838", "#2a1c42", "#30204a", "#362452", "#3c285a"], 0, FLOOR);
        g.fillStyle = "#2a1c42";
        for (var y = 8; y < FLOOR; y += 12) for (var x = (y / 12) % 2 ? 0 : 12; x < W; x += 24) g.fillRect(x, y, 1, 12);
        for (y = 8; y < FLOOR; y += 12) g.fillRect(0, y, W, 1);
        // Round window with stars.
        disc(g, "#5a4a3a", 200, 80, 40);
        disc(g, "#0a0a28", 200, 80, 34);
        var r = rnd(41), i;
        for (i = 0; i < 18; i++) { var a = r() * 6.28, d = r() * 30; rect(g, "#fff", 200 + Math.cos(a) * d, 80 + Math.sin(a) * d, 1, 1); }
        rect(g, "#5a4a3a", 198, 46, 4, 68);
        rect(g, "#5a4a3a", 166, 78, 68, 4);
        // Bookshelves.
        [[10, 110], [300, 110]].forEach(function (s) {
          rect(g, "#4a2e1a", s[0], s[1], 90, FLOOR - s[1]);
          for (var row = 0; row < 5; row++) {
            var by = s[1] + 6 + row * 30;
            for (var bx = s[0] + 4; bx < s[0] + 84; bx += 6 + Math.floor(r() * 3)) {
              rect(g, ["#a02828", "#2850a0", "#287a3a", "#a08020", "#6a2a8a"][Math.floor(r() * 5)], bx, by + Math.floor(r() * 6), 5, 22 - Math.floor(r() * 6));
            }
            rect(g, "#3a2210", s[0], by + 22, 90, 4);
          }
        });
        // Checkered magic floor.
        for (x = 0; x < W; x += 20) for (y = FLOOR; y < H; y += 10) rect(g, ((x / 20 + (y - FLOOR) / 10) % 2) ? "#2a2040" : "#4a3a6a", x, y, 20, 10);
        rect(g, "#7a6aa0", 0, FLOOR, W, 2);
      },
      fx: function (ctx, t, layer) {
        if (layer === "back") {
          for (var i = 0; i < 6; i++) {
            var x = 120 + i * 32, y = 140 + Math.sin(t * 1.5 + i) * 6 + (i % 2) * 20;
            rect(ctx, "#eee4c8", x, y, 4, 10);
            var f = Math.sin(t * 15 + i * 2) > 0 ? 1 : 0;
            rect(ctx, "#ff9030", x, y - 5 - f, 4, 5 + f);
            rect(ctx, "#ffe060", x + 1, y - 3, 2, 3);
          }
        } else {
          for (var k = 0; k < 10; k++) {
            var p = (t * 0.25 + k * 0.1) % 1, sx = (k * 43 + Math.sin(t + k) * 12) % W;
            if ((k + Math.floor(t * 6)) % 3) rect(ctx, k % 2 ? "#ffe080" : "#c0a0ff", sx, FLOOR - p * 200, 1, 1);
          }
        }
      }
    },

    robot: {
      name: "Scrapyard Factory",
      build: function (g) {
        bands(g, ["#1a1e24", "#20252c", "#262c34", "#2c333c", "#323a44"], 0, FLOOR);
        // Pipes.
        rect(g, "#4a5260", 0, 40, W, 10);
        rect(g, "#5a6270", 0, 40, W, 2);
        rect(g, "#4a5260", 0, 190, W, 8);
        [40, 150, 260, 370].forEach(function (x) { rect(g, "#4a5260", x, 50, 8, 140); rect(g, "#6a7280", x - 2, 50, 12, 4); });
        // Big machines with dials.
        [[70, 120, 60], [280, 100, 80]].forEach(function (m) {
          rect(g, "#3a424e", m[0], m[1], m[2], FLOOR - m[1]);
          rect(g, "#2a303a", m[0] + 6, m[1] + 8, m[2] - 12, 24);
          disc(g, "#ddd", m[0] + 18, m[1] + 50, 7);
          rect(g, "#c02020", m[0] + 18, m[1] + 45, 1, 5);
          rect(g, "#ffd23f", m[0] + 6, m[1] + 70, m[2] - 12, 4);
        });
        // Warning-stripe floor.
        rect(g, "#3a3e44", 0, FLOOR, W, H - FLOOR);
        for (var x = -20; x < W; x += 16) poly(g, "#d0a020", [x, FLOOR, x + 8, FLOOR, x + 14, FLOOR + 8, x + 6, FLOOR + 8]);
        g.fillStyle = "#2a2e34";
        for (x = 0; x < W; x += 32) g.fillRect(x, FLOOR + 8, 1, H - FLOOR);
        rect(g, "#5a6068", 0, FLOOR + 8, W, 1);
      },
      fx: function (ctx, t, layer) {
        if (layer !== "back") return;
        // Turning gears.
        [[200, 110, 26, 1], [236, 140, 16, -1.6], [175, 150, 12, 2.2]].forEach(function (gr) {
          ctx.save();
          ctx.translate(gr[0], gr[1]);
          ctx.rotate(t * gr[3]);
          ctx.fillStyle = "#6a7280";
          for (var k = 0; k < 8; k++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-3, -gr[2] - 4, 6, 8); }
          ctx.beginPath(); ctx.arc(0, 0, gr[2], 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#2a303a";
          ctx.beginPath(); ctx.arc(0, 0, gr[2] * 0.35, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
        // Blinking lights and steam.
        [[82, 130], [96, 130], [296, 110], [312, 110], [328, 110]].forEach(function (l, i) {
          rect(ctx, Math.sin(t * 4 + i * 1.7) > 0 ? (i % 2 ? "#40ff60" : "#ff4040") : "#303030", l[0], l[1], 4, 3);
        });
        for (var s = 0; s < 4; s++) {
          var p = (t * 0.6 + s * 0.25) % 1;
          ctx.fillStyle = "rgba(220,220,230," + (0.35 * (1 - p)) + ")";
          ctx.beginPath(); ctx.arc(44 + s * 2, 36 - p * 40, 3 + p * 8, 0, Math.PI * 2); ctx.fill();
        }
      }
    },

    bear: {
      name: "Frostfang Peaks",
      build: function (g) {
        bands(g, ["#8ab4d8", "#9cc0de", "#b0cce4", "#c4daea", "#d8e8f2"], 0, 200);
        ridge(g, "#a4b8d0", 150, 70, 0.015, 1, true);
        // Snow caps.
        g.save();
        g.beginPath();
        g.rect(0, 0, W, 120);
        g.clip();
        ridge(g, "#f4f8ff", 150, 70, 0.015, 1, true);
        g.restore();
        ridge(g, "#7a94b4", 215, 40, 0.025, 3, true);
        var r = rnd(13);
        for (var i = 0; i < 12; i++) pine(g, "#2a4a3a", i * 36 + r() * 12, 250, 50 + r() * 30, "#f4f8ff");
        rect(g, "#e8f0fa", 0, FLOOR, W, H - FLOOR);
        g.fillStyle = "#c4d4ea";
        for (i = 0; i < 30; i++) g.fillRect(r() * W, FLOOR + 4 + r() * 26, 8 + r() * 10, 2);
        rect(g, "#fff", 0, FLOOR, W, 2);
      },
      fx: function (ctx, t, layer) {
        if (layer !== "front") return;
        for (var k = 0; k < 40; k++) {
          var p = (t * (0.08 + (k % 5) * 0.02) + k * 0.025) % 1;
          var x = (k * 37 + Math.sin(t + k) * 10 + p * 40) % W;
          rect(ctx, "#fff", x, p * H, k % 3 ? 1 : 2, k % 3 ? 1 : 2);
        }
      }
    },

    elephant: {
      name: "Sunset Savanna",
      build: function (g) {
        bands(g, ["#f0a040", "#f4b050", "#f8c060", "#fad078", "#fce090"], 0, 210);
        disc(g, "#fff0b0", 120, 200, 50);
        disc(g, "#ffe080", 120, 200, 42);
        ridge(g, "#c08040", 215, 14, 0.01, 2);
        // Acacia trees.
        [[60, 210, 1], [300, 222, 1.4], [380, 214, 0.8]].forEach(function (tr) {
          var s = tr[2];
          rect(g, "#3a2410", tr[0] - 2 * s, tr[1] - 50 * s, 4 * s, 50 * s);
          rect(g, "#3a2410", tr[0] - 12 * s, tr[1] - 56 * s, 12 * s, 3 * s);
          poly(g, "#3a4a1a", [tr[0] - 40 * s, tr[1] - 56 * s, tr[0] + 40 * s, tr[1] - 56 * s, tr[0] + 28 * s, tr[1] - 70 * s, tr[0] - 28 * s, tr[1] - 70 * s]);
        });
        rect(g, "#c89048", 0, 230, W, 40);
        var r = rnd(19);
        for (var i = 0; i < 50; i++) rect(g, "#a87030", r() * W, 232 + r() * 34, 1, 4 + r() * 4);
        rect(g, "#b07a3a", 0, FLOOR, W, H - FLOOR);
        g.fillStyle = "#9a6a30";
        for (i = 0; i < 40; i++) g.fillRect(r() * W, FLOOR + 3 + r() * 27, 4, 1);
        rect(g, "#d4a050", 0, FLOOR, W, 2);
      },
      fx: function (ctx, t, layer) {
        if (layer !== "back") return;
        for (var k = 0; k < 5; k++) {
          var x = ((t * 15 + k * 14) % 520) - 60 + (k % 2) * 8, y = 70 + k * 6 + Math.sin(t * 2 + k) * 3, flap = Math.sin(t * 9 + k) > 0 ? -2 : 1;
          rect(ctx, "#3a2410", x, y, 2, 1);
          rect(ctx, "#3a2410", x - 3, y + flap, 3, 1);
          rect(ctx, "#3a2410", x + 2, y + flap, 3, 1);
        }
      }
    },

    dragon: {
      name: "Cinder Volcano",
      build: function (g) {
        bands(g, ["#1a0608", "#2a0a0a", "#3e100c", "#561a0e", "#702812"], 0, 220);
        stars(g, 15, 80, 7);
        // The volcano with a lava stream.
        poly(g, "#1e0c0a", [60, 230, 170, 80, 230, 80, 340, 230]);
        poly(g, "#ff6020", [194, 80, 206, 80, 214, 150, 200, 230, 190, 230, 196, 150]);
        poly(g, "#ffb040", [198, 80, 203, 80, 206, 140, 198, 200]);
        ridge(g, "#2a100c", 235, 20, 0.03, 4, true);
        // Lava lake behind the floor.
        rect(g, "#c03010", 0, 244, W, 24);
        rect(g, "#ff7020", 0, 246, W, 3);
        // Rocky floor with glowing cracks.
        rect(g, "#2a1a16", 0, FLOOR, W, H - FLOOR);
        var r = rnd(29);
        for (var i = 0; i < 14; i++) { var cx = r() * W; rect(g, "#ff5010", cx, FLOOR + 4 + r() * 20, 10 + r() * 14, 1); rect(g, "#ff9030", cx + 3, FLOOR + 6 + r() * 18, 1, 4); }
        rect(g, "#4a2a20", 0, FLOOR, W, 2);
      },
      fx: function (ctx, t, layer) {
        if (layer === "back") {
          ctx.fillStyle = "rgba(255,120,40," + (0.1 + 0.08 * Math.sin(t * 2)) + ")";
          ctx.fillRect(0, 200, W, 68);
          for (var s = 0; s < 5; s++) {
            var p = (t * 0.3 + s * 0.2) % 1;
            ctx.fillStyle = "rgba(60,40,40," + (0.6 * (1 - p)) + ")";
            ctx.beginPath(); ctx.arc(200 + Math.sin(s * 2 + t) * 10 * p, 76 - p * 70, 6 + p * 18, 0, Math.PI * 2); ctx.fill();
          }
          for (var b = 0; b < 6; b++) { var bp = (t * 0.8 + b * 0.17) % 1; if (bp < 0.3) rect(ctx, "#ffb040", (b * 67) % W, 250 - bp * 10, 2, 2); }
        } else {
          for (var k = 0; k < 18; k++) {
            var q = (t * (0.1 + (k % 4) * 0.03) + k * 0.055) % 1;
            rect(ctx, k % 2 ? "#ff8030" : "#ffd040", (k * 43 + Math.sin(t * 2 + k) * 12) % W, H - q * H, 2, 2);
          }
        }
      }
    }
  };

  function stage(id) { return STAGES[id] || STAGES.city; }

  Game.Stages = {
    ids: Object.keys(STAGES),
    name: function (id) { return stage(id).name; },
    background: function (id) {
      var key = STAGES[id] ? id : "city";
      if (!cache[key]) {
        var c = document.createElement("canvas");
        c.width = W;
        c.height = H;
        stage(key).build(c.getContext("2d"));
        cache[key] = c;
      }
      return cache[key];
    },
    fx: function (ctx, id, t, layer) {
      var s = stage(id);
      if (s.fx) s.fx(ctx, t, layer);
    }
  };
})();
