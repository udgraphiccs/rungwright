// lexicon.js — the RUNGWRIGHT wordbook: every word a rung may land on.
// A hand-picked book of common English words, 3 to 6 letters long. The
// ladder engine checks membership here, and the hint search walks this
// same book, so a hinted rung is always a legal rung.

const WORDS_3 = [
  'ACE', 'ACT', 'ADD', 'AGE', 'AGO', 'AID', 'AIM', 'AIR', 'ALE', 'ALL',
  'AND', 'ANT', 'APE', 'ARC', 'ARE', 'ARK', 'ARM', 'ART', 'ASH', 'ASK',
  'ATE', 'AWE', 'AXE', 'BAD', 'BAG', 'BAN', 'BAR', 'BAT', 'BAY', 'BED',
  'BEE', 'BEG', 'BET', 'BID', 'BIG', 'BIN', 'BIT', 'BOB', 'BOG', 'BOW',
  'BOX', 'BOY', 'BUD', 'BUG', 'BUN', 'BUS', 'BUT', 'BUY', 'CAB', 'CAN',
  'CAP', 'CAR', 'CAT', 'COD', 'COG', 'CON', 'COP', 'COT', 'COW', 'COY',
  'CRY', 'CUB', 'CUE', 'CUP', 'CUT', 'DAB', 'DAD', 'DAM', 'DAY', 'DEN',
  'DEW', 'DID', 'DIE', 'DIG', 'DIM', 'DIN', 'DIP', 'DOE', 'DOG', 'DOT',
  'DRY', 'DUE', 'DUG', 'DYE', 'EAR', 'EAT', 'EBB', 'EEL', 'EGG', 'EGO',
  'ELF', 'ELK', 'ELM', 'EMU', 'END', 'ERA', 'ERR', 'EVE', 'EWE', 'EYE',
  'FAD', 'FAN', 'FAR', 'FAT', 'FAX', 'FED', 'FEE', 'FEW', 'FIG', 'FIN',
  'FIR', 'FIT', 'FIX', 'FLU', 'FLY', 'FOE', 'FOG', 'FOR', 'FOX', 'FRY',
  'FUN', 'FUR', 'GAB', 'GAD', 'GAG', 'GAL', 'GAP', 'GAS', 'GEM', 'GET',
  'GIG', 'GIN', 'GOD', 'GOT', 'GUM', 'GUN', 'GUT', 'GUY', 'GYM', 'HAD',
  'HAG', 'HAM', 'HAS', 'HAT', 'HAW', 'HAY', 'HEN', 'HER', 'HEW', 'HEY',
  'HID', 'HIM', 'HIP', 'HIS', 'HIT', 'HOE', 'HOG', 'HOP', 'HOT', 'HOW',
  'HUB', 'HUE', 'HUG', 'HUM', 'HUT', 'ICE', 'ICY', 'ILL', 'IMP', 'INK',
  'INN', 'ION', 'IRK', 'ITS', 'IVY', 'JAB', 'JAG', 'JAM', 'JAR',
  'JAW', 'JAY', 'JET', 'JIB', 'JIG', 'JOB', 'JOE', 'JOG', 'JOT', 'JOY',
  'JUG', 'JUT', 'KEG', 'KEN', 'KEY', 'KID', 'KIN', 'KIT', 'LAB', 'LAD',
  'LAG', 'LAM', 'LAP', 'LAW', 'LAX', 'LAY', 'LEA', 'LED', 'LEE', 'LEG',
  'LET', 'LID', 'LIE', 'LIP', 'LIT', 'LOB', 'LOG', 'LOP', 'LOT', 'LOW',
  'LUG', 'MAD', 'MAN', 'MAP', 'MAR', 'MAT', 'MAW', 'MAX', 'MAY', 'MEN',
  'MET', 'MEW', 'MID', 'MIX', 'MOB', 'MOD', 'MOM', 'MOO', 'MOP', 'MOT',
  'MOW', 'MUD', 'MUG', 'MUM', 'NAB', 'NAG', 'NAP', 'NET', 'NEW', 'NIB',
  'NIL', 'NIP', 'NIT', 'NOB', 'NOD', 'NOG', 'NOR', 'NOT', 'NOW', 'NUB',
  'NUN', 'NUT', 'OAK', 'OAR', 'OAT', 'ODD', 'ODE', 'OFF', 'OFT', 'OHM',
  'OIL', 'OLD', 'OLE', 'ONE', 'OPT', 'ORB', 'ORE', 'OUR', 'OUT', 'OVA',
  'OWE', 'OWL', 'OWN', 'PAD', 'PAL', 'PAN', 'PAP', 'PAR', 'PAT', 'PAW',
  'PAX', 'PAY', 'PEA', 'PED', 'PEE', 'PEG', 'PEN', 'PEP', 'PER', 'PET',
  'PEW', 'PIE', 'PIG', 'PIN', 'PIP', 'PIT', 'PLY', 'POD', 'POP', 'POT',
  'POW', 'POX', 'PRY', 'PUB', 'PUD', 'PUG', 'PUN', 'PUP', 'PUR', 'PUT',
  'RAG', 'RAM', 'RAN', 'RAP', 'RAT', 'RAW', 'RAY', 'RED', 'REF', 'RIB',
  'RID', 'RIG', 'RIM', 'RIP', 'ROB', 'ROD', 'ROE', 'ROT', 'ROW', 'RUB',
  'RUE', 'RUG', 'RUM', 'RUN', 'RUT', 'RYE', 'SAD', 'SAG', 'SAP', 'SAT',
  'SAW', 'SAY', 'SEA', 'SEE', 'SET', 'SEW', 'SHE', 'SHY', 'SIN', 'SIP',
  'SIR', 'SIT', 'SIX', 'SKY', 'SLY', 'SOB', 'SOD', 'SON', 'SOP', 'SOW',
  'SOY', 'SPA', 'SPY', 'STY', 'SUB', 'SUE', 'SUM', 'SUN', 'SUP', 'TAB',
  'TAD', 'TAG', 'TAM', 'TAN', 'TAP', 'TAR', 'TAX', 'TEA', 'TED', 'TEN',
  'THE', 'THY', 'TIC', 'TIE', 'TIL', 'TIM', 'TIN', 'TIP', 'TOE', 'TOG',
  'TOM', 'TON', 'TOO', 'TOP', 'TOT', 'TOW', 'TOY', 'TRY', 'TUB', 'TUG',
  'TUN', 'TWO', 'USE', 'VAN', 'VAT', 'VET', 'VIA', 'VOW', 'WAD', 'WAG',
  'WAR', 'WAS', 'WAX', 'WAY', 'WEB', 'WED', 'WEE', 'WET', 'WHO', 'WHY',
  'WIG', 'WIN', 'WIT', 'WOK', 'WON', 'WOO', 'YAK', 'YAM', 'YAP', 'YAW',
  'YEA', 'YEN', 'YEP', 'YES', 'YET', 'YOU', 'ZIP', 'ZOO',
];

