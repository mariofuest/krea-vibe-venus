// Skeleton templates for puppet fighters. All coordinates are in a 96x96 box, character facing RIGHT, ground at y=94.
// Claude draws each part around these joints in the REST pose (standing upright, arms and legs hanging straight down);
// the game then rotates parts around their pivots to animate.
// Parts are listed in drawing order (back to front). "end" = where the next joint / foot is. "feet": parts whose end touches the ground.
// server.py reads this file too (the JSON after "Game.RIG_TEMPLATES ="), so keep it plain JSON.

var Game = window.Game || (window.Game = {});

Game.RIG_TEMPLATES = {
  "biped": {
    "root": [48, 60],
    "parts": [
      { "id": "wings", "parent": "torso", "pivot": [44, 38], "optional": true, "desc": "optional wings growing from the upper back at (44,38), spread up and back behind the body (only if it has wings)" },
      { "id": "farThigh", "parent": "root", "pivot": [45, 62], "end": [45, 77], "feet": false, "desc": "far-side thigh (behind the body), hip at (45,62) to knee at (45,77)" },
      { "id": "farShin", "parent": "farThigh", "pivot": [45, 77], "end": [45, 93], "feet": true, "desc": "far-side lower leg and foot, knee (45,77) down to the sole on y=94, toes pointing right" },
      { "id": "farUpperArm", "parent": "torso", "pivot": [44, 38], "end": [44, 49], "desc": "far-side upper arm, shoulder (44,38) to elbow (44,49)" },
      { "id": "farForearm", "parent": "farUpperArm", "pivot": [44, 49], "end": [44, 59], "desc": "far-side forearm and hand, elbow (44,49) to hand (44,59)" },
      { "id": "tail", "parent": "torso", "pivot": [40, 58], "optional": true, "desc": "optional tail or cape hanging from (40,58)" },
      { "id": "torso", "parent": "root", "pivot": [48, 60], "desc": "chest, belly and hips: from the neck at y=34 down to the hips at y=63, roughly x 38-58" },
      { "id": "head", "parent": "torso", "pivot": [48, 34], "desc": "head, helmet or hat and neck, sitting on (48,34), face looking right, about y 8-35" },
      { "id": "offhand", "parent": "farForearm", "pivot": [44, 59], "optional": true, "desc": "optional item in the far hand at (44,59), e.g. a shield held upright in front of the body, facing right" },
      { "id": "nearThigh", "parent": "root", "pivot": [51, 62], "end": [51, 77], "desc": "near-side thigh, hip (51,62) to knee (51,77)" },
      { "id": "nearShin", "parent": "nearThigh", "pivot": [51, 77], "end": [51, 93], "feet": true, "desc": "near-side lower leg and foot, knee (51,77) down to the sole on y=94, toes pointing right" },
      { "id": "nearUpperArm", "parent": "torso", "pivot": [52, 38], "end": [52, 49], "desc": "near-side upper arm, shoulder (52,38) to elbow (52,49)" },
      { "id": "nearForearm", "parent": "nearUpperArm", "pivot": [52, 49], "end": [52, 59], "desc": "near-side forearm and fist/hand, elbow (52,49) to hand (52,59)" },
      { "id": "weapon", "parent": "nearForearm", "pivot": [52, 59], "optional": true, "desc": "optional main weapon gripped in the near hand at (52,59), pointing HORIZONTALLY FORWARD to the right (a sword's blade, a gun's barrel, a staff's head all extend to the right of x=52)" }
    ]
  },
  "quadruped": {
    "root": [48, 56],
    "parts": [
      { "id": "wings", "parent": "body", "pivot": [52, 40], "optional": true, "desc": "optional wings growing from the back at (52,40), spread up and back (only if it has wings)" },
      { "id": "farBackLeg", "parent": "body", "pivot": [30, 62], "end": [30, 93], "feet": true, "desc": "far-side back leg, hip (30,62) down to the foot on y=94" },
      { "id": "farFrontLeg", "parent": "body", "pivot": [64, 62], "end": [64, 93], "feet": true, "desc": "far-side front leg, shoulder (64,62) down to the foot on y=94" },
      { "id": "tail", "parent": "body", "pivot": [18, 48], "optional": true, "desc": "optional tail attached at (18,48), hanging down/back" },
      { "id": "body", "parent": "root", "pivot": [48, 56], "desc": "the barrel body, roughly x 14-76, y 34-70" },
      { "id": "nearBackLeg", "parent": "body", "pivot": [34, 62], "end": [34, 93], "feet": true, "desc": "near-side back leg, hip (34,62) down to the foot on y=94" },
      { "id": "nearFrontLeg", "parent": "body", "pivot": [68, 62], "end": [68, 93], "feet": true, "desc": "near-side front leg, shoulder (68,62) down to the foot on y=94" },
      { "id": "head", "parent": "body", "pivot": [70, 44], "desc": "neck and head attached at (70,44), head reaching right to about x=90, eye about (80,36)" },
      { "id": "appendage", "parent": "head", "pivot": [84, 50], "optional": true, "desc": "optional trunk, jaw, beak, horn or tongue attached to the head at (84,50), hanging/pointing DOWN at rest" }
    ]
  },
  "blob": {
    "root": [48, 94],
    "parts": [
      { "id": "farArm", "parent": "body", "pivot": [32, 60], "end": [28, 76], "optional": true, "desc": "optional far-side arm/tentacle from (32,60) hanging down" },
      { "id": "body", "parent": "root", "pivot": [48, 94], "desc": "the whole round body, roughly x 18-78, y 26-94, bottom resting flat on y=94" },
      { "id": "face", "parent": "body", "pivot": [60, 56], "optional": true, "desc": "optional eyes and mouth on the right (front) side of the body around (60,56)" },
      { "id": "nearArm", "parent": "body", "pivot": [64, 62], "end": [68, 78], "optional": true, "desc": "optional near-side arm/tentacle from (64,62) hanging down to a hand at (68,78)" },
      { "id": "weapon", "parent": "nearArm", "pivot": [68, 78], "optional": true, "desc": "optional item held at (68,78) pointing horizontally forward to the right" }
    ]
  },
  "flyer": {
    "root": [48, 54],
    "parts": [
      { "id": "farWing", "parent": "body", "pivot": [46, 44], "desc": "far-side wing from the shoulder (46,44), spread up and back" },
      { "id": "tail", "parent": "body", "pivot": [26, 54], "optional": true, "desc": "optional tail from (26,54) trailing back/left" },
      { "id": "legs", "parent": "body", "pivot": [48, 64], "end": [48, 80], "optional": true, "desc": "optional legs/talons hanging from (48,64) down to about y=80" },
      { "id": "body", "parent": "root", "pivot": [48, 54], "desc": "the body, roughly x 26-70, y 40-66" },
      { "id": "head", "parent": "body", "pivot": [66, 44], "desc": "neck and head attached at (66,44), head reaching right to about x=88" },
      { "id": "appendage", "parent": "head", "pivot": [84, 48], "optional": true, "desc": "optional beak, jaw or horn at (84,48)" },
      { "id": "nearWing", "parent": "body", "pivot": [50, 44], "desc": "near-side wing from the shoulder (50,44), spread up and back" },
      { "id": "weapon", "parent": "body", "pivot": [56, 64], "optional": true, "desc": "optional held item at (56,64) pointing horizontally forward" }
    ]
  }
};
