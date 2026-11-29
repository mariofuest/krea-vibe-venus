// Turns a forged fighter's SVG poses (viewBox 0 0 96 96, facing right, feet at y=94) into pixel sprites.
// Game.posePix(spec) returns a Promise of a "pix" object the fighter can draw, like Game.pixelate() does for test mode.

var Game = window.Game || (window.Game = {});

(function () {
  var POSES = ["idle", "walk1", "walk2", "windup", "strike", "block", "hurt"];
  var HUMAN_HEIGHT = 72; // world pixels for a size-1.0 character's 96-unit pose box

  function loadSvg(svg) {
    if (svg.indexOf("xmlns") < 0) svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }

  function render(img, R) {
    var c = document.createElement("canvas");
    c.width = c.height = R;
    c.getContext("2d").drawImage(img, 0, 0, R, R);
    return c;
  }

  function whiteCopy(src) {
    var c = document.createElement("canvas");
    c.width = src.width;
    c.height = src.height;
    var g = c.getContext("2d");
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    return c;
  }

  // Bounding box of the visible pixels and the most common colour (falls back to a guess if pixels can't be read).
  function measure(c) {
    var R = c.width, box = { x0: R, x1: -1, y0: R, y1: -1 }, counts = {}, main = "#ffffff", best = 0;
    try {
      var d = c.getContext("2d").getImageData(0, 0, R, R).data;
      for (var i = 0; i < R * R; i++) {
        if (d[i * 4 + 3] < 128) continue;
        var x = i % R, y = Math.floor(i / R);
        if (x < box.x0) box.x0 = x;
        if (x > box.x1) box.x1 = x;
        if (y < box.y0) box.y0 = y;
        if (y > box.y1) box.y1 = y;
        var key = "#" + [0, 1, 2].map(function (k) { return ("0" + (d[i * 4 + k] & 0xf0).toString(16)).slice(-2); }).join("");
        counts[key] = (counts[key] || 0) + 1;
        if (counts[key] > best && key !== "#000000" && key !== "#101010" && key !== "#202020") { best = counts[key]; main = key; }
      }
    } catch (e) { /* canvas not readable: use defaults below */ }
    if (box.x1 < 0) box = { x0: R * 0.2, x1: R * 0.8, y0: R * 0.1, y1: R * 0.98 };
    var share = {};
    share[main] = 1;
    return { box: box, colorShare: share };
  }

  Game.loadSvg = loadSvg;

  Game.posePix = function (spec) {
    var size = Math.max(0.3, Math.min(2.2, Number(spec.size) || 1));
    var R = Math.round(96 * HUMAN_HEIGHT / 96 * size);
    var names = POSES.filter(function (p) { return spec.poses && spec.poses[p]; });
    return Promise.all(names.map(function (p) { return loadSvg(spec.poses[p]); })).then(function (imgs) {
      var poses = {};
      imgs.forEach(function (img, i) {
        if (!img) return;
        var c = render(img, R);
        poses[names[i]] = { img: c, flash: whiteCopy(c) };
      });
      if (!poses.idle) return null; // caller falls back to test mode
      var m = measure(poses.idle.img);
      return {
        posed: true, poses: poses, R: R, n: R, scale: 1,
        sprite: poses.idle.img, flash: poses.idle.flash,
        box: m.box, colorShare: m.colorShare, facing: "right"
      };
    });
  };
})();