const WORDS_4 = [
  'ABLE', 'ACID', 'ACRE', 'AGED', 'AIDE', 'AILS', 'AIMS', 'AIRS', 'ALAS',
  'ALSO', 'ALTO', 'ALUM', 'AMEN', 'AMID', 'AMMO', 'AMOK', 'AMPS', 'ANEW',
  'ANON', 'ANTE', 'ANTI', 'ANTS', 'APED', 'APES', 'APEX', 'APPS', 'ARCH',
  'AREA', 'ARID', 'ARKS', 'ARMS', 'ARMY', 'ARTS', 'ARTY', 'ASHY', 'ASIA',
  'ASKS', 'ASPS', 'ATOM', 'ATOP', 'AUNT', 'AURA', 'AUTO', 'AVER', 'AVID',
  'AVOW', 'AWAY', 'AWED', 'AWES', 'AWLS', 'AWNS', 'AWOL', 'AXED', 'AXEL',
  'AXES', 'AXIS', 'AXLE', 'AXON', 'AYES', 'BABE', 'BABY', 'BACK', 'BACS',
  'BADE', 'BADS', 'BAEL', 'BAFF', 'BAGA', 'BAGG', 'BAGS', 'BAHT', 'BAIL',
  'BAIN', 'BAIR', 'BAIS', 'BAIT', 'BAJA', 'BAKE', 'BAKU', 'BALA', 'BALD',
  'BALE', 'BALI', 'BALK', 'BALL', 'BALM',
  // The COLD to WARM climb and its neighbours.
  'COLD', 'CORD', 'WORD', 'WARD', 'WARM', 'CARD', 'CARE', 'CARP', 'CART',
  'CASE', 'CASH', 'CAST', 'CAVE', 'COAL', 'COAT', 'CODE', 'COIL', 'COIN',
  'COLT', 'COMB', 'COME', 'CONE', 'COOK', 'COOL', 'COON', 'COOP', 'COPE',
  'COPY', 'CORE', 'CORK', 'CORN', 'COST', 'COVE', 'COWL', 'COZY', 'CRAB',
  'CREW', 'CRIB', 'CROP', 'CROW', 'CUBE', 'CUFF', 'CULL', 'CULT', 'CURE',
  'CURL', 'CURT', 'CUTE', 'HOLD', 'WELD', 'WILD', 'WILL',
  'WILT', 'WIND', 'WINE', 'WING', 'WINK', 'WINS', 'WIRE', 'WISE',
  'WISH', 'WISP', 'WITH', 'WITS', 'WOAD',
  // The LOVE to HATE climb and its neighbours.
  'LOVE', 'LORE', 'MORE', 'MARE', 'HARE', 'HATE', 'LONE', 'LANE', 'LATE',
  'LAVE', 'LIVE', 'MOVE', 'MOTE', 'MALE', 'MATE', 'HALE', 'HALL', 'HALT',
  'HAVE', 'GAVE', 'GATE', 'DATE', 'FATE', 'RATE', 'RACE', 'RAGE',
  'RAGS', 'RAIL', 'RAIN', 'RAKE', 'RAMS', 'RANG', 'RANK', 'RANT', 'RAPE',
  'RAPS', 'RAPT', 'RARE', 'RASH', 'RASP', 'RATS', 'RAVE', 'RAWS', 'RAYS',
  // The HEAD to TAIL climb, one rung at a time.
  'HEAD', // the top of the body
  'HEAL', // to mend
  'TEAL', // a small duck
  'TELL', // to say aloud
  'TALL', // high in stature
  'TAIL', // the end of an animal
  'HEED', // to pay attention
  'HEEL', // the back of the foot
  'HELD', // kept in the hand
  'HELL', // the underworld
  'HELM', // a ship's wheel
  'HELP', // to assist
  'HERB', // a savoury plant
  'HERD', // a group of cattle
  'HERE', // in this place
  'HERO', // a brave person
  'TEAM', // a group that plays together
  'TEAR', // a drop from the eye
  'TEAS', // hot drinks
  'TEAT', // a nipple
  'TILL', // until
  'TOLL', // a fee for a road
  'TALE', // a story
  'TALK', // to speak
  'FAIL', // to not succeed
  'MAIL', // letters sent
  'NAIL', // a metal pin
  'PAIL', // a bucket
  'RAIL', // a bar of metal
  'SAIL', // cloth that catches wind
  'BEAD', // a small drilled ball
  'DEAD', // no longer alive
  'LEAD', // to guide
  'READ', // to look at words
  'BALL', // a round toy
  'CALL', // to shout or phone
  'FALL', // to drop down
  'GALL', // bitterness
  'WALL', // the side of a room
  // The MOON to STAR climb.
  'MOON', // the night light
  'SOON', // before long
  'SOOT', // black powder from smoke
  'BOOT', // a sturdy shoe
  'BOAT', // a vessel on water
  'BOAR', // a wild pig
  'SOAR', // to fly high
  'STAR', // a point of light at night
  'MOOR', // open upland
  'BOOR', // a rude person
  'NOON', // midday
  'STAB', // to pierce with a knife
  'STAG', // a male deer
  'STAY', // to remain
  'SCAR', // a mark left by a wound
  'SEAR', // to burn the surface
  'COAT', // an outer garment
  'GOAT', // a horned farm animal
  'MOAT', // a ditch round a castle
  'TOOT', // a horn sound
  'ROOT', // the underground part of a plant
  'FOOT', // the end of the leg
  'LOOT', // stolen goods
  'MOOT', // open to debate
  // The ICE to FIRE climb, four letters at a time.
  'RICE', // a grain eaten worldwide
  'RACE', // a contest of speed
  'FACE', // the front of the head
  'FARE', // the price of a journey
  'FIRE', // flame and heat
  'DICE', // cubes rolled in games
  'LICE', // tiny insects
  'MICE', // small rodents
  'NICE', // pleasant
  'LACE', // delicate woven cloth
  'MACE', // a spiked club
  'PACE', // a step or speed
  'FACT', // a true thing
  'FADE', // to lose colour
  'BARE', // uncovered
  'CARE', // to look after
  'DARE', // to be brave enough
  'FIRM', // solid and steady
  'FIVE', // the number after four
  'HIRE', // to employ
  'WIRE', // thin metal thread
  'TIRE', // to grow weary
  // The WORD to GAME finale.
  'WORM', // a small crawling creature
  'WORK', // effort or a job
  'WORE', // had on the body
  'FARM', // land where crops grow
  'FORM', // shape or a document
  'FAME', // being widely known
  'GAME', // a contest played for fun
  'GALE', // a strong wind
  'GAZE', // to look steadily
  'GATE', // a hinged barrier
  'CAME', // arrived
  'DAME', // a lady
  'LAME', // unable to walk well
  'NAME', // what a thing is called
  'SAME', // not different
  'TAME', // gentle and domestic
  // Everyday four-letter words a player might try.
  'TIME', // hours and minutes
  'YEAR', // twelve months
  'HAND', // the end of the arm
  'PART', // a piece of a whole
  'LIFE', // being alive
  'GOOD', // of high quality
  'PLAY', // to take part in a game
  'BOOK', // pages bound together
  'DOOR', // a movable entrance
  'FISH', // a water animal
  'BIRD', // a feathered animal
  'TREE', // a tall woody plant
  'LEAF', // a flat green part of a plant
  'RAIN', // water falling from clouds
  'SNOW', // frozen white flakes
  'WIND', // moving air
  'KING', // a male ruler
  'SONG', // music with words
  'ROAD', // a way for vehicles
  'TOWN', // a small city
  'CITY', // a large town
  'HOME', // where one lives
  'LOVE', // deep affection (again, for safety)
  'HOPE', // a wish for the future
  'FEAR', // being afraid
  'DARK', // without light
  'DEEP', // far down
  'HIGH', // far up
  'LONG', // great in length
  'SOFT', // not hard
  'HARD', // firm to touch
  'FAST', // quick
  'SLOW', // not quick
  'WIDE', // broad
  'THIN', // narrow
  'FULL', // containing all it can
  'OPEN', // not shut
  'SHUT', // closed
  'TRUE', // in accordance with fact
  'REAL', // actually existing
  'FREE', // costing nothing
  'RICH', // having much money
  'POOR', // having little money
  'WISE', // showing good judgement
  'KIND', // gentle and caring
];

