// All sounds are generated in the browser (retro arcade style), no audio files.
// Each fighter has a sound profile (voice, weapon, footsteps, signature), chosen by Claude when forging
// or guessed from what the fighter is. The announcer and taunts use the computer's built-in speech voice.
// Press M to mute.

var Game = window.Game || (window.Game = {});

(function () {
  var VOICES = ["deep", "normal", "high", "robot", "growl", "squeak"];
  var WEAPONS = ["sword", "blunt", "gun", "laser", "magic", "fist", "trunk", "bite", "boing", "wings", "claws"];
  var STEPS = ["heavy", "normal", "light", "none"];
  var SIGNATURES = ["charge", "roar", "trumpet", "zap", "horn", "none"];

  var ac = null, master = null, sfxBus = null, musicBus = null;
  var muted = false;
  try { muted = localStorage.getItem("venus-muted") === "1"; } catch (e) { /* storage blocked */ }

  // Browsers only allow audio after the first click or key press.
  function unlock() {
    if (ac) { if (ac.state === "suspended") ac.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ac.destination);
    sfxBus = ac.createGain();
    sfxBus.connect(master);
    musicBus = ac.createGain();
    musicBus.gain.value = 0.22;
    musicBus.connect(master);
  }
  window.addEventListener("pointerdown", unlock);
  window.addEventListener("keydown", unlock);

  function ready() { return ac && ac.state === "running" && !muted; }

  // ---- Building blocks ----

  // A tone that can slide in pitch. type: sine, square, sawtooth, triangle. vib = vibrato depth in Hz.
  function tone(freq, dur, opts) {
    if (!ready()) return;
    opts = opts || {};
    var t = ac.currentTime + (opts.delay || 0);
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = opts.type || "square";
    o.frequency.setValueAtTime(freq, t);
    if (opts.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t + dur);
    if (opts.vib) {
      var lfo = ac.createOscillator(), lg = ac.createGain();
      lfo.frequency.value = opts.vibRate || 30;
      lg.gain.value = opts.vib;
      lfo.connect(lg);
      lg.connect(o.frequency);
      lfo.start(t);
      lfo.stop(t + dur + 0.05);
    }
    var vol = (opts.vol || 0.3);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(opts.bus || sfxBus);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  var noiseBuf = null;
  // Filtered noise: swooshes, hits, footsteps, crowd. filter freq can slide (from -> to).
  function noise(dur, opts) {
    if (!ready()) return;
    opts = opts || {};
    if (!noiseBuf) {
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var t = ac.currentTime + (opts.delay || 0);
    var src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = noiseBuf;
    src.loop = true;
    f.type = opts.filter || "bandpass";
    f.Q.value = opts.q || 1;
    f.frequency.setValueAtTime(opts.from || 1000, t);
    if (opts.to) f.frequency.exponentialRampToValueAtTime(opts.to, t + dur);
    var vol = opts.vol || 0.3, attack = opts.attack || 0.01;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(opts.bus || sfxBus);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  // ---- Fighter sound profiles ----

  function pick(v, list, def) { return list.indexOf(v) >= 0 ? v : def; }

  // Uses Claude's choice when there is one, otherwise guesses from the fighter's description and moves.
  Game.soundProfile = function (spec) {
    var s = spec.sound || {}, what = ((spec.what || "") + " " + (spec.name || "")).toLowerCase();
    var styles = (spec.moves || []).map(function (m) { return m.style || m.type; }).join(" ");
    var has = function (re) { return re.test(what); };
    var size = spec.size || 1, weight = spec.stats ? spec.stats.weight : 5;
    var guess = {
      voice: has(/robot|bot|mech|android|cyborg/) ? "robot" : has(/mouse|bird|fairy|chick|bunny/) ? "squeak" :
        has(/bear|wolf|dragon|monster|lion|tiger|dino|beast/) ? "growl" : size > 1.5 ? "deep" : size < 0.7 ? "high" : "normal",
      weapon: has(/elephant|trunk/) ? "trunk" : has(/laser|blaster|ray/) ? "laser" : has(/gun|pistol|rifle|cannon/) ? "gun" :
        has(/sword|blade|katana|axe|spear|knight/) ? "sword" : has(/wizard|mage|magic|witch|staff/) ? "magic" :
        has(/slime|blob|jelly/) ? "boing" : has(/bird|bat|dragon|wing/) ? "wings" : /bite/.test(styles) ? "bite" :
        /shoot/.test(styles) ? "laser" : /cast/.test(styles) ? "magic" : has(/hammer|club|mace/) ? "blunt" : "fist",
      footstep: weight >= 8 || size >= 1.6 ? "heavy" : size < 0.7 ? "light" : "normal",
      signature: has(/elephant/) ? "trumpet" : has(/robot|bot|mech/) ? "charge" : has(/dragon|lion|bear|monster|dino/) ? "roar" :
        has(/wizard|mage|magic/) ? "zap" : "none"
    };
    var pitch = Number(s.pitch);
    return {
      voice: pick(s.voice, VOICES, guess.voice),
      weapon: pick(s.weapon, WEAPONS, guess.weapon),
      footstep: pick(s.footstep, STEPS, guess.footstep),
      signature: pick(s.signature, SIGNATURES, guess.signature),
      pitch: isFinite(pitch) && pitch > 0 ? Math.max(0.5, Math.min(2, pitch)) : Math.max(0.5, Math.min(2, 1.1 / Math.sqrt(size))),
      size: size
    };
  };

  // Voice sounds: "hup!" when attacking, "oof" when hit, a long fall when knocked out.
  function voice(p, kind) {
    var base = { deep: 110, normal: 200, high: 360, robot: 260, growl: 90, squeak: 700 }[p.voice] * p.pitch;
    var type = { deep: "triangle", normal: "square", high: "square", robot: "square", growl: "sawtooth", squeak: "sine" }[p.voice];
    var r = 0.9 + Math.random() * 0.2;
    if (p.voice === "robot") {
      if (kind === "attack") { tone(base * 2, 0.05, { type: type, vol: 0.12 }); tone(base * 3, 0.05, { type: type, vol: 0.12, delay: 0.06 }); }
      if (kind === "hurt") tone(base * 2 * r, 0.18, { type: type, to: base * 0.8, vol: 0.14, vib: 60, vibRate: 40 });
      if (kind === "ko") tone(base * 2, 1.0, { type: type, to: 40, vol: 0.18, vib: 40, vibRate: 25 });
      return;
    }
    var vib = p.voice === "growl" ? 25 : 0;
    if (kind === "attack") tone(base * 1.2 * r, 0.12, { type: type, to: base * 1.5, vol: 0.12, vib: vib });
    if (kind === "hurt") tone(base * 1.6 * r, 0.2, { type: type, to: base * 0.7, vol: 0.15, vib: vib });
    if (kind === "ko") tone(base * 2, 0.9, { type: type, to: base * 0.3, vol: 0.2, vib: vib || 8, vibRate: 12 });
  }

  var WEAPON_STYLES = /slash|overhead|thrust|spin/;

  // The sound of an attack being swung, fired or cast.
  function attack(p, style) {
    var w = p.weapon;
    if (style === "shoot" || (style === "cast" && (w === "gun" || w === "laser"))) {
      if (w === "gun") { noise(0.18, { from: 2500, to: 300, vol: 0.5, filter: "lowpass" }); tone(90, 0.15, { type: "sine", to: 40, vol: 0.4 }); }
      else { tone(1400, 0.18, { type: "square", to: 180, vol: 0.18 }); tone(1800, 0.12, { type: "sawtooth", to: 300, vol: 0.08, delay: 0.02 }); }
      return;
    }
    if (style === "cast" || w === "magic") {
      [660, 880, 1100, 1320].forEach(function (f, i) { tone(f, 0.12, { type: "sine", vol: 0.12, delay: i * 0.04 }); });
      noise(0.3, { from: 6000, to: 9000, vol: 0.08, filter: "highpass" });
      return;
    }
    if (style === "whip" && w === "trunk") { noise(0.15, { from: 400, to: 2500, vol: 0.3, q: 2 }); return; }
    if (style === "bite" || w === "bite") { noise(0.04, { from: 3000, vol: 0.4, q: 4 }); noise(0.04, { from: 2500, vol: 0.4, q: 4, delay: 0.08 }); return; }
    if (style === "wingbeat" || w === "wings") { for (var i = 0; i < 3; i++) noise(0.08, { from: 300, to: 900, vol: 0.25, delay: i * 0.07 }); return; }
    if (w === "boing" || style === "bodyslam") { tone(180, 0.3, { type: "sine", to: 520, vol: 0.25, vib: 25, vibRate: 18 }); return; }
    // Swooshes: long and sharp for blades, short and dull for fists and clubs.
    if (WEAPON_STYLES.test(style) && (w === "sword" || w === "claws")) noise(0.22, { from: 800, to: 5000, vol: 0.35, q: 1.5 });
    else noise(0.12, { from: 500, to: 1800, vol: 0.3, q: 1 });
  }

  // The sound of a hit landing.
  function impact(attackerP, targetP, damage, blocked) {
    if (blocked) {
      tone(1200, 0.25, { type: "square", vol: 0.12, vib: 30, vibRate: 50 });
      noise(0.1, { from: 4000, vol: 0.2, q: 3 });
      return;
    }
    var heavy = damage >= 15, w = attackerP.weapon;
    if (w === "sword" || w === "claws") noise(0.12, { from: 3000, to: 1200, vol: 0.4, q: 2 });
    if (w === "laser") tone(300, 0.15, { type: "sawtooth", to: 60, vol: 0.2 });
    if (w === "trunk") tone(240, 0.5, { type: "sawtooth", to: 330, vol: 0.18, vib: 12, vibRate: 7 });
    if (w === "boing") tone(260, 0.25, { type: "sine", to: 90, vol: 0.25, vib: 30, vibRate: 20 });
    tone(heavy ? 70 : 120, heavy ? 0.3 : 0.15, { type: "sine", to: 35, vol: heavy ? 0.6 : 0.4 });
    noise(heavy ? 0.25 : 0.12, { from: 1500, to: 200, vol: heavy ? 0.5 : 0.3, filter: "lowpass" });
  }

  // A signature sound when winding up the strongest move.
  function signature(p) {
    var s = p.signature;
    if (s === "charge") tone(200, 0.5, { type: "square", to: 1600, vol: 0.1, vib: 20, vibRate: 30 });
    if (s === "roar") { tone(80 * p.pitch, 0.6, { type: "sawtooth", to: 60, vol: 0.25, vib: 30, vibRate: 22 }); noise(0.6, { from: 600, to: 300, vol: 0.25, attack: 0.08 }); }
    if (s === "trumpet") { tone(330, 0.12, { type: "sawtooth", to: 360, vol: 0.18 }); tone(440, 0.5, { type: "sawtooth", to: 520, vol: 0.22, vib: 15, vibRate: 7, delay: 0.12 }); }
    if (s === "zap") for (var i = 0; i < 5; i++) tone(800 + Math.random() * 1200, 0.05, { type: "square", vol: 0.1, delay: i * 0.05 });
    if (s === "horn") tone(150, 0.6, { type: "sawtooth", to: 180, vol: 0.2, vib: 6, vibRate: 5 });
  }

  function step(p) {
    if (p.footstep === "none") return;
    if (p.footstep === "heavy") { tone(55, 0.2, { type: "sine", to: 30, vol: 0.45 }); noise(0.1, { from: 300, vol: 0.15, filter: "lowpass" }); }
    else if (p.footstep === "light") noise(0.03, { from: 3000, vol: 0.08, q: 3 });
    else noise(0.05, { from: 900, vol: 0.12, filter: "lowpass" });
  }

  // ---- Crowd ----

  function crowd(strength) {
    // Many voices = noise through a "vocal" band, swelling and fading.
    noise(0.9 + strength, { from: 900, to: 1300, vol: 0.12 + 0.18 * strength, q: 0.8, attack: 0.15 });
    noise(0.7 + strength, { from: 1800, to: 2400, vol: 0.06 + 0.1 * strength, q: 1.2, attack: 0.2 });
  }

  // ---- Speech (announcer and taunts) ----

  function say(text, pitch, rate) {
    if (muted || !window.speechSynthesis || !ac) return;
    var u = new SpeechSynthesisUtterance(text);
    u.pitch = Math.max(0, Math.min(2, pitch));
    u.rate = Math.max(0.5, Math.min(2, rate));
    u.volume = 0.9;
    var voices = speechSynthesis.getVoices().filter(function (v) { return /^en/i.test(v.lang); });
    if (voices.length) u.voice = voices[0];
    speechSynthesis.speak(u);
  }

  // ---- Music: a short looping chiptune that speeds up near the end of a round ----

  var NOTE = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
  var BASS = [45, 45, 57, 45, 48, 48, 60, 48, 43, 43, 55, 43, 40, 40, 52, 44];
  var LEAD = [69, 0, 72, 76, 0, 74, 72, 0, 67, 0, 71, 74, 76, 0, 79, 76];
  var music = { on: false, step: 0, next: 0, fast: false, timer: null };

  function schedule() {
    if (!music.on || !ready()) return;
    var stepLen = music.fast ? 0.1 : 0.13;
    while (music.next < ac.currentTime + 0.15) {
      var i = music.step % 16, delay = Math.max(0, music.next - ac.currentTime);
      tone(NOTE(BASS[i]), stepLen * 0.9, { type: "triangle", vol: 0.5, delay: delay, bus: musicBus });
      if (LEAD[i] && (music.step >> 4) % 2 === 1) tone(NOTE(LEAD[i]), stepLen * 0.8, { type: "square", vol: 0.15, delay: delay, bus: musicBus });
      if (i % 4 === 0) noise(0.05, { from: 6000, vol: 0.2, filter: "highpass", delay: delay, bus: musicBus });
      music.step++;
      music.next += stepLen;
    }
  }

  // ---- Special-move sounds (js/specials.js) ----

  function fx(kind, n) {
    if (kind === "super") {
      tone(120, 0.9, { type: "sawtooth", to: 1200, vol: 0.18, vib: 20, vibRate: 25 });
      noise(0.9, { from: 300, to: 6000, vol: 0.2, attack: 0.3 });
      [0, 4, 7, 12].forEach(function (m, i) { tone(NOTE(72 + m), 0.15, { type: "square", vol: 0.12, delay: 0.5 + i * 0.08 }); });
      crowd(0.6);
    }
    if (kind === "ex") { tone(900, 0.1, { type: "square", to: 1800, vol: 0.12 }); tone(1350, 0.15, { type: "sine", to: 2400, vol: 0.1, delay: 0.05 }); }
    if (kind === "parry") { tone(1800, 0.3, { type: "square", vol: 0.15, vib: 40, vibRate: 60 }); tone(2700, 0.25, { type: "sine", vol: 0.15, delay: 0.02 }); }
    if (kind === "throw") noise(0.25, { from: 300, to: 1500, vol: 0.3, q: 1 });
    if (kind === "trip") tone(400, 0.2, { type: "square", to: 120, vol: 0.15 });
    if (kind === "dizzy") for (var i = 0; i < 4; i++) tone(i % 2 ? 1500 : 1900, 0.08, { type: "sine", vol: 0.12, delay: i * 0.1 });
    if (kind === "rage") { tone(70, 0.8, { type: "sawtooth", to: 50, vol: 0.25, vib: 40, vibRate: 20 }); noise(0.8, { from: 500, to: 200, vol: 0.2, attack: 0.1 }); }
    if (kind === "combo") tone(NOTE(76 + Math.min(12, (n || 2) * 2)), 0.08, { type: "square", vol: 0.1 });
    if (kind === "blip") tone(880, 0.05, { type: "square", vol: 0.1 });
    if (kind === "coin") { tone(NOTE(83), 0.08, { type: "square", vol: 0.15 }); tone(NOTE(88), 0.3, { type: "square", vol: 0.15, delay: 0.08 }); }
  }

  // ---- Public ----

  Game.Sound = {
    toggleMute: function () {
      muted = !muted;
      try { localStorage.setItem("venus-muted", muted ? "1" : "0"); } catch (e) { /* storage blocked */ }
      if (master) master.gain.value = muted ? 0 : 0.5;
      if (muted && window.speechSynthesis) speechSynthesis.cancel();
      return muted;
    },
    isMuted: function () { return muted; },
    voice: function (f, kind) { voice(f.sound, kind); },
    attack: function (f, style) { attack(f.sound, style || ""); voice(f.sound, "attack"); },
    signature: function (f) { signature(f.sound); },
    impact: function (attacker, target, damage, blocked) {
      impact(attacker.sound, target.sound, damage, blocked);
      if (!blocked) voice(target.sound, "hurt");
      if (damage >= 15) crowd(0.4);
    },
    step: function (f) { step(f.sound); },
    land: function (f) { tone(70 * Math.max(0.6, 1.5 - f.sound.size * 0.4), 0.2, { type: "sine", to: 35, vol: 0.4 }); },
    ko: function (f) { voice(f.sound, "ko"); crowd(1); },
    announce: function (text) { say(text, 0.6, 0.95); },
    // Taunts are spoken in a voice that fits the fighter: low and slow for big ones, high and quick for small ones.
    taunt: function (spec) {
      var p = Game.soundProfile(spec);
      var pitch = { deep: 0.3, normal: 1, high: 1.5, robot: 0.7, growl: 0.2, squeak: 2 }[p.voice] * Math.min(1.4, p.pitch);
      var rate = p.voice === "robot" ? 0.85 : 1.25 - 0.2 * p.size;
      say(spec.name + "! " + spec.taunt, pitch, rate);
    },
    jingle: function () { [60, 64, 67, 72].forEach(function (m, i) { tone(NOTE(m + 12), 0.2, { type: "square", vol: 0.18, delay: i * 0.12 }); }); },
    musicStart: function () {
      if (!ac || music.on) return;
      music.on = true;
      music.next = ac.currentTime + 0.05;
      music.timer = setInterval(schedule, 40);
    },
    musicStop: function () { music.on = false; clearInterval(music.timer); },
    musicFast: function (fast) { music.fast = fast; },
    fx: fx
  };
})();
