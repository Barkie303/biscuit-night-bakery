// Bramble Village, one hour before dawn: three festival orders, one baker cat,
// and a pigeon who has caused all of this and regrets nothing.
const L = (who, text) => ({ who, text });
const say = (...lines) => ({ say: lines });

export function createState() {
  return {
    room: 'bakery',
    inv: [],
    selected: null,
    petals: 0,
    stampHoot: false, stampMayor: false, stampMole: false,
    pigeonGone: false,
    jamTaken: false, spoonTaken: false,
    wormDug: false, wormTaken: false,
    capTaken: false, coinTaken: false,
    smudgeGot: false, hiveCalm: false, honeyGot: false, teaGot: false,
    haySearched: false, specsTaken: false, goatSpecs: false, flourGot: false,
    clapperGot: false, lemonFell: false, lemonTaken: false,
    bellPolished: false, clapperIn: false,
    firefliesCaught: false, berriesPicked: false,
    petalMarket: false, petalMill: false, petalPond: false,
    croissantBaked: false,
    talkedPigeon: false, talkedHoot: false, talkedMayor: false, talkedMole: false,
    ended: false, endingKind: null,
    hintsUsed: 0, clicks: 0,
    startedAt: 0, finishedIn: 0,
  };
}

export const stamps = (st) => (st.stampHoot ? 1 : 0) + (st.stampMayor ? 1 : 0) + (st.stampMole ? 1 : 0);
export const ceremonyReady = (st) => stamps(st) === 3;
export const bellReady = (st) => st.bellPolished && st.clapperIn;

export const INTRO = [
  L('NARR', 'Bramble Village, one hour before the Dawn Festival. The bakery is warm. The cat is awake. The pigeon is a problem.'),
  L('PIGEON', 'BISCUIT. Emergency. I have delivered the festival orders to the wrong animals. All of them. Simultaneously.'),
  L('BISCUIT', 'You had ONE job, and it was a list of three jobs.'),
  L('PIGEON', 'Professor Hoot wants a honey tea cake. The Mayors need the festival bell ready. Madame Mole ordered a glowberry tart.'),
  L('BISCUIT', 'Fine. Click things to look and talk, pick things up, use them on each other. I will save your festival, bird.'),
  L('PIGEON', 'I regret nothing. — Pigeon. (Click me if you forget the orders. The card on the wall remembers too.)'),
];

export function ordersLines(st) {
  const lines = [L('PIGEON', 'The orders, one more time, slowly, for the cat in the back:')];
  lines.push(L('PIGEON', st.stampHoot ? 'One: Hoot\u2019s honey tea cake. DONE. He cried. Owls cry weird.' : 'One: a honey tea cake for Professor Hoot, up the Old Oak. He grades poems better fed.'));
  lines.push(L('PIGEON', st.stampMayor ? 'Two: the festival bell. READY. It dings like it means it.' : 'Two: the festival bell, polished and able to ring, for Mayor Pip & Squeak in the Bell Tower.'));
  lines.push(L('PIGEON', st.stampMole ? 'Three: Madame Mole\u2019s glowberry tart. DELIVERED. It glowed. She glowed.' : 'Three: a glowberry tart for Madame Mole, by the Old Oak roots. She reads by tart-light. Do not judge.'));
  if (ceremonyReady(st)) lines.push(L('PIGEON', 'All three done! The ceremony waits on the Festival Green stage. I shall attend. I shall eat.'));
  else lines.push(L('PIGEON', 'Each finished order earns a stamp. Three stamps, then the ceremony on the Festival Green. Go, small chef.'));
  return lines;
}

// ---- item combinations ------------------------------------------------------
// Key is the two item ids sorted and joined with '+'. Only correct pairs consume.
export const COMBOS = {
  'flour+honey': () => ({
    take: 'honey', give: 'sweetDough', sfx: 'combine',
    say: [L('BISCUIT', 'Flour, meet honey. Honey, meet flour. You two are going to be delicious together.')],
  }),
  'sweetDough+tea': () => ({
    take: ['sweetDough', 'tea'], give: 'teaBatter', sfx: 'combine',
    say: [L('BISCUIT', 'Tea folded into sweet dough. It smells like a library that serves cake.')],
  }),
  'berries+flour': () => ({
    take: 'berries', give: 'berryDough', sfx: 'combine',
    say: [L('BISCUIT', 'Glowberries into flour. The dough shimmers. The dough should not shimmer, but here we are.')],
  }),
  'flour+petal': (st) => {
    if (st.petals < 3) return say(L('BISCUIT', 'One sun petal is a garnish. The Golden Croissant wants three. The village is hiding the rest.'));
    return {
      take: 'petal', give: 'goldenDough', sfx: 'combine', set: { petals: 0 },
      say: [
        L('BISCUIT', 'Three sun petals, folded into flour. The dough is warm. The dough is humming.'),
        L('NARR', 'Somewhere, a croissant-shaped destiny clears its throat. Bake it.'),
      ],
    };
  },
};

export function combineFail(a, b) {
  const lines = [
    'Those two have nothing to say to each other. Awkward silence.',
    'No. Even by cat logic, no.',
    'I tried. The items have filed a complaint.',
    'That combination exists only in the pigeon\u2019s dreams.',
  ];
  return say(L('BISCUIT', lines[(a.length + b.length) % lines.length]));
}

// ---- objectives, tiered hints, journal --------------------------------------