const WORDS_5 = [
  // The ANGEL to ANKLE climb, where the swap is born.
  'ANGEL', // a heavenly messenger
  'ANGLE', // a corner where lines meet
  'ANKLE', // the joint above the foot
  'ANGER', // strong displeasure
  'ANGEL', // (kept once in the set)
  'ANVIL', // an iron block for forging
  'APPLE', // a round fruit
  'APPLY', // to put to use
  'APTLY', // in a fitting way
  'AROSE', // got up
  'ARROW', // a pointed missile
  'ASIDE', // to one side
  'ASKEW', // crooked
  'ATLAS', // a book of maps
  'ATONE', // to make amends
  'ATTIC', // a room under the roof
  'AUDIO', // sound
  // The FLOUR to BREAD climb.
  'FLOUR', // ground grain for baking
  'FLOOR', // the surface of a room
  'FLOOD', // an overflow of water
  'BLOOD', // the red fluid of the body
  'BROOD', // a family of young birds
  'BROAD', // wide
  'BREAD', // baked food from flour
  'BLOOM', // a flower
  'BOARD', // a flat piece of wood
  'BREED', // to produce young
  'FLOUR', // (once in the set)
  'FLOCK', // a group of sheep or birds
  'FLOSS', // soft thread
  'FLORA', // the plants of a place
  'FLORE', // a flower (old form)
  'FLOWS', // moves like water
  // Five-letter words from the kitchen and the house.
  'HOUSE', // a building to live in
  'WATER', // the clear liquid we drink
  'LIGHT', // brightness from the sun
  'MUSIC', // sounds arranged in melody
  'HAPPY', // feeling joy
  'SMILE', // a pleased expression
  'DANCE', // to move to music
  'HEART', // the organ that pumps blood
  'WORLD', // the earth and its peoples
  'PLANT', // a living green thing
  'RIVER', // a stream of water
  'STONE', // a small rock
  'CLOUD', // vapour in the sky
  'DREAM', // images in sleep
  'NIGHT', // the dark part of the day
  'OCEAN', // a vast sea
  'QUEEN', // a female ruler
  'TRAIN', // vehicles on rails
  'VOICE', // sound made in speaking
  'WATCH', // to look at attentively
  'YOUNG', // not old
  'ZEBRA', // a striped horse-like animal
  'BRAVE', // ready to face danger
  'CANDY', // sweet food
  'DAISY', // a small white flower
  'EAGER', // keen to do something
  'FAIRY', // a magical being
  'GIANT', // a huge person
  'HONEY', // sweet food made by bees
  'IVORY', // white material from tusks
  'JOLLY', // cheerful
  'KNEEL', // to rest on the knees
  'LEMON', // a sour yellow fruit
  'MANGO', // a tropical fruit
  'NOBLE', // of high rank or character
  'OASIS', // a fertile place in a desert
  'PIANO', // a keyboard instrument
  'QUILT', // a warm bed cover
  'ROBIN', // a small red-breasted bird
  'SOLAR', // relating to the sun
  'TIGER', // a large striped cat
  'ULTRA', // extreme
  'VIVID', // bright and intense
  'WALTZ', // a turning dance
  'XENON', // a gas used in lamps
  'YACHT', // a sailing boat
  'ZESTY', // full of flavour
];

