// Keyboard state for the player's fighter. Game.Input.down[key] = held; Game.Input.take(key) = pressed since last asked.
// Letters are stored in lower case ("a", "s", "d"); arrows by their names ("ArrowLeft").

var Game = window.Game || (window.Game = {});

(function () {
  var down = {}, pressed = {};
  function name(e) { return e.key.length === 1 ? e.key.toLowerCase() : e.key; }

  window.addEventListener("keydown", function (e) {
    var k = name(e);
    if (!down[k]) pressed[k] = true;
    down[k] = true;
    if (k.indexOf("Arrow") === 0 && !(Game.Paint && Game.Paint.isOpen())) e.preventDefault();
  });
  window.addEventListener("keyup", function (e) { down[name(e)] = false; });
  window.addEventListener("blur", function () { down = {}; pressed = {}; Game.Input.down = down; });

  Game.Input = {
    down: down,
    take: function (k) { var was = !!pressed[k]; pressed[k] = false; return was; },
    clear: function () { pressed = {}; }
  };
})();