export function objectiveFor(st) {
  const has = (i) => st.inv.includes(i);
  if (st.ended) return { id: 'done', title: 'Festival saved', tiers: ['You did it. Nap time.', 'Seriously. Nap.', 'The village owes you a fish.'] };
  if (!st.talkedPigeon) return { id: 'pigeon', title: 'Hear the orders from the Postman Pigeon', tiers: ['Someone in the bakery has news. Feathery news.', 'Click the pigeon on the perch by the window.', 'Click the pigeon. He will explain the three orders, then leave.'] };
  if (!st.stampHoot) {
    if (!st.flourGot && !has('specs')) return { id: 'specs', title: 'Find Miller Goat\u2019s spectacles', tiers: ['The miller cannot mill what he cannot see. Ask him.', 'Miller Goat at the Mill lost his spectacles somewhere soft and itchy.', 'At the Mill, search the hay pile twice: first search finds a glint, second takes the spectacles.'] };
    if (!st.flourGot) return { id: 'flour', title: 'Trade the spectacles for flour', tiers: ['A goat with glasses is a goat who shares.', 'Give the spectacles to Miller Goat at the Mill.', 'Select the spectacles, then click Miller Goat. He gives you the flour sack.'] };
    if (!st.honeyGot && !st.hiveCalm && !st.smudgeGot) return { id: 'smudge', title: 'Get a smudge stick for the bees', tiers: ['Bees respect smoke and shiny things. In that order.', 'Mrs. Bramble at the Market herb stall trades for shiny things. Something shiny glints on the cobbles.', 'Pick up the bottle cap by the fountain (Market), then click the herb stall to trade it for a smudge stick.'] };
    if (!st.honeyGot && !st.hiveCalm) return { id: 'calm', title: 'Calm the bees at the Pond', tiers: ['The hive at the Pond needs a calmer atmosphere.', 'Use the smudge stick on the beehive at the Pond.', 'Select the smudge stick, click the hive, then click the hive again to take the honey.'] };
    if (!st.honeyGot) return { id: 'honey', title: 'Take the honey', tiers: ['The bees are calm. The honey is right there.', 'Click the beehive at the Pond.', 'Click the hive to take the honey jar.'] };
    if (!st.teaGot && !has('coin')) return { id: 'coin', title: 'Find a coin for tea leaves', tiers: ['Tea costs money. Fountains collect money. Coincidence?', 'The Market fountain sparkles with more than water.', 'Click the Market fountain to fish out a festival coin.'] };
    if (!st.teaGot) return { id: 'tea', title: 'Buy tea leaves', tiers: ['A coin, a stall, a hedgehog. The ancient triangle of commerce.', 'Spend the coin at Mrs. Bramble\u2019s herb stall in the Market.', 'Select the coin, then click the herb stall.'] };
    if (has('flour') && has('honey') && !has('sweetDough') && !has('teaBatter') && !has('teaCake')) return { id: 'mix1', title: 'Mix the tea cake batter', tiers: ['Baking is just item combination with confidence.', 'Combine items in your pockets: select one, then click another.', 'Combine flour + honey into sweet dough, then sweet dough + tea leaves into batter.'] };
    if (has('sweetDough')) return { id: 'mix2', title: 'Fold in the tea', tiers: ['Sweet dough is halfway to a tea cake.', 'The dough wants its tea.', 'Select the sweet dough, then click the tea leaves.'] };
    if (has('teaBatter')) return { id: 'bake1', title: 'Bake the honey tea cake', tiers: ['Batter is a cake that has not met fire.', 'The bakery oven is right where you left it.', 'Select the batter, then click the oven in the Bakery.'] };
    if (has('teaCake')) return { id: 'deliver1', title: 'Deliver the tea cake to Professor Hoot', tiers: ['An owl, a branch, a cake. Complete the triangle.', 'Professor Hoot waits on the Old Oak branch (Pond, then right).', 'Select the honey tea cake, then click Professor Hoot at the Old Oak.'] };
  }
  if (!st.stampMayor) {
    if (!st.clapperGot && !has('worm') && !st.spoonTaken) return { id: 'spoon', title: 'Find a digging tool', tiers: ['Something in the bakery digs better than paws.', 'Check the bakery counter drawer.', 'Click the drawer in the Bakery counter to take the wooden spoon.'] };
    if (!st.clapperGot && !has('worm') && !st.wormDug) return { id: 'dig', title: 'Dig for a worm', tiers: ['Frogs trade treasure for worms. Worms live in soil. Soil lives by the bakery door.', 'Use the spoon on the garden soil patch in the Bakery.', 'Select the spoon, click the soil, then click the soil again to take the worm.'] };
    if (!st.clapperGot && !has('worm')) return { id: 'worm', title: 'Take the worm', tiers: ['The soil wiggles. That is the worm. Probably.', 'Click the soil patch again.', 'Click the garden soil in the Bakery to pick up the worm.'] };
    if (!st.clapperGot) return { id: 'clapper', title: 'Trade the worm for the bell clapper', tiers: ['Fennel the Frog fished up something bell-shaped.', 'Give the worm to Fennel at the Pond dock.', 'Select the worm, then click Fennel the Frog at the Pond.'] };
    if (!st.bellPolished && !has('lemon') && !st.lemonFell) return { id: 'lemon1', title: 'Get a lemon to polish the bell', tiers: ['Dull brass fears citrus. A lemon tree grows on the Festival Green.', 'Shake the lemon tree on the Festival Green (Market, then the FESTIVAL sign).', 'Click the lemon tree, then click the fallen lemon to take it.'] };
    if (!st.bellPolished && !has('lemon')) return { id: 'lemon2', title: 'Pick up the lemon', tiers: ['The lemon has fallen. Lemons do that when shaken.', 'The lemon is on the grass under the tree.', 'Click the lemon on the Festival Green.'] };
    if (!st.bellPolished) return { id: 'polish', title: 'Polish the festival bell', tiers: ['The bell in the tower is dull as a Monday.', 'Use the lemon on the bell in the Bell Tower.', 'Select the lemon, then click the bell.'] };
    if (!st.clapperIn) return { id: 'install', title: 'Install the bell clapper', tiers: ['A polished bell without a clapper is a hat.', 'Use the clapper on the bell in the Bell Tower.', 'Select the bell clapper, then click the bell.'] };
  }
  if (!st.stampMole) {
    if (!has('glowJar') && !st.jamTaken) return { id: 'jar', title: 'Find a jar for fireflies', tiers: ['The cave under the oak is dark. Fireflies are portable light. You need a jar.', 'The bakery shelf holds an empty jam jar.', 'Click the empty jam jar on the Bakery shelf.'] };
    if (!has('glowJar')) return { id: 'fireflies', title: 'Catch fireflies at the Pond', tiers: ['Fireflies drift over the Pond at night, asking to be jarred.', 'Use the empty jam jar on the fireflies at the Pond.', 'Select the jam jar, then click the fireflies on the right side of the Pond.'] };
    if (!st.berriesPicked) return { id: 'berries', title: 'Pick glowberries in the root cave', tiers: ['With light in a jar, the cave under the Old Oak roots is open to you.', 'Enter the cave mouth at the Old Oak, then click the glowing bush.', 'At the Old Oak click the cave mouth, then click the glowberry bush.'] };
    if (has('berries') && !has('berryDough') && !has('berryTart')) return { id: 'mix3', title: 'Mix the tart dough', tiers: ['Berries plus flour. You know this dance now.', 'Combine the glowberries with the flour sack.', 'Select the glowberries, then click the flour sack.'] };
    if (has('berryDough')) return { id: 'bake2', title: 'Bake the glowberry tart', tiers: ['The dough glows. The oven approves.', 'Use the berry dough on the bakery oven.', 'Select the berry dough, then click the oven in the Bakery.'] };
    if (has('berryTart')) return { id: 'deliver3', title: 'Deliver the tart to Madame Mole', tiers: ['A mole, a burrow, a glowing tart.', 'Madame Mole waits by her burrow door at the Old Oak.', 'Select the glowberry tart, then click Madame Mole.'] };
  }
  if (ceremonyReady(st) && !st.croissantBaked && st.petals < 3) return { id: 'petals', title: 'Optional: find 3 sun petals for the Golden Croissant', tiers: ['Three sun petals glint around the village. They make a legendary croissant.', 'Petals hide where things sparkle: a fountain rim, a mill roof, a lily pad.', 'Click the sparkles: Market fountain rim, Mill roof edge, Pond lily pad. Then combine petals + flour and bake.'] };
  if (ceremonyReady(st) && !st.croissantBaked) return { id: 'golden', title: 'Bake the Golden Croissant', tiers: ['Petals, flour, fire. Legend pending.', 'Combine the sun petals with the flour, then bake the golden dough.', 'Select the sun petals, click the flour sack, then use the golden dough on the oven.'] };
  if (ceremonyReady(st)) return { id: 'ceremony', title: 'Begin the Dawn Ceremony', tiers: ['Everything is ready. The stage on the Festival Green awaits.', 'Click the festival stage to begin the ceremony.', 'Go to the Festival Green and click the stage.'] };
  return { id: 'wander', title: 'Deliver the three festival orders', tiers: ['Check the order card in the bakery, or your journal (J).', 'The journal lists every order and the next step.', 'Press J for the journal, or H for a hint about the current step.'] };
}

