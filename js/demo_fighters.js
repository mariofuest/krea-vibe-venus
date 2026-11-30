// Four puppet fighters forged by Claude from test doodles (knight with sword and shield, elephant, robot with blaster, bird).
// Used by demo mode (index.html?demo): each match picks two of them, so you can watch a fight without drawing.

var Game = window.Game || (window.Game = {});

Game.DEMO_FIGHTERS = [
 {
  "what": "Blue-armored stick-figure knight with a steel sword and red oval shield",
  "name": "Sir Scribble",
  "taunt": "I may be drawn in 5 seconds, but I'll finish you in 3!",
  "bodyType": "biped",
  "size": 1,
  "personality": "aggressive",
  "canFly": false,
  "ranged": false,
  "stats": {
   "health": 120,
   "speed": 6,
   "weight": 4,
   "defense": 5
  },
  "moves": [
   {
    "name": "Scribble Slash",
    "type": "melee",
    "style": "slash",
    "damage": 14,
    "range": 45,
    "cooldown": 0.6,
    "knockback": 3
   },
   {
    "name": "Pointy Poke",
    "type": "dash",
    "style": "thrust",
    "damage": 18,
    "range": 70,
    "cooldown": 2,
    "knockback": 5
   },
   {
    "name": "Shield Up",
    "type": "shield",
    "style": "spin",
    "damage": 1,
    "range": 20,
    "cooldown": 2.5,
    "knockback": 1
   }
  ],
  "sound": {
   "voice": "normal",
   "pitch": 1,
   "weapon": "sword",
   "footstep": "normal",
   "signature": "charge"
  },
  "parts": [
   {
    "id": "farThigh",
    "svg": "<rect x='41' y='60' width='8' height='18' rx='4' fill='#1c1c24' stroke='#0a0a10' stroke-width='1.5'/>"
   },
   {
    "id": "farShin",
    "svg": "<rect x='41' y='74' width='8' height='16' rx='3' fill='#2a2a36' stroke='#0a0a10' stroke-width='1.5'/><path d='M40 94 L40 88 L49 88 L55 91 L55 94 Z' fill='#16161e' stroke='#0a0a10' stroke-width='1.5' stroke-linejoin='round'/>"
   },
   {
    "id": "farUpperArm",
    "svg": "<rect x='40' y='35' width='8' height='16' rx='4' fill='#2a45b0' stroke='#0a0a10' stroke-width='1.5'/>"
   },
   {
    "id": "farForearm",
    "svg": "<rect x='40.5' y='46' width='7' height='12' rx='3.5' fill='#3a5fd8' stroke='#0a0a10' stroke-width='1.5'/><circle cx='44' cy='59' r='3.5' fill='#e8b890' stroke='#0a0a10' stroke-width='1.5'/>"
   },
   {
    "id": "torso",
    "svg": "<path d='M39 35 Q48 31 58 35 L57 52 L58 64 L39 64 L40 52 Z' fill='#3a5fd8' stroke='#0a0a10' stroke-width='1.5' stroke-linejoin='round'/><path d='M44 36 L44 56 M52 36 L52 56' stroke='#2a45b0' stroke-width='1.5'/><rect x='38' y='56' width='21' height='6' rx='2' fill='#7a4a1c' stroke='#0a0a10' stroke-width='1.5'/><rect x='46' y='56' width='5' height='6' fill='#e6c040' stroke='#0a0a10' stroke-width='1'/>"
   },
   {
    "id": "head",
    "svg": "<rect x='44' y='28' width='8' height='8' fill='#e8b890' stroke='#0a0a10' stroke-width='1.5'/><path d='M36 22 Q36 8 48 8 Q60 8 60 22 Q60 31 48 31 Q36 31 36 22 Z' fill='#4a6fe0' stroke='#0a0a10' stroke-width='1.5'/><path d='M48 8 L52 4 L56 9 Z' fill='#e03030' stroke='#0a0a10' stroke-width='1.5' stroke-linejoin='round'/><path d='M46 19 L60 19 L60 25 L46 25 Z' fill='#1c1c24' stroke='#0a0a10' stroke-width='1.5'/><circle cx='54' cy='22' r='1.8' fill='#fff'/><circle cx='54.6' cy='22' r='0.9' fill='#000'/>"
   },
   {
    "id": "offhand",
    "svg": "<ellipse cx='50' cy='56' rx='7' ry='13' fill='#e03030' stroke='#0a0a10' stroke-width='1.5'/><ellipse cx='50' cy='56' rx='4' ry='9' fill='#b01c1c' stroke='#0a0a10' stroke-width='1'/><circle cx='50' cy='56' r='2.5' fill='#e6c040' stroke='#0a0a10' stroke-width='1'/>"
   },
   {
    "id": "nearThigh",
    "svg": "<rect x='47' y='60' width='8' height='18' rx='4' fill='#1c1c24' stroke='#0a0a10' stroke-width='1.5'/><rect x='46.5' y='70' width='9' height='5' rx='2' fill='#7a7a88' stroke='#0a0a10' stroke-width='1'/>"
   },
   {
    "id": "nearShin",
    "svg": "<rect x='47' y='74' width='8' height='16' rx='3' fill='#2a2a36' stroke='#0a0a10' stroke-width='1.5'/><path d='M46 94 L46 88 L55 88 L61 91 L61 94 Z' fill='#16161e' stroke='#0a0a10' stroke-width='1.5' stroke-linejoin='round'/>"
   },
   {
    "id": "nearUpperArm",
    "svg": "<rect x='48' y='35' width='8' height='16' rx='4' fill='#3a5fd8' stroke='#0a0a10' stroke-width='1.5'/><circle cx='52' cy='39' r='5' fill='#7a7a88' stroke='#0a0a10' stroke-width='1.5'/>"
   },
   {
    "id": "nearForearm",
    "svg": "<rect x='48.5' y='46' width='7' height='12' rx='3.5' fill='#4a6fe0' stroke='#0a0a10' stroke-width='1.5'/><circle cx='52' cy='59' r='3.8' fill='#e8b890' stroke='#0a0a10' stroke-width='1.5'/>"
   },
   {
    "id": "weapon",
    "svg": "<rect x='47' y='57' width='10' height='4.5' rx='2' fill='#7a4a1c' stroke='#0a0a10' stroke-width='1.5'/><rect x='56' y='53' width='4' height='12' rx='1.5' fill='#e6c040' stroke='#0a0a10' stroke-width='1.5'/><path d='M60 56 L86 56 L94 59.3 L86 62.5 L60 62.5 Z' fill='#c4c4d2' stroke='#0a0a10' stroke-width='1.5' stroke-linejoin='round'/><path d='M61 59.3 L90 59.3' stroke='#8a8a9c' stroke-width='1.5'/>"
   }
  ]
 },
 {
  "what": "A big grey-violet elephant with a long trunk and stompy pillar legs",
  "name": "Tusk Tremor",
  "taunt": "I never forget a face... especially the one I'm about to flatten!",
  "bodyType": "quadruped",
  "size": 2,
  "personality": "aggressive",
  "stats": {
   "health": 280,
   "speed": 3,
   "weight": 10,
   "defense": 7
  },
  "moves": [
   {
    "name": "Trunk Whip",
    "type": "melee",
    "style": "whip",
    "damage": 14,
    "range": 60,
    "cooldown": 0.9,
    "knockback": 5
   },
   {
    "name": "Stampede Charge",
    "type": "dash",
    "style": "headbutt",
    "damage": 24,
    "range": 140,
    "cooldown": 3.5,
    "knockback": 8
   },
   {
    "name": "Earth Stomp",
    "type": "slam",
    "style": "stomp",
    "damage": 30,
    "range": 90,
    "cooldown": 5,
    "knockback": 9
   }
  ],
  "parts": [
   {
    "id": "farBackLeg",
    "svg": "<g stroke='#2b2d42' stroke-width='1.5' stroke-linejoin='round'><path d='M23 58 L38 58 L37 90 L39 94 L21 94 L22 90 Z' fill='#6a6d8c'/><rect x='21' y='90' width='18' height='4' rx='1.5' fill='#e8e2d0'/></g>"
   },
   {
    "id": "farFrontLeg",
    "svg": "<g stroke='#2b2d42' stroke-width='1.5' stroke-linejoin='round'><path d='M57 58 L72 58 L71 90 L73 94 L55 94 L56 90 Z' fill='#6a6d8c'/><rect x='55' y='90' width='18' height='4' rx='1.5' fill='#e8e2d0'/></g>"
   },
   {
    "id": "tail",
    "svg": "<g stroke='#2b2d42' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><path d='M20 48 Q10 54 12 68' fill='none' stroke-width='3.5'/><path d='M20 48 Q10 54 12 68' fill='none' stroke='#8b8eb0' stroke-width='1.5'/><path d='M12 66 L9 74 L13 72 L16 74 L14 66 Z' fill='#2b2d42'/></g>"
   },
   {
    "id": "body",
    "svg": "<g stroke='#2b2d42' stroke-width='1.5' stroke-linejoin='round'><ellipse cx='45' cy='52' rx='32' ry='19' fill='#8b8eb0'/><path d='M16 56 Q45 78 74 56 Q70 70 45 71 Q20 70 16 56 Z' fill='#6a6d8c' stroke='none'/><ellipse cx='45' cy='52' rx='32' ry='19' fill='none'/><path d='M30 40 Q38 36 48 38' fill='none' stroke='#b4b7d6' stroke-width='2.5' stroke-linecap='round'/><path d='M52 54 Q58 50 62 56' fill='none' stroke='#6a6d8c'/></g>"
   },
   {
    "id": "nearBackLeg",
    "svg": "<g stroke='#2b2d42' stroke-width='1.5' stroke-linejoin='round'><path d='M27 58 L43 58 L42 90 L44 94 L25 94 L26 90 Z' fill='#8b8eb0'/><rect x='25' y='90' width='19' height='4' rx='1.5' fill='#f3eedd'/><path d='M30 70 L38 70' stroke='#6a6d8c'/></g>"
   },
   {
    "id": "nearFrontLeg",
    "svg": "<g stroke='#2b2d42' stroke-width='1.5' stroke-linejoin='round'><path d='M61 58 L77 58 L76 90 L78 94 L59 94 L60 90 Z' fill='#8b8eb0'/><rect x='59' y='90' width='19' height='4' rx='1.5' fill='#f3eedd'/><path d='M64 70 L72 70' stroke='#6a6d8c'/></g>"
   },
   {
    "id": "head",
    "svg": "<g stroke='#2b2d42' stroke-width='1.5' stroke-linejoin='round'><path d='M62 36 L74 34 L76 54 L64 56 Z' fill='#8b8eb0'/><ellipse cx='72' cy='40' rx='12' ry='14' fill='#8b8eb0'/><path d='M66 30 Q58 34 58 46 Q58 56 66 56 Q70 46 70 36 Z' fill='#6a6d8c'/><path d='M80 50 Q88 52 88 58 Q84 56 80 54 Z' fill='#f3eedd'/><circle cx='80' cy='36' r='3' fill='#fff'/><circle cx='81' cy='36' r='1.7' fill='#111'/><path d='M76 32 L84 33' stroke-width='2' fill='none'/><ellipse cx='84' cy='48' rx='5' ry='5' fill='#6a6d8c'/></g>"
   },
   {
    "id": "appendage",
    "svg": "<g stroke='#2b2d42' stroke-width='1.5' stroke-linejoin='round' stroke-linecap='round'><path d='M80 46 L88 46 L89 68 L92 74 L86 77 L82 70 L82 52 Z' fill='#8b8eb0'/><path d='M84 52 L84 66' stroke='#6a6d8c' fill='none'/><path d='M82 56 L88 56 M82 61 L88 61' stroke='#6a6d8c' fill='none'/></g>"
   }
  ]
 },
 {
  "what": "Boxy retro robot with a red eye, antenna and a laser cannon arm",
  "name": "BLASTBOT 9000",
  "taunt": "Beep boop... prepare to be recycled!",
  "bodyType": "biped",
  "size": 1.1,
  "personality": "aggressive",
  "stats": {
   "health": 130,
   "speed": 5,
   "weight": 6,
   "defense": 5
  },
  "moves": [
   {
    "name": "Laser Blast",
    "type": "projectile",
    "style": "shoot",
    "damage": 14,
    "range": 200,
    "cooldown": 1.5,
    "knockback": 3
   },
   {
    "name": "Piston Punch",
    "type": "melee",
    "style": "punch",
    "damage": 10,
    "range": 26,
    "cooldown": 0.6,
    "knockback": 4
   },
   {
    "name": "Rocket Charge",
    "type": "dash",
    "style": "bodyslam",
    "damage": 18,
    "range": 110,
    "cooldown": 3.5,
    "knockback": 7
   }
  ],
  "parts": [
   {
    "id": "farThigh",
    "svg": "<rect x='41' y='60' width='8' height='18' rx='3' fill='#6b7080' stroke='#1a1a22' stroke-width='1.5'/>"
   },
   {
    "id": "farShin",
    "svg": "<rect x='42' y='74' width='6' height='14' rx='2' fill='#80869a' stroke='#1a1a22' stroke-width='1.5'/><path d='M39 94 L39 88 L50 88 L56 91 L56 94 Z' fill='#4a4e5c' stroke='#1a1a22' stroke-width='1.5' stroke-linejoin='round'/><circle cx='45' cy='77' r='4' fill='#4a4e5c' stroke='#1a1a22' stroke-width='1.5'/>"
   },
   {
    "id": "farUpperArm",
    "svg": "<rect x='40' y='35' width='8' height='15' rx='4' fill='#6b7080' stroke='#1a1a22' stroke-width='1.5'/>"
   },
   {
    "id": "farForearm",
    "svg": "<rect x='41' y='46' width='7' height='11' rx='3' fill='#80869a' stroke='#1a1a22' stroke-width='1.5'/><circle cx='44.5' cy='58' r='4' fill='#4a4e5c' stroke='#1a1a22' stroke-width='1.5'/>"
   },
   {
    "id": "torso",
    "svg": "<rect x='37' y='33' width='22' height='31' rx='5' fill='#a9aec2' stroke='#1a1a22' stroke-width='1.5'/><rect x='41' y='39' width='14' height='12' rx='2' fill='#7a8095' stroke='#1a1a22' stroke-width='1.5'/><circle cx='48' cy='45' r='3' fill='#e03030' stroke='#1a1a22' stroke-width='1'/><rect x='37' y='56' width='22' height='8' rx='3' fill='#6b7080' stroke='#1a1a22' stroke-width='1.5'/><rect x='44' y='58' width='8' height='3' fill='#f2c418'/>"
   },
   {
    "id": "head",
    "svg": "<rect x='45' y='30' width='6' height='6' fill='#6b7080' stroke='#1a1a22' stroke-width='1.5'/><rect x='35' y='12' width='26' height='20' rx='4' fill='#a9aec2' stroke='#1a1a22' stroke-width='1.5'/><rect x='50' y='16' width='9' height='9' rx='2' fill='#2a2a34' stroke='#1a1a22' stroke-width='1.5'/><circle cx='55' cy='20' r='3' fill='#ff3030'/><circle cx='54' cy='19' r='1' fill='#ffd0d0'/><line x1='46' y1='12' x2='46' y2='5' stroke='#1a1a22' stroke-width='1.5'/><circle cx='46' cy='4.5' r='3' fill='#f2c418' stroke='#1a1a22' stroke-width='1.5'/><rect x='38' y='27' width='14' height='2' fill='#6b7080'/>"
   },
   {
    "id": "nearThigh",
    "svg": "<rect x='47' y='60' width='8' height='18' rx='3' fill='#8a90a6' stroke='#1a1a22' stroke-width='1.5'/>"
   },
   {
    "id": "nearShin",
    "svg": "<rect x='48' y='74' width='6' height='14' rx='2' fill='#a9aec2' stroke='#1a1a22' stroke-width='1.5'/><path d='M45 94 L45 88 L56 88 L62 91 L62 94 Z' fill='#5a5e6e' stroke='#1a1a22' stroke-width='1.5' stroke-linejoin='round'/><circle cx='51' cy='77' r='4' fill='#5a5e6e' stroke='#1a1a22' stroke-width='1.5'/>"
   },
   {
    "id": "nearUpperArm",
    "svg": "<rect x='48' y='35' width='8' height='15' rx='4' fill='#8a90a6' stroke='#1a1a22' stroke-width='1.5'/>"
   },
   {
    "id": "nearForearm",
    "svg": "<rect x='48' y='46' width='7' height='11' rx='3' fill='#a9aec2' stroke='#1a1a22' stroke-width='1.5'/><circle cx='51.5' cy='58' r='4.5' fill='#5a5e6e' stroke='#1a1a22' stroke-width='1.5'/>"
   },
   {
    "id": "weapon",
    "svg": "<rect x='50' y='54' width='22' height='10' rx='2' fill='#2a2a34' stroke='#1a1a22' stroke-width='1.5'/><rect x='56' y='56' width='8' height='2' fill='#5a5e6e'/><rect x='72' y='56' width='6' height='6' rx='1' fill='#4a4e5c' stroke='#1a1a22' stroke-width='1.5'/><line x1='78' y1='59' x2='90' y2='59' stroke='#f2c418' stroke-width='2.5' stroke-linecap='round'/>"
   }
  ]
 },
 {
  "what": "A fierce little red bird with a sharp yellow beak",
  "name": "Crimson Beak",
  "taunt": "I'm not chicken... okay, I'm a little chicken. Fight me!",
  "bodyType": "flyer",
  "size": 0.5,
  "personality": "tricky",
  "canFly": true,
  "ranged": false,
  "stats": {
   "health": 60,
   "speed": 8,
   "weight": 2,
   "defense": 2
  },
  "moves": [
   {
    "name": "Peck Strike",
    "type": "melee",
    "style": "bite",
    "damage": 9,
    "range": 30,
    "cooldown": 0.6,
    "knockback": 2
   },
   {
    "name": "Dive Bomb",
    "type": "dash",
    "style": "bodyslam",
    "damage": 16,
    "range": 120,
    "cooldown": 3,
    "knockback": 5
   },
   {
    "name": "Gale Flap",
    "type": "area",
    "style": "wingbeat",
    "damage": 8,
    "range": 70,
    "cooldown": 2.5,
    "knockback": 6
   }
  ],
  "sound": {
   "voice": "high",
   "pitch": 1.5,
   "weapon": "claws",
   "footstep": "none",
   "signature": "charge"
  },
  "parts": [
   {
    "id": "farWing",
    "svg": "<path d=\"M46 46 L20 8 L30 6 L56 38 Z\" fill=\"#a82424\" stroke=\"#4a0f0f\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M24 12 L34 10 L30 24 Z\" fill=\"#7a1818\" stroke=\"#4a0f0f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><circle cx=\"46\" cy=\"44\" r=\"5\" fill=\"#a82424\" stroke=\"#4a0f0f\" stroke-width=\"1.5\"/>"
   },
   {
    "id": "tail",
    "svg": "<path d=\"M32 52 L4 46 L8 56 L2 64 L30 62 Z\" fill=\"#d93a30\" stroke=\"#4a0f0f\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M26 54 L10 52 L8 58 L26 59 Z\" fill=\"#a82424\"/>"
   },
   {
    "id": "legs",
    "svg": "<g stroke=\"#4a3a00\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M44 62 L44 78 L50 80 L38 80 Z\" fill=\"#f5c518\"/><path d=\"M52 62 L52 78 L58 80 L46 80 Z\" fill=\"#f5c518\"/></g>"
   },
   {
    "id": "body",
    "svg": "<ellipse cx=\"48\" cy=\"53\" rx=\"23\" ry=\"13\" fill=\"#d93a30\" stroke=\"#4a0f0f\" stroke-width=\"1.5\"/><path d=\"M32 58 Q48 70 66 57 Q60 65 48 66 Q38 66 32 58 Z\" fill=\"#f58a78\" stroke=\"#4a0f0f\" stroke-width=\"1\"/><path d=\"M30 48 Q40 42 52 43\" fill=\"none\" stroke=\"#a82424\" stroke-width=\"2\" stroke-linecap=\"round\"/>"
   },
   {
    "id": "head",
    "svg": "<circle cx=\"74\" cy=\"44\" r=\"13\" fill=\"#d93a30\" stroke=\"#4a0f0f\" stroke-width=\"1.5\"/><path d=\"M64 38 Q72 30 84 38 Q76 34 64 38 Z\" fill=\"#a82424\"/><circle cx=\"77\" cy=\"41\" r=\"6\" fill=\"#fff\" stroke=\"#4a0f0f\" stroke-width=\"1.5\"/><circle cx=\"79\" cy=\"41\" r=\"2.6\" fill=\"#1a1a1a\"/><path d=\"M70 34 L84 38\" stroke=\"#4a0f0f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>"
   },
   {
    "id": "appendage",
    "svg": "<path d=\"M82 44 L95 49 L82 54 Q85 49 82 44 Z\" fill=\"#f5c518\" stroke=\"#4a3a00\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M83 49 L93 49\" stroke=\"#4a3a00\" stroke-width=\"1\"/>"
   },
   {
    "id": "nearWing",
    "svg": "<path d=\"M50 46 L24 6 L36 4 L64 40 Z\" fill=\"#e84a3c\" stroke=\"#4a0f0f\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M28 10 L38 8 L36 22 Z\" fill=\"#a82424\" stroke=\"#4a0f0f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M44 36 L56 40\" stroke=\"#a82424\" stroke-width=\"2\"/><circle cx=\"50\" cy=\"44\" r=\"5.5\" fill=\"#e84a3c\" stroke=\"#4a0f0f\" stroke-width=\"1.5\"/>"
   }
  ]
 }
];