const WORDS_6 = [
  'LADDER', // steps for climbing
  'LETTER', // a written message or a character
  'PUZZLE', // a problem to solve for fun
  'WONDER', // a feeling of amazement
  'SILVER', // a shiny grey metal
  'GOLDEN', // made of gold
  'BRIDGE', // a structure over a river
  'CASTLE', // a fortified home of a king
  'DRAGON', // a mythical fire-breathing beast
  'FOREST', // a large area of trees
  'GARDEN', // ground for growing plants
  'HARBOR', // a shelter for ships
  'ISLAND', // land surrounded by water
  'JUNGLE', // dense tropical forest
  'KITTEN', // a young cat
  'MARKET', // a place to buy and sell
  'NATURE', // the physical world
  'ORANGE', // a round citrus fruit
  'PALACE', // the home of a king or queen
  'RIDDLE', // a puzzling question
  'SUNSET', // the going down of the sun
  'TEMPLE', // a building for worship
  'VELVET', // soft fabric with a thick pile
  'WINDOW', // an opening in a wall for light
  'YELLOW', // the colour of lemons
  'ZEPHYR', // a soft gentle breeze
  'ASLEEP', // sleeping
  'BANANA', // a long yellow fruit
  'CANDLE', // a stick of wax with a wick
  'DINNER', // the main meal of the day
  'ENGINE', // a machine that produces power
  'FALCON', // a bird of prey
  'GUITAR', // a stringed instrument
  'HAMMER', // a tool for hitting nails
  'INSECT', // a small six-legged creature
  'JACKET', // a short coat
  'KERNEL', // the seed inside a nut
  'LONDON', // the capital of England
  'MIRROR', // glass that reflects images
  'NEEDLE', // a thin pointed tool for sewing
  'PENCIL', // a tool for writing with graphite
  'QUIVER', // to shake slightly
  'RABBIT', // a small burrowing animal
  'SADDLE', // a seat for a rider on a horse
  'TURTLE', // a reptile with a shell
  'UMPIRE', // a referee in sport
  'VIOLIN', // a four-stringed instrument
  'WALNUT', // a nut with a wrinkled shell
  'YONDER', // over there
  'ZIPPER', // a fastener with teeth
];