export function journalFor(st) {
  const rows = [];
  rows.push({ text: 'Order 1: Honey tea cake for Professor Hoot', done: st.stampHoot });
  if (!st.stampHoot) {
    rows.push({ text: '  Flour from Miller Goat (he needs his spectacles)', done: st.flourGot });
    rows.push({ text: '  Honey from the Pond hive (calm the bees first)', done: st.honeyGot });
    rows.push({ text: '  Tea leaves from Mrs. Bramble (1 coin)', done: st.teaGot });
    rows.push({ text: '  Mix, bake, deliver to the Old Oak', done: false });
  }
  rows.push({ text: 'Order 2: Festival bell ready for the Mayors', done: st.stampMayor });
  if (!st.stampMayor) {
    rows.push({ text: '  Bell clapper from Fennel the Frog (trade a worm)', done: st.clapperGot });
    rows.push({ text: '  Polish the bell with a lemon', done: st.bellPolished });
    rows.push({ text: '  Install the clapper', done: st.clapperIn });
  }
  rows.push({ text: 'Order 3: Glowberry tart for Madame Mole', done: st.stampMole });
  if (!st.stampMole) {
    rows.push({ text: '  Firefly jar for cave light', done: st.firefliesCaught });
    rows.push({ text: '  Glowberries from the root cave', done: st.berriesPicked });
    rows.push({ text: '  Mix, bake, deliver to the burrow', done: false });
  }
  rows.push({ text: st.croissantBaked ? 'Sun petals: all three baked into the Golden Croissant' : 'Sun petals found: ' + st.petals + ' / 3 (optional, for the Golden Croissant)', done: st.croissantBaked });
  rows.push({ text: 'Stamps: ' + stamps(st) + ' / 3' + (ceremonyReady(st) ? ' — the ceremony awaits on the Festival Green!' : ''), done: ceremonyReady(st) });
  return rows;
}

// ---- rooms -------------------------------------------------------------------

