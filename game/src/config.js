// BISCUIT — shared constants for one very busy night in Bramble Village.
export const W = 960;
export const H = 540;
export const SCENE_H = 424;          // painted scene area; the panel below holds talk + pockets
export const PANEL_Y = SCENE_H;      // dialogue strip starts here
export const INV_Y = 488;            // inventory strip top edge
export const FLOOR_Y = 392;          // where Biscuit's paws touch the ground
export const SAVE_KEY = 'biscuit.save.v1';

export const PAL = {
  ink: '#171126',
  night: '#1d1838',
  deep: '#120d24',
  dusk: '#3a2a5e',
  dawn: '#ff9d6c',
  gold: '#f2c14e',
  goldSoft: '#ffd98a',
  cream: '#f7ecd4',
  paper: '#f3e6c8',
  pink: '#ff9ec7',
  leaf: '#5db06e',
  leafDark: '#2f7a45',
  wood: '#7a5230',
  woodDark: '#4e3319',
  brick: '#a5503c',
  brickDark: '#7c3a2c',
  water: '#3d7ea6',
  waterHi: '#7fc4de',
  red: '#e4572e',
  cat: '#f0a35e',
  catDark: '#c97b3d',
  glow: '#b8f26d',
};

export const SPEAKERS = {
  BISCUIT: { color: '#ffb36b', name: 'BISCUIT' },
  PIGEON:  { color: '#cfd8ff', name: 'POSTMAN PIGEON' },
  GOAT:    { color: '#d8f7c3', name: 'MILLER GOAT' },
  HEDGE:   { color: '#ffcf9e', name: 'MRS. BRAMBLE' },
  FROG:    { color: '#a8ecb0', name: 'FENNEL THE FROG' },
  HOOT:    { color: '#ffd98a', name: 'PROFESSOR HOOT' },
  MOLE:    { color: '#e6c8ff', name: 'MADAME MOLE' },
  MAYOR:   { color: '#ffd1dc', name: 'MAYOR PIP & SQUEAK' },
  BEES:    { color: '#ffe27a', name: 'THE BEES' },
  NARR:    { color: '#f7ecd4', name: '' },
};

export const ITEMS = {
  spoon:    { label: 'Wooden Spoon',   blurb: 'For stirring, tasting, and emergency digging.' },
  worm:     { label: 'Wiggly Worm',    blurb: 'A frog delicacy. The worm has opinions about this.' },
  cap:      { label: 'Shiny Bottle Cap', blurb: 'Worthless to cats. Priceless to hedgehogs.' },
  coin:     { label: 'Festival Coin',  blurb: 'Fished from the fountain. Slightly soggy, fully legal tender.' },
  smudge:   { label: 'Smudge Stick',   blurb: 'Smells like a campfire that read a poetry book.' },
  honey:    { label: 'Honey Jar',      blurb: 'Golden, sticky, and only mildly guarded by bees now.' },
  tea:      { label: 'Tea Leaves',     blurb: 'Midnight blend. Notes of plum and insomnia.' },
  flour:    { label: 'Flour Sack',     blurb: 'It never seems to empty. Biscuit does not question it.' },
  specs:    { label: 'Goat Spectacles', blurb: 'Two round lenses and one very relieved goat pending.' },
  sweetDough: { label: 'Sweet Dough',  blurb: 'Flour plus honey. Already smells like a compliment.' },
  teaBatter:  { label: 'Tea Cake Batter', blurb: 'Sweet dough with tea folded in. Nearly a cake.' },
  teaCake:    { label: 'Honey Tea Cake', blurb: 'Warm, golden, and exactly what a sleepy owl ordered.' },
  clapper:  { label: 'Bell Clapper',   blurb: 'The ding to the bell\u2019s dong. Currently separated.' },
  lemon:    { label: 'Lemon',          blurb: 'Nature\u2019s brass polish. Also nature\u2019s face-maker.' },
  jamJar:   { label: 'Empty Jam Jar',  blurb: 'Clean, clear, and firefly-shaped on the inside.' },
  glowJar:  { label: 'Firefly Jar',    blurb: 'A pocketful of tiny, cooperative lanterns.' },
  berries:  { label: 'Glowberries',    blurb: 'They hum faintly in the dark. Probably fine to eat.' },
  berryDough: { label: 'Berry Dough',  blurb: 'Flour, glowberries, and a soft green shimmer.' },
  berryTart:  { label: 'Glowberry Tart', blurb: 'It glows. It glistens. It is, technically, a reading lamp.' },
  petal:    { label: 'Sun Petal',      blurb: 'Warm to the touch, like it remembers noon.' },
  goldenDough: { label: 'Golden Dough', blurb: 'Three sun petals folded into flour. It practically hums.' },
  croissant:  { label: 'Golden Croissant', blurb: 'Flaky, radiant, and faintly smug. The festival\u2019s crown jewel.' },
  poem:     { label: 'Festival Poem',  blurb: 'Professor Hoot\u2019s dawn poem. Rhymes \u201csunrise\u201d with \u201cbun-rise\u201d.' },
  ribbon:   { label: 'Golden Ribbon',  blurb: 'Awarded by two mayors in one coat. Double the honour.' },
  lantern:  { label: 'Festival Lantern', blurb: 'Madame Mole\u2019s gift: a lantern that never needs batteries.' },
};