// Extra rungs added for the twelve-climb campaign: more everyday words
// so a player who thinks of a common word usually finds it in the book,
// plus the bridge words the new climbs (HAND, GOLD, EAST, WINTER) need.
const WORDS_EXTRA_3 = [
  'AIL', 'ALP', 'AMP', 'AUK', 'BAA', 'BAM', 'BEL', 'BEN', 'EON', 'FEY',
  'GOO', 'HAP', 'HEP', 'LAC', 'NAE', 'OBI', 'QAT', 'RAH', 'RHO', 'SAC',
  'SEC', 'SIB', 'SIC', 'SIS', 'SOU', 'WAE', 'WAS', 'WET', 'WIN', 'WON',
  'WOO', 'WOW', 'YAK', 'YAM', 'YAP', 'YAW', 'YEA', 'YEP', 'YES', 'YET',
  'YEW', 'YIN', 'YIP', 'YOB', 'YOD', 'YON', 'YOW', 'YUK', 'YUM', 'YUP',
];

const WORDS_EXTRA_4 = [
  'HAND', 'FOOT', 'GOLD', 'LEAD', 'EAST', 'WEST', 'LASS', 'LESS', 'LEST',
  'LAST', 'CAST', 'COST', 'LOST', 'WAND', 'LAND', 'WOOD', 'FOOD', 'WARD',
  'HARD', 'GOOD', 'MOOD', 'HOOD', 'KING', 'KIND', 'WIND', 'WINE', 'WING',
  'SING', 'SONG', 'LONG', 'LION', 'LINE', 'LANE', 'LATE', 'GATE', 'RUNG',
  'SUNG', 'HUNG', 'LUNG', 'HEAT', 'HEAL', 'TEAL', 'TELL', 'TALL', 'BELL',
  'BALL', 'FALL', 'WALL', 'WELL', 'WILL', 'BILL', 'SNOW', 'SLOW', 'FLOW',
  'GLOW', 'BLOW', 'GROW', 'CROW', 'DRAW', 'DAWN', 'DUSK', 'DARK', 'PARK',
  'BARK', 'MARK', 'LARK', 'FIRM', 'RAIN', 'RAIL', 'SOAR', 'BOAR', 'BOAT',
  'BOOT', 'SOOT', 'SOON', 'RICE', 'RACE', 'FACE', 'FARE', 'PINE', 'PING',
  'RING', 'PANE', 'PANT', 'PAST', 'PART', 'PORT', 'FORT', 'FORK', 'FORM',
  'WORM', 'FAME', 'FARM', 'AXLE', 'BALE', 'BALM', 'BAND', 'BANE', 'BANG',
  'BANK', 'BARE', 'BARN', 'BASE', 'BASH', 'BASK', 'BASS', 'BATH', 'BAWL',
  'BEAD', 'BEAK', 'BEAM', 'BEAN', 'BEAR', 'BEAT', 'BEEN', 'BEER', 'BEET',
  'BELT', 'BEND', 'BENT', 'BERG', 'BEST', 'BETA', 'BIAS', 'BIDE', 'BIER',
  'BILE', 'BIND', 'BIRD', 'BITE', 'BITS', 'BLAB', 'BLAH', 'BLAM', 'BLED',
  'BLEW', 'BLIP', 'BLOB', 'BLOC', 'BLOG', 'BLOT', 'BLUE', 'BLUR', 'BODY',
  'BOIL', 'BOLD', 'BOLT', 'BOMB', 'BOND', 'BONE', 'BONG', 'BONY', 'BOOK',
  'BOOM', 'BOON', 'BOOR', 'BORE', 'BORN', 'BOSS', 'BOTH', 'BOUT', 'BOWL',
  'BOXY', 'BOYS', 'BRAG', 'BRAN', 'BRAT', 'BRAY', 'BRED', 'BREW', 'BRIE',
  'BRIG', 'BRIM', 'BRIO', 'CAGE', 'CAKE', 'CALM', 'CAME', 'CAMP', 'CANE',
  'CAPE', 'CARD', 'CARE', 'CARP', 'CART', 'CASE', 'CASH', 'CASK', 'CAVE',
  'CELL', 'CENT', 'CHAP', 'CHAR', 'CHAT', 'CHEF', 'CHEW', 'CHIC', 'CHIN',
  'CHIP', 'CHIT', 'CHOP', 'CHOW', 'CHUB', 'CHUG', 'CHUM', 'CITE', 'CITY',
  'CLAD', 'CLAM', 'CLAN', 'CLAP', 'CLAW', 'CLAY', 'CLEF', 'CLIP', 'CLOD',
  'CLOG', 'CLOP', 'CLOT', 'CLUB', 'CLUE', 'COAL', 'COAT', 'COAX', 'CODE',
  'COED', 'COGS', 'COIF', 'COIL', 'COIN', 'COKE', 'COLA', 'COLT', 'COMA',
  'COMB', 'COME', 'COMP', 'CONE', 'CONK', 'CONY', 'COOK', 'COOL', 'COON',
  'COOP', 'COOT', 'COPE', 'COPS', 'COPY', 'CORD', 'CORE', 'CORK', 'CORM',
  'CORN', 'CORP', 'COSY', 'COTE', 'COTS', 'COUP', 'COVE', 'COWL', 'COWS',
  'COZY', 'CRAB', 'CRAG', 'CRAM', 'CRAP', 'CRAW', 'CREW', 'CRIB', 'CROP',
  'CRUD', 'CRUX', 'CUBS', 'CUED', 'CUES', 'CUFF', 'CULL', 'CULT', 'CUPS',
  'CURB', 'CURD', 'CURE', 'CURL', 'CURS', 'CURT', 'CUSP', 'CUSS', 'CUTE',
  'CUTS', 'CYAN', 'CYST', 'CZAR', 'DACE', 'DADA', 'DAFT', 'DALE', 'DAME',
  'DAMN', 'DAMP', 'DAMS', 'DANE', 'DANG', 'DANK', 'DARE', 'DARN', 'DART',
  'DASH', 'DATA', 'DATE', 'DAUB', 'DAWN', 'DAYS', 'DAZE', 'DEAD', 'DEAF',
  'DEAL', 'DEAN', 'DEAR', 'DEBT', 'DECK', 'DEED', 'DEEM', 'DEEP', 'DEER',
  'DEFT', 'DEFY', 'DELL', 'DEME', 'DEMI', 'DEMO', 'DENE', 'DENS', 'DENT',
  'DENY', 'DESK', 'DIAL', 'DICE', 'DIED', 'DIET', 'DIKE', 'DILL', 'DIME',
  'DINE', 'DING', 'DINT', 'DIRE', 'DIRT', 'DISC', 'DISH', 'DISK', 'DIVA',
  'DIVE', 'DOCK', 'DOCS', 'DODO', 'DOER', 'DOES', 'DOFF', 'DOGS', 'DOJO',
  'DOLE', 'DOLL', 'DOLT', 'DOME', 'DONE', 'DONG', 'DOOM', 'DOOR', 'DOSE',
  'DOTE', 'DOTS', 'DOUR', 'DOVE', 'DOWN', 'DOZE', 'DRAB', 'DRAG', 'DRAM',
  'DRAY', 'DREW', 'DRIB', 'DRIP', 'DROP', 'DRUB', 'DRUG', 'DRUM', 'DUAL',
  'DUCK', 'DUCT', 'DUDE', 'DUDS', 'DUEL', 'DUET', 'DUFF', 'DUKE', 'DULL',
  'DULY', 'DUMB', 'DUMP', 'DUNE', 'DUNG', 'DUNK', 'DUOS', 'DUPE', 'DUST',
  'DUTY', 'DYAD', 'DYED', 'DYER', 'DYES', 'DYKE', 'DYNE',
];