const BAKERY = [
  {
    id: 'oven', label: 'Brick Oven', rect: [52, 140, 190, 224], walkX: 268,
    click: () => say(L('BISCUIT', 'The oven. Warm, patient, and judging my life choices at 220 degrees.')),
    use: (st, item) => {
      if (item === 'teaBatter') return { take: 'teaBatter', give: 'teaCake', sfx: 'bake', say: [L('NARR', 'Twelve minutes later (cat time), the honey tea cake emerges: golden, fragrant, owl-grade.'), L('BISCUIT', 'Perfect. Hoot is going to hoot about this.')] };
      if (item === 'berryDough') return { take: 'berryDough', give: 'berryTart', sfx: 'bake', say: [L('NARR', 'The glowberry tart bakes into a small, edible lantern.'), L('BISCUIT', 'It glows. It glistens. Madame Mole will read by it and weep with joy.')] };
      if (item === 'goldenDough') return { take: 'goldenDough', give: 'croissant', sfx: 'bake', set: { croissantBaked: true }, say: [L('NARR', 'The oven door opens on a croissant that shines like a small, flaky sunrise.'), L('BISCUIT', 'The Golden Croissant. Present this at the ceremony and the village will talk about it for years.')] };
      return say(L('BISCUIT', 'The oven accepts batter, dough, and destiny. Not that.'));
    },
  },
  {
    id: 'shelfJar', label: 'Empty Jam Jar', rect: [428, 124, 44, 48], walkX: 448,
    visible: (st) => !st.jamTaken,
    click: () => ({ give: 'jamJar', set: { jamTaken: true }, sfx: 'pickup', say: [L('BISCUIT', 'One empty jam jar. Clean, clear, and exactly firefly-shaped on the inside.')] }),
  },
  {
    id: 'drawer', label: 'Counter Drawer', rect: [296, 268, 88, 42], walkX: 340,
    click: (st) => st.spoonTaken
      ? say(L('BISCUIT', 'The drawer holds string, buttons, and one mysterious key to nothing.'))
      : { give: 'spoon', set: { spoonTaken: true }, sfx: 'pickup', say: [L('BISCUIT', 'My wooden spoon. Stirrer of soups, digger of emergency holes.')] },
  },
  {
    id: 'loaf', label: 'Cooling Loaf', rect: [408, 214, 68, 34], walkX: 440,
    click: () => say(L('BISCUIT', 'A loaf, cooling. It is not for owls, frogs, or festivals. It is for me, later, as a treat.')),
  },
  {
    id: 'orderCard', label: 'Order Card', rect: [522, 120, 92, 116], walkX: 568,
    click: () => ({ journal: true, say: [L('BISCUIT', 'The order card. Three orders, three stamps to earn. Let me check my journal.')] }),
  },
  {
    id: 'pigeon', label: 'Postman Pigeon', rect: [798, 176, 68, 48], walkX: 810,
    visible: (st) => !st.pigeonGone,
    click: (st) => {
      if (!st.talkedPigeon) return { set: { talkedPigeon: true, pigeonGone: true }, sfx: 'pop', say: [...ordersLines(st), L('PIGEON', 'Right. I am off to deliver a parcel to the correct animal this time. Probably.')] };
      return { say: ordersLines(st) };
    },
  },
  {
    id: 'soil', label: 'Garden Soil', rect: [752, 350, 140, 44], walkX: 822,
    click: (st) => {
      if (st.wormDug && !st.wormTaken) return { give: 'worm', set: { wormTaken: true }, sfx: 'pickup', say: [L('BISCUIT', 'One wiggly worm, freshly evicted. Fennel the Frog will trade treasure for this.')] };
      if (st.wormDug) return say(L('BISCUIT', 'The soil rests. The worms have unionised and demand weekends.'));
      return say(L('BISCUIT', 'Rich garden soil. Something wiggly lives in there. I need a digging tool — paws are for kneading.'));
    },
    use: (st, item) => {
      if (item === 'spoon' && !st.wormDug) return { set: { wormDug: true }, sfx: 'pop', say: [L('BISCUIT', 'Dig, dig, dig. The spoon finds what the paws could not: a worm, mid-nap.')] };
      return say(L('BISCUIT', 'The soil accepts only spoon-based diplomacy.'));
    },
  },
  {
    id: 'window', label: 'Window', rect: [640, 84, 150, 130], walkX: 715,
    click: (st) => say(L('BISCUIT', ['The night is deep and the festival is far. Three stamps to go.', 'The sky is thinking about dawn. One stamp down.', 'The horizon blushes. Two stamps. Nearly there.', 'Dawn is at the door. The ceremony awaits!'][stamps(st)])),
  },
  { id: 'doorMarket', label: 'Door to the Market', rect: [896, 196, 58, 168], walkX: 920, door: 'market', spawnX: 110 },
];

const MARKET = [
  {
    id: 'herbStall', label: 'Herb Stall', rect: [52, 160, 260, 190], walkX: 182,
    click: (st) => {
      if (st.inv.includes('cap') && !st.smudgeGot) return { take: 'cap', give: 'smudge', set: { smudgeGot: true }, sfx: 'pickup', say: [L('HEDGE', 'Ooh, a shiny cap! For my collection of shiny caps. Take a smudge stick, dear — bees go all sleepy for the smoke.'), L('BISCUIT', 'Pleasure doing business, Mrs. Bramble.')] };
      if (st.inv.includes('coin') && !st.teaGot) return { take: 'coin', give: 'tea', set: { teaGot: true }, sfx: 'pickup', say: [L('HEDGE', 'One festival coin, slightly soggy. Midnight tea leaves, as ordered. Mind you do not drink them all yourself, Biscuit.'), L('BISCUIT', 'No promises.')] };
      if (!st.smudgeGot && !st.teaGot) return say(L('HEDGE', 'Evening, Biscuit! Smudge sticks for trade — I collect shiny things. Tea leaves are one coin. The fountain, between us, is full of coins.'));
      if (!st.smudgeGot) return say(L('HEDGE', 'Still got smudge sticks, dear. Bring me something shiny — a bottle cap would do nicely. Check the cobbles.'));
      if (!st.teaGot) return say(L('HEDGE', 'Tea leaves are one coin, dear. The fountain sparkles for a reason.'));
      return say(L('HEDGE', 'You have everything of mine worth having, dear. Go save the festival. Mind the bees.'));
    },
    use: (st, item) => {
      if (item === 'cap' && !st.smudgeGot) return { take: 'cap', give: 'smudge', set: { smudgeGot: true }, sfx: 'pickup', say: [L('HEDGE', 'A shiny cap! One smudge stick, coming up. The bees will not know what yawned them.')] };
      if (item === 'coin' && !st.teaGot) return { take: 'coin', give: 'tea', set: { teaGot: true }, sfx: 'pickup', say: [L('HEDGE', 'One coin, one pouch of midnight tea. A pleasure, as always.')] };
      return say(L('HEDGE', 'I trade in shiny things and coins, dear. That is neither.'));
    },
  },
  {
    id: 'fountain', label: 'Fountain', rect: [384, 256, 192, 116], walkX: 480,
    click: (st) => st.coinTaken
      ? say(L('BISCUIT', 'The fountain burbles. Somewhere in it, a second coin is having a lovely time. Leave it.'))
      : { give: 'coin', set: { coinTaken: true }, sfx: 'splash', say: [L('BISCUIT', 'One festival coin, fished from the fountain. The fountain does not mind. The fountain is generous.')] },
  },
  {
    id: 'petalFountain', label: 'Something Glinting', rect: [528, 322, 40, 36], walkX: 520,
    visible: (st) => !st.petalMarket,
    click: () => ({ petal: true, set: { petalMarket: true }, sfx: 'stamp', say: [L('BISCUIT', 'A sun petal, warm as noon, tucked on the fountain rim. One of three, if the old recipe is real.')] }),
  },
  {
    id: 'bottleCap', label: 'Shiny Bottle Cap', rect: [628, 368, 40, 30], walkX: 640,
    visible: (st) => !st.capTaken,
    click: () => ({ give: 'cap', set: { capTaken: true }, sfx: 'pickup', say: [L('BISCUIT', 'A shiny bottle cap. Worthless to cats. Priceless to hedgehogs.')] }),
  },
  { id: 'signBakery', label: 'To the Bakery', rect: [0, 300, 84, 80], walkX: 60, door: 'bakery', spawnX: 860 },
  { id: 'signMill', label: 'To the Mill', rect: [876, 300, 84, 80], walkX: 900, door: 'mill', spawnX: 110 },
  { id: 'signPond', label: 'To the Pond', rect: [656, 322, 88, 80], walkX: 700, door: 'pond', spawnX: 110 },
  { id: 'signGreen', label: 'To the Festival Green', rect: [788, 270, 88, 80], walkX: 832, door: 'green', spawnX: 110 },
];

