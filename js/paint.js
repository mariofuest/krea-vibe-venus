// Drawing screen: a simple paint tool with a countdown.
// Game.Paint.open({ title, seconds, drawing, onDone }) shows it; onDone(drawing) is called when time runs out or "Done!" is pressed.
// `drawing` is an offscreen canvas that keeps the player's picture (so a loser can keep drawing on it between rounds).

var Game = window.Game || (window.Game = {});

(function () {
  var COLORS = ["#222222", "#e03030", "#3050e0", "#30b040", "#f0d020", "#8a5020", "#a0a0b0", "#f0c8a0"];
  var SIZES = [{ label: "•", size: 6 }, { label: "●", size: 14 }];
  var SIZE = 320;

  var panel = document.getElementById("paint");
  var canvas = document.getElementById("paint-canvas");
  var ctx = canvas.getContext("2d");
  var titleEl = document.getElementById("paint-title");
  var timerEl = document.getElementById("paint-timer");
  var toolsEl = document.getElementById("paint-tools");
  var doneBtn = document.getElementById("paint-done");

  var color = COLORS[0];
  var size = SIZES[0].size;
  var erasing = false;
  var drawing = null;
  var onDone = null;
  var endTime = 0;
  var timer = null;
  var last = null;

  function newDrawing() {
    var c = document.createElement("canvas");
    c.width = SIZE;
    c.height = SIZE;
    return c;
  }

  function buildTools() {
    toolsEl.innerHTML = "";
    COLORS.forEach(function (c) {
      var b = document.createElement("button");
      b.style.background = c;
      b.dataset.color = c;
      b.onclick = function () { color = c; erasing = false; refreshTools(); };
      toolsEl.appendChild(b);
    });
    SIZES.forEach(function (s) {
      var b = document.createElement("button");
      b.textContent = s.label;
      b.dataset.size = s.size;
      b.onclick = function () { size = s.size; refreshTools(); };
      toolsEl.appendChild(b);
    });
    var eraser = document.createElement("button");
    eraser.textContent = "Eraser";
    eraser.dataset.eraser = "1";
    eraser.onclick = function () { erasing = !erasing; refreshTools(); };
    toolsEl.appendChild(eraser);
    var clear = document.createElement("button");
    clear.textContent = "Clear";
    clear.onclick = function () {
      drawing.getContext("2d").clearRect(0, 0, SIZE, SIZE);
      redraw();
    };
    toolsEl.appendChild(clear);
    refreshTools();
  }

  function refreshTools() {
    Array.prototype.forEach.call(toolsEl.children, function (b) {
      var on = (b.dataset.color && b.dataset.color === color && !erasing) ||
        (b.dataset.size && +b.dataset.size === size) ||
        (b.dataset.eraser && erasing);
      b.classList.toggle("active", !!on);
    });
  }

  // The visible canvas shows a white sheet, a faint floor line and the drawing on top.
  function redraw() {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.strokeStyle = "#dde";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, SIZE - 20);
    ctx.lineTo(SIZE, SIZE - 20);
    ctx.stroke();
    ctx.drawImage(drawing, 0, 0);
  }

  function pos(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * SIZE / r.width, y: (e.clientY - r.top) * SIZE / r.height };
  }

  function stroke(a, b) {
    var d = drawing.getContext("2d");
    d.save();
    d.globalCompositeOperation = erasing ? "destination-out" : "source-over";
    d.strokeStyle = color;
    d.lineWidth = erasing ? 24 : size;
    d.lineCap = "round";
    d.lineJoin = "round";
    d.beginPath();
    d.moveTo(a.x, a.y);
    d.lineTo(b.x + 0.01, b.y);
    d.stroke();
    d.restore();
    redraw();
  }

  canvas.addEventListener("pointerdown", function (e) {
    if (!drawing) return;
    canvas.setPointerCapture(e.pointerId);
    last = pos(e);
    stroke(last, last);
  });
  canvas.addEventListener("pointermove", function (e) {
    if (!last) return;
    var p = pos(e);
    stroke(last, p);
    last = p;
  });
  function stop() { last = null; }
  canvas.addEventListener("pointerup", stop);
  canvas.addEventListener("pointercancel", stop);

  function tick() {
    var left = Math.max(0, Math.ceil((endTime - performance.now()) / 1000));
    timerEl.textContent = left + "s";
    timerEl.classList.toggle("hurry", left <= 10);
    if (left <= 0) finish();
  }

  function finish() {
    if (!onDone) return;
    clearInterval(timer);
    last = null;
    panel.classList.add("hidden");
    var cb = onDone, result = drawing;
    onDone = null;
    drawing = null;
    cb(result);
  }
  doneBtn.onclick = finish;

  Game.Paint = {
    COLORS: COLORS,
    newDrawing: newDrawing,
    open: function (opts) {
      drawing = opts.drawing || newDrawing();
      onDone = opts.onDone;
      titleEl.textContent = opts.title;
      color = COLORS[0];
      size = SIZES[0].size;
      erasing = false;
      buildTools();
      redraw();
      panel.classList.remove("hidden");
      endTime = performance.now() + opts.seconds * 1000;
      tick();
      timer = setInterval(tick, 200);
    },
    isOpen: function () { return !!onDone; }
  };
})();
