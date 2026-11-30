// Screen flow and game loop: title -> P1 draws -> P2 draws -> forge -> intro -> fight -> round end
// -> (loser adds to drawing for 10s) -> ... best of 3 -> champion.

var Game = window.Game || (window.Game = {});

(function () {
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  var WORLD = Game.WORLD;

  var DRAW_SECONDS = 60;
  var REDRAW_SECONDS = 10;
  var ROUND_SECONDS = 30;
  var WINS_NEEDED = 2;
  var REDRAW_BONUS = 1.15; // health bonus for the loser of a round
  var STEP = 1 / 60;

  var state = "title", stateT = 0;
  var players = [], arena = null, round = 1, lastResult = null, acc = 0;
  var autoplay = false; // demo mode: no input needed
  var powerUp = null;   // player who powered up after losing a round (shown on the intro screen)

  function setState(s) { state = s; stateT = 0; }

  function newPlayer(i) {
    return { label: "Player " + (i + 1), drawing: null, pix: null, spec: null, forge: null, wins: 0, bonus: 1 };
  }

  function setDrawing(p, drawing) {
    p.drawing = drawing;
    p.pix = Game.pixelate(drawing);
  }

  function forge(p) {
    p.progress = { startedAt: performance.now() };
    p.forge = Game.forge(p.pix, p.drawing, p.progress).then(function (r) {
      p.spec = r.spec;
      p.pix = r.pix;
    });
  }

  function startMatch() {
    players = [newPlayer(0), newPlayer(1)];
    round = 1;
    drawPlayer(0);
  }

  function drawPlayer(i) {
    setState("drawing");
    Game.Paint.open({
      title: players[i].label + ": draw a fighter!",
      seconds: DRAW_SECONDS,
      onDone: function (drawing) {
        setDrawing(players[i], drawing);
        forge(players[i]); // runs while the next player draws
        if (i === 0) drawPlayer(1); else waitForForge();
      }
    });
  }

  function waitForForge() {
    setState("forging");
    Promise.all(players.map(function (p) { return p.forge; })).then(function () { setState("intro"); });
  }

  function startRound() {
    powerUp = null;
    arena = new Game.Arena(
      new Game.Fighter(players[0].spec, players[0].pix, 0, players[0].bonus),
      new Game.Fighter(players[1].spec, players[1].pix, 1, players[1].bonus),
      ROUND_SECONDS
    );
    acc = 0;
    setState("fight");
  }

  function endRound(result) {
    lastResult = result;
    if (result.winner >= 0) players[result.winner].wins++;
    setState("roundEnd");
  }

  function afterRound() {
    if (players[0].wins >= WINS_NEEDED || players[1].wins >= WINS_NEEDED) return setState("matchEnd");
    round++;
    var loser = lastResult.winner >= 0 ? players[1 - lastResult.winner] : null;
    if (!loser || autoplay) return setState("intro");
    // Claude-forged fighters keep their poses: the loser powers up without redrawing (no new forge wait).
    if (loser.pix.posed) {
      loser.bonus *= REDRAW_BONUS;
      powerUp = loser;
      return setState("intro");
    }
    setState("drawing");
    Game.Paint.open({
      title: loser.label + ": " + REDRAW_SECONDS + "s to power up!",
      seconds: REDRAW_SECONDS,
      drawing: loser.drawing,
      onDone: function (drawing) {
        setDrawing(loser, drawing);
        loser.bonus *= REDRAW_BONUS;
        setState("intro");
      }
    });
  }

  function advance() {
    if (state === "title") startMatch();
    else if (state === "intro" && stateT > 0.3) startRound();
    else if (state === "roundEnd" && stateT > 1) afterRound();
    else if (state === "matchEnd" && stateT > 1) setState("title");
  }

  window.addEventListener("keydown", function (e) {
    if (Game.Paint.isOpen()) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      advance();
    }
  });
  canvas.addEventListener("click", advance);

  // Demo modes: fighters battle on their own, handy for testing.
  // index.html?demo          -> the two Claude-forged fighters with poses
  // index.html?demo=doodles  -> two built-in doodles in test mode
  var restartDemo = null;
  Game.startDemo = function (d0, d1) {
    autoplay = true;
    restartDemo = function () { Game.startDemo(d0, d1); };
    players = [newPlayer(0), newPlayer(1)];
    round = 1;
    setDrawing(players[0], d0);
    setDrawing(players[1], d1);
    forge(players[0]);
    forge(players[1]);
    waitForForge();
  };
  Game.startForgedDemo = function (all, shuffle) {
    autoplay = true;
    restartDemo = function () { Game.startForgedDemo(all, shuffle); };
    var specs = all.slice();
    if (shuffle) specs.sort(function () { return Math.random() - 0.5; });
    players = [newPlayer(0), newPlayer(1)];
    round = 1;
    players.forEach(function (p, i) {
      p.forge = (specs[i].parts ? Game.rigPix(specs[i]) : Game.posePix(specs[i])).then(function (pix) {
        p.pix = pix;
        p.spec = Game.cleanSpec(specs[i], pix);
      });
    });
    waitForForge();
  };

  function update(dt) {
    stateT += dt;
    if (state === "fight") {
      acc += dt;
      while (acc >= STEP) {
        acc -= STEP;
        var result = arena.update(STEP);
        if (result) { endRound(result); break; }
      }
    }
    if (autoplay && state === "intro" && stateT > 1.5) startRound();
    if (autoplay && state === "roundEnd" && stateT > 2.5) afterRound();
    if (autoplay && state === "matchEnd" && stateT > 4) restartDemo();
    if (state === "roundEnd" && stateT > 4) afterRound();
  }

  function stars() {
    ctx.fillStyle = "#1a1430";
    ctx.fillRect(0, 0, WORLD.W, WORLD.H);
    ctx.fillStyle = "#fff";
    for (var s = 0; s < 60; s++) ctx.fillRect((s * 97) % WORLD.W, (s * 53 + Math.floor(stateT * (1 + s % 3) * 4)) % WORLD.H, 1, 1);
  }

  function draw() {
    var T = Game.UI.text, cx = WORLD.W / 2;
    if (state === "title" || state === "drawing") {
      stars();
      T(ctx, "DRAW  FORGE  FIGHT", cx, 90, 26, "#ffd23f", "center");
      T(ctx, "Two players each draw a fighter.", cx, 140, 11, "#fff", "center");
      T(ctx, "The forge brings them to life.", cx, 156, 11, "#fff", "center");
      T(ctx, "Then they battle - best of 3!", cx, 172, 11, "#fff", "center");
      if (Math.floor(stateT * 2) % 2 === 0) T(ctx, "Press SPACE or click to start", cx, 220, 12, "#4fc3ff", "center");
      if (Game.claudeOn) T(ctx, "Claude forge: ON", cx, 280, 9, "#5f5", "center");
      else T(ctx, "Test mode (no AI) - start with: python3 server.py", cx, 280, 9, "#888", "center");
    } else if (state === "forging") {
      stars();
      Game.UI.forgeScreen(ctx, players, stateT);
    } else if (state === "intro") {
      stars();
      Game.UI.card(ctx, players[0], 10, 0);
      Game.UI.card(ctx, players[1], WORLD.W - 190, 1);
      T(ctx, "ROUND " + round, cx, 20, 16, "#ffd23f", "center");
      T(ctx, "VS", cx, 150, 20, "#fff", "center");
      if (powerUp) T(ctx, powerUp.label + " POWERS UP! +15% HP", cx, 278, 11, "#5f5", "center");
      if (!autoplay && Math.floor(stateT * 2) % 2 === 0) T(ctx, "SPACE to fight!", cx, 288, 11, "#4fc3ff", "center");
    } else if (state === "fight" || state === "roundEnd") {
      arena.draw(ctx);
      Game.UI.hud(ctx, arena, players);
      if (state === "roundEnd") {
        T(ctx, lastResult.ko ? "K.O.!" : "TIME!", cx, 100, 30, "#ff5050", "center");
        T(ctx, lastResult.winner < 0 ? "Draw!" : arena.fighters[lastResult.winner].spec.name + " wins the round", cx, 135, 13, "#fff", "center");
      }
    } else if (state === "matchEnd") {
      stars();
      var w = players[0].wins >= WINS_NEEDED ? 0 : 1;
      T(ctx, "CHAMPION", cx, 50, 26, "#ffd23f", "center");
      if (players[w].pix.rigged) Game.drawRigPreview(ctx, players[w].pix, cx, 205, 130, stateT, "won");
      else ctx.drawImage(players[w].pix.sprite, cx - 64, 75, 128, 128);
      T(ctx, players[w].spec.name, cx, 220, 16, Game.UI.PLAYER_COLORS[w], "center");
      T(ctx, players[w].label + " wins " + players[w].wins + "-" + players[1 - w].wins, cx, 242, 11, "#fff", "center");
      if (!autoplay) T(ctx, "SPACE for a new match", cx, 280, 11, "#4fc3ff", "center");
    }
  }

  var last = performance.now();
  function loop(now) {
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  if (/[?&]demo=doodles/.test(location.search)) Game.startDemo.apply(null, Game.demoDrawings());
  else if (/[?&]demo/.test(location.search)) Game.startForgedDemo(Game.DEMO_FIGHTERS, true);
})();