const WORDS_EXTRA_5 = [
  'ANVIL', 'FORGE', 'SMITH', 'STEEL', 'METAL', 'BRASS', 'QUEER', 'CHEER',
  'CHEEK', 'SHEER', 'SHEEP', 'SLEEP', 'SWEEP', 'SWEET', 'SWORD', 'WORDS',
  'STOVE', 'STORE', 'SHORE', 'SHARE', 'SHAME', 'SHAPE', 'SHAKE', 'SNAKE',
  'SNAIL', 'TRAIL', 'BRAIN', 'GRAIN', 'DRAIN', 'PLAIN', 'PLANE', 'RIGHT',
  'MIGHT', 'SIGHT', 'TIGHT', 'EIGHT', 'EARTH', 'FLOOR', 'FLOOD', 'BLOOD',
  'BROOD', 'BROAD', 'APPLE', 'APPLY', 'AMPLE', 'MAPLE', 'TABLE', 'CABLE',
  'FABLE', 'MOUSE', 'HORSE', 'WORSE', 'VERSE', 'PURSE', 'NURSE', 'CURSE',
  'MONEY', 'MAGIC', 'LOGIC', 'TOPIC', 'RIVET', 'CLOUT', 'CREAM', 'STEAM',
  'STEAL', 'QUEST', 'QUICK', 'QUITE', 'QUIET', 'QUOTA', 'JUMBO', 'JUMPY',
  'KNEAD', 'MELON', 'DEMON', 'TANGO', 'BRAVO', 'CRAVE', 'GRAVE', 'SHAVE',
  'DAIRY', 'HAIRY', 'EMBER', 'FLAME', 'SPARK', 'SMOKE', 'SMOKY', 'ASHEN',
  'BLAZE', 'GLOBE', 'GLOVE', 'CLOVE', 'BLOOM', 'BROOM', 'GROOM', 'DROOP',
  'DROOL', 'DROVE', 'DROWN', 'FROWN', 'GROWN', 'THROW', 'THREW', 'THREE',
  'THRUM', 'THUMB', 'THUMP', 'THUNK', 'THYME', 'TIDAL', 'TORCH', 'TOUCH',
  'TOUGH', 'TOWER', 'TOWEL', 'TOXIC', 'TRACE', 'TRACK', 'TRADE', 'TRAIL',
  'TRAIN', 'TRAIT', 'TRAMP', 'TRASH', 'TRAWL', 'TREAD', 'TREAT', 'TREND',
  'TRESS', 'TRIAL', 'TRIBE', 'TRICE', 'TRICK', 'TRIED', 'TRIER', 'TRIES',
  'TRILL', 'TRIMS', 'TRINE', 'TRIPS', 'TRITE', 'TROLL', 'TROOP', 'TROPE',
  'TROTH', 'TROUT', 'TROVE', 'TROWS', 'TRUCE', 'TRUCK', 'TRUED', 'TRUER',
  'TRUES', 'MISTER', 'SINNER', 'SOUL', 'SOUP', 'SOUR', 'SOLE', 'SOLO',
];

