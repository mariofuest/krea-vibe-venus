// Screen flow and game loop.
// Single player: title -> draw your fighter -> forge -> ladder -> intro -> fight (best of 3) -> next opponent ...
// Lose a match: try that opponent again or draw a new fighter. Beat all opponents: ladder champion.
// Demo mode (?demo): two AI opponents fight each other on their own.

var Game = window.Game || (window.Game = {});

(function () {
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  var WORLD = Game.WORLD;

  var DRAW_SECONDS = 60;
  var ROUND_SECONDS = 30;
  var WINS_NEEDED = 2;
  var STEP = 1 / 60;

  var state = "title", stateT = 0;
  var players = [], arena = null, round = 1, lastResult = null, acc = 0;
  var you = null, stage = 0;
  var lastBonus = [], stageBonus = 0;
  var entry = null; // high score entry: { letters, pos, score, stage, next }
  var autoplay = false; // demo mode: no input needed

  function setState(s) { state = s; stateT = 0; Game.Input.clear(); }

  // ---- The AI opponents (js/roster.js), turned into puppets once at start-up ----

  var roster = [];
  var rosterReady = Promise.all((Game.ROSTER && Game.ROSTER.length ? Game.ROSTER : Game.DEMO_FIGHTERS).map(function (raw) {
    return Game.rigPix(raw).then(function (pix) {
      if (pix) roster.push({ raw: raw, pix: pix, spec: Game.cleanSpec(raw, pix) });
    });
  })).then(function () {
    var order = (Game.ROSTER || []).map(function (r) { return r.id; });
    roster.sort(function (a, b) { return order.indexOf(a.raw.id) - order.indexOf(b.raw.id); });
  });

  function opponent(i) {
    var o = roster[i];
    return { label: "STAGE " + (i + 1), ai: true, spec: o.spec, pix: o.pix, wins: 0, bonus: 1, forge: Promise.resolve() };
  }
  // Higher stages decide faster (sharper AI).
  function aiSharpness(i) { return Math.max(0.1, 0.5 - i * 0.036); }

  // ---- Your fighter ----

  function forgeYou(drawing) {
    you = { label: "YOU", drawing: drawing, pix: Game.pixelate(drawing), spec: null, wins: 0, bonus: 1 };
    you.progress = { startedAt: performance.now() };
    you.forge = Game.forge(you.pix, drawing, you.progress).then(function (r) {
      you.spec = r.spec;
      you.pix = r.pix;
    });
  }

  function startGame() {
    autoplay = false;
    stage = 0;
    Game.Score.reset();
    setState("drawing");
    Game.Paint.open({
      title: "Draw your fighter!",
      seconds: DRAW_SECONDS,
      onDone: function (drawing) {
        forgeYou(drawing);
        rosterReady.then(function () {
          players = [you, opponent(stage)];
          setState("forging");
          you.forge.then(function () { Game.Sound.taunt(you.spec); });
        });
      }
    });
  }

  function startMatch() {
    you.wins = 0;
    players = [you, opponent(stage)];
    round = 1;
    setState("intro");
    Game.Sound.taunt(players[1].spec);
  }

  function startRound() {
    Game.Sound.announce("Round " + round + ". Fight!");
    Game.Sound.musicStart();
    arena = new Game.Arena(
      new Game.Fighter(players[0].spec, players[0].pix, 0, 1, autoplay ? { thinkEvery: 0.15 } : { human: true }),
      new Game.Fighter(players[1].spec, players[1].pix, 1, 1, { thinkEvery: autoplay ? 0.15 : aiSharpness(stage) }),
      ROUND_SECONDS,
      players[1].spec.id // each opponent has its own stage (js/stages.js)
    );
    acc = 0;
    setState("fight");
  }

  function endRound(result) {
    lastResult = result;
    if (result.winner >= 0) players[result.winner].wins++;
    lastBonus = autoplay ? [] : Game.Score.roundBonus(arena.fighters[0], arena, result.winner === 0);
    if (lastBonus.some(function (l) { return l[0] === "PERFECT!"; })) Game.Sound.announce("Perfect!");
    setState("roundEnd");
  }

  function afterRound() {
    if (players[0].wins < WINS_NEEDED && players[1].wins < WINS_NEEDED) {
      round++;
      return setState("intro");
    }
    var winner = players[players[0].wins >= WINS_NEEDED ? 0 : 1];
    Game.Sound.musicStop();
    Game.Sound.jingle();
    Game.Sound.announce(winner.spec.name + " wins!");
    if (autoplay) return setState("matchEnd");
    if (winner === you) {
      stageBonus = 2000 * (stage + 1);
      Game.Score.add(stageBonus);
      stage++;
      setState(stage >= roster.length ? "champion" : "matchEnd");
    } else {
      setState("gameOver");
    }
  }

  function advance() {
    if (state === "title") startGame();
    else if (state === "forging" && you && you.spec && stateT > 0.5) setState("ladder");
    else if (state === "ladder" && stateT > 0.3) startMatch();
    else if (state === "intro" && stateT > 0.3) startRound();
    else if (state === "roundEnd" && stateT > 1) afterRound();
    else if (state === "matchEnd" && stateT > 1 && !autoplay) setState("ladder");
    else if (state === "gameOver" && stateT > 1) startMatch(); // same fighter, same opponent (score is kept)
    else if (state === "champion" && stateT > 1) endRun(function () { setState("title"); });
  }

  // The run is over: put the score on the high score list if it is good enough, then go on.
  function endRun(next) {
    var sc = Game.Score.run;
    if (!Game.Score.qualifies(sc)) return next();
    entry = { letters: [0, 0, 0], pos: 0, score: sc, stage: stage + (state === "champion" ? 0 : 1), next: next };
    Game.Sound.fx("coin");
    setState("entry");
  }

  var ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  function entryKey(e) {
    var k = e.key, L = entry.letters;
    if (k === "ArrowUp") L[entry.pos] = (L[entry.pos] + 1) % ABC.length;
    else if (k === "ArrowDown") L[entry.pos] = (L[entry.pos] + ABC.length - 1) % ABC.length;
    else if (k === "ArrowLeft") entry.pos = Math.max(0, entry.pos - 1);
    else if (k === "ArrowRight") entry.pos = Math.min(2, entry.pos + 1);
    else if (k.length === 1 && k !== " " && ABC.indexOf(k.toUpperCase()) >= 0) { L[entry.pos] = ABC.indexOf(k.toUpperCase()); entry.pos = Math.min(2, entry.pos + 1); }
    else if ((k === " " || k === "Enter") && stateT > 0.5) {
      Game.Score.save(L.map(function (i) { return ABC[i]; }).join(""), entry.score, entry.stage);
      Game.Sound.jingle();
      var next = entry.next;
      entry = null;
      next();
      return;
    }
    else return;
    Game.Sound.fx("blip");
  }

  window.addEventListener("keydown", function (e) {
    if (state === "entry" && entry) { e.preventDefault(); entryKey(e); return; }
    if (e.key === "m" || e.key === "M") Game.Sound.toggleMute();
    if (Game.Paint.isOpen()) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (state !== "fight") advance();
    }
    if ((e.key === "n" || e.key === "N") && (state === "gameOver" || state === "champion")) endRun(startGame);
  });
  canvas.addEventListener("click", advance);

  // ---- Demo: two random AI opponents fight each other ----

  Game.startDemo = function () {
    autoplay = true;
    rosterReady.then(function () {
      var a = Math.floor(Math.random() * roster.length), b = (a + 1 + Math.floor(Math.random() * (roster.length - 1))) % roster.length;
      players = [opponent(a), opponent(b)];
      players[0].label = roster[a].spec.name;
      players[1].label = roster[b].spec.name;
      round = 1;
      setState("intro");
      players.forEach(function (p) { Game.Sound.taunt(p.spec); });
    });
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
    if (autoplay && state === "matchEnd" && stateT > 4) Game.startDemo();
    if (state === "roundEnd" && stateT > 4) afterRound();
  }

  function stars() {
    ctx.fillStyle = "#1a1430";
    ctx.fillRect(0, 0, WORLD.W, WORLD.H);
    ctx.fillStyle = "#fff";
    for (var s = 0; s < 60; s++) ctx.fillRect((s * 97) % WORLD.W, (s * 53 + Math.floor(stateT * (1 + s % 3) * 4)) % WORLD.H, 1, 1);
  }

  function scoreTable(y) {
    var T = Game.UI.text;
    T(ctx, "HIGH SCORES", WORLD.W / 2, y, 11, "#ff6b6b", "center");
    Game.Score.table().slice(0, 5).forEach(function (r, i) {
      var c = i === 0 ? "#ffd23f" : "#fff";
      T(ctx, (i + 1) + ". " + r.name, 120, y + 14 + i * 12, 9, c);
      T(ctx, "stage " + r.stage, 205, y + 14 + i * 12, 9, "#aaa");
      T(ctx, String(r.score), 290, y + 14 + i * 12, 9, c, "right");
    });
  }

  function blink(text, y) {
    if (Math.floor(stateT * 2) % 2 === 0) Game.UI.text(ctx, text, WORLD.W / 2, y, 11, "#4fc3ff", "center");
  }

  function draw() {
    var T = Game.UI.text, cx = WORLD.W / 2;
    if (state === "title" || state === "drawing") {
      stars();
      T(ctx, "DRAW  FORGE  FIGHT", cx, 80, 26, "#ffd23f", "center");
      T(ctx, "Draw a fighter. The forge brings it to life.", cx, 125, 11, "#fff", "center");
      T(ctx, "Fight your way up the ladder of " + (roster.length || 12) + " opponents!", cx, 141, 11, "#fff", "center");
      if (Math.floor(stateT / 8) % 2 === 0) {
        T(ctx, "Arrows: move   SPACE: jump   A S D: attacks   F: super", cx, 164, 9, "#ffd23f", "center");
        T(ctx, "Forward+attack: lunge    Down+attack: sweep", cx, 177, 9, "#fff", "center");
        T(ctx, "Down, Forward+attack: EX power move (costs meter)", cx, 190, 9, "#fff", "center");
        T(ctx, "Hold Back: block (tap just in time: PARRY)   A+S close: throw", cx, 203, 9, "#fff", "center");
      } else scoreTable(158);
      blink("Press SPACE or click to start", 232);
      T(ctx, "M: sound " + (Game.Sound.isMuted() ? "OFF" : "ON"), cx, 262, 9, "#aaa", "center");
      if (Game.claudeOn) T(ctx, "Claude forge: ON", cx, 280, 9, "#5f5", "center");
      else T(ctx, "Test mode (no AI) - start with: python3 server.py", cx, 280, 9, "#888", "center");
    } else if (state === "forging") {
      stars();
      Game.UI.forgeScreen(ctx, players, stateT);
      if (you.spec && stateT > 0.5) blink("SPACE to see the ladder", 290);
    } else if (state === "ladder") {
      stars();
      Game.UI.ladder(ctx, roster, stage, stateT);
      blink("SPACE to fight " + roster[stage].spec.name, 290);
    } else if (state === "intro") {
      stars();
      Game.UI.card(ctx, players[0], 10, 0);
      Game.UI.card(ctx, players[1], WORLD.W - 190, 1);
      T(ctx, autoplay ? "ROUND " + round : "STAGE " + (stage + 1) + " - ROUND " + round, cx, 20, 14, "#ffd23f", "center");
      T(ctx, "VS", cx, 150, 20, "#fff", "center");
      T(ctx, Game.Stages.name(players[1].spec.id), cx, 34, 9, "#aaa", "center");
      if (!autoplay) {
        T(ctx, "Arrows move  SPACE jump  A S D attack  F super", cx, 278, 9, "#ffd23f", "center");
        blink("SPACE to fight!", 292);
      }
    } else if (state === "fight" || state === "roundEnd") {
      arena.draw(ctx);
      Game.UI.hud(ctx, arena, players);
      if (!autoplay) Game.UI.moveKeys(ctx, arena.fighters[0]);
      if (state === "roundEnd") {
        T(ctx, lastResult.ko ? "K.O.!" : "TIME!", cx, 100, 30, "#ff5050", "center");
        T(ctx, lastResult.winner < 0 ? "Draw!" : arena.fighters[lastResult.winner].spec.name + " wins the round", cx, 135, 13, "#fff", "center");
        lastBonus.forEach(function (l, k) {
          if (stateT < 0.4 + k * 0.4) return;
          T(ctx, l[0], cx - 70, 160 + k * 15, 11, l[0] === "PERFECT!" ? "#ff8030" : "#ffd23f");
          T(ctx, "+" + l[1], cx + 70, 160 + k * 15, 11, "#fff", "right");
        });
      }
    } else if (state === "matchEnd") {
      stars();
      var w = players[0].wins >= WINS_NEEDED ? 0 : 1;
      T(ctx, autoplay ? "WINNER" : "VICTORY!", cx, 45, 26, "#ffd23f", "center");
      Game.UI.preview(ctx, players[w].pix, cx, 200, 130, stateT, "won");
      T(ctx, players[w].spec.name + " wins " + players[w].wins + "-" + players[1 - w].wins, cx, 222, 13, "#fff", "center");
      if (!autoplay) {
        T(ctx, "STAGE BONUS +" + stageBonus + "    SCORE " + Game.Score.run, cx, 238, 10, "#ffd23f", "center");
        T(ctx, "Next up: " + roster[stage].spec.name, cx, 256, 11, "#ff6b6b", "center");
        blink("SPACE to continue", 285);
      }
    } else if (state === "gameOver") {
      stars();
      T(ctx, "DEFEATED", cx, 45, 26, "#ff5050", "center");
      Game.UI.preview(ctx, players[1].pix, cx, 200, 130, stateT, "taunt");
      T(ctx, players[1].spec.name + " stopped you at stage " + (stage + 1), cx, 222, 12, "#fff", "center");
      blink("SPACE: try again", 255);
      T(ctx, "N: draw a new fighter (ends this run, score " + Game.Score.run + ")", cx, 275, 10, "#aaa", "center");
    } else if (state === "champion") {
      stars();
      T(ctx, "LADDER CHAMPION", cx, 45, 24, "#ffd23f", "center");
      Game.UI.preview(ctx, you.pix, cx, 200, 130, stateT, "won");
      T(ctx, you.spec.name + " beat all " + roster.length + " opponents!", cx, 222, 12, "#fff", "center");
      T(ctx, "SCORE " + Game.Score.run, cx, 240, 12, "#ffd23f", "center");
      blink("SPACE: back to the title", 260);
      T(ctx, "N: draw a new fighter", cx, 278, 10, "#aaa", "center");
    } else if (state === "entry") {
      stars();
      T(ctx, "NEW HIGH SCORE!", cx, 50, 22, "#ffd23f", "center");
      T(ctx, String(entry.score), cx, 82, 16, "#fff", "center");
      T(ctx, "Enter your initials", cx, 112, 11, "#fff", "center");
      entry.letters.forEach(function (li, k) {
        var x = cx - 40 + k * 40, on = k === entry.pos;
        ctx.fillStyle = on ? "rgba(255,210,63,0.3)" : "rgba(0,0,0,0.5)";
        ctx.fillRect(x - 14, 128, 28, 34);
        if (!on || Math.floor(stateT * 4) % 2 === 0) T(ctx, ABC[li], x, 146, 24, on ? "#ffd23f" : "#fff", "center");
      });
      T(ctx, "Type letters, or arrows up/down to change, left/right to move", cx, 190, 9, "#aaa", "center");
      blink("SPACE when done", 220);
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

  if (/[?&]demo/.test(location.search)) Game.startDemo();
})();