const MILL = [
  {
    id: 'goat', label: 'Miller Goat', rect: [536, 296, 96, 96], walkX: 560,
    click: (st) => {
      if (st.inv.includes('specs') && !st.goatSpecs) return { take: 'specs', give: 'flour', set: { goatSpecs: true, flourGot: true }, sfx: 'stamp', say: [L('GOAT', 'My spectacles! The world returns! The hay returns! You, small cat, are a hero of optics.'), L('GOAT', 'Take this flour sack. It never empties. Do not ask. I stopped asking in 2019.'), L('BISCUIT', 'Flour secured. The tea cake is officially possible.')] };
      if (st.goatSpecs) return say(L('GOAT', 'I can see every grain now. Every. Grain. It is a curse and a blessing.'), L('BISCUIT', 'Bake well, Miller. See you at dawn.'));
      return say(L('GOAT', 'Biscuit? Is that you? Everything is soup. I lost my spectacles somewhere soft — the hay pile, I think. A goat cannot mill soup.'), L('BISCUIT', 'Hold on, Miller. I will search the hay.'));
    },
    use: (st, item) => {
      if (item === 'specs' && !st.goatSpecs) return { take: 'specs', give: 'flour', set: { goatSpecs: true, flourGot: true }, sfx: 'stamp', say: [L('GOAT', 'MY SPECTACLES. The mill is saved. The flour is yours. The sack never empties; do not ask.')] };
      return say(L('GOAT', 'I cannot see what that is, but I am sure it is lovely.'));
    },
  },
  {
    id: 'hay', label: 'Hay Pile', rect: [618, 318, 164, 74], walkX: 700,
    click: (st) => {
      if (!st.haySearched) return { set: { haySearched: true }, sfx: 'pop', say: [L('BISCUIT', 'Rummage, rummage... something glints in the hay. Round. Glassy. Spectacle-shaped.')] };
      if (!st.specsTaken) return { give: 'specs', set: { specsTaken: true }, sfx: 'pickup', say: [L('BISCUIT', 'Miller Goat\u2019s spectacles, slightly hay-flavoured. He will be thrilled.')] };
      return say(L('BISCUIT', 'Just hay now. Premium hay. The goat rates it five stars.'));
    },
  },
  {
    id: 'wheel', label: 'Mill Wheel', rect: [298, 66, 204, 196], walkX: 400,
    click: () => say(L('BISCUIT', 'The mill wheel turns, slow and certain, like it knows dawn is coming and is fine with it.')),
  },
  {
    id: 'petalMill', label: 'Something Glinting', rect: [434, 110, 38, 38], walkX: 430,
    visible: (st) => !st.petalMill,
    click: () => ({ petal: true, set: { petalMill: true }, sfx: 'stamp', say: [L('BISCUIT', 'A sun petal on the mill roof, warm as a held paw. The Golden Croissant draws closer.')] }),
  },
  {
    id: 'sacks', label: 'Flour Sacks', rect: [468, 298, 104, 62], walkX: 500,
    click: (st) => say(L('BISCUIT', st.flourGot ? 'Sacks of flour. Mine is the magic one. These are merely excellent.' : 'Flour sacks, sealed and smug. The miller guards them with his whole heart. And his spectacles, wherever they are.')),
  },
  { id: 'signMarket', label: 'To the Market', rect: [0, 300, 84, 80], walkX: 60, door: 'market', spawnX: 860 },
];

