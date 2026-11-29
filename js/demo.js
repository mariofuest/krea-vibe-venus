// Two built-in doodles for demo mode (open index.html?demo). Lets you watch a fight without drawing.

var Game = window.Game || (window.Game = {});

(function () {
  function line(g, color, width, pts) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.stroke();
  }

  function knight() {
    var c = Game.Paint.newDrawing(), g = c.getContext("2d");
    g.fillStyle = "#f0c8a0";
    g.beginPath(); g.arc(150, 70, 24, 0, Math.PI * 2); g.fill();
    line(g, "#3050e0", 14, [150, 95, 150, 200]);
    line(g, "#3050e0", 6, [150, 120, 100, 165]);
    line(g, "#3050e0", 6, [150, 120, 200, 110]);
    line(g, "#222222", 6, [150, 200, 120, 290, 150, 200, 180, 290]);
    line(g, "#a0a0b0", 8, [200, 110, 290, 30]);
    line(g, "#8a5020", 6, [188, 98, 214, 126]);
    return c;
  }

  function blob() {
    var c = Game.Paint.newDrawing(), g = c.getContext("2d");
    g.fillStyle = "#e03030";
    g.beginPath(); g.ellipse(160, 200, 90, 80, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#222222";
    g.fillRect(120, 170, 14, 14);
    g.fillRect(185, 170, 14, 14);
    line(g, "#222222", 6, [130, 230, 190, 230]);
    line(g, "#f0d020", 10, [70, 190, 30, 140]);
    line(g, "#222222", 8, [120, 270, 120, 300, 200, 270, 200, 300]);
    return c;
  }

  Game.demoDrawings = function () { return [knight(), blob()]; };
})();
