// Score for one run up the ladder, round bonuses, and the high score list (kept in this browser).
//   Game.Score.add(points), .run, .reset(), .roundBonus(fighter, arena, won) -> lines to show
//   Game.Score.table(), .qualifies(score), .save(name, score, stage)

var Game = window.Game || (window.Game = {});

(function () {
  var KEY = "venus-highscores", SIZE = 8;
  // Made-up starting entries, so the list isn't empty on the first play.
  var DEFAULT = [
    { name: "AAA", score: 60000, stage: 9 }, { name: "INK", score: 45000, stage: 7 }, { name: "DOO", score: 32000, stage: 6 },
    { name: "PEN", score: 22000, stage: 4 }, { name: "SKT", score: 15000, stage: 3 }, { name: "ART", score: 9000, stage: 2 },
    { name: "LOL", score: 5000, stage: 1 }, { name: "ZZZ", score: 2000, stage: 1 }
  ];

  function load() {
    try {
      var t = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(t) && t.length) return t;
    } catch (e) { /* storage blocked or empty */ }
    return DEFAULT.slice();
  }

  var Score = {
    run: 0,
    add: function (n) { Score.run += Math.round(n); },
    reset: function () { Score.run = 0; },

    // Bonuses at the end of a round the player won: time left, health left, a perfect round.
    roundBonus: function (you, arena, won) {
      if (!won) return [];
      var lines = [], timeB = Math.ceil(arena.time) * 100, hpB = Math.round(you.hp / you.maxHp * 2000);
      lines.push(["TIME BONUS", timeB], ["HEALTH BONUS", hpB]);
      if (you.hp >= you.maxHp) lines.push(["PERFECT!", 5000]);
      lines.forEach(function (l) { Score.add(l[1]); });
      return lines;
    },

    table: load,
    best: function () { return Math.max(Score.run, load()[0].score); },
    qualifies: function (score) {
      var t = load();
      return score > 0 && (t.length < SIZE || score > t[t.length - 1].score);
    },
    save: function (name, score, stage) {
      var t = load();
      t.push({ name: name, score: score, stage: stage });
      t.sort(function (a, b) { return b.score - a.score; });
      t = t.slice(0, SIZE);
      try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (e) { /* storage blocked: list just isn't kept */ }
      return t;
    }
  };

  Game.Score = Score;
})();