const POND = [
  {
    id: 'hive', label: 'Beehive', rect: [188, 158, 68, 72], walkX: 230,
    click: (st) => {
      if (!st.hiveCalm) return say(L('BEES', 'BZZT. State your business, cat. The honey is ours. The buzzing is also ours.'), L('BISCUIT', 'I need a calmer negotiating position. Smoke, perhaps. Bees respect smoke.'));
      if (!st.honeyGot) return { give: 'honey', set: { honeyGot: true }, sfx: 'pickup', say: [L('BEES', 'Zzz... take... the honey... tell the owl... he owes us... zzz...'), L('BISCUIT', 'One honey jar, peacefully obtained. The bees dream of tiny violins.')] };
      return say(L('BEES', 'Zzz... the honey jar is yours... the dreams are ours... zzz...'));
    },
    use: (st, item) => {
      if (item === 'smudge' && !st.hiveCalm) return { take: 'smudge', set: { hiveCalm: true }, sfx: 'pop', say: [L('NARR', 'The smudge stick curls a ribbon of sleepy smoke around the hive.'), L('BEES', 'Bzzt... bzz... zz... five more minutes...'), L('BISCUIT', 'Diplomacy. Now, about that honey...')] };
      return say(L('BEES', 'BZZT. That is not smoke. We checked. Twice.'));
    },
  },
  {
    id: 'frog', label: 'Fennel the Frog', rect: [566, 268, 88, 62], walkX: 590,
    click: (st) => {
      if (st.inv.includes('worm') && !st.clapperGot) return { take: 'worm', give: 'clapper', set: { clapperGot: true }, sfx: 'stamp', say: [L('FROG', 'A WORM. A prime, wiggling, festival-grade worm. For this, the bell clapper I fished up is yours, cat.'), L('BISCUIT', 'The ding to the bell\u2019s dong. The Mayors will be beside themselves. Both of them.')] };
      if (st.clapperGot) return say(L('FROG', 'Best worm of my career. I named him Gerald. I ate Gerald. No regrets.'));
      return say(L('FROG', 'Evening, Biscuit. I fished up a bell clapper today — heavy, shiny, useless to a frog. Yours for one good worm.'), L('BISCUIT', 'A worm for a clapper. The village economy is a beautiful thing.'));
    },
    use: (st, item) => {
      if (item === 'worm' && !st.clapperGot) return { take: 'worm', give: 'clapper', set: { clapperGot: true }, sfx: 'stamp', say: [L('FROG', 'Gerald! I mean — a worm! The clapper is yours, cat. Trade of the century.')] };
      return say(L('FROG', 'I accept worms and only worms. I am a frog of principles.'));
    },
  },
  {
    id: 'water', label: 'Pond Water', rect: [430, 316, 530, 108], walkX: 640,
    click: () => ({ sfx: 'splash', say: [L('BISCUIT', 'The pond holds the moon\u2019s reflection and several opinions about ducks.')] }),
  },
  {
    id: 'petalPond', label: 'Something Glinting', rect: [762, 316, 40, 36], walkX: 740,
    visible: (st) => !st.petalPond,
    click: () => ({ petal: true, set: { petalPond: true }, sfx: 'stamp', say: [L('BISCUIT', 'A sun petal resting on a lily pad, warm as noon. The pond approves of my collecting.')] }),
  },
  {
    id: 'fireflies', label: 'Fireflies', rect: [700, 190, 220, 120], walkX: 760,
    visible: (st) => !st.firefliesCaught,
    click: () => say(L('BISCUIT', 'Fireflies, drifting like tiny lanterns with commitment issues. A jar would convince them.')),
    use: (st, item) => {
      if (item === 'jamJar') return { take: 'jamJar', give: 'glowJar', set: { firefliesCaught: true }, sfx: 'stamp', say: [L('NARR', 'Nine fireflies move into the jar and immediately redecorate.'), L('BISCUIT', 'Portable light. The root cave does not stand a chance.')] };
      return say(L('BISCUIT', 'Fireflies require a jar. It is in their tiny contract.'));
    },
  },
  { id: 'signMarket', label: 'To the Market', rect: [0, 300, 84, 80], walkX: 60, door: 'market', spawnX: 700 },
  { id: 'signOak', label: 'To the Old Oak', rect: [876, 270, 84, 80], walkX: 900, door: 'oak', spawnX: 110 },
];

