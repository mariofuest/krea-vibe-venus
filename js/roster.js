// The AI opponents of the ladder, easiest first. Made by tools/forge_roster.py (Claude designs them from a description).

var Game = window.Game || (window.Game = {});

Game.ROSTER = [
 {
  "what": "A wobbly green slime blob with a goofy grin that bounces and body-slams",
  "name": "Gloop Jiggler",
  "taunt": "Wanna squish? Too late, I already squished your lunch!",
  "bodyType": "blob",
  "size": 1.1,
  "personality": "chaotic",
  "canFly": false,
  "ranged": false,
  "stats": {
   "health": 130,
   "speed": 5,
   "weight": 7,
   "defense": 3
  },
  "moves": [
   {
    "name": "Splat Slam",
    "type": "slam",
    "style": "bodyslam",
    "damage": 26,
    "range": 60,
    "cooldown": 3.5,
    "knockback": 7
   },
   {
    "name": "Jelly Bounce",
    "type": "dash",
    "style": "bodyslam",
    "damage": 14,
    "range": 110,
    "cooldown": 2.2,
    "knockback": 5
   },
   {
    "name": "Goo Slap",
    "type": "melee",
    "style": "whip",
    "damage": 8,
    "range": 35,
    "cooldown": 0.8,
    "knockback": 3
   }
  ],
  "sound": {
   "voice": "squeak",
   "pitch": 0.9,
   "weapon": "boing",
   "footstep": "light",
   "signature": "charge"
  },
  "parts": [
   {
    "id": "farArm",
    "svg": "<path d=\"M30 58 Q22 66 24 76 Q26 82 31 78 Q34 70 36 62 Z\" fill=\"#2f9e4a\" stroke=\"#0f3d1c\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><circle cx=\"27\" cy=\"79\" r=\"5\" fill=\"#2f9e4a\" stroke=\"#0f3d1c\" stroke-width=\"1.5\"/>"
   },
   {
    "id": "body",
    "svg": "<path d=\"M18 80 Q14 58 28 40 Q40 24 54 27 Q72 30 77 52 Q82 70 78 82 Q80 94 70 94 L28 94 Q16 94 18 80 Z\" fill=\"#4cc968\" stroke=\"#0f3d1c\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M20 82 Q18 90 28 92 L70 92 Q78 90 77 82 Q60 90 20 82 Z\" fill=\"#2f9e4a\"/><path d=\"M24 56 Q26 42 38 34 Q30 46 30 58 Z\" fill=\"#8ef0a0\"/><ellipse cx=\"36\" cy=\"34\" rx=\"5\" ry=\"3\" fill=\"#c8ffd2\" transform=\"rotate(-30 36 34)\"/><circle cx=\"30\" cy=\"72\" r=\"3\" fill=\"#2f9e4a\"/><circle cx=\"44\" cy=\"82\" r=\"2.5\" fill=\"#2f9e4a\"/><path d=\"M46 28 Q50 20 54 28 Z\" fill=\"#4cc968\" stroke=\"#0f3d1c\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M18 80 Q14 58 28 40 Q40 24 54 27 Q72 30 77 52 Q82 70 78 82 Q80 94 70 94 L28 94 Q16 94 18 80 Z\" fill=\"none\" stroke=\"#0f3d1c\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/>"
   },
   {
    "id": "face",
    "svg": "<ellipse cx=\"56\" cy=\"48\" rx=\"7\" ry=\"8\" fill=\"#fff\" stroke=\"#0f3d1c\" stroke-width=\"1.5\"/><ellipse cx=\"70\" cy=\"50\" rx=\"6\" ry=\"7\" fill=\"#fff\" stroke=\"#0f3d1c\" stroke-width=\"1.5\"/><circle cx=\"58\" cy=\"49\" r=\"3\" fill=\"#111\"/><circle cx=\"72\" cy=\"51\" r=\"2.5\" fill=\"#111\"/><circle cx=\"59\" cy=\"48\" r=\"1\" fill=\"#fff\"/><path d=\"M50 41 L62 44\" stroke=\"#0f3d1c\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M64 44 L75 43\" stroke=\"#0f3d1c\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M49 61 Q62 76 77 60 Q63 64 49 61 Z\" fill=\"#3a0f1a\" stroke=\"#0f3d1c\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M52 62 L55 66 L58 63 L61 67 L64 63 L67 66 L70 62 Q61 64 52 62 Z\" fill=\"#fff\"/><ellipse cx=\"62\" cy=\"70\" rx=\"4\" ry=\"2\" fill=\"#ff6f8a\"/>"
   },
   {
    "id": "nearArm",
    "svg": "<path d=\"M62 60 Q72 62 74 72 Q74 80 68 82 Q63 78 63 72 Q62 66 60 64 Z\" fill=\"#4cc968\" stroke=\"#0f3d1c\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><circle cx=\"68\" cy=\"78\" r=\"6\" fill=\"#4cc968\" stroke=\"#0f3d1c\" stroke-width=\"1.5\"/><path d=\"M65 76 Q66 73 69 74\" stroke=\"#8ef0a0\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\"/>"
   }
  ],
  "id": "slime"
 },
 {
  "what": "A grumpy bumblebee brawler with a huge stinger who dive-bombs foes",
  "name": "GRUMBLE STING",
  "taunt": "Bzzzt off! I haven't had my nectar yet!",
  "bodyType": "flyer",
  "size": 0.7,
  "personality": "aggressive",
  "canFly": true,
  "ranged": false,
  "stats": {
   "health": 110,
   "speed": 7,
   "weight": 3,
   "defense": 3
  },
  "moves": [
   {
    "name": "Stinger Jab",
    "type": "melee",
    "style": "thrust",
    "damage": 14,
    "range": 45,
    "cooldown": 0.9,
    "knockback": 3
   },
   {
    "name": "Dive Bomb",
    "type": "dash",
    "style": "bodyslam",
    "damage": 24,
    "range": 140,
    "cooldown": 3.5,
    "knockback": 7
   },
   {
    "name": "Wing Buzz",
    "type": "area",
    "style": "wingbeat",
    "damage": 9,
    "range": 70,
    "cooldown": 2.5,
    "knockback": 5
   }
  ],
  "sound": {
   "voice": "growl",
   "pitch": 1.5,
   "weapon": "claws",
   "footstep": "none",
   "signature": "charge"
  },
  "parts": [
   {
    "id": "farWing",
    "svg": "<g stroke='#2a2a45' stroke-width='1.5' stroke-linejoin='round'><path d='M46 44 C38 26 34 12 44 8 C54 8 56 28 50 44 Z' fill='#9fd0ea'/><path d='M46 44 C42 30 40 18 44 12 C48 14 50 28 48 44 Z' fill='#c9e8f6' stroke='none'/></g>"
   },
   {
    "id": "tail",
    "svg": "<g stroke='#2a2a45' stroke-width='1.5' stroke-linejoin='round'><path d='M30 50 L12 60 L4 74 L8 80 L18 70 L32 66 Z' fill='#2b2b3a'/><path d='M4 74 L8 80 L14 74 Z' fill='#e8d8b0'/><path d='M4 74 L-2 84 L8 80 Z' fill='#d8d0c0'/></g>"
   },
   {
    "id": "legs",
    "svg": "<g stroke='#2a2a45' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' fill='none'><path d='M42 62 L40 74 L36 80' stroke-width='3.5'/><path d='M54 62 L56 74 L60 80' stroke-width='3.5'/><path d='M42 62 L40 74 L36 80' stroke='#3a3a4a' stroke-width='1.5'/><path d='M54 62 L56 74 L60 80' stroke='#3a3a4a' stroke-width='1.5'/></g>"
   },
   {
    "id": "body",
    "svg": "<g stroke='#2a2a45' stroke-width='1.5' stroke-linejoin='round'><ellipse cx='48' cy='53' rx='23' ry='14' fill='#f6c62a'/><path d='M36 40 C32 48 32 58 36 66 L42 66 C38 58 38 48 42 40 Z' fill='#2b2b3a'/><path d='M50 39 C46 48 46 58 50 67 L57 66 C53 58 53 48 57 40 Z' fill='#2b2b3a'/><path d='M30 50 C28 54 28 58 32 62 L34 48 Z' fill='#2b2b3a'/><path d='M44 41 C54 38 64 42 68 50 C60 44 52 44 44 41 Z' fill='#ffe680' stroke='none'/><ellipse cx='58' cy='58' rx='9' ry='6' fill='#e8a81a' stroke='none'/><path d='M26 52 L22 56 L26 60 Z' fill='#f6c62a'/></g>"
   },
   {
    "id": "head",
    "svg": "<g stroke='#2a2a45' stroke-width='1.5' stroke-linejoin='round' stroke-linecap='round'><path d='M72 36 C76 24 80 18 86 16' fill='none' stroke-width='1.5'/><circle cx='86' cy='16' r='2.5' fill='#2b2b3a'/><path d='M66 36 C64 28 68 20 72 14 L80 12' fill='none'/><circle cx='80' cy='12' r='2.5' fill='#2b2b3a'/><circle cx='76' cy='46' r='13' fill='#f6c62a'/><path d='M66 40 C68 34 76 33 84 38 C80 40 72 40 66 40 Z' fill='#e8a81a' stroke='none'/><ellipse cx='80' cy='44' rx='6' ry='6' fill='#fff'/><circle cx='82' cy='45' r='2.5' fill='#2a2a45' stroke='none'/><path d='M72 36 L87 43 L86 40 L74 33 Z' fill='#2b2b3a'/><path d='M74 54 C78 51 84 52 87 55' fill='none' stroke-width='2'/><path d='M70 40 L66 36' stroke-width='1.5' fill='none'/></g>"
   },
   {
    "id": "appendage",
    "svg": "<g stroke='#2a2a45' stroke-width='1.5' stroke-linejoin='round'><path d='M80 50 L88 52 L84 58 Z' fill='#b02a2a'/></g>"
   },
   {
    "id": "nearWing",
    "svg": "<g stroke='#2a2a45' stroke-width='1.5' stroke-linejoin='round'><path d='M50 44 C38 30 24 14 30 6 C42 2 56 22 54 44 Z' fill='#b5e0f5'/><path d='M50 44 C42 32 34 18 34 10 C42 12 50 26 52 42 Z' fill='#e0f4fc' stroke='none'/><path d='M50 44 C44 34 38 24 32 12' fill='none' stroke='#6aa8c8'/></g>"
   }
  ],
  "id": "bee"
 },
 {
  "what": "A scrappy grey wolf brawler with sharp claws and snapping fangs",
  "name": "Fangor Gritmaw",
  "taunt": "I've got a bark AND a bite, and you're about to meet the bite!",
  "bodyType": "quadruped",
  "size": 0.8,
  "personality": "aggressive",
  "canFly": false,
  "ranged": false,
  "stats": {
   "health": 110,
   "speed": 8,
   "weight": 4,
   "defense": 3
  },
  "moves": [
   {
    "name": "Fang Snap",
    "type": "melee",
    "style": "bite",
    "damage": 12,
    "range": 30,
    "cooldown": 0.8,
    "knockback": 2
   },
   {
    "name": "Moonlit Pounce",
    "type": "dash",
    "style": "bodyslam",
    "damage": 18,
    "range": 120,
    "cooldown": 3,
    "knockback": 6
   },
   {
    "name": "Claw Frenzy",
    "type": "melee",
    "style": "slash",
    "damage": 9,
    "range": 35,
    "cooldown": 0.6,
    "knockback": 1
   }
  ],
  "sound": {
   "voice": "growl",
   "pitch": 0.9,
   "weapon": "claws",
   "footstep": "normal",
   "signature": "roar"
  },
  "parts": [
   {
    "id": "farBackLeg",
    "svg": "<path d=\"M26 58 Q22 70 28 80 L27 90 L21 94 L37 94 L37 86 L38 72 L38 58 Z\" fill=\"#5d6470\" stroke=\"#1a1d24\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M24 94 v-3 M28 94 v-3 M32 94 v-3\" stroke=\"#1a1d24\" stroke-width=\"1.2\"/>"
   },
   {
    "id": "farFrontLeg",
    "svg": "<path d=\"M58 58 L58 80 L57 90 L56 94 L72 94 L72 88 L70 78 L70 58 Z\" fill=\"#5d6470\" stroke=\"#1a1d24\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M60 94 v-3 M64 94 v-3 M68 94 v-3\" stroke=\"#1a1d24\" stroke-width=\"1.2\"/>"
   },
   {
    "id": "tail",
    "svg": "<path d=\"M20 46 Q8 44 6 56 Q4 68 12 76 Q10 62 16 56 Q22 54 24 52 Z\" fill=\"#8a919c\" stroke=\"#1a1d24\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M6 56 Q4 68 12 76 Q9 66 10 58 Z\" fill=\"#3b4049\" stroke=\"#1a1d24\" stroke-width=\"1\" stroke-linejoin=\"round\"/>"
   },
   {
    "id": "body",
    "svg": "<path d=\"M16 48 Q14 38 28 35 Q46 30 64 34 Q78 38 76 52 Q74 66 62 68 Q44 72 26 68 Q16 64 16 48 Z\" fill=\"#8a919c\" stroke=\"#1a1d24\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M28 36 Q46 30 64 35 Q70 38 72 42 Q50 36 28 42 Z\" fill=\"#4a505a\" stroke=\"none\"/><path d=\"M30 62 Q46 68 64 62 Q62 70 46 70 Q32 70 30 62 Z\" fill=\"#c9ced6\" stroke=\"#1a1d24\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M36 40 l4 8 M46 38 l4 9 M56 38 l3 8\" stroke=\"#3b4049\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M24 60 Q18 54 22 46\" fill=\"none\" stroke=\"#1a1d24\" stroke-width=\"1.2\"/>"
   },
   {
    "id": "nearBackLeg",
    "svg": "<path d=\"M30 56 Q24 70 30 80 L29 90 L23 94 L40 94 L40 86 L41 72 L41 56 Z\" fill=\"#8a919c\" stroke=\"#1a1d24\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M33 58 Q38 68 36 78 Q34 68 30 60 Z\" fill=\"#aab0ba\" stroke=\"none\"/><path d=\"M26 94 v-4 M31 94 v-4 M36 94 v-4\" stroke=\"#1a1d24\" stroke-width=\"1.3\"/><path d=\"M25 94 l-2 2 M30 94 l-2 2 M35 94 l-2 2\" stroke=\"#f2efe6\" stroke-width=\"0\"/>"
   },
   {
    "id": "nearFrontLeg",
    "svg": "<path d=\"M62 56 L62 80 L61 90 L59 94 L77 94 L77 88 L74 78 L74 56 Z\" fill=\"#8a919c\" stroke=\"#1a1d24\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M63 58 L66 78 L64 90 L63 78 Z\" fill=\"#aab0ba\" stroke=\"none\"/><path d=\"M65 94 v-4 M70 94 v-4 M75 94 v-4\" stroke=\"#1a1d24\" stroke-width=\"1.3\"/><path d=\"M76 94 l2 -2\" stroke=\"#f2efe6\" stroke-width=\"1.5\"/>"
   },
   {
    "id": "head",
    "svg": "<path d=\"M62 36 Q66 28 74 30 L74 22 L79 29 L84 29 L85 21 L89 31 Q92 36 90 42 L91 46 Q90 50 82 50 L72 50 Q64 54 62 50 Z\" fill=\"#8a919c\" stroke=\"#1a1d24\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M74 23 L77 29 L74 30 Z M85 22 L87 30 L84 29 Z\" fill=\"#3b4049\" stroke=\"none\"/><path d=\"M80 40 Q88 38 91 44 Q90 49 82 49 Q78 46 80 40 Z\" fill=\"#c9ced6\" stroke=\"#1a1d24\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><circle cx=\"91\" cy=\"43\" r=\"2.2\" fill=\"#15171c\"/><path d=\"M75 33 L85 31 L84 36 L77 38 Z\" fill=\"#ffd23f\" stroke=\"#1a1d24\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><circle cx=\"81\" cy=\"35\" r=\"1.6\" fill=\"#15171c\"/><path d=\"M73 29 L84 32\" stroke=\"#1a1d24\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M64 40 L70 44 L64 46 Z\" fill=\"#5d6470\" stroke=\"#1a1d24\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M82 47 l2 4 l2 -4 Z\" fill=\"#fff\" stroke=\"#1a1d24\" stroke-width=\"1\" stroke-linejoin=\"round\"/>"
   },
   {
    "id": "appendage",
    "svg": "<path d=\"M80 48 Q86 47 90 48 L89 51 L87 54 L85 51 L83 55 L81 51 Z\" fill=\"#f5f2ea\" stroke=\"#1a1d24\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M81 48 Q85 50 89 48 L88 50 Q85 52 82 50 Z\" fill=\"#c2403a\" stroke=\"none\"/>"
   }
  ],
  "id": "wolf"
 },
 {
  "what": "A cocky young swordsman in leather armour with a big red scarf and a long blade",
  "name": "Brash Blade Rook",
  "taunt": "Nice stance! Shame it's about to be my stance.",
  "bodyType": "biped",
  "size": 1,
  "personality": "aggressive",
  "canFly": false,
  "ranged": false,
  "stats": {
   "health": 110,
   "speed": 7,
   "weight": 4,
   "defense": 3
  },
  "moves": [
   {
    "name": "Quick Slash",
    "type": "melee",
    "style": "slash",
    "damage": 10,
    "range": 45,
    "cooldown": 0.7,
    "knockback": 3
   },
   {
    "name": "Lunge Stab",
    "type": "dash",
    "style": "thrust",
    "damage": 16,
    "range": 70,
    "cooldown": 2,
    "knockback": 5
   },
   {
    "name": "Skyfall Cleave",
    "type": "melee",
    "style": "overhead",
    "damage": 24,
    "range": 48,
    "cooldown": 3.5,
    "knockback": 7
   }
  ],
  "sound": {
   "voice": "normal",
   "pitch": 1.2,
   "weapon": "sword",
   "footstep": "normal",
   "signature": "charge"
  },
  "parts": [
   {
    "id": "tail",
    "svg": "<path d=\"M40 56 L30 62 L22 80 L28 78 L26 90 L38 70 L44 60 Z\" fill=\"#c8283a\" stroke=\"#2a0e14\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M36 62 L28 76\" stroke=\"#8e1828\" stroke-width=\"1.5\"/>"
   },
   {
    "id": "farThigh",
    "svg": "<rect x=\"40\" y=\"60\" width=\"11\" height=\"18\" rx=\"4\" fill=\"#4a5878\" stroke=\"#1a1f2e\" stroke-width=\"1.5\"/>"
   },
   {
    "id": "farShin",
    "svg": "<circle cx=\"45\" cy=\"77\" r=\"5.5\" fill=\"#4a5878\" stroke=\"#1a1f2e\" stroke-width=\"1.5\"/><path d=\"M40 78 L50 78 L50 88 L56 90 L57 94 L39 94 L40 88 Z\" fill=\"#5a3a22\" stroke=\"#1a1f2e\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><rect x=\"40\" y=\"80\" width=\"10\" height=\"3\" fill=\"#7a5230\"/>"
   },
   {
    "id": "farUpperArm",
    "svg": "<rect x=\"39.500\" y=\"36\" width=\"9\" height=\"14\" rx=\"4\" fill=\"#e8b48a\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/>"
   },
   {
    "id": "farForearm",
    "svg": "<rect x=\"40\" y=\"47\" width=\"8\" height=\"10\" rx=\"3\" fill=\"#e8b48a\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/><rect x=\"39.500\" y=\"48\" width=\"9\" height=\"5\" fill=\"#5a3a22\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/><circle cx=\"44\" cy=\"58\" r=\"4\" fill=\"#8a5a32\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/>"
   },
   {
    "id": "torso",
    "svg": "<path d=\"M39 34 L57 34 L60 48 L58 64 L38 64 L37 48 Z\" fill=\"#8a5a32\" stroke=\"#2a1a12\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M42 36 L54 36 L56 50 L40 50 Z\" fill=\"#a8723e\"/><path d=\"M38 54 L58 54 L58 60 L38 60 Z\" fill=\"#3a2414\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/><rect x=\"45\" y=\"54\" width=\"6\" height=\"6\" fill=\"#f2c230\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/><path d=\"M38 62 L58 62 L58 66 L38 66 Z\" fill=\"#4a5878\" stroke=\"#1a1f2e\" stroke-width=\"1.5\"/><path d=\"M40 34 L56 34 L58 40 L48 44 L38 40 Z\" fill=\"#c8283a\" stroke=\"#2a0e14\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M44 44 L48 50 L52 44\" fill=\"none\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/>"
   },
   {
    "id": "head",
    "svg": "<rect x=\"44\" y=\"28\" width=\"8\" height=\"8\" fill=\"#e8b48a\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/><path d=\"M36 22 Q36 8 50 8 Q62 8 62 20 L62 28 Q62 34 54 34 L44 34 Q36 32 36 22 Z\" fill=\"#f0bd92\" stroke=\"#2a1a12\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M33 24 Q30 6 46 5 Q60 3 64 14 L58 14 L60 18 L52 15 L48 20 L44 14 L40 20 L38 28 Z\" fill=\"#e8602a\" stroke=\"#2a1a12\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M33 10 L24 6 L32 16 Z\" fill=\"#e8602a\" stroke=\"#2a1a12\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M34 14 L36 22 L42 20 Z\" fill=\"#b8401a\"/><path d=\"M47 17 L58 19\" stroke=\"#2a1a12\" stroke-width=\"2\" stroke-linecap=\"round\"/><ellipse cx=\"54\" cy=\"22\" rx=\"3\" ry=\"3.500\" fill=\"#fff\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/><circle cx=\"55\" cy=\"22.500\" r=\"1.600\" fill=\"#1a4a8a\"/><path d=\"M51 28 Q57 31 61 26\" fill=\"none\" stroke=\"#2a1a12\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><path d=\"M57 29 L59 27\" stroke=\"#fff\" stroke-width=\"1.5\"/><path d=\"M62 22 L64 24 L61 25 Z\" fill=\"#d9966a\" stroke=\"#2a1a12\" stroke-width=\"1\"/><path d=\"M47 24 L50 25\" stroke=\"#b8401a\" stroke-width=\"1.500\"/>"
   },
   {
    "id": "offhand",
    "svg": "<path d=\"M42 56 L46 56 L46 62 L42 62 Z\" fill=\"#8a5a32\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/>"
   },
   {
    "id": "nearThigh",
    "svg": "<rect x=\"46\" y=\"60\" width=\"11\" height=\"18\" rx=\"4\" fill=\"#5f6f94\" stroke=\"#1a1f2e\" stroke-width=\"1.5\"/>"
   },
   {
    "id": "nearShin",
    "svg": "<circle cx=\"51\" cy=\"77\" r=\"5.5\" fill=\"#5f6f94\" stroke=\"#1a1f2e\" stroke-width=\"1.5\"/><path d=\"M46 78 L56 78 L56 88 L63 90 L64 94 L45 94 L46 88 Z\" fill=\"#6e4528\" stroke=\"#1a1f2e\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><rect x=\"46\" y=\"80\" width=\"10\" height=\"3\" fill=\"#8a5a32\"/>"
   },
   {
    "id": "nearUpperArm",
    "svg": "<rect x=\"47.500\" y=\"36\" width=\"9\" height=\"14\" rx=\"4\" fill=\"#f0bd92\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/><circle cx=\"52\" cy=\"38\" r=\"5.500\" fill=\"#8a5a32\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/>"
   },
   {
    "id": "nearForearm",
    "svg": "<rect x=\"48\" y=\"47\" width=\"8\" height=\"10\" rx=\"3\" fill=\"#f0bd92\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/><rect x=\"47.500\" y=\"48\" width=\"9\" height=\"5\" fill=\"#6e4528\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/><circle cx=\"52\" cy=\"58\" r=\"4.500\" fill=\"#f0bd92\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/>"
   },
   {
    "id": "weapon",
    "svg": "<rect x=\"47\" y=\"56\" width=\"9\" height=\"6\" rx=\"2\" fill=\"#5a3a22\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/><rect x=\"56\" y=\"52\" width=\"4\" height=\"14\" rx=\"1.500\" fill=\"#f2c230\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/><path d=\"M60 56 L86 56 L94 59 L86 62 L60 62 Z\" fill=\"#d8e4f0\" stroke=\"#1a2030\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M61 59 L88 59\" stroke=\"#8aa0bc\" stroke-width=\"1.5\"/><circle cx=\"46\" cy=\"59\" r=\"2.500\" fill=\"#f2c230\" stroke=\"#2a1a12\" stroke-width=\"1.5\"/>"
   }
  ],
  "id": "swordfighter"
 },
 {
  "what": "A cocky green-hooded forest outlaw archer who robs the rich with a longbow",
  "name": "Robin Hoodlum",
  "taunt": "Nice purse! It'd look better in MY pocket!",
  "bodyType": "biped",
  "size": 1,
  "personality": "tricky",
  "canFly": false,
  "ranged": true,
  "stats": {
   "health": 110,
   "speed": 7,
   "weight": 4,
   "defense": 3
  },
  "moves": [
   {
    "name": "Longshot",
    "type": "projectile",
    "style": "shoot",
    "damage": 14,
    "range": 220,
    "cooldown": 1.2,
    "knockback": 3
   },
   {
    "name": "Boot to the Purse",
    "type": "melee",
    "style": "kick",
    "damage": 9,
    "range": 28,
    "cooldown": 0.7,
    "knockback": 5
   },
   {
    "name": "Rogue Roll",
    "type": "dash",
    "style": "bodyslam",
    "damage": 11,
    "range": 90,
    "cooldown": 3.5,
    "knockback": 4
   }
  ],
  "sound": {
   "voice": "normal",
   "pitch": 1.2,
   "weapon": "gun",
   "footstep": "light",
   "signature": "charge"
  },
  "parts": [
   {
    "id": "farThigh",
    "svg": "<path d=\"M40 61 L50 61 L50 78 Q45 81 40 78 Z\" fill=\"#5a3a1c\" stroke=\"#1a0f08\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/>"
   },
   {
    "id": "farShin",
    "svg": "<path d=\"M41 76 L50 76 L49 88 L55 90 Q57 94 54 94 L40 94 L40 88 Z\" fill=\"#4a2e16\" stroke=\"#1a0f08\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><rect x=\"40\" y=\"82\" width=\"9\" height=\"3\" fill=\"#2f7a3a\"/>"
   },
   {
    "id": "farUpperArm",
    "svg": "<rect x=\"40\" y=\"36\" width=\"8\" height=\"14\" rx=\"4\" fill=\"#2f7a3a\" stroke=\"#1a0f08\" stroke-width=\"1.5\"/>"
   },
   {
    "id": "farForearm",
    "svg": "<path d=\"M40 48 L48 48 L48 56 Q48 61 44 61 Q40 61 40 56 Z\" fill=\"#e8b58a\" stroke=\"#1a0f08\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><rect x=\"40\" y=\"48\" width=\"8\" height=\"5\" fill=\"#3c2314\" stroke=\"#1a0f08\" stroke-width=\"1.2\"/>"
   },
   {
    "id": "tail",
    "svg": "<path d=\"M40 56 L30 62 L32 78 L38 72 L42 80 L46 62 Z\" fill=\"#1f5c2b\" stroke=\"#1a0f08\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/>"
   },
   {
    "id": "torso",
    "svg": "<path d=\"M39 35 L57 35 L59 50 L57 64 L39 64 L37 50 Z\" fill=\"#3d9a4a\" stroke=\"#1a0f08\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M38 56 L58 56 L58 62 L38 62 Z\" fill=\"#5a3a1c\" stroke=\"#1a0f08\" stroke-width=\"1.5\"/><rect x=\"46\" y=\"56\" width=\"5\" height=\"6\" fill=\"#f2c230\" stroke=\"#1a0f08\" stroke-width=\"1\"/><path d=\"M39 35 L57 35 L53 44 L43 44 Z\" fill=\"#2a7a37\" stroke=\"#1a0f08\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M40 40 L56 62\" stroke=\"#5a3a1c\" stroke-width=\"3\"/><path d=\"M40 40 L56 62\" stroke=\"#1a0f08\" stroke-width=\".6\"/>"
   },
   {
    "id": "head",
    "svg": "<rect x=\"44\" y=\"28\" width=\"8\" height=\"8\" fill=\"#d9a074\" stroke=\"#1a0f08\" stroke-width=\"1.5\"/><path d=\"M36 22 Q36 9 48 9 Q60 9 60 22 L58 31 L44 33 L38 31 Z\" fill=\"#2f7a3a\" stroke=\"#1a0f08\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M45 17 L58 17 Q61 24 57 30 L46 31 Q43 24 45 17 Z\" fill=\"#e8b58a\" stroke=\"#1a0f08\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M52 19 L58 17 L58 21 L53 22 Z\" fill=\"#fff\" stroke=\"#1a0f08\" stroke-width=\"1\"/><circle cx=\"56\" cy=\"20\" r=\"1.4\" fill=\"#1a0f08\"/><path d=\"M51 17 L59 15\" stroke=\"#1a0f08\" stroke-width=\"1.8\"/><path d=\"M50 27 Q55 30 59 26\" fill=\"none\" stroke=\"#1a0f08\" stroke-width=\"1.4\"/><path d=\"M50 25 L58 24\" stroke=\"#6b3b1a\" stroke-width=\"1.2\"/><path d=\"M33 14 L40 10 L58 8 L66 12 L50 14 Z\" fill=\"#3d9a4a\" stroke=\"#1a0f08\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M40 10 Q22 0 14 8 Q24 6 36 14 Z\" fill=\"#e03a3a\" stroke=\"#1a0f08\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M36 30 L38 22 L44 24 L44 32 Z\" fill=\"#1f5c2b\" stroke=\"#1a0f08\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/>"
   },
   {
    "id": "nearThigh",
    "svg": "<path d=\"M46 61 L57 61 L57 78 Q52 81 46 78 Z\" fill=\"#6b4524\" stroke=\"#1a0f08\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/>"
   },
   {
    "id": "nearShin",
    "svg": "<path d=\"M46 76 L56 76 L55 88 L62 90 Q64 94 61 94 L45 94 L45 88 Z\" fill=\"#5a3a1c\" stroke=\"#1a0f08\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><rect x=\"45\" y=\"82\" width=\"10\" height=\"3\" fill=\"#3d9a4a\"/>"
   },
   {
    "id": "nearUpperArm",
    "svg": "<rect x=\"47\" y=\"36\" width=\"9\" height=\"14\" rx=\"4.5\" fill=\"#3d9a4a\" stroke=\"#1a0f08\" stroke-width=\"1.5\"/>"
   },
   {
    "id": "nearForearm",
    "svg": "<path d=\"M47 48 L57 48 L57 56 Q57 62 52 62 Q47 62 47 56 Z\" fill=\"#e8b58a\" stroke=\"#1a0f08\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><rect x=\"47\" y=\"48\" width=\"10\" height=\"5\" fill=\"#3c2314\" stroke=\"#1a0f08\" stroke-width=\"1.2\"/>"
   },
   {
    "id": "weapon",
    "svg": "<path d=\"M58 59 Q66 40 58 18 L60 18 Q70 40 60 59 Z\" fill=\"#8a5a2b\" stroke=\"#1a0f08\" stroke-width=\"1.5\" stroke-linejoin=\"round\" transform=\"rotate(90 52 59) translate(0 0)\" opacity=\"0\"/><path d=\"M52 59 L84 59\" stroke=\"#1a0f08\" stroke-width=\"1.5\"/><path d=\"M56 57 L82 57 L84 59 L82 61 L56 61 Z\" fill=\"#d9d2b8\" stroke=\"#1a0f08\" stroke-width=\"1.2\" stroke-linejoin=\"round\" opacity=\"0\"/><path d=\"M76 36 Q92 59 76 82\" fill=\"none\" stroke=\"#1a0f08\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M76 36 Q92 59 76 82\" fill=\"none\" stroke=\"#9a622d\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><path d=\"M76 36 L76 82\" stroke=\"#1a0f08\" stroke-width=\"1\"/><path d=\"M50 59 L80 59\" stroke=\"#c9a26a\" stroke-width=\"2.4\"/><path d=\"M50 59 L80 59\" stroke=\"#1a0f08\" stroke-width=\".8\"/><polygon points=\"84,59 78,55.5 78,62.5\" fill=\"#c8ccd2\" stroke=\"#1a0f08\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><polygon points=\"52,59 56,56 56,62\" fill=\"#e03a3a\" stroke=\"#1a0f08\" stroke-width=\"1\" stroke-linejoin=\"round\"/><circle cx=\"52\" cy=\"59\" r=\"3.4\" fill=\"#e8b58a\" stroke=\"#1a0f08\" stroke-width=\"1.5\"/>"
   }
  ],
  "id": "archer"
 },
 {
  "what": "A swaggering pirate captain with cutlass, flintlock pistol, tricorn hat and eye patch",
  "name": "Captain Blackpowder Bram",
  "taunt": "Ye'll walk me plank, lad, or I'll walk ye over it!",
  "bodyType": "biped",
  "size": 1.1,
  "personality": "tricky",
  "canFly": false,
  "ranged": true,
  "stats": {
   "health": 140,
   "speed": 6,
   "weight": 5,
   "defense": 4
  },
  "moves": [
   {
    "name": "Cutlass Slash",
    "type": "melee",
    "style": "slash",
    "damage": 14,
    "range": 45,
    "cooldown": 0.8,
    "knockback": 4
   },
   {
    "name": "Flintlock Blast",
    "type": "projectile",
    "style": "shoot",
    "damage": 12,
    "range": 220,
    "cooldown": 2,
    "knockback": 3
   },
   {
    "name": "Boarding Lunge",
    "type": "dash",
    "style": "thrust",
    "damage": 20,
    "range": 90,
    "cooldown": 4,
    "knockback": 6
   }
  ],
  "sound": {
   "voice": "growl",
   "pitch": 0.8,
   "weapon": "sword",
   "footstep": "normal",
   "signature": "charge"
  },
  "parts": [
   {
    "id": "farThigh",
    "svg": "<g stroke='#1a1020' stroke-width='1.5' stroke-linejoin='round'><rect x='41' y='60' width='9' height='18' rx='4' fill='#3a2a4a'/><circle cx='45' cy='77' r='4.5' fill='#3a2a4a'/></g>"
   },
   {
    "id": "farShin",
    "svg": "<g stroke='#1a1020' stroke-width='1.5' stroke-linejoin='round'><rect x='41' y='76' width='9' height='13' rx='3' fill='#2a1c38'/><path d='M40 84 L51 84 L50 90 L56 91 L58 94 L39 94 Z' fill='#4a2a18'/><rect x='40' y='82' width='11' height='4' fill='#6a4228'/></g>"
   },
   {
    "id": "farUpperArm",
    "svg": "<g stroke='#1a1020' stroke-width='1.5' stroke-linejoin='round'><rect x='40' y='36' width='9' height='14' rx='4' fill='#a02828'/><circle cx='44' cy='39' r='5' fill='#a02828'/></g>"
   },
   {
    "id": "farForearm",
    "svg": "<g stroke='#1a1020' stroke-width='1.5' stroke-linejoin='round'><rect x='40' y='47' width='9' height='9' rx='3' fill='#e8e0cc'/><rect x='39' y='51' width='11' height='4' fill='#4a2a18'/><circle cx='44' cy='58' r='4' fill='#e0a878'/></g>"
   },
   {
    "id": "tail",
    "svg": "<g stroke='#1a1020' stroke-width='1.5' stroke-linejoin='round'><path d='M42 56 L30 58 L26 78 L36 74 L42 80 Z' fill='#7a1c1c'/><path d='M30 58 L26 78 L30 76 L34 62 Z' fill='#a02828'/></g>"
   },
   {
    "id": "torso",
    "svg": "<g stroke='#1a1020' stroke-width='1.5' stroke-linejoin='round'><path d='M39 35 L57 35 L60 52 L58 64 L38 64 L36 52 Z' fill='#2a4a8a'/><path d='M44 35 L52 35 L52 56 L44 56 Z' fill='#e8e0cc'/><path d='M38 36 L45 36 L46 56 L37 56 Z' fill='#1e3a70'/><rect x='36' y='55' width='24' height='6' fill='#4a2a18'/><rect x='45' y='54' width='7' height='8' fill='#e8b830'/><rect x='38' y='60' width='20' height='5' rx='2' fill='#2a1c38'/><path d='M52 36 L58 36 L50 52 Z' fill='#6a3a1a' stroke-width='1'/></g>"
   },
   {
    "id": "head",
    "svg": "<g stroke='#1a1020' stroke-width='1.5' stroke-linejoin='round'><rect x='44' y='28' width='8' height='8' fill='#c88c5c'/><path d='M36 22 Q36 12 48 12 Q60 12 60 22 L60 28 Q58 34 48 34 Q38 34 36 28 Z' fill='#e0a878'/><path d='M36 22 L34 32 L38 36 L41 28 Z' fill='#3a2010'/><path d='M50 31 Q58 38 62 30 L60 26 Q56 30 50 28 Z' fill='#3a2010'/><path d='M54 26 Q58 28 61 25' fill='none'/><path d='M46 20 L62 20 L62 22 L46 22 Z' fill='#1a1020'/><path d='M43 14 L64 28' stroke='#1a1020' stroke-width='1.5' fill='none'/><circle cx='52' cy='22' r='4' fill='#1a1020'/><circle cx='56' cy='22' r='3' fill='#fff'/><circle cx='57' cy='22' r='1.5' fill='#1a1020'/><path d='M52 18 L60 16' fill='none' stroke-width='2'/><path d='M60 24 L63 26 L60 27 Z' fill='#c88c5c'/><path d='M53 29 L59 29' fill='none'/><path d='M57 27 L58 29 L56 29 Z' fill='#fff' stroke-width='1'/><path d='M26 14 Q30 6 48 4 Q66 6 70 14 L66 16 Q48 11 30 16 Z' fill='#2a2030'/><path d='M34 16 Q34 3 48 2 Q62 3 62 16 Q48 12 34 16 Z' fill='#3a3048'/><path d='M34 14 Q48 10 62 14 L62 16 Q48 12 34 16 Z' fill='#a02828'/><circle cx='48' cy='8' r='3' fill='#f0f0e0' stroke-width='1'/><path d='M46 6 L50 10 M50 6 L46 10' stroke-width='1' fill='none'/><path d='M26 14 L24 18 L32 16 Z' fill='#e8b830'/></g>"
   },
   {
    "id": "offhand",
    "svg": "<g stroke='#1a1020' stroke-width='1.5' stroke-linejoin='round'><circle cx='44' cy='59' r='4' fill='#e0a878'/></g>"
   },
   {
    "id": "nearThigh",
    "svg": "<g stroke='#1a1020' stroke-width='1.5' stroke-linejoin='round'><rect x='46' y='60' width='10' height='18' rx='4' fill='#4a3a6a'/><circle cx='51' cy='77' r='5' fill='#4a3a6a'/></g>"
   },
   {
    "id": "nearShin",
    "svg": "<g stroke='#1a1020' stroke-width='1.5' stroke-linejoin='round'><rect x='46' y='76' width='10' height='13' rx='3' fill='#3a2a52'/><path d='M44 82 L57 82 L56 90 L63 91 L65 94 L45 94 Z' fill='#5a3220'/><path d='M44 78 L58 78 L57 85 L45 85 Z' fill='#7a4a2a'/><rect x='48' y='80' width='6' height='3' fill='#e8b830'/></g>"
   },
   {
    "id": "nearUpperArm",
    "svg": "<g stroke='#1a1020' stroke-width='1.5' stroke-linejoin='round'><rect x='47' y='36' width='10' height='14' rx='4' fill='#c03030'/><circle cx='52' cy='39' r='6' fill='#c03030'/></g>"
   },
   {
    "id": "nearForearm",
    "svg": "<g stroke='#1a1020' stroke-width='1.5' stroke-linejoin='round'><rect x='47' y='47' width='10' height='9' rx='3' fill='#f0e8d4'/><rect x='46' y='50' width='12' height='5' fill='#6a3a1a'/><circle cx='52' cy='58' r='4.5' fill='#e0a878'/></g>"
   },
   {
    "id": "weapon",
    "svg": "<g stroke='#1a1020' stroke-width='1.5' stroke-linejoin='round'><rect x='49' y='56' width='7' height='6' rx='2' fill='#6a3a1a'/><path d='M56 55 L58 55 L58 63 L56 63 Z' fill='#e8b830'/><path d='M58 57 L82 57 Q92 58 94 60 L82 61 L58 61 Z' fill='#d8e0e8'/><path d='M58 59 L90 59.5' stroke='#8898a8' fill='none' stroke-width='1'/><path d='M50 62 Q56 68 62 60 L62 58 Q56 63 50 59 Z' fill='#e8b830'/></g>"
   }
  ],
  "id": "pirate"
 },
 {
  "what": "A lightning-fast masked ninja in midnight blue who throws stars and slashes with a short blade.",
  "name": "Shadow Kagero",
  "taunt": "You blinked. That's how I took your lunch.",
  "bodyType": "biped",
  "size": 0.95,
  "personality": "tricky",
  "canFly": false,
  "ranged": true,
  "stats": {
   "health": 95,
   "speed": 9,
   "weight": 3,
   "defense": 2
  },
  "moves": [
   {
    "name": "Shuriken Volley",
    "type": "projectile",
    "style": "shoot",
    "damage": 9,
    "range": 220,
    "cooldown": 1.2,
    "knockback": 2
   },
   {
    "name": "Flash Slash",
    "type": "melee",
    "style": "slash",
    "damage": 14,
    "range": 42,
    "cooldown": 0.7,
    "knockback": 3
   },
   {
    "name": "Crescent Kick",
    "type": "melee",
    "style": "kick",
    "damage": 11,
    "range": 34,
    "cooldown": 0.9,
    "knockback": 5
   }
  ],
  "sound": {
   "voice": "high",
   "pitch": 1.3,
   "weapon": "sword",
   "footstep": "light",
   "signature": "zap"
  },
  "parts": [
   {
    "id": "tail",
    "svg": "<path d='M40 56 L28 60 L16 72 L22 74 L32 68 L42 66 Z' fill='#c0392b' stroke='#1a0f12' stroke-width='1.5' stroke-linejoin='round'/><path d='M40 58 L30 62 L20 71' fill='none' stroke='#8e2a20' stroke-width='1.5'/>"
   },
   {
    "id": "farThigh",
    "svg": "<path d='M39 61 Q39 58 45 58 Q52 58 52 62 L51 76 Q51 80 45 80 Q40 80 39 76 Z' fill='#1f3a7a' stroke='#0a1230' stroke-width='1.5' stroke-linejoin='round'/><path d='M40 64 L40 75' stroke='#142754' stroke-width='2'/>"
   },
   {
    "id": "farShin",
    "svg": "<path d='M39 76 Q39 74 45 74 Q51 74 51 77 L50 88 L56 90 Q58 94 54 94 L40 94 Q38 94 38 90 Z' fill='#16295e' stroke='#0a1230' stroke-width='1.5' stroke-linejoin='round'/><rect x='39' y='80' width='11' height='3' fill='#c0392b' stroke='#0a1230' stroke-width='1'/>"
   },
   {
    "id": "farUpperArm",
    "svg": "<path d='M39 37 Q39 34 44 34 Q49 34 49 38 L48 49 Q48 52 44 52 Q40 52 40 49 Z' fill='#16295e' stroke='#0a1230' stroke-width='1.5' stroke-linejoin='round'/>"
   },
   {
    "id": "farForearm",
    "svg": "<path d='M40 48 Q40 46 44 46 Q48 46 48 49 L48 56 L47 59 Q44 62 41 59 L40 56 Z' fill='#1f3a7a' stroke='#0a1230' stroke-width='1.5' stroke-linejoin='round'/><rect x='40' y='50' width='8' height='3' fill='#8fa3c9' stroke='#0a1230' stroke-width='1'/><circle cx='44' cy='58' r='3' fill='#e0b48a' stroke='#0a1230' stroke-width='1.2'/>"
   },
   {
    "id": "torso",
    "svg": "<path d='M39 35 Q48 32 58 35 L59 50 L57 63 Q48 66 39 63 L38 50 Z' fill='#1f3a7a' stroke='#0a1230' stroke-width='1.5' stroke-linejoin='round'/><path d='M40 36 L57 52' stroke='#142754' stroke-width='3'/><path d='M39 56 L58 56 L58 61 L39 61 Z' fill='#c0392b' stroke='#0a1230' stroke-width='1.5' stroke-linejoin='round'/><path d='M46 56 L44 64 L48 64 L49 56' fill='#8e2a20' stroke='#0a1230' stroke-width='1.2'/><path d='M42 40 L54 40' stroke='#3a5aa8' stroke-width='1.5'/>"
   },
   {
    "id": "head",
    "svg": "<rect x='44' y='28' width='8' height='8' fill='#16295e' stroke='#0a1230' stroke-width='1.5'/><path d='M37 20 Q36 8 48 8 Q61 8 60 20 Q60 32 49 33 Q38 32 37 20 Z' fill='#1f3a7a' stroke='#0a1230' stroke-width='1.5' stroke-linejoin='round'/><path d='M41 17 L60 17 L60 24 L41 24 Z' fill='#e0b48a' stroke='#0a1230' stroke-width='1.5' stroke-linejoin='round'/><path d='M49 18 L56 20 L49 22 Z' fill='#fff' stroke='#0a1230' stroke-width='1'/><circle cx='54' cy='20.5' r='1.3' fill='#c0392b'/><path d='M47 17 L58 15' stroke='#0a1230' stroke-width='2'/><path d='M37 14 L26 10 L16 16 L24 16 L18 22 L30 20 L38 24 Z' fill='#c0392b' stroke='#0a1230' stroke-width='1.5' stroke-linejoin='round'/><path d='M38 10 Q48 7 58 11' fill='none' stroke='#3a5aa8' stroke-width='1.5'/><path d='M40 8 L52 8 L52 12 L40 12 Z' fill='#9aa5b8' stroke='#0a1230' stroke-width='1.2'/></svg>"
   },
   {
    "id": "nearThigh",
    "svg": "<path d='M45 61 Q45 58 51 58 Q58 58 58 62 L57 76 Q57 80 51 80 Q46 80 45 76 Z' fill='#2a4a9a' stroke='#0a1230' stroke-width='1.5' stroke-linejoin='round'/><path d='M46 64 L46 75' stroke='#1f3a7a' stroke-width='2'/>"
   },
   {
    "id": "nearShin",
    "svg": "<path d='M45 76 Q45 74 51 74 Q57 74 57 77 L56 88 L62 90 Q65 94 60 94 L46 94 Q44 94 44 90 Z' fill='#1f3a7a' stroke='#0a1230' stroke-width='1.5' stroke-linejoin='round'/><rect x='45' y='80' width='11' height='3' fill='#c0392b' stroke='#0a1230' stroke-width='1'/>"
   },
   {
    "id": "nearUpperArm",
    "svg": "<path d='M47 37 Q47 34 52 34 Q57 34 57 38 L56 49 Q56 52 52 52 Q48 52 48 49 Z' fill='#2a4a9a' stroke='#0a1230' stroke-width='1.5' stroke-linejoin='round'/>"
   },
   {
    "id": "nearForearm",
    "svg": "<path d='M48 48 Q48 46 52 46 Q56 46 56 49 L56 56 L55 59 Q52 62 49 59 L48 56 Z' fill='#2a4a9a' stroke='#0a1230' stroke-width='1.5' stroke-linejoin='round'/><rect x='48' y='50' width='8' height='3' fill='#9aa5b8' stroke='#0a1230' stroke-width='1'/><circle cx='52' cy='58' r='3.2' fill='#e0b48a' stroke='#0a1230' stroke-width='1.2'/>"
   },
   {
    "id": "weapon",
    "svg": "<rect x='48' y='56' width='8' height='5' rx='1' fill='#c0392b' stroke='#0a1230' stroke-width='1.5'/><rect x='56' y='53' width='3' height='11' fill='#9aa5b8' stroke='#0a1230' stroke-width='1.2'/><path d='M59 56 L78 56 L84 58.5 L78 61 L59 61 Z' fill='#dfe6f2' stroke='#0a1230' stroke-width='1.5' stroke-linejoin='round'/><path d='M60 58.5 L80 58.5' stroke='#8fa3c9' stroke-width='1.2'/>"
   }
  ],
  "id": "ninja"
 },
 {
  "what": "A grumpy ancient wizard with a beard to his knees, a starry indigo robe and a glowing crystal staff",
  "name": "Grimbeard the Starcaller",
  "taunt": "I was casting fireballs before your grandparents were a rumor!",
  "bodyType": "biped",
  "size": 1,
  "personality": "tricky",
  "canFly": false,
  "ranged": true,
  "stats": {
   "health": 105,
   "speed": 4,
   "weight": 3,
   "defense": 3
  },
  "moves": [
   {
    "name": "Star Bolt",
    "type": "projectile",
    "style": "cast",
    "damage": 14,
    "range": 220,
    "cooldown": 1.4,
    "knockback": 3
   },
   {
    "name": "Staff Whack",
    "type": "melee",
    "style": "overhead",
    "damage": 9,
    "range": 38,
    "cooldown": 0.8,
    "knockback": 4
   },
   {
    "name": "Nova Burst",
    "type": "area",
    "style": "cast",
    "damage": 22,
    "range": 90,
    "cooldown": 4.5,
    "knockback": 7
   }
  ],
  "sound": {
   "voice": "normal",
   "pitch": 0.8,
   "weapon": "magic",
   "footstep": "light",
   "signature": "zap"
  },
  "parts": [
   {
    "id": "farThigh",
    "svg": "<rect x='41' y='60' width='9' height='18' rx='4' fill='#2b2f7a' stroke='#12132e' stroke-width='1.5'/>"
   },
   {
    "id": "farShin",
    "svg": "<rect x='41' y='75' width='8' height='14' rx='3' fill='#2b2f7a' stroke='#12132e' stroke-width='1.5'/><path d='M40 94 L40 87 L49 87 L49 91 L55 92 L55 94 Z' fill='#7a4a24' stroke='#12132e' stroke-width='1.5' stroke-linejoin='round'/>"
   },
   {
    "id": "farUpperArm",
    "svg": "<rect x='40' y='35' width='9' height='15' rx='4' fill='#2b2f7a' stroke='#12132e' stroke-width='1.5'/>"
   },
   {
    "id": "farForearm",
    "svg": "<rect x='40' y='47' width='9' height='9' rx='3' fill='#3d44a8' stroke='#12132e' stroke-width='1.5'/><circle cx='44.5' cy='58' r='3.5' fill='#f0c096' stroke='#12132e' stroke-width='1.5'/>"
   },
   {
    "id": "torso",
    "svg": "<path d='M39 34 L58 34 L62 66 L35 66 Z' fill='#3d44a8' stroke='#12132e' stroke-width='1.5' stroke-linejoin='round'/><path d='M35 66 L62 66 L61 63 L36 63 Z' fill='#f2c230' stroke='#12132e' stroke-width='1.5' stroke-linejoin='round'/><rect x='38' y='52' width='20' height='4' fill='#f2c230' stroke='#12132e' stroke-width='1.2'/><polygon points='46,40 47,43 50,43 48,45 49,48 46,46 43,48 44,45 42,43 45,43' fill='#ffe97a' stroke='#12132e' stroke-width='0.8'/><circle cx='54' cy='58' r='1.5' fill='#ffe97a'/><circle cx='40' cy='60' r='1.3' fill='#ffe97a'/><path d='M44 36 L56 36 L53 62 L48 70 L44 60 Z' fill='#f4f4f4' stroke='#12132e' stroke-width='1.5' stroke-linejoin='round'/><path d='M48 50 L48 68 M52 46 L52 62' stroke='#c4c8d4' stroke-width='1.2'/>"
   },
   {
    "id": "head",
    "svg": "<rect x='44' y='28' width='8' height='8' fill='#f0c096' stroke='#12132e' stroke-width='1.5'/><circle cx='48' cy='24' r='9' fill='#f0c096' stroke='#12132e' stroke-width='1.5'/><path d='M40 26 Q48 40 58 28 L58 34 L52 36 L44 36 L39 32 Z' fill='#f4f4f4' stroke='#12132e' stroke-width='1.5' stroke-linejoin='round'/><path d='M50 28 Q56 28 58 27' stroke='#c4c8d4' stroke-width='1.2' fill='none'/><path d='M30 20 L66 20 L60 17 L52 4 L44 3 L38 17 Z' fill='#2b2f7a' stroke='#12132e' stroke-width='1.5' stroke-linejoin='round'/><path d='M52 4 Q58 2 62 10 L58 9 Z' fill='#3d44a8' stroke='#12132e' stroke-width='1.2'/><rect x='38' y='15' width='22' height='4' fill='#f2c230' stroke='#12132e' stroke-width='1.2'/><polygon points='48,9 49,11 51,11 49.5,12.5 50,15 48,13.5 46,15 46.5,12.5 45,11 47,11' fill='#ffe97a'/><path d='M50 21 L58 19 L58 22 L51 24 Z' fill='#f4f4f4' stroke='#12132e' stroke-width='1.3' stroke-linejoin='round'/><circle cx='54' cy='25' r='1.8' fill='#12132e'/><path d='M50 23 L58 21' stroke='#12132e' stroke-width='1.2'/><path d='M58 24 L62 27 L58 28 Z' fill='#e0a47c' stroke='#12132e' stroke-width='1.2' stroke-linejoin='round'/>"
   },
   {
    "id": "nearThigh",
    "svg": "<rect x='47' y='60' width='9' height='18' rx='4' fill='#3d44a8' stroke='#12132e' stroke-width='1.5'/>"
   },
   {
    "id": "nearShin",
    "svg": "<rect x='47' y='75' width='8' height='14' rx='3' fill='#3d44a8' stroke='#12132e' stroke-width='1.5'/><path d='M46 94 L46 87 L55 87 L55 91 L62 92 L62 94 Z' fill='#9a6030' stroke='#12132e' stroke-width='1.5' stroke-linejoin='round'/>"
   },
   {
    "id": "nearUpperArm",
    "svg": "<rect x='47' y='35' width='10' height='15' rx='4' fill='#3d44a8' stroke='#12132e' stroke-width='1.5'/>"
   },
   {
    "id": "nearForearm",
    "svg": "<path d='M46 48 L58 48 L60 56 L44 56 Z' fill='#2b2f7a' stroke='#12132e' stroke-width='1.5' stroke-linejoin='round'/><circle cx='52' cy='58' r='4' fill='#f0c096' stroke='#12132e' stroke-width='1.5'/>"
   },
   {
    "id": "weapon",
    "svg": "<rect x='36' y='57' width='38' height='4' rx='2' fill='#8a5a2c' stroke='#12132e' stroke-width='1.5'/><path d='M74 59 Q74 50 82 50 Q88 52 84 56 Q88 58 84 62 Q88 66 82 68 Q74 68 74 59 Z' fill='#7a4a24' stroke='#12132e' stroke-width='1.5' stroke-linejoin='round'/><circle cx='81' cy='59' r='6' fill='#5ef0ff' stroke='#12132e' stroke-width='1.5'/><circle cx='79.5' cy='57' r='2' fill='#ffffff'/>"
   }
  ],
  "id": "wizard"
 },
 {
  "what": "A hulking steel battle robot with a laser cannon arm, piston fist and rocket boots",
  "name": "BLASTO-MAX 9000",
  "taunt": "Scanning opponent... result: crunchy. Prepare to be recycled!",
  "bodyType": "biped",
  "size": 1.7,
  "personality": "aggressive",
  "canFly": true,
  "ranged": true,
  "stats": {
   "health": 220,
   "speed": 4,
   "weight": 8,
   "defense": 7
  },
  "moves": [
   {
    "name": "Laser Barrage",
    "type": "projectile",
    "style": "shoot",
    "damage": 12,
    "range": 220,
    "cooldown": 1.4,
    "knockback": 2
   },
   {
    "name": "Piston Punch",
    "type": "melee",
    "style": "punch",
    "damage": 22,
    "range": 32,
    "cooldown": 1.2,
    "knockback": 6
   },
   {
    "name": "Rocket Boot Rush",
    "type": "dash",
    "style": "bodyslam",
    "damage": 26,
    "range": 130,
    "cooldown": 4.5,
    "knockback": 8
   }
  ],
  "sound": {
   "voice": "robot",
   "pitch": 0.7,
   "weapon": "laser",
   "footstep": "heavy",
   "signature": "charge"
  },
  "parts": [
   {
    "id": "farThigh",
    "svg": "<g stroke=\"#14182b\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><rect x=\"39.5\" y=\"59\" width=\"11\" height=\"18\" rx=\"3\" fill=\"#2f4b7c\"/><rect x=\"39.5\" y=\"64\" width=\"11\" height=\"3\" fill=\"#1d2f55\"/><circle cx=\"45\" cy=\"77\" r=\"5.5\" fill=\"#5a6275\"/></g>"
   },
   {
    "id": "farShin",
    "svg": "<g stroke=\"#14182b\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><rect x=\"39.5\" y=\"75\" width=\"11\" height=\"13\" rx=\"3\" fill=\"#2f4b7c\"/><path d=\"M38 94 L38 87 L52 87 L58 91 L58 94 Z\" fill=\"#1d2f55\"/><rect x=\"31\" y=\"85\" width=\"8\" height=\"8\" rx=\"2\" fill=\"#c4560a\"/><rect x=\"39.5\" y=\"80\" width=\"11\" height=\"3\" fill=\"#c4560a\"/></g>"
   },
   {
    "id": "farUpperArm",
    "svg": "<g stroke=\"#14182b\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><rect x=\"38.5\" y=\"35\" width=\"11\" height=\"15\" rx=\"4\" fill=\"#2f4b7c\"/><circle cx=\"44\" cy=\"39\" r=\"6.5\" fill=\"#c4560a\"/><circle cx=\"44\" cy=\"49\" r=\"5\" fill=\"#5a6275\"/></g>"
   },
   {
    "id": "farForearm",
    "svg": "<g stroke=\"#14182b\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><rect x=\"38.5\" y=\"48\" width=\"11\" height=\"9\" rx=\"3\" fill=\"#2f4b7c\"/><rect x=\"37\" y=\"53\" width=\"14\" height=\"11\" rx=\"4\" fill=\"#4a6fa5\"/><line x1=\"41.5\" y1=\"58\" x2=\"41.5\" y2=\"63\"/><line x1=\"46.5\" y1=\"58\" x2=\"46.5\" y2=\"63\"/><circle cx=\"44\" cy=\"49\" r=\"4.5\" fill=\"#5a6275\"/></g>"
   },
   {
    "id": "torso",
    "svg": "<g stroke=\"#14182b\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><path d=\"M37 34 L59 34 L62 47 L58 64 L38 64 L34 47 Z\" fill=\"#4a6fa5\"/><path d=\"M40 36 L56 36 L58 46 L38 46 Z\" fill=\"#7b9fd1\"/><rect x=\"37\" y=\"57\" width=\"22\" height=\"7\" rx=\"2\" fill=\"#1d2f55\"/><rect x=\"44\" y=\"58.5\" width=\"8\" height=\"4\" rx=\"1\" fill=\"#ff8a1f\"/><circle cx=\"49\" cy=\"47\" r=\"5\" fill=\"#c4560a\"/><circle cx=\"49\" cy=\"47\" r=\"2.8\" fill=\"#ffe34d\"/><line x1=\"40\" y1=\"52\" x2=\"43\" y2=\"52\"/><line x1=\"55\" y1=\"52\" x2=\"58\" y2=\"52\"/></g>"
   },
   {
    "id": "head",
    "svg": "<g stroke=\"#14182b\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><line x1=\"43\" y1=\"13\" x2=\"41\" y2=\"6\"/><circle cx=\"41\" cy=\"5.5\" r=\"2.5\" fill=\"#ff8a1f\"/><rect x=\"43\" y=\"30\" width=\"10\" height=\"6\" rx=\"2\" fill=\"#1d2f55\"/><rect x=\"36\" y=\"17\" width=\"6\" height=\"10\" rx=\"2\" fill=\"#c4560a\"/><rect x=\"38\" y=\"11\" width=\"23\" height=\"21\" rx=\"5\" fill=\"#4a6fa5\"/><path d=\"M40 13 L58 13 L58 16 L40 16 Z\" fill=\"#7b9fd1\"/><polygon points=\"46,19 61,18 61,25 47,25\" fill=\"#14182b\"/><polygon points=\"49,20 60,19.5 60,23.5 50,24\" fill=\"#ffe34d\"/><polygon points=\"47,17 61,15.5 61,18 47,19\" fill=\"#2f4b7c\"/><rect x=\"45\" y=\"27\" width=\"15\" height=\"5\" rx=\"1.5\" fill=\"#5a6275\"/><line x1=\"49\" y1=\"27\" x2=\"49\" y2=\"32\"/><line x1=\"53\" y1=\"27\" x2=\"53\" y2=\"32\"/><line x1=\"57\" y1=\"27\" x2=\"57\" y2=\"32\"/></g>"
   },
   {
    "id": "nearThigh",
    "svg": "<g stroke=\"#14182b\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><rect x=\"45.5\" y=\"59\" width=\"11\" height=\"18\" rx=\"3\" fill=\"#4a6fa5\"/><rect x=\"45.5\" y=\"64\" width=\"11\" height=\"3\" fill=\"#2f4b7c\"/><circle cx=\"51\" cy=\"77\" r=\"5.5\" fill=\"#7a8296\"/></g>"
   },
   {
    "id": "nearShin",
    "svg": "<g stroke=\"#14182b\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><rect x=\"45.5\" y=\"75\" width=\"11\" height=\"13\" rx=\"3\" fill=\"#4a6fa5\"/><path d=\"M44 94 L44 87 L58 87 L65 91 L65 94 Z\" fill=\"#2f4b7c\"/><rect x=\"36\" y=\"84\" width=\"9\" height=\"9\" rx=\"2\" fill=\"#ff8a1f\"/><rect x=\"37.5\" y=\"88\" width=\"6\" height=\"3\" fill=\"#ffe34d\"/><rect x=\"45.5\" y=\"80\" width=\"11\" height=\"3\" fill=\"#ff8a1f\"/></g>"
   },
   {
    "id": "nearUpperArm",
    "svg": "<g stroke=\"#14182b\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><rect x=\"46.5\" y=\"35\" width=\"11\" height=\"15\" rx=\"4\" fill=\"#4a6fa5\"/><circle cx=\"52\" cy=\"39\" r=\"7\" fill=\"#ff8a1f\"/><path d=\"M47 37 Q52 32 57 37\" fill=\"#ffb35c\" stroke=\"none\"/><circle cx=\"52\" cy=\"49\" r=\"5\" fill=\"#7a8296\"/></g>"
   },
   {
    "id": "nearForearm",
    "svg": "<g stroke=\"#14182b\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><rect x=\"45.5\" y=\"47\" width=\"13\" height=\"16\" rx=\"4\" fill=\"#4a6fa5\"/><rect x=\"45.5\" y=\"51\" width=\"13\" height=\"3\" fill=\"#ff8a1f\"/><rect x=\"48\" y=\"56\" width=\"8\" height=\"5\" rx=\"1.5\" fill=\"#2f4b7c\"/><circle cx=\"52\" cy=\"49\" r=\"4.5\" fill=\"#7a8296\"/></g>"
   },
   {
    "id": "weapon",
    "svg": "<g stroke=\"#14182b\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><rect x=\"50\" y=\"54.5\" width=\"22\" height=\"9\" rx=\"2.5\" fill=\"#5a6275\"/><rect x=\"54\" y=\"52\" width=\"10\" height=\"4\" rx=\"1\" fill=\"#7a8296\"/><rect x=\"68\" y=\"53\" width=\"6\" height=\"12\" rx=\"2\" fill=\"#c4560a\"/><rect x=\"74\" y=\"56\" width=\"3\" height=\"6\" rx=\"1\" fill=\"#ffe34d\"/><line x1=\"56\" y1=\"59\" x2=\"66\" y2=\"59\" stroke=\"#ffe34d\"/></g>"
   }
  ],
  "id": "robot"
 },
 {
  "what": "A colossal, furious brown bear with razor claws who maims challengers on the ladder.",
  "name": "GRIZZLORD MAULGAR",
  "taunt": "I was hibernating. You have ruined my nap AND your afternoon!",
  "bodyType": "quadruped",
  "size": 1.9,
  "personality": "aggressive",
  "canFly": false,
  "ranged": false,
  "stats": {
   "health": 240,
   "speed": 5,
   "weight": 9,
   "defense": 6
  },
  "moves": [
   {
    "name": "Claw Cleaver",
    "type": "melee",
    "style": "slash",
    "damage": 24,
    "range": 45,
    "cooldown": 1.2,
    "knockback": 6
   },
   {
    "name": "Maul Bite",
    "type": "melee",
    "style": "bite",
    "damage": 30,
    "range": 35,
    "cooldown": 2.2,
    "knockback": 4
   },
   {
    "name": "Earthquake Stomp",
    "type": "slam",
    "style": "stomp",
    "damage": 36,
    "range": 70,
    "cooldown": 4.5,
    "knockback": 9
   }
  ],
  "sound": {
   "voice": "growl",
   "pitch": 0.6,
   "weapon": "claws",
   "footstep": "heavy",
   "signature": "roar"
  },
  "parts": [
   {
    "id": "farBackLeg",
    "svg": "<g stroke='#2a1608' stroke-width='1.5' stroke-linejoin='round'><path d='M23 58 Q20 72 24 86 L22 94 L40 94 L38 84 Q40 72 38 58 Z' fill='#5a3418'/><path d='M22 94 L22 90 L25 90 L25 94 M27 94 L27 90 L30 90 L30 94 M32 94 L32 90 L35 90 L35 94' fill='#f1e6c8'/></g>"
   },
   {
    "id": "farFrontLeg",
    "svg": "<g stroke='#2a1608' stroke-width='1.5' stroke-linejoin='round'><path d='M56 58 Q54 72 58 86 L56 94 L74 94 L72 84 Q74 72 72 58 Z' fill='#5a3418'/><path d='M74 94 L74 90 L77 90 L77 94 M69 94 L69 90 L72 90 L72 94 M64 94 L64 90 L67 90 L67 94' fill='#f1e6c8'/></g>"
   },
   {
    "id": "tail",
    "svg": "<g stroke='#2a1608' stroke-width='1.5'><path d='M22 44 Q10 46 9 54 Q14 56 22 54 Z' fill='#6e4222'/></g>"
   },
   {
    "id": "body",
    "svg": "<g stroke='#2a1608' stroke-width='1.5' stroke-linejoin='round'><path d='M14 52 Q14 38 28 34 Q44 28 62 30 Q76 32 78 46 Q78 62 70 68 Q50 72 28 70 Q14 66 14 52 Z' fill='#7a4a26'/><path d='M22 36 Q44 26 64 30 Q50 38 30 40 Z' fill='#8d5a30' stroke='none'/><path d='M20 62 Q44 72 72 64 Q70 70 60 71 Q36 73 22 68 Z' fill='#4e2c14' stroke='none'/><path d='M58 32 L64 24 L68 34 Z M44 31 L48 24 L52 32 Z' fill='#5a3418'/></g>"
   },
   {
    "id": "nearBackLeg",
    "svg": "<g stroke='#2a1608' stroke-width='1.5' stroke-linejoin='round'><path d='M27 58 Q23 72 28 86 L25 94 L45 94 L42 84 Q45 72 42 58 Z' fill='#7a4a26'/><path d='M25 94 L25 89 L29 89 L29 94 M31 94 L31 89 L35 89 L35 94 M37 94 L37 89 L41 89 L41 94' fill='#f1e6c8'/></g>"
   },
   {
    "id": "nearFrontLeg",
    "svg": "<g stroke='#2a1608' stroke-width='1.5' stroke-linejoin='round'><path d='M60 58 Q58 72 62 86 L59 94 L80 94 L77 84 Q79 72 76 58 Z' fill='#8d5a30'/><path d='M80 94 L84 90 L79 89 M80 94 L80 88 M73 94 L73 89 L77 89 L77 94 M67 94 L67 89 L71 89 L71 94' fill='#f1e6c8'/><path d='M59 94 L59 89 L63 89 L63 94 M64 94 L64 89 L68 89 L68 94 M70 94 L70 89 L74 89 L74 94 M75 94 L75 89 L79 89 L79 94 Z' fill='#f1e6c8'/></g>"
   },
   {
    "id": "head",
    "svg": "<g stroke='#2a1608' stroke-width='1.5' stroke-linejoin='round'><path d='M62 34 Q64 52 74 54 L80 52 L72 34 Z' fill='#6e4222'/><path d='M62 34 Q64 20 78 22 Q90 26 90 40 L90 46 Q88 52 80 52 Q68 52 64 44 Z' fill='#7a4a26'/><ellipse cx='71' cy='24' rx='5' ry='5' fill='#6e4222'/><ellipse cx='71' cy='24' rx='2.2' ry='2.2' fill='#c98a68' stroke='none'/><path d='M80 40 Q90 38 90 44 Q88 50 80 50 Q76 46 80 40 Z' fill='#d2a06a'/><ellipse cx='89' cy='41' rx='2.6' ry='2' fill='#1a0d05'/><path d='M74 31 L88 35 L86 33 L74 28 Z' fill='#2a1608'/><path d='M76 32 L84 36 L77 37 Z' fill='#fff' stroke='none'/><circle cx='79' cy='35' r='1.5' fill='#d01818' stroke='none'/><path d='M80 47 L87 48' fill='none'/></g>"
   },
   {
    "id": "appendage",
    "svg": "<g stroke='#2a1608' stroke-width='1.5' stroke-linejoin='round'><path d='M78 46 Q86 46 90 47 L89 54 Q84 58 78 54 Z' fill='#4e2c14'/><path d='M80 47 L82 52 L84 47 M85 47 L87 52 L89 47' fill='#fff'/></g>"
   }
  ],
  "id": "bear"
 },
 {
  "what": "A colossal armoured war elephant with spiked plating, iron-capped tusks and a whipping trunk",
  "name": "IRONTUSK THE UNBROKEN",
  "taunt": "I never forget a face... so hold still while I flatten yours!",
  "bodyType": "quadruped",
  "size": 3,
  "personality": "aggressive",
  "canFly": false,
  "ranged": false,
  "stats": {
   "health": 290,
   "speed": 3,
   "weight": 10,
   "defense": 8
  },
  "moves": [
   {
    "name": "Trunk Lash",
    "type": "melee",
    "style": "whip",
    "damage": 14,
    "range": 90,
    "cooldown": 1.2,
    "knockback": 5
   },
   {
    "name": "Rampage Charge",
    "type": "dash",
    "style": "headbutt",
    "damage": 28,
    "range": 200,
    "cooldown": 4,
    "knockback": 9
   },
   {
    "name": "Quake Stomp",
    "type": "slam",
    "style": "stomp",
    "damage": 32,
    "range": 130,
    "cooldown": 5.5,
    "knockback": 8
   }
  ],
  "sound": {
   "voice": "deep",
   "pitch": 0.6,
   "weapon": "trunk",
   "footstep": "heavy",
   "signature": "trumpet"
  },
  "parts": [
   {
    "id": "farBackLeg",
    "svg": "<g stroke='#1a1a22' stroke-width='1.5' stroke-linejoin='round'><rect x='24' y='58' width='13' height='33' rx='4' fill='#5d6470'/><rect x='22' y='87' width='17' height='7' rx='2' fill='#3f4450'/><rect x='24' y='66' width='13' height='4' fill='#8a6a2a'/></g>"
   },
   {
    "id": "farFrontLeg",
    "svg": "<g stroke='#1a1a22' stroke-width='1.5' stroke-linejoin='round'><rect x='58' y='58' width='13' height='33' rx='4' fill='#5d6470'/><rect x='56' y='87' width='17' height='7' rx='2' fill='#3f4450'/><rect x='58' y='66' width='13' height='4' fill='#8a6a2a'/></g>"
   },
   {
    "id": "tail",
    "svg": "<g stroke='#1a1a22' stroke-width='1.5' stroke-linejoin='round'><path d='M18 46 Q8 56 10 72 L14 72 Q14 58 22 50 Z' fill='#7d8592'/><path d='M10 70 L6 80 L12 77 L16 82 L15 70 Z' fill='#3a2a22'/></g>"
   },
   {
    "id": "body",
    "svg": "<g stroke='#1a1a22' stroke-width='1.5' stroke-linejoin='round'><path d='M16 50 Q14 36 34 34 L60 34 Q78 36 76 52 Q76 70 62 70 L28 70 Q16 68 16 50 Z' fill='#7d8592'/><path d='M20 58 Q30 68 60 68 Q74 68 75 56 Q70 70 58 70 L28 70 Q20 68 20 58 Z' fill='#5d6470'/><path d='M22 38 Q46 28 72 40 L72 50 Q48 40 20 50 Z' fill='#4a5a8a'/><path d='M22 38 Q46 28 72 40 L72 43 Q46 33 22 42 Z' fill='#6b7fb8'/><rect x='20' y='47' width='54' height='5' fill='#8a6a2a'/><polygon points='28,36 32,24 37,35' fill='#c9ccd4'/><polygon points='42,33 47,19 52,33' fill='#c9ccd4'/><polygon points='58,34 63,22 67,36' fill='#c9ccd4'/><circle cx='46' cy='49' r='4' fill='#e0b030'/><rect x='30' y='55' width='22' height='9' rx='2' fill='#4a5a8a'/></g>"
   },
   {
    "id": "nearBackLeg",
    "svg": "<g stroke='#1a1a22' stroke-width='1.5' stroke-linejoin='round'><rect x='28' y='58' width='14' height='33' rx='4' fill='#7d8592'/><rect x='26' y='87' width='18' height='7' rx='2' fill='#5d6470'/><rect x='28' y='66' width='14' height='4' fill='#e0b030'/><rect x='28' y='72' width='5' height='13' fill='#9aa2b0' stroke='none'/></g>"
   },
   {
    "id": "nearFrontLeg",
    "svg": "<g stroke='#1a1a22' stroke-width='1.5' stroke-linejoin='round'><rect x='62' y='58' width='14' height='33' rx='4' fill='#7d8592'/><rect x='60' y='87' width='18' height='7' rx='2' fill='#5d6470'/><rect x='62' y='66' width='14' height='4' fill='#e0b030'/><rect x='62' y='72' width='5' height='13' fill='#9aa2b0' stroke='none'/></g>"
   },
   {
    "id": "head",
    "svg": "<g stroke='#1a1a22' stroke-width='1.5' stroke-linejoin='round'><path d='M62 34 Q72 22 84 28 Q92 34 90 48 L86 54 L70 56 L62 50 Z' fill='#7d8592'/><path d='M64 26 Q60 38 66 52 Q56 46 58 32 Z' fill='#9aa2b0'/><path d='M66 44 Q76 40 84 52 L74 56 Z' fill='#5d6470'/><path d='M66 26 Q76 20 86 28 L82 34 Q74 28 68 34 Z' fill='#4a5a8a'/><polygon points='72,22 76,14 80,23' fill='#c9ccd4'/><path d='M68 34 Q56 36 54 50 Q62 44 68 46 Z' fill='#9aa2b0'/><polygon points='74,34 86,36 84,40 76,40' fill='#fff'/><polygon points='76,35 85,37 80,40' fill='#e03020'/><circle cx='81' cy='37' r='1.5' fill='#1a1a22'/><line x1='73' y1='32' x2='86' y2='37' stroke-width='2'/><path d='M74 52 Q80 62 92 60 L94 56 Q86 58 80 50 Z' fill='#f4ecd0'/><path d='M92 60 L95 57 L91 55 Z' fill='#c9ccd4'/></g>"
   },
   {
    "id": "appendage",
    "svg": "<g stroke='#1a1a22' stroke-width='1.5' stroke-linejoin='round'><path d='M80 46 L90 46 Q92 62 90 76 Q88 86 82 86 Q80 82 84 76 Q84 62 80 54 Z' fill='#7d8592'/><path d='M86 48 Q88 62 86 74' fill='none' stroke='#5d6470' stroke-width='1.5'/><path d='M82 62 L88 62 M83 69 L89 69' stroke='#5d6470'/><circle cx='85' cy='48' r='5' fill='#7d8592'/></g>"
   }
  ],
  "id": "elephant"
 },
 {
  "what": "A colossal crimson dragon overlord with horned head, huge bat wings and a furnace of fire breath.",
  "name": "Infernox the Cinder Tyrant",
  "taunt": "Nice armor! It'll look great as a crispy snack wrapper.",
  "bodyType": "quadruped",
  "size": 2.4,
  "personality": "aggressive",
  "canFly": true,
  "ranged": true,
  "stats": {
   "health": 290,
   "speed": 6,
   "weight": 9,
   "defense": 8
  },
  "moves": [
   {
    "name": "Inferno Breath",
    "type": "projectile",
    "style": "shoot",
    "damage": 28,
    "range": 230,
    "cooldown": 3,
    "knockback": 6
   },
   {
    "name": "Tail Crusher",
    "type": "melee",
    "style": "tailwhip",
    "damage": 22,
    "range": 60,
    "cooldown": 1.5,
    "knockback": 7
   },
   {
    "name": "Meteor Dive",
    "type": "slam",
    "style": "bodyslam",
    "damage": 36,
    "range": 90,
    "cooldown": 5,
    "knockback": 9
   }
  ],
  "sound": {
   "voice": "deep",
   "pitch": 0.6,
   "weapon": "bite",
   "footstep": "heavy",
   "signature": "roar"
  },
  "parts": [
   {
    "id": "wings",
    "svg": "<g stroke='#2a0a0a' stroke-width='1.5' stroke-linejoin='round'><path d='M52 40 L30 8 L36 22 L20 4 L28 26 L8 14 L24 38 L40 48 Z' fill='#8a1c1c'/><path d='M52 40 L30 8 L36 22 L28 26 L24 38 L40 48 Z' fill='#b02a22'/><path d='M52 40 L30 8 L26 36 Z' fill='#d9453a' opacity='0.0'/><path d='M52 40 L30 8' fill='none' stroke='#4a1010' stroke-width='2.5'/><path d='M52 40 L20 4' fill='none' stroke='#4a1010' stroke-width='2.5'/><path d='M52 40 L8 14' fill='none' stroke='#4a1010' stroke-width='2.5'/><circle cx='52' cy='40' r='5' fill='#8a1c1c'/></g>"
   },
   {
    "id": "farBackLeg",
    "svg": "<g stroke='#2a0a0a' stroke-width='1.5' stroke-linejoin='round'><path d='M24 58 Q22 74 28 82 L26 94 L40 94 L38 82 L40 58 Z' fill='#7a1717'/><path d='M26 94 L40 94 L42 90 L24 90 Z' fill='#e8d9a8'/><path d='M26 94 L25 91 M31 94 L31 91 M37 94 L37 91' stroke='#2a0a0a' stroke-width='1'/></g>"
   },
   {
    "id": "farFrontLeg",
    "svg": "<g stroke='#2a0a0a' stroke-width='1.5' stroke-linejoin='round'><path d='M58 58 Q58 74 62 82 L60 94 L74 94 L72 82 L72 58 Z' fill='#7a1717'/><path d='M60 94 L74 94 L76 90 L58 90 Z' fill='#e8d9a8'/></g>"
   },
   {
    "id": "tail",
    "svg": "<g stroke='#2a0a0a' stroke-width='1.5' stroke-linejoin='round'><path d='M20 42 Q6 48 6 62 Q6 76 14 84 Q8 70 14 60 Q20 54 24 56 Z' fill='#a82222'/><polygon points='14 84 2 90 12 76' fill='#f2a530'/><polygon points='8 56 2 52 6 62' fill='#f2a530'/></g>"
   },
   {
    "id": "body",
    "svg": "<g stroke='#2a0a0a' stroke-width='1.5' stroke-linejoin='round'><path d='M14 48 Q14 34 34 34 L58 34 Q76 34 76 50 Q76 70 58 70 L32 70 Q14 70 14 48 Z' fill='#c22b24'/><path d='M22 58 Q30 70 58 70 Q74 68 76 52 Q70 62 58 62 L32 62 Q24 62 22 58 Z' fill='#f0c070'/><path d='M30 62 L60 62 M28 66 L62 66' stroke='#b88a3a' stroke-width='1.2' fill='none'/><polygon points='26 34 30 26 34 34' fill='#8a1c1c'/><polygon points='38 34 42 25 46 34' fill='#8a1c1c'/><polygon points='50 34 54 26 58 34' fill='#8a1c1c'/><path d='M30 44 Q38 40 46 46' stroke='#8a1c1c' fill='none' stroke-width='2'/></g>"
   },
   {
    "id": "nearBackLeg",
    "svg": "<g stroke='#2a0a0a' stroke-width='1.5' stroke-linejoin='round'><path d='M28 58 Q26 74 32 82 L30 94 L46 94 L44 82 L46 58 Z' fill='#c22b24'/><path d='M30 94 L46 94 L48 90 L28 90 Z' fill='#f0c070'/><path d='M30 94 L29 91 M36 94 L36 91 M43 94 L43 91' stroke='#2a0a0a' stroke-width='1'/><ellipse cx='36' cy='64' rx='6' ry='5' fill='#a82222' stroke-width='1'/></g>"
   },
   {
    "id": "nearFrontLeg",
    "svg": "<g stroke='#2a0a0a' stroke-width='1.5' stroke-linejoin='round'><path d='M62 58 Q62 74 66 82 L64 94 L80 94 L76 82 L76 58 Z' fill='#c22b24'/><path d='M64 94 L80 94 L82 90 L62 90 Z' fill='#f0c070'/><path d='M66 94 L65 91 M72 94 L72 91 M78 94 L78 91' stroke='#2a0a0a' stroke-width='1'/><ellipse cx='69' cy='62' rx='7' ry='6' fill='#a82222' stroke-width='1'/></g>"
   },
   {
    "id": "head",
    "svg": "<g stroke='#2a0a0a' stroke-width='1.5' stroke-linejoin='round'><path d='M62 52 Q60 36 68 28 L78 26 L88 34 Q92 38 90 44 L84 46 L78 48 L74 54 Z' fill='#c22b24'/><path d='M66 50 Q70 34 66 30 L58 32 Q56 46 62 56 Z' fill='#a82222'/><path d='M66 24 Q58 12 50 14 Q58 18 62 28 Z' fill='#f0e6c0'/><path d='M74 26 Q72 12 64 6 Q70 18 70 28 Z' fill='#f0e6c0'/><polygon points='66 30 60 26 62 36' fill='#8a1c1c'/><path d='M80 38 L86 36 L86 40 Z' fill='#6a1010' stroke-width='1'/><circle cx='88' cy='38' r='1.2' fill='#2a0a0a' stroke='none'/><path d='M74 33 L86 31 L84 40 L76 38 Z' fill='#ffd23a'/><path d='M78 32 L84 33 L82 39 Z' fill='#2a0a0a' stroke-width='1'/><path d='M72 29 L88 28' stroke='#2a0a0a' stroke-width='2.5' fill='none'/></g>"
   },
   {
    "id": "appendage",
    "svg": "<g stroke='#2a0a0a' stroke-width='1.5' stroke-linejoin='round'><path d='M76 46 L90 44 L88 54 L80 58 L76 52 Z' fill='#a82222'/><polygon points='80 50 82 56 84 50' fill='#fff6d8' stroke-width='1'/><polygon points='85 49 87 55 89 49' fill='#fff6d8' stroke-width='1'/><path d='M80 56 Q84 60 88 54' fill='#e8554a' stroke-width='1'/></g>"
   }
  ],
  "id": "dragon"
 }
];
