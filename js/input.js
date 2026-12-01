// Keyboard state for the player's fighter. Game.Input.down[key] = held; Game.Input.take(key) = pressed since last asked.
// Game.Input.lastPress(key) = when the key was last pressed (seconds, Game.now()), for key sequences like down, forward + attack.
// Letters are stored in lower case ("a", "s", "d"); arrows by their names ("ArrowLeft"); Space as " ".

var Game = window.Game || (window.Game = {});

Game.now = function () { return (window.performance ? performance.now() : Date.now()) / 1000; };

(function () {
  var down = {}, pressed = {}, last = {};
  function name(e) { return e.key.length === 1 ? e.key.toLowerCase() : e.key; }

  window.addEventListener("keydown", function (e) {
    var k = name(e);
    if (!down[k]) { pressed[k] = true; last[k] = Game.now(); }
    down[k] = true;
    if ((k.indexOf("Arrow") === 0 || k === " ") && !(Game.Paint && Game.Paint.isOpen())) e.preventDefault();
  });
  window.addEventListener("keyup", function (e) { down[name(e)] = false; });
  window.addEventListener("blur", function () {
    for (var k in down) down[k] = false;
    pressed = {};
  });

  Game.Input = {
    down: down,
    take: function (k) { var was = !!pressed[k]; pressed[k] = false; return was; },
    lastPress: function (k) { return last[k] || -1; },
    clear: function () { pressed = {}; }
  };
})();
