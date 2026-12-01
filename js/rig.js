// Puppet fighters: Claude draws a character once, cut into parts on a skeleton (js/rig_templates.js);
// this file turns the parts into images and animates them by rotating each part around its joint.
//   Game.rigPix(spec)        -> Promise of a "pix" object for Game.Fighter (or null if the parts are unusable)
//   Game.rigPose(fighter)    -> the pose for this frame (part angles + whole-body offset/scale)
//   Game.drawRig(ctx, rig, pose, flash) draws the puppet in its 96x96 box space
//   Game.drawRigPreview(...) a puppet showing off on the forge screen and intro cards

var Game = window.Game || (window.Game = {});

(function () {
  var TEMPLATES = Game.RIG_TEMPLATES;
  var HUMAN_HEIGHT = 72; // world pixels for the 96-unit box of a size-1.0 character

  Object.keys(TEMPLATES).forEach(function (k) {
    var t = TEMPLATES[k];
    t.byId = {};
    t.parts.forEach(function (p) { t.byId[p.id] = p; });
  });

  // ---- 2D matrices, in canvas order [a, b, c, d, e, f] ----

  function mul(m, n) {
    return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
      m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  }
  // Rotate by a (and scale) around the point (px, py).
  function around(px, py, a, sx, sy) {
    var c = Math.cos(a), s = Math.sin(a);
    sx = sx === undefined ? 1 : sx;
    sy = sy === undefined ? 1 : sy;
    var m = [c * sx, s * sx, -s * sy, c * sy, 0, 0];
    m[4] = px - (m[0] * px + m[2] * py);
    m[5] = py - (m[1] * px + m[3] * py);
    return m;
  }
  function apply(m, x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }

  function matrices(tpl, pose) {
    var root = mul([1, 0, 0, 1, pose.dx || 0, pose.dy || 0], around(tpl.root[0], tpl.root[1], pose.root || 0, pose.sx, pose.sy));
    var mats = {};
    function get(id) {
      if (mats[id]) return mats[id];
      var p = tpl.byId[id];
      var parent = p.parent === "root" ? root : get(p.parent);
      mats[id] = mul(parent, around(p.pivot[0], p.pivot[1], pose[id] || 0));
      return mats[id];
    }
    tpl.parts.forEach(function (p) { get(p.id); });
    return mats;
  }

  // ---- Loading ----

  function partSvg(fragment, res) {
    var inner = fragment;
    if (/<svg/i.test(inner)) inner = inner.replace(/^[\s\S]*?<svg[^>]*>/i, "").replace(/<\/svg>\s*$/i, "");
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="' + res + '" height="' + res + '">' + inner + "</svg>";
  }

  function toCanvas(img, res) {
    var c = document.createElement("canvas");
    c.width = c.height = res;
    c.getContext("2d").drawImage(img, 0, 0, res, res);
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

  // Point of the part farthest from its pivot (the sword tip, the gun muzzle), in box units.
  function farthestPoint(c, pivot) {
    var res = c.width, u = 96 / res, best = null, bestD = -1;
    try {
      var d = c.getContext("2d").getImageData(0, 0, res, res).data;
      for (var i = 0; i < res * res; i += 2) {
        if (d[i * 4 + 3] < 128) continue;
        var x = (i % res) * u, y = Math.floor(i / res) * u;
        var dist = (x - pivot[0]) * (x - pivot[0]) + (y - pivot[1]) * (y - pivot[1]);
        if (dist > bestD) { bestD = dist; best = [x, y]; }
      }
    } catch (e) { /* unreadable canvas: no tip */ }
    return best;
  }

  // Bounding box (in pixels of canvas c) and the most common non-dark colour.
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
        if (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2] < 150) continue;
        var key = "#" + [0, 1, 2].map(function (k) { return ("0" + (d[i * 4 + k] & 0xf0).toString(16)).slice(-2); }).join("");
        counts[key] = (counts[key] || 0) + 1;
        if (counts[key] > best) { best = counts[key]; main = key; }
      }
    } catch (e) { /* unreadable canvas */ }
    if (box.x1 < 0) box = { x0: R * 0.25, x1: R * 0.75, y0: R * 0.1, y1: R * 0.98 };
    var share = {};
    share[main] = 1;
    return { box: box, colorShare: share };
  }

  Game.rigPix = function (spec) {
    var tpl = TEMPLATES[spec.bodyType] || TEMPLATES.biped;
    var size = Math.max(0.3, Math.min(2.2, Number(spec.size) || 1));
    var k = HUMAN_HEIGHT * size / 96;          // world pixels per box unit
    var R = Math.round(96 * k);
    var res = Math.min(256, Math.round(R * 2)); // part images are rendered a bit sharper than needed
    var list = (spec.parts || []).filter(function (p) { return p && tpl.byId[p.id] && typeof p.svg === "string"; });
    return Promise.all(list.map(function (p) { return Game.loadSvg(partSvg(p.svg, res)); })).then(function (imgs) {
      var rig = { tpl: tpl, bodyType: spec.bodyType in TEMPLATES ? spec.bodyType : "biped", parts: {}, k: k, R: R, tips: {} };
      imgs.forEach(function (img, i) {
        if (!img) return;
        var c = toCanvas(img, res), id = list[i].id;
        rig.parts[id] = { img: c, flash: whiteCopy(c) };
        if (id === "weapon" || id === "appendage" || id === "head") rig.tips[id] = farthestPoint(c, tpl.byId[id].pivot);
      });
      var main = rig.parts.torso || rig.parts.body;
      if (!main) return null;
      // A still image of the rest pose for cards and the champion screen; its outline gives the hitbox.
      var sprite = document.createElement("canvas");
      sprite.width = sprite.height = R;
      var g = sprite.getContext("2d");
      g.scale(R / 96, R / 96);
      Game.drawRig(g, rig, Game.rigPose({ pix: { rig: rig }, t: 0, vx: 0, onGround: true, hp: 1, squashT: 0, shieldT: 0, tauntT: 0, landT: 0 }), false);
      var m = measure(sprite);
      return {
        rigged: true, rig: rig, R: R, n: R, scale: 1,
        sprite: sprite, flash: whiteCopy(sprite),
        box: m.box, colorShare: m.colorShare, facing: "right"
      };
    });
  };

  Game.drawRig = function (ctx, rig, pose, flash) {
    var mats = matrices(rig.tpl, pose);
    rig.tpl.parts.forEach(function (p) {
      var part = rig.parts[p.id];
      if (!part) return;
      var m = mats[p.id];
      ctx.save();
      ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
      ctx.drawImage(flash ? part.flash : part.img, 0, 0, 96, 96);
      ctx.restore();
    });
    return mats;
  };

  // Where a part's tip currently is (box units), e.g. for weapon trails and gun muzzles.
  Game.rigTip = function (rig, mats, id) {
    var tip = rig.tips[id];
    return tip && mats[id] ? apply(mats[id], tip[0], tip[1]) : null;
  };

  // ---- Animation ----

  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(p) { p = clamp01(p); return p * p * (3 - 2 * p); }
  function easeOut(p) { p = clamp01(p); return 1 - (1 - p) * (1 - p) * (1 - p); }
  function lerp(a, b, p) {
    var out = {}, k;
    for (k in a) out[k] = a[k];
    for (k in b) {
      var from = a[k] !== undefined ? a[k] : (k === "sx" || k === "sy" ? 1 : 0);
      out[k] = from + (b[k] - from) * p;
    }
    return out;
  }
  function over(base, keys) {
    var out = {}, k;
    for (k in base) out[k] = base[k];
    for (k in keys) out[k] = keys[k];
    return out;
  }

  // Attack animations per body type: "wind" is the wind-up pose, "hit" the strike.
  // Biped weapon angles are given as W = the weapon's direction on screen (0 = forward, -1.57 = up).
  var STYLES = {
    biped: {
      slash: { trail: true, wind: { torso: 0.15, nearUpperArm: -2.7, nearForearm: -0.5, W: -2.3, farUpperArm: 0.4 },
        hit: { torso: -0.3, nearUpperArm: -0.2, nearForearm: -0.1, W: 0.6, nearThigh: -0.7, nearShin: 0.6, farThigh: 0.4, farUpperArm: -0.3 } },
      overhead: { trail: true, wind: { torso: 0.25, nearUpperArm: -3.1, nearForearm: -0.9, W: -1.9, farUpperArm: -2.8, farForearm: -0.6 },
        hit: { torso: -0.45, nearUpperArm: -0.9, nearForearm: 0, W: 0.9, farUpperArm: -0.9, nearThigh: -0.8, nearShin: 0.9, farThigh: 0.3 } },
      thrust: { trail: true, wind: { torso: 0.15, nearUpperArm: 0.5, nearForearm: -2.0, W: 0 },
        hit: { torso: -0.25, nearUpperArm: -1.5, nearForearm: -0.05, W: 0, nearThigh: -0.8, nearShin: 0.5, farThigh: 0.5 } },
      shoot: { wind: { nearUpperArm: -1.5, nearForearm: -0.05, W: 0, farUpperArm: -1.3, farForearm: -0.3 },
        hit: { nearUpperArm: -1.8, nearForearm: -0.15, W: -0.3, torso: 0.15, head: 0.1 } },
      punch: { wind: { torso: 0.1, nearUpperArm: 0.6, nearForearm: -2.3, farUpperArm: -1.0, farForearm: -1.2, W: -0.8 },
        hit: { torso: -0.25, nearUpperArm: -1.55, nearForearm: -0.05, W: 0, nearThigh: -0.5, farThigh: 0.5 } },
      kick: { wind: { torso: 0.2, nearThigh: -1.6, nearShin: 1.8, nearUpperArm: 0.4, farUpperArm: -0.8 },
        hit: { torso: 0.4, nearThigh: -1.6, nearShin: 0.05, nearUpperArm: 0.6, farUpperArm: -1.2, farThigh: 0.2 } },
      spin: { trail: true, spin: true, wind: { torso: 0.2, nearUpperArm: -1.6, nearForearm: 0, W: 0, farUpperArm: -1.4 },
        hit: { nearUpperArm: -1.6, nearForearm: 0, W: 0.2, farUpperArm: -1.6 } },
      headbutt: { wind: { torso: 0.4, head: 0.3, nearUpperArm: 0.5, farUpperArm: 0.6 },
        hit: { torso: -0.6, head: -0.2, nearThigh: -0.6, farThigh: 0.5, nearUpperArm: 0.8, farUpperArm: 0.9 } },
      cast: { glow: true, wind: { nearUpperArm: -2.8, nearForearm: -0.2, farUpperArm: -2.6, farForearm: -0.2, torso: 0.15, W: -1.6 },
        hit: { nearUpperArm: -1.5, nearForearm: 0, farUpperArm: -1.45, farForearm: 0, torso: -0.15, W: 0 } }
    },
    quadruped: {
      whip: { wind: { body: -0.3, head: -0.4, appendage: -2.6, nearFrontLeg: -0.5, farFrontLeg: -0.4 },
        hit: { body: 0.15, head: 0.25, appendage: 0.4 } },
      headbutt: { wind: { body: 0.1, head: 0.45, nearBackLeg: 0.3, farBackLeg: 0.3 },
        hit: { body: -0.05, head: -0.3, appendage: -0.6, nearFrontLeg: -0.4 } },
      stomp: { shake: true, wind: { body: -0.5, nearFrontLeg: -0.9, farFrontLeg: -0.7, head: -0.3, appendage: -1.5 },
        hit: { body: 0.12, nearFrontLeg: 0.1, farFrontLeg: 0.1, head: 0.2, appendage: 0.3 } },
      bite: { wind: { head: -0.35, appendage: 0.5 }, hit: { head: 0.3, appendage: -0.1, body: 0.08 } },
      tailwhip: { wind: { tail: -1.2, body: 0.1 }, hit: { tail: 1.4, body: -0.05 } },
      kick: { wind: { body: 0.25, nearBackLeg: -0.4 }, hit: { body: 0.35, nearBackLeg: 1.2, farBackLeg: 1.0, head: 0.2 } }
    },
    blob: {
      bodyslam: { wind: { sx: 1.25, sy: 0.7, root: 0.2 }, hit: { sx: 1.3, sy: 0.85, root: -0.3, dx: 6 } },
      punch: { wind: { nearArm: 0.8, sx: 1.1, sy: 0.9 }, hit: { nearArm: -1.6, sx: 1.15, sy: 0.95, dx: 4 } },
      shoot: { wind: { nearArm: -1.4, sy: 0.9 }, hit: { nearArm: -1.6, sy: 1.1 } },
      whip: { wind: { nearArm: 1.2, farArm: -0.8, root: 0.15 }, hit: { nearArm: -2.2, root: -0.25, dx: 4 } }
    },
    flyer: {
      wingbeat: { wind: { nearWing: -1.6, farWing: -1.5, body: -0.1 }, hit: { nearWing: 1.0, farWing: 0.9, body: 0.1 } },
      bite: { wind: { head: -0.4, appendage: 0.4 }, hit: { head: 0.3, appendage: -0.1, body: 0.15, dx: 4 } },
      stomp: { wind: { body: -0.4, nearWing: -1.2, farWing: -1.1, legs: -0.6 }, hit: { body: 0.6, nearWing: 0.8, farWing: 0.7, legs: 0.3 } },
      cast: { glow: true, wind: { head: -0.5, body: -0.15, nearWing: -1.0 }, hit: { head: 0.25, appendage: 0.4, nearWing: 0.6 } }
    }
  };
  // Styles a body type can't do fall back to one it can.
  var FALLBACK = {
    biped: { stomp: "overhead", whip: "slash", bite: "headbutt", tailwhip: "spin", wingbeat: "cast", bodyslam: "headbutt" },
    quadruped: { slash: "headbutt", overhead: "stomp", thrust: "headbutt", shoot: "whip", punch: "headbutt", spin: "tailwhip", cast: "whip", wingbeat: "stomp", bodyslam: "headbutt" },
    blob: { slash: "punch", overhead: "bodyslam", thrust: "punch", kick: "bodyslam", spin: "whip", headbutt: "bodyslam", stomp: "bodyslam", bite: "bodyslam", tailwhip: "whip", cast: "shoot", wingbeat: "bodyslam" },
    flyer: { slash: "wingbeat", overhead: "stomp", thrust: "bite", shoot: "cast", punch: "bite", kick: "stomp", spin: "wingbeat", headbutt: "bite", whip: "bite", tailwhip: "wingbeat", bodyslam: "stomp" }
  };
  var DEFAULT_STYLE = { melee: "slash", projectile: "shoot", dash: "headbutt", area: "spin", slam: "stomp", heal: "cast", shield: "cast" };

  Game.rigStyle = function (bodyType, move) {
    var s = move.style || DEFAULT_STYLE[move.type] || "punch";
    var own = STYLES[bodyType] || STYLES.biped;
    if (!own[s]) s = (FALLBACK[bodyType] || {})[s];
    if (!own[s]) s = Object.keys(own)[0];
    return own[s] ? s : null;
  };
  Game.rigStyleInfo = function (bodyType, style) { return (STYLES[bodyType] || {})[style] || {}; };

  function restPose() { return { sx: 1, sy: 1, root: 0, dx: 0, dy: 0 }; }

  // Base pose for what the fighter is doing (idle / walk / air / block / hurt / taunt / victory).
  function basePose(type, f) {
    var t = f.t, b = Math.sin(t * 3), P = restPose();
    var moving = f.onGround && Math.abs(f.vx) > 10, ph = f.walkPhase || 0, s = Math.sin(ph), c = Math.cos(ph);
    var hurt = f.hp <= 0 ? 1 : clamp01(f.squashT / 0.2);

    if (type === "biped") {
      P = over(P, { torso: -0.06 + 0.02 * b, head: 0.03 * b, nearUpperArm: -0.55 + 0.04 * b, nearForearm: -0.7, W: -0.8,
        farUpperArm: -0.35, farForearm: -0.6, nearThigh: -0.25, nearShin: 0.3, farThigh: 0.2, farShin: 0.25, tail: 0.15 * Math.sin(t * 4) });
      if (moving) P = over(P, { torso: -0.14, nearThigh: -0.6 * s, farThigh: 0.6 * s, nearShin: 0.2 + 0.7 * Math.max(0, c), farShin: 0.2 + 0.7 * Math.max(0, -c),
        nearUpperArm: -0.55 + 0.35 * s, farUpperArm: -0.35 - 0.35 * s, tail: 0.3 * s });
      if (!f.onGround && f.flies) P = over(P, { torso: -0.22, nearThigh: 0.35 + 0.1 * Math.sin(t * 3), nearShin: 0.5, farThigh: 0.5, farShin: 0.6, tail: 0.4 });
      else if (!f.onGround) P = over(P, { nearThigh: -0.9, nearShin: 1.2, farThigh: -0.3, farShin: 0.9, nearUpperArm: -1.2, farUpperArm: -1.0, W: -0.6 });
      if (f.shieldT > 0 || f.blocking) P = over(P, { torso: 0.05, farUpperArm: -1.3, farForearm: -0.3, nearUpperArm: -0.9, nearForearm: -1.1, W: -1.2,
        nearThigh: -0.6, nearShin: 1.0, farThigh: -0.1, farShin: 0.8 });
      if (f.tauntT > 0) P = over(P, { torso: 0.18, head: 0.25 + 0.1 * Math.sin(t * 14), farUpperArm: -2.4 + 0.4 * Math.sin(t * 12), farForearm: -0.6 });
      if (f.won) P = over(P, { torso: 0.1, head: 0.2, nearUpperArm: -2.9, nearForearm: -0.3, W: -1.6, farUpperArm: -2.2 + 0.3 * Math.sin(t * 10), dy: -5 * Math.abs(Math.sin(t * 6)) });
      if (hurt > 0) P = lerp(P, over(P, { torso: P.torso + 0.4, head: 0.35, nearUpperArm: P.nearUpperArm + 0.9, farUpperArm: P.farUpperArm + 1.0, dx: -3 }), hurt);
    } else if (type === "quadruped") {
      P = over(P, { body: 0.02 * Math.sin(t * 2.5), head: 0.04 * Math.sin(t * 2.5 + 1), appendage: 0.15 * Math.sin(t * 2), tail: 0.3 * Math.sin(t * 5) });
      if (moving) P = over(P, { nearFrontLeg: 0.45 * s, farBackLeg: 0.45 * s, farFrontLeg: -0.45 * s, nearBackLeg: -0.45 * s,
        head: 0.06 * s, appendage: 0.25 * s, tail: 0.4 * s });
      if (!f.onGround) P = over(P, { nearFrontLeg: -0.6, farFrontLeg: -0.5, nearBackLeg: 0.6, farBackLeg: 0.5, body: -0.1 });
      if (f.shieldT > 0 || f.blocking) P = over(P, { body: 0.1, head: 0.35, appendage: -0.5 });
      if (f.tauntT > 0) P = over(P, { head: -0.2 + 0.2 * Math.sin(t * 12), appendage: -1.8 + 0.3 * Math.sin(t * 8), tail: 0.6 * Math.sin(t * 15) });
      if (f.won) P = over(P, { body: -0.45, nearFrontLeg: -0.8 + 0.2 * Math.sin(t * 8), farFrontLeg: -0.6, head: -0.3, appendage: -2.5 });
      if (hurt > 0) P = lerp(P, over(P, { body: -0.15, head: -0.4, appendage: 0.4, dx: -3 }), hurt);
    } else if (type === "blob") {
      P = over(P, { sx: 1 + 0.04 * Math.sin(t * 4), sy: 1 - 0.04 * Math.sin(t * 4), nearArm: 0.2 * Math.sin(t * 3), farArm: -0.2 * Math.sin(t * 3), face: 0.03 * b });
      if (moving) { var hop = Math.abs(Math.sin(ph)); P = over(P, { dy: -6 * hop, sy: 1 + 0.1 * hop, sx: 1 - 0.07 * hop, root: -0.08 }); }
      if (!f.onGround) P = over(P, { sy: 1.12, sx: 0.9 });
      if (f.shieldT > 0 || f.blocking) P = over(P, { sy: 0.8, sx: 1.15, nearArm: -2.0, farArm: 2.0 });
      if (f.tauntT > 0) P = over(P, { root: 0.15 * Math.sin(t * 14), nearArm: -2.4 + 0.5 * Math.sin(t * 12) });
      if (f.won) P = over(P, { dy: -10 * Math.abs(Math.sin(t * 6)), sy: 1.1, sx: 0.92, nearArm: -2.6, farArm: 2.6 });
      if (hurt > 0) P = lerp(P, over(P, { sx: 0.85, sy: 1.1, root: 0.2, dx: -3 }), hurt);
      if (f.landT > 0) P = over(P, { sx: 1.25, sy: 0.78 });
    } else {
      var flap = Math.sin(t * 10);
      P = over(P, { nearWing: -0.3 + 0.7 * flap, farWing: -0.2 + 0.6 * Math.sin(t * 10 + 0.4), dy: -2 * Math.sin(t * 3),
        body: 0.05 * Math.sin(t * 3), legs: 0.2, tail: 0.3 * Math.sin(t * 4), head: 0.05 * b });
      if (moving) P = over(P, { body: 0.18, nearWing: -0.4 + 0.9 * Math.sin(t * 16), farWing: -0.3 + 0.8 * Math.sin(t * 16 + 0.4), legs: 0.5 });
      if (f.shieldT > 0 || f.blocking) P = over(P, { nearWing: 1.2, farWing: 1.0, body: 0.1, head: 0.3 });
      if (f.tauntT > 0) P = over(P, { head: -0.3 + 0.2 * Math.sin(t * 12), appendage: 0.4 * Math.abs(Math.sin(t * 12)) });
      if (f.won) P = over(P, { nearWing: -1.4 + 1.2 * Math.sin(t * 20), farWing: -1.3 + 1.1 * Math.sin(t * 20 + 0.4), dy: -8 * Math.abs(Math.sin(t * 4)) });
      if (hurt > 0) P = lerp(P, over(P, { body: -0.3, head: -0.3, nearWing: 0.8, dx: -3 }), hurt);
    }
    if (f.landT > 0 && type !== "blob") P = over(P, { sx: 1 + f.landT * 0.8, sy: 1 - f.landT * 0.9 });
    // Wings on bipeds and quadrupeds: big flaps while flying, folded and twitching on the ground.
    P.wings = f.flies && !f.onGround && f.hp > 0 ? -0.35 + 0.75 * Math.sin(t * 12) : 0.06 * Math.sin(t * 2);
    return P;
  }

  Game.rigPose = function (f) {
    var rig = f.pix.rig, type = rig.bodyType, P = basePose(type, f), info;
    // Wind-up: ease into the wind pose. Strike: snap to the hit pose, hold, then settle back.
    if (f.action && f.action.style) {
      info = Game.rigStyleInfo(type, f.action.style);
      var p = 1 - f.action.t / f.action.total;
      if (info.wind) P = lerp(P, over(P, info.wind), ease(p));
    } else if (f.strikeT > 0 && f.strikeStyle) {
      info = Game.rigStyleInfo(type, f.strikeStyle);
      var q = 1 - f.strikeT / f.strikeTotal;
      if (info.wind && info.hit) {
        var wind = over(P, info.wind), hit = over(P, info.hit);
        P = q < 0.25 ? lerp(wind, hit, easeOut(q / 0.25)) : lerp(hit, P, ease((q - 0.25) / 0.75));
      }
      if (info.spin) P.sx = (P.sx || 1) * Math.cos(Math.min(1, q / 0.6) * Math.PI * 2);
    }
    // Bipeds: turn the wanted weapon direction into the weapon's own angle; the shield stays upright.
    if (type === "biped") {
      P.weapon = (P.W !== undefined ? P.W : -0.8) - (P.nearUpperArm || 0) - (P.nearForearm || 0);
      P.offhand = -0.9 * ((P.farUpperArm || 0) + (P.farForearm || 0));
    }
    plantFeet(rig, P, f);
    return P;
  };

  // Moves the whole body up or down so the lowest foot stands on the ground.
  function plantFeet(rig, P, f) {
    var tpl = rig.tpl, feet = tpl.parts.filter(function (p) { return p.feet && rig.parts[p.id]; });
    if (!feet.length || f.hp <= 0) return;
    var mats = matrices(tpl, P), lowest = -Infinity;
    feet.forEach(function (p) { lowest = Math.max(lowest, apply(mats[p.id], p.end[0], p.end[1])[1]); });
    P.dy = (P.dy || 0) + (94 - lowest);
  }

  // A puppet showing off (for the forge screen and intro cards). feetY is where it stands, height the box size in pixels.
  Game.drawRigPreview = function (ctx, pix, x, feetY, height, t, mood) {
    var stub = { pix: pix, t: t, walkPhase: t * 8, vx: mood === "walk" ? 40 : 0, onGround: true, hp: 1, squashT: 0, shieldT: 0,
      tauntT: mood === "taunt" ? 1 : 0, won: mood === "won", landT: 0, action: null, strikeT: 0 };
    var pose = Game.rigPose(stub);
    ctx.save();
    ctx.translate(x, feetY);
    ctx.scale(height / 96, height / 96);
    ctx.translate(-48, -94);
    Game.drawRig(ctx, pix.rig, pose, false);
    ctx.restore();
  };
})();