const OAK = [
  {
    id: 'hoot', label: 'Professor Hoot', rect: [554, 102, 84, 62], walkX: 590,
    click: (st) => {
      if (st.inv.includes('teaCake') && !st.stampHoot) return { take: 'teaCake', give: 'poem', set: { stampHoot: true, talkedHoot: true }, sfx: 'stamp', say: [L('HOOT', 'Hoot... is that... honey tea cake? Warm? Golden? For ME?'), L('HOOT', 'Magnificent. The poems shall be graded. The dawn poem is finished. Take it — read it at the ceremony, if you like.'), L('BISCUIT', 'Stamp one. The professor is awake, fed, and rhyming.')] };
      if (st.stampHoot) return say(L('HOOT', 'Hoot. The cake was superb. I have written a haiku about it. It has seventeen syllables and one crumb.'));
      if (!st.talkedHoot) return { set: { talkedHoot: true }, say: [L('HOOT', 'Zzz... who... Biscuit? The pigeon said a cake was coming. A honey tea cake. My grading depends on it.'), L('BISCUIT', 'Flour, honey, tea. I am on it, Professor. Stay awake. Or don\u2019t. I will find you either way.')] };
      return say(L('HOOT', 'Hoot... the cake, Biscuit. Flour from the miller, honey from the bees, tea from Mrs. Bramble. Even half-asleep I remember the recipe.'));
    },
    use: (st, item) => {
      if (item === 'teaCake' && !st.stampHoot) return { take: 'teaCake', give: 'poem', set: { stampHoot: true, talkedHoot: true }, sfx: 'stamp', say: [L('HOOT', 'HONEY TEA CAKE. Hoot! Hoot hoot! Take my dawn poem, and my eternal gratitude, in that order.')] };
      return say(L('HOOT', 'Hoot. That is not a honey tea cake. I checked with my whole face.'));
    },
  },
  {
    id: 'mole', label: 'Madame Mole', rect: [632, 328, 88, 64], walkX: 660,
    click: (st) => {
      if (st.inv.includes('berryTart') && !st.stampMole) return { take: 'berryTart', give: 'lantern', set: { stampMole: true, talkedMole: true }, sfx: 'stamp', say: [L('MOLE', 'A glowberry tart! It glows! It glistens! I can read AND snack. Biscuit, you are a library with whiskers.'), L('MOLE', 'Take my festival lantern. It never needs batteries. Neither do you, apparently.')] };
      if (st.stampMole) return say(L('MOLE', 'Chapter twelve already. The tart-light is perfect. The hero is a cat. I approve of this book.'));
      if (!st.talkedMole) return { set: { talkedMole: true }, say: [L('MOLE', 'Biscuit! The pigeon promised a glowberry tart. The berries grow in the root cave — dark as a closed book in there.'), L('BISCUIT', 'Fireflies in a jar, berries in the dark, tart in the oven. Consider it read. I mean done.')] };
      return say(L('MOLE', 'The tart, dear. Glowberries from the cave, flour from your magic sack, and a little oven time. I believe in you and in snacks.'));
    },
    use: (st, item) => {
      if (item === 'berryTart' && !st.stampMole) return { take: 'berryTart', give: 'lantern', set: { stampMole: true, talkedMole: true }, sfx: 'stamp', say: [L('MOLE', 'THE TART. It glows like a plot twist. Take my lantern, dear, and my stamp of approval. Both glow.')] };
      return say(L('MOLE', 'I read everything, dear, but I only eat glowberry tarts. House rules.'));
    },
  },
  {
    id: 'caveMouth', label: 'Root Cave', rect: [168, 290, 144, 102], walkX: 240,
    click: (st) => {
      if (st.inv.includes('glowJar')) return { goto: 'cave', spawnX: 840, say: [L('BISCUIT', 'Fireflies up. Into the roots we go.')] };
      return say(L('BISCUIT', 'The root cave is dark as a secret. I need light — fireflies, ideally, in a jar. The Pond has both.'));
    },
  },
  {
    id: 'knothole', label: 'Knothole Window', rect: [482, 232, 36, 36], walkX: 500,
    click: () => say(L('BISCUIT', 'Hoot\u2019s knothole window. Inside: books, teacups, and a tiny sign that says NO PIGEONS.')),
  },
  { id: 'signPond', label: 'To the Pond', rect: [0, 300, 84, 80], walkX: 60, door: 'pond', spawnX: 860 },
];

const CAVE = [
  {
    id: 'bush', label: 'Glowberry Bush', rect: [408, 238, 154, 132], walkX: 480,
    click: (st) => st.berriesPicked
      ? say(L('BISCUIT', 'The bush rests, humming its small tune. It has given enough.'))
      : { give: 'berries', set: { berriesPicked: true }, sfx: 'pickup', say: [L('BISCUIT', 'Glowberries, picked gently. They hum in my paws. A tart is inevitable now.')] },
  },
  {
    id: 'crystals', label: 'Cave Crystals', rect: [96, 336, 64, 54], walkX: 150,
    click: () => say(L('BISCUIT', 'Crystals. Pretty, useless, and absolutely not going in the tart.')),
  },
  { id: 'signOut', label: 'Out of the Cave', rect: [876, 300, 84, 80], walkX: 900, door: 'oak', spawnX: 330 },
];

const TOWER = [
  {
    id: 'bell', label: 'Festival Bell', rect: [418, 74, 124, 112], walkX: 480,
    click: (st) => {
      if (bellReady(st)) return say(L('BISCUIT', 'Polished, clappered, and ready to announce the dawn to three villages and one confused rooster.'));
      if (st.bellPolished) return say(L('BISCUIT', 'Shiny as a new coin. But a bell without a clapper is just a hat for a tower.'));
      if (st.clapperIn) return say(L('BISCUIT', 'The clapper is in. Now the bell needs a polish — dull brass fears citrus.'));
      return say(L('BISCUIT', 'The festival bell: dull, clapperless, and quietly embarrassed. It needs a lemon polish and its clapper back.'));
    },
    use: (st, item) => {
      if (item === 'lemon' && !st.bellPolished) {
        const done = st.clapperIn;
        return { take: 'lemon', set: { bellPolished: true, ...(done ? { stampMayor: true } : {}) }, ...(done ? { give: 'ribbon' } : {}), sfx: 'bell', say: done
          ? [L('NARR', 'Lemon meets brass. The bell gleams. The clapper dings once, experimentally, and the tower approves.'), L('MAYOR', 'THE BELL IS READY! We are beside ourselves! Both of us! Take the Golden Ribbon, Biscuit!')]
          : [L('BISCUIT', 'Lemon polish: applied. The bell gleams. Now it needs its clapper — Fennel the Frog fished one up.')] };
      }
      if (item === 'clapper' && !st.clapperIn) {
        const done = st.bellPolished;
        return { take: 'clapper', set: { clapperIn: true, ...(done ? { stampMayor: true } : {}) }, ...(done ? { give: 'ribbon' } : {}), sfx: 'bell', say: done
          ? [L('NARR', 'The clapper clicks home. The bell dings once, bright as a struck coin.'), L('MAYOR', 'DING! DONG! THE BELL LIVES! The Golden Ribbon is yours, Biscuit!')]
          : [L('BISCUIT', 'Clapper installed. The bell could ring now, but it is still dull. A lemon would fix that.')] };
      }
      return say(L('BISCUIT', 'The bell wants a lemon and a clapper. In any order. It is flexible. It is a bell.'));
    },
  },
  {
    id: 'mayor', label: 'Mayor Pip & Squeak', rect: [312, 288, 88, 104], walkX: 360,
    click: (st) => {
      if (st.stampMayor) return say(L('MAYOR', 'The bell is ready, the ribbon is awarded, and we are wearing our good coat. See you at dawn, Biscuit!'));
      if (bellReady(st)) return { set: { stampMayor: true }, give: 'ribbon', sfx: 'stamp', say: [L('MAYOR', 'Polished AND clappered! The festival bell is ready! Take the Golden Ribbon — awarded by two mayors, counted twice!')] };
      if (!st.talkedMayor) return { set: { talkedMayor: true }, say: [L('MAYOR', 'Biscuit! We are the Mayors. The festival bell is dull AND missing its clapper. A double emergency. We counted.'), L('BISCUIT', 'A lemon for the shine, a clapper for the ding. Fennel the Frog fished one up, last I heard.')] };
      return say(L('MAYOR', 'The bell, Biscuit: polish it with a lemon, and bring back its clapper. Fennel at the Pond has the clapper. Probably. He has everything.'));
    },
  },
  {
    id: 'rope', label: 'Bell Rope', rect: [538, 74, 36, 194], walkX: 556,
    click: (st) => bellReady(st)
      ? { sfx: 'bell', say: [L('NARR', 'DING. A test ring. Somewhere, a rooster files a noise complaint.'), L('BISCUIT', 'Perfect pitch. The big ring happens at the ceremony.')] }
      : say(L('BISCUIT', 'The rope moves. The bell, clapperless and dull, says nothing. Rude.')),
  },
  {
    id: 'bench', label: 'Mayoral Bench', rect: [108, 304, 154, 44], walkX: 180,
    click: () => say(L('BISCUIT', 'Mayoral paperwork: forty forms, all stamped, one simply says DING in large letters.')),
  },
  { id: 'doorGreen', label: 'Stairs to the Green', rect: [846, 266, 70, 126], walkX: 880, door: 'green', spawnX: 800 },
];