const WORDS_EXTRA_6 = [
  'WINTER', 'SUMMER', 'SIMMER', 'SISTER', 'WINNER', 'SINGER', 'FINGER',
  'LINGER', 'COPPER', 'PLANET', 'WEIGHT', 'HEARTH', 'WAITER', 'MONKEY',
  'DONKEY', 'ANTHEM', 'BASKET', 'BOTTLE', 'BUTTON', 'CAMERA', 'CIRCLE',
  'COFFEE', 'COTTON', 'DANGER', 'DESERT', 'DOCTOR', 'DOUBLE', 'FARMER',
  'FATHER', 'FLOWER', 'FRIEND', 'FROZEN', 'GENTLE', 'HUNTER', 'LITTLE',
  'MAGNET', 'MIDDLE', 'MOTHER', 'MUSCLE', 'NARROW', 'PEOPLE', 'PEPPER',
  'PICNIC', 'PIRATE', 'POCKET', 'POTATO', 'PRINCE', 'ROCKET', 'SALMON',
  'SCHOOL', 'SEASON', 'SECRET', 'SHADOW', 'SIMPLE', 'TABLET', 'TICKET',
  'TONGUE', 'TRAVEL', 'BREEZE', 'BUBBLE', 'CHERRY', 'CHEESE', 'COBALT',
  'GINGER', 'ICICLE', 'KETTLE', 'MANTLE', 'MARBLE', 'MEADOW', 'MITTEN',
  'MUSEUM', 'NICKEL', 'ORCHID', 'OYSTER', 'PANTRY', 'PAPAYA', 'PARROT',
  'PASTRY', 'PIGEON', 'POETRY', 'POLISH', 'RUDDER', 'RUMBLE', 'SAILOR',
  'SANDAL', 'SHIELD', 'SHRIMP', 'SICKLE', 'SKETCH', 'SLEDGE', 'SMITHY',
  'SPARKS', 'STABLE', 'STAPLE', 'STATUE', 'STEADY', 'STITCH', 'STORMY',
  'STREAM', 'STREET', 'STRING', 'STRONG', 'STUDIO', 'TACKLE', 'TAILOR',
  'TANGLE', 'TARGET', 'TENDER', 'THIRST', 'TIMBER', 'TINDER', 'TORCH',
  'TREBLE', 'TRENCH', 'TRICKY', 'TRIPLE', 'TROPHY', 'VENDOR', 'VIOLET',
  'WANDER', 'WARMTH', 'WEALTH', 'WICKER', 'WISDOM', 'WIZARD', 'WOODEN',
  'ANCHOR', 'ARCHER', 'ATOMIC', 'AUTUMN', 'BATTLE', 'BEACON', 'BEAUTY',
  'BEETLE', 'BELLOW', 'BELONG', 'BISHOP', 'BONNET', 'BORROW', 'BOTTOM',
  'BOUNCE', 'BRANCH', 'BRIGHT', 'BRONZE', 'BUCKET', 'BUDGET', 'BUFFET',
  'BUNDLE', 'BURDEN', 'BURGER', 'BUTTER', 'CACTUS', 'CAMPUS', 'CANARY',
  'CANVAS', 'CANYON', 'CARBON', 'CAREER', 'CARPET', 'CARROT', 'CASINO',
  'CASUAL', 'CATTLE', 'CAUGHT', 'CAVERN', 'CELLAR', 'CEMENT', 'CENSUS',
  'CENTER', 'CEREAL', 'CHANCE', 'CHANGE', 'CHAPEL', 'CHARGE', 'CHOICE',
  'CHOOSE', 'CHORUS', 'CHURCH', 'CINEMA', 'CIRCUS', 'CLEVER', 'CLINIC',
  'CLOSET', 'CLOVER', 'CLUTCH', 'COFFIN', 'COLLAR', 'COLONY', 'COLUMN',
  'COMBAT', 'COMEDY', 'COMMON', 'COOKIE', 'CORNER', 'COUNTY', 'COUPLE',
  'COURSE', 'COUSIN', 'COWARD', 'COWBOY', 'COYOTE', 'CRAYON', 'CREATE',
  'CREDIT', 'CRITIC', 'CROUCH', 'CRUISE', 'CRUNCH', 'CUSTOM', 'DOLMEN',
  'DRAGON', 'FALCON', 'GARDEN', 'HARBOR', 'ISLAND', 'JUNGLE', 'KITTEN',
];

export const WORDBOOK = new Set([
  ...WORDS_3, ...WORDS_4, ...WORDS_5, ...WORDS_6,
  ...WORDS_EXTRA_3, ...WORDS_EXTRA_4, ...WORDS_EXTRA_5, ...WORDS_EXTRA_6,
]);

export function inWordbook(word) {
  return WORDBOOK.has(word);
}

export function wordbookSize() {
  return WORDBOOK.size;
}