const GREEN = [
  {
    id: 'lemonTree', label: 'Lemon Tree', rect: [58, 88, 224, 186], walkX: 170,
    click: (st) => st.lemonFell
      ? say(L('BISCUIT', 'The lemon tree rustles smugly. It has given its lemon. It may give another next festival.'))
      : { set: { lemonFell: true }, sfx: 'pop', say: [L('NARR', 'Biscuit shakes the lemon tree with professional commitment. THUNK. One lemon, delivered by gravity.')] },
  },
  {
    id: 'lemonGround', label: 'Fallen Lemon', rect: [194, 366, 34, 30], walkX: 210,
    visible: (st) => st.lemonFell && !st.lemonTaken,
    click: () => ({ give: 'lemon', set: { lemonTaken: true }, sfx: 'pickup', say: [L('BISCUIT', 'One lemon. Nature\u2019s brass polish. The bell does not stand a chance.')] }),
  },
  {
    id: 'stage', label: 'Festival Stage', rect: [350, 180, 300, 184], walkX: 500,
    click: (st) => {
      if (ceremonyReady(st)) return { ceremony: true, say: [L('NARR', 'The village gathers. The sky holds its breath. The stage is yours, Biscuit.')] };
      return say(L('BISCUIT', 'The festival stage, waiting for three stamps\u2019 worth of finished orders. Currently: ' + stamps(st) + ' of 3.'));
    },
  },
  {
    id: 'lanternL', label: 'Festival Lantern', rect: [284, 228, 32, 44], walkX: 300,
    click: (st) => say(L('BISCUIT', st.stampMole ? 'Lit and lovely. Madame Mole\u2019s lantern magic at work.' : 'An unlit lantern. It waits for Madame Mole\u2019s tart-powered enthusiasm.')),
  },
  {
    id: 'lanternR', label: 'Festival Lantern', rect: [684, 228, 32, 44], walkX: 700,
    click: (st) => say(L('BISCUIT', st.stampMole ? 'Lit and lovely. The green glows like a held breath before a song.' : 'An unlit lantern, saving its glow for the ceremony.')),
  },
  { id: 'towerDoor', label: 'Bell Tower Door', rect: [834, 148, 98, 244], walkX: 880, door: 'tower', spawnX: 800 },
  { id: 'signMarket', label: 'To the Market', rect: [0, 300, 84, 80], walkX: 60, door: 'market', spawnX: 830 },
];

export const ROOMS = {
  bakery: { name: 'The Bakery', hotspots: BAKERY },
  market: { name: 'Market Square', hotspots: MARKET },
  mill: { name: 'The Mill', hotspots: MILL },
  pond: { name: 'The Pond', hotspots: POND },
  oak: { name: 'The Old Oak', hotspots: OAK },
  cave: { name: 'The Root Cave', hotspots: CAVE },
  tower: { name: 'The Bell Tower', hotspots: TOWER },
  green: { name: 'Festival Green', hotspots: GREEN },
};

export const ENDINGS = {
  golden: [
    L('NARR', 'Biscuit presents the Golden Croissant. It catches the first sunbeam and throws it back, flakier.'),
    L('HOOT', 'Hoot! A croissant of legend! I shall write an epic. It will have crumbs in the margins.'),
    L('MAYOR', 'We declare this the greatest Dawn Festival in recorded history! We recorded it just now!'),
    L('MOLE', 'Chapter one: the cat who baked the sunrise. I am already reading it.'),
    L('PIGEON', 'I regret nothing. — Pigeon. (The croissant was my idea. It was not. I regret nothing.)'),
    L('BISCUIT', 'Three orders, one legend, zero sleep. Worth it. Now — breakfast. Mine.'),
  ],
  cozy: [
    L('NARR', 'Biscuit rings the festival bell. DING. DONG. The sun, punctual as ever, arrives.'),
    L('HOOT', 'Hoot! A fine dawn. The tea cake helped. The poem helped. Mostly the cake.'),
    L('MAYOR', 'We declare this festival officially cozy! Both of us! In one coat!'),
    L('MOLE', 'A warm tart, a warm lantern, a warm village. Chapter one writes itself.'),
    L('PIGEON', 'I regret nothing. — Pigeon.'),
    L('BISCUIT', 'Three orders delivered, one festival saved. Time for a nap in the sunbeam I earned.'),
  ],
};
