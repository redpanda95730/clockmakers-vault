// The Clockmaker's Vault — game logic.
// A point-and-click escape room in three single-frame rooms. Three locks:
// a keypad desk drawer (code hidden in plain sight on the stopped clock),
// a celestial book-sequence compartment, and the vault itself — three brass
// dials plus the brass key. Inventory, journal, contextual hints, a timer,
// collectible golden gears and a proper ending tie the chain together.
'use strict';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const ITEMS = {
  note: { name: 'Folded note', draw: (c, x, y) => Art.noteIcon(c, x, y, 0.85) },
  screwdriver: { name: 'Screwdriver', draw: (c, x, y) => Art.screwdriverIcon(c, x, y, 0.95) },
  fuse: { name: 'Glass fuse', draw: (c, x, y) => Art.fuseIcon(c, x, y, 0.95) },
  crank: { name: 'Crank handle', draw: (c, x, y) => Art.crankIcon(c, x, y, 0.95) },
  brasskey: { name: 'Brass key', draw: (c, x, y) => Art.keyIcon(c, x, y, 1.05, '#f3d98b') },
};

function freshState() {
  return {
    screen: 'title', // title | play | ending
    room: 'study',
    flags: {
      noteRead: false, drawerOpen: false, ventOpen: false, fuseTaken: false,
      fuseIn: false, power: false, compartmentOpen: false, crankTaken: false,
      globeOpened: false, musicPlayed: false, brassKeyTaken: false,
      dialsSolved: false, keyTurned: false, vaultOpen: false,
      gear1: false, gear2: false, gear3: false,
    },
    inventory: [],
    selected: null,
    bookSeq: [],
    dials: [0, 0, 0],
    vaultAnim: 0,
    modal: null, // {kind:'note'|'keypad'|'dials'|'journal'|'hint', ...}
    keypadEntry: '',
    message: '',
    messageUntil: 0,
    journal: [],
    hintsUsed: 0,
    clicks: 0,
    startedAt: 0,
    finishedMs: 0,
    hover: null,
    mouse: { x: -99, y: -99 },
    shake: 0,
  };
}

let S = freshState();
const shotMode = new URLSearchParams(location.search).get('shot');

function say(msg, seconds) {
  S.message = msg;
  S.messageUntil = performance.now() + (seconds || 4.2) * 1000;
  statusEl.textContent = msg;
}

function addItem(id) {
  if (!S.inventory.includes(id)) S.inventory.push(id);
}

function removeItem(id) {
  S.inventory = S.inventory.filter((i) => i !== id);
  if (S.selected === id) S.selected = null;
}

function has(id) { return S.inventory.includes(id); }

function journalAdd(title, body) {
  if (!S.journal.some((j) => j.title === title)) S.journal.push({ title, body });
}

function gearsFound() {
  return [S.flags.gear1, S.flags.gear2, S.flags.gear3].filter(Boolean).length;
}

// ---- Contextual hints: always point at the next unsolved link in the chain.
function currentHint() {
  const f = S.flags;
  if (!f.noteRead) return 'Something pale is tucked behind the painting’s frame. Click the painting and read what the clockmaker left there.';
  if (!f.drawerOpen) return '“The clock stopped when she left.” Look at the wall clock — the hour and minute it froze on are a four-digit code for the desk drawer.';
  if (!f.ventOpen) return 'The drawer held a screwdriver. The vent cover under the window is held by four ordinary screws.';
  if (!f.fuseTaken) return 'Inside the vent, something glassy glints. Take it.';
  if (!f.power) return 'A glass fuse belongs in a fuse box. There is one on the wall beside the library door — its middle slot is empty.';
  if (S.room === 'study') return 'Power is back and the library door light is green. But first, look at the wall the lamp now lights — numbers were scratched into the plaster.';
  if (!f.compartmentOpen) return 'The poem by the shelves gives an order: Moon, Comet, Star, Sun. Press the four celestial books in that order.';
  if (!f.crankTaken) return 'The secret compartment is open. Take what is inside.';
  if (!f.musicPlayed) return 'A crank handle fits the music box on the side table. Wind it and listen.';
  if (!f.brassKeyTaken) return 'The music box’s little drawer slid open as it played. Take the brass key.';
  if (S.room !== 'vault') return 'The vault door is through the door on the right. Take the brass key with you.';
  if (!f.dialsSolved && !f.keyTurned) return 'Two things hold the vault: three brass dials and a keyhole. The dial numbers were scratched into the study wall — 4, 1, 9. Click the dials to set them.';
  if (!f.dialsSolved) return 'The key has turned. Now set the three dials to the numbers from the study wall: 4, 1, 9.';
  if (!f.keyTurned) return 'The bolts have retracted. Now turn the brass key in the keyhole beneath the wheel.';
  return 'Bolts back, key turned. Click the great wheel and pull the vault open.';
}

// ---- Interactions -----------------------------------------------------------

const BOOK_ORDER = ['moon', 'comet', 'star', 'sun'];

function interact(id) {
  const f = S.flags;
  Sound.unlock();
  switch (id) {
    case 'window':
      Sound.click();
      say('Moonlight over the rooftops. The distant tower clock also reads 7:24 — the whole street stopped that night.');
      break;
    case 'painting':
      Sound.paper();
      if (!f.noteRead) {
        f.noteRead = true;
        addItem('note');
        journalAdd('Folded note', '“If you are reading this, the house has locked itself again. The clock stopped when she left — I could not bear to wind it. Everything you need is where I left it. — A.W.”');
      }
      S.modal = { kind: 'note' };
      break;
    case 'clock':
      Sound.tick();
      setTimeout(() => Sound.tock(), 220);
      say('The pendulum hangs still. The hands froze at 7:24 — hour seven, minute twenty-four.');
      journalAdd('Stopped clock', 'The study clock (and the tower outside) froze at 7:24.');
      break;
    case 'desk':
      Sound.click();
      say('Papers, an inkwell, a pocket watch — also stopped at 7:24. The centre drawer has a keypad.');
      break;
    case 'drawer':
      if (f.drawerOpen) {
        Sound.drawer();
        say('The drawer is open and empty now. You took the screwdriver and the torn page.');
      } else {
        Sound.click();
        S.keypadEntry = '';
        S.modal = { kind: 'keypad' };
      }
      break;
    case 'lamp':
      Sound.click();
      say(f.power
        ? 'The green lamp burns steady now, and its light picks out numbers scratched into the plaster: 4 · 1 · 9.'
        : 'A handsome green-glass lamp. No power — the house is dark for a reason.');
      break;
    case 'vent':
      if (f.ventOpen && !f.fuseTaken) {
        f.fuseTaken = true;
        addItem('fuse');
        Sound.pickup();
        say('You take the glass fuse from its hiding place in the vent. It looks new.');
      } else if (f.ventOpen) {
        Sound.click();
        say('The vent is empty now, apart from dust and one very surprised spider.');
      } else if (has('screwdriver')) {
        Sound.screw();
        f.ventOpen = true;
        say('Four screws out, cover off. Inside the vent duct sits a glass fuse, wrapped in cloth.');
      } else {
        Sound.error();
        say('The vent cover is screwed shut. You need a screwdriver.');
      }
      break;
    case 'fusebox':
      if (f.power) {
        Sound.click();
        say('All three fuses glow warmly. The house hums again — and somewhere, a pendulum has started to swing.');
      } else if (has('fuse')) {
        removeItem('fuse');
        f.fuseIn = true;
        Sound.fuseIn();
        setTimeout(() => Sound.powerOn(), 260);
        f.power = true;
        journalAdd('Wall numbers', 'With power restored, the lamp revealed numbers scratched into the study plaster: 4 · 1 · 9.');
        say('The fuse clicks home. Lights bloom, the clock pendulum stirs — and numbers glow on the study wall: 4 · 1 · 9.', 6);
      } else {
        Sound.click();
        say('Three fuse slots. The middle one is empty — that is why the house is dark.');
      }
      break;
    case 'door':
      if (f.power) {
        Sound.creak();
        S.room = 'library';
        say('The electric lock releases with a clunk. The library smells of paper and cedar.');
      } else {
        Sound.error();
        S.shake = 6;
        say('Locked. The little light above the handle is red — an electric lock, and the house has no power.');
      }
      break;
    case 'plant':
      if (!f.gear1) {
        f.gear1 = true;
        Sound.gearFound();
        say(`A golden gear was buried in the fern’s soil. Collectible gears: ${gearsFound()} of 3.`);
      } else {
        Sound.click();
        say('The fern is doing better than the rest of the house. Someone watered it recently.');
      }
      break;
    case 'rug':
      Sound.click();
      say('Under the rug: floorboards, dust, and a chalk arrow pointing at the desk. Subtle, A.W.');
      break;

    case 'shelf':
      Sound.bookSlide();
      say('Hundreds of books on horology, astronomy and lock-making. Four spines carry celestial symbols — and a poem is pinned beside them.');
      break;
    case 'book-moon': case 'book-comet': case 'book-star': case 'book-sun': {
      const symbol = id.replace('book-', '');
      if (f.compartmentOpen) {
        Sound.bookThump();
        say('The celestial books have done their work; the compartment stands open.');
        break;
      }
      const expected = BOOK_ORDER[S.bookSeq.length];
      if (symbol === expected) {
        S.bookSeq.push(symbol);
        Sound.bookSlide();
        setTimeout(() => Sound.bookThump(), 160);
        if (S.bookSeq.length === 4) {
          f.compartmentOpen = true;
          Sound.unlock();
          journalAdd('Book sequence', 'Moon, Comet, Star, Sun — the compartment behind the bottom shelf clicked open.');
          say('Moon… Comet… Star… Sun. Deep in the shelving, a lock turns and a secret compartment swings open.', 5.5);
        } else {
          say(`The ${symbol} book slides in with a soft click and stays. (${S.bookSeq.length} of 4)`);
        }
      } else {
        S.bookSeq = [];
        Sound.error();
        S.shake = 5;
        say('A dull thunk — wrong order. All four books spring back out. The poem knows the sequence.');
      }
      break;
    }
    case 'compartment':
      if (!f.compartmentOpen) {
        Sound.click();
        say('A panel that does not match the shelving. No handle, no keyhole — it opens some other way.');
      } else if (!f.crankTaken) {
        f.crankTaken = true;
        addItem('crank');
        Sound.pickup();
        say('Inside the compartment: a polished crank handle, wrapped in green felt.');
      } else {
        Sound.click();
        say('The compartment is empty. It still smells faintly of machine oil.');
      }
      break;
    case 'telescope':
      if (!f.gear2) {
        f.gear2 = true;
        Sound.gearFound();
        say(`Through the telescope: the tower clock, still 7:24. And a golden gear by the tripod foot. Gears: ${gearsFound()} of 3.`);
      } else {
        Sound.click();
        say('The telescope is aimed at the tower clock. 7:24, forever. Someone could not let that minute go.');
      }
      break;
    case 'globe':
      Sound.click();
      if (!f.globeOpened) {
        f.globeOpened = true;
        say('The globe spins with a whisper. Continents inked by hand; one island is circled and labelled “home”.');
      } else {
        say('You spin the globe again. It settles, as always, with the circled island facing you.');
      }
      break;
    case 'musicbox':
      if (f.musicPlayed && !f.brassKeyTaken) {
        f.brassKeyTaken = true;
        addItem('brasskey');
        Sound.pickup();
        say('You take the brass key from the music box drawer. It is warm, and heavier than it looks.');
      } else if (f.musicPlayed) {
        Sound.musicBox();
        say('You wind it once more. The little waltz plays to an empty room that feels less empty.');
      } else if (has('crank')) {
        removeItem('crank');
        f.musicPlayed = true;
        Sound.musicBox();
        journalAdd('Music box', 'The crank wound the music box; its hidden drawer opened to reveal the brass key.');
        say('The crank turns, the cylinder spins, and a waltz tinkles out. With the last note, a drawer in the base slides open — a brass key!', 6.5);
      } else {
        Sound.click();
        say('A music box with a crank socket on its side — but no crank. The lid is painted with the night sky.');
      }
      break;
    case 'armchair':
      Sound.paper();
      say('The open book is a poem, copied out by hand: “First the Moon climbs the stair, then the Comet combs her hair…”');
      journalAdd('The poem', '“First the Moon climbs the stair, then the Comet combs her hair; Starlight third, and Sun comes last — turn them so, and hold them fast.”');
      break;
    case 'back-study':
      Sound.creak();
      S.room = 'study';
      say('Back in the study. The pendulum swings now, keeping time for nobody.');
      break;
    case 'door-vault':
      if (f.brassKeyTaken) {
        Sound.creak();
        S.room = 'vault';
        say('Stone, torchlight, and a door like a bank’s heart. The vault antechamber.');
      } else {
        Sound.error();
        S.shake = 6;
        say('Locked, and this lock is old-fashioned: it wants a brass key. You do not have one yet.');
      }
      break;

    case 'plaque':
      Sound.click();
      say('“Time keeps what love leaves behind. Turn the dials to the hour she left.” — A. Wren, clockmaker.');
      journalAdd('Plaque', '“Turn the dials to the hour she left.” The wall numbers were 4 · 1 · 9.');
      break;
    case 'pedestal':
      if (!f.gear3) {
        f.gear3 = true;
        Sound.gearFound();
        say(`The orrery turns in silence. A golden gear rests on its base. Gears: ${gearsFound()} of 3.`);
      } else {
        Sound.click();
        say('Planets circle a brass sun. Beautiful, and entirely indifferent to locked doors.');
      }
      break;
    case 'dials':
      Sound.dialTick();
      S.modal = { kind: 'dials' };
      break;
    case 'keyhole':
      if (f.keyTurned) {
        Sound.click();
        say('The brass key has already turned. The mechanism is waiting on the dials — or on you.');
      } else if (has('brasskey')) {
        removeItem('brasskey');
        f.keyTurned = true;
        Sound.keyTurn();
        say('The brass key slides in and turns with a deep, satisfying clunk. One lock down.', 5);
        checkVaultReady();
      } else {
        Sound.error();
        say('A large, old keyhole. It wants the brass key.');
      }
      break;
    case 'vaultdoor':
      if (f.dialsSolved && f.keyTurned && !f.vaultOpen) {
        openVault();
      } else if (f.vaultOpen) {
        Sound.click();
        say('The vault stands open, breathing warm, dusty air.');
      } else {
        Sound.dialClunk();
        S.shake = 4;
        const missing = [];
        if (!f.dialsSolved) missing.push('the three dials are not set');
        if (!f.keyTurned) missing.push('the key has not turned');
        say(`The great wheel will not budge: ${missing.join(' and ')}.`);
      }
      break;
    default:
      Sound.click();
  }
}

function checkVaultReady() {
  if (S.flags.dialsSolved && S.flags.keyTurned) {
    say('Bolts retracted, key turned. The great wheel is free — click the vault door to pull it open.', 6);
  }
}

function openVault() {
  S.flags.vaultOpen = true;
  Sound.vaultOpen();
  S.finishedMs = performance.now() - S.startedAt;
  setTimeout(() => {
    S.screen = 'ending';
    Sound.win();
  }, 2600);
  say('The vault swings open on silent hinges. Warm light, stacked clocks, and a letter with your name on it…', 6);
}

// ---- Modal actions ----------------------------------------------------------

function keypadPress(key) {
  if (key === 'C') {
    S.keypadEntry = '';
    Sound.keypadClear();
    return;
  }
  if (key === '⌫') {
    S.keypadEntry = S.keypadEntry.slice(0, -1);
    Sound.keypadClear();
    return;
  }
  if (S.keypadEntry.length >= 4) return;
  S.keypadEntry += key;
  Sound.keypadBeep();
  if (S.keypadEntry.length === 4) {
    if (S.keypadEntry === '0724') {
      S.flags.drawerOpen = true;
      addItem('screwdriver');
      S.modal = null;
      Sound.unlock();
      setTimeout(() => Sound.drawer(), 300);
      journalAdd('Desk drawer', 'Code 0724 — the stopped clock’s time. Inside: a screwdriver and a torn page about celestial books.');
      say('0-7-2-4. The drawer springs open: a screwdriver, and a torn page — “…the Moon first, as always…”', 6);
    } else {
      Sound.error();
      S.shake = 7;
      say('A harsh buzz. Wrong code. The clock knows the answer — look at its hands.');
      S.keypadEntry = '';
    }
  }
}

function dialPress(index, delta) {
  S.dials[index] = (S.dials[index] + delta + 10) % 10;
  Sound.dialTick();
  if (S.dials.join('') === '419' && !S.flags.dialsSolved) {
    S.flags.dialsSolved = true;
    Sound.dialClunk();
    setTimeout(() => Sound.unlock(), 220);
    say('4-1-9. Eight bolts retract around the rim with a sound like a held breath released.', 5.5);
    checkVaultReady();
  }
}

// ---- Layout / hit-testing ---------------------------------------------------

function viewTransform() {
  const scale = Math.min(canvas.width / W, canvas.height / H);
  return {
    scale,
    ox: (canvas.width - W * scale) / 2,
    oy: (canvas.height - H * scale) / 2,
  };
}

function toGame(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const px = (clientX - rect.left) * (canvas.width / rect.width);
  const py = (clientY - rect.top) * (canvas.height / rect.height);
  const { scale, ox, oy } = viewTransform();
  return { x: (px - ox) / scale, y: (py - oy) / scale };
}

function hotspotAt(x, y) {
  const list = HOTSPOTS[S.room] || [];
  // Small, specific hotspots win over big background ones: test in reverse
  // order of area so books beat the shelf and the drawer beats the desk.
  const sorted = [...list].sort((a, b) => (a.w * a.h) - (b.w * b.h));
  for (const h of sorted) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

const HUD_BUTTONS = [
  { id: 'hint', x: 928, y: 12, w: 104, h: 40, label: '💡 Hint' },
  { id: 'journal', x: 1044, y: 12, w: 116, h: 40, label: '📖 Journal' },
  { id: 'sound', x: 1172, y: 12, w: 96, h: 40, label: '🔊 Sound' },
];

function inventorySlot(i) {
  return { x: 300 + i * 92, y: INV_Y + 12, w: 80, h: 72 };
}

// Modal geometry, shared by drawing and clicking.
function modalRect() {
  if (!S.modal) return null;
  if (S.modal.kind === 'keypad') return { x: 490, y: 190, w: 300, h: 420 };
  if (S.modal.kind === 'dials') return { x: 390, y: 230, w: 500, h: 320 };
  return { x: 390, y: 170, w: 500, h: 440 };
}

function modalButtons() {
  if (!S.modal) return [];
  const r = modalRect();
  const buttons = [{ id: 'close', x: r.x + r.w - 52, y: r.y + 12, w: 40, h: 40, label: '✕' }];
  if (S.modal.kind === 'keypad') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    keys.forEach((key, i) => {
      buttons.push({
        id: `key-${key}`,
        x: r.x + 42 + (i % 3) * 76,
        y: r.y + 150 + Math.floor(i / 3) * 62,
        w: 64, h: 52, label: key,
      });
    });
  }
  if (S.modal.kind === 'dials') {
    for (let i = 0; i < 3; i++) {
      const cx = r.x + 110 + i * 140;
      buttons.push({ id: `dial-up-${i}`, x: cx - 34, y: r.y + 92, w: 68, h: 44, label: '▲' });
      buttons.push({ id: `dial-down-${i}`, x: cx - 34, y: r.y + 216, w: 68, h: 44, label: '▼' });
    }
  }
  return buttons;
}

function buttonAt(buttons, x, y) {
  return buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

// ---- Drawing: HUD, inventory, modals, screens -------------------------------

function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function drawHUD(t) {
  ctx.fillStyle = Art.grad(ctx, 0, 0, W, 64, [[0, '#1c2432'], [1, '#121826']]);
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = 'rgba(220,190,120,0.5)';
  ctx.fillRect(0, 63, W, 1.5);
  Art.gear(ctx, 36, 32, 17, 9, '#c9a24d', '#121826', t * 0.0004);
  Art.text(ctx, 'The Clockmaker’s Vault', 64, 32, 23, '#f3e5c3', 'left', 700);
  const roomNames = { study: 'Ⅰ · The Study', library: 'Ⅱ · The Library', vault: 'Ⅲ · The Vault' };
  Art.text(ctx, roomNames[S.room], 430, 32, 17, 'rgba(220,232,248,0.85)', 'left', 600);
  const elapsed = S.screen === 'ending' ? S.finishedMs : performance.now() - S.startedAt;
  Art.text(ctx, `⏱ ${formatTime(elapsed)}`, 700, 32, 18, '#e8eef7', 'left', 600);
  // Golden gears collected.
  for (let i = 0; i < 3; i++) {
    const got = [S.flags.gear1, S.flags.gear2, S.flags.gear3][i];
    Art.gear(ctx, 820 + i * 34, 32, 13, 9, got ? '#f3d98b' : 'rgba(160,175,195,0.35)', '#121826', i * 0.6);
  }
  for (const b of HUD_BUTTONS) {
    const hover = S.mouse.x >= b.x && S.mouse.x <= b.x + b.w && S.mouse.y >= b.y && S.mouse.y <= b.y + b.h;
    const label = b.id === 'sound' && Sound.muted ? '🔇 Muted' : b.label;
    Art.fillRR(ctx, b.x, b.y, b.w, b.h, 9, hover ? '#33415a' : '#232e42');
    ctx.strokeStyle = 'rgba(220,190,120,0.55)';
    ctx.lineWidth = 1.5;
    Art.rr(ctx, b.x, b.y, b.w, b.h, 9);
    ctx.stroke();
    Art.text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 16, '#f3e5c3', 'center', 600);
  }
}

function drawInventory() {
  ctx.fillStyle = Art.grad(ctx, 0, INV_Y, W, H - INV_Y, [[0, '#1a2130'], [1, '#10151f']]);
  ctx.fillRect(0, INV_Y, W, H - INV_Y);
  ctx.fillStyle = 'rgba(220,190,120,0.5)';
  ctx.fillRect(0, INV_Y, W, 1.5);
  Art.text(ctx, 'INVENTORY', 36, INV_Y + 34, 15, 'rgba(220,232,248,0.75)', 'left', 700);
  Art.text(ctx, S.selected ? `Selected: ${ITEMS[S.selected].name}` : 'Items are used automatically.',
    36, INV_Y + 62, 13.5, 'rgba(200,214,232,0.6)', 'left', 500);
  for (let i = 0; i < 6; i++) {
    const slot = inventorySlot(i);
    const item = S.inventory[i];
    const isSel = item && item === S.selected;
    Art.fillRR(ctx, slot.x, slot.y, slot.w, slot.h, 10, isSel ? '#3d3420' : '#202938');
    ctx.strokeStyle = isSel ? '#f3d98b' : 'rgba(170,190,215,0.3)';
    ctx.lineWidth = isSel ? 2.5 : 1.5;
    Art.rr(ctx, slot.x, slot.y, slot.w, slot.h, 10);
    ctx.stroke();
    if (item) {
      ITEMS[item].draw(ctx, slot.x + slot.w / 2, slot.y + 30);
      Art.text(ctx, ITEMS[item].name, slot.x + slot.w / 2, slot.y + 60, 11.5, '#e8eef7', 'center', 600);
    }
  }
  // Objective tracker on the right of the inventory bar.
  const locks = [
    ['Drawer', S.flags.drawerOpen],
    ['Books', S.flags.compartmentOpen],
    ['Vault', S.flags.vaultOpen],
  ];
  Art.text(ctx, 'LOCKS', 900, INV_Y + 24, 13, 'rgba(220,232,248,0.7)', 'left', 700);
  locks.forEach(([name, done], i) => {
    const x = 900 + i * 118;
    Art.text(ctx, done ? '🔓' : '🔒', x + 12, INV_Y + 56, 20, '#fff', 'center', 600);
    Art.text(ctx, name, x + 34, INV_Y + 56, 14, done ? '#9fe8b0' : 'rgba(220,232,248,0.8)', 'left', 600);
  });
}

function drawHoverAndMessage(t) {
  if (S.screen === 'play' && !S.modal && S.hover) {
    const h = S.hover;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,226,160,0.9)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([9, 6]);
    ctx.lineDashOffset = -t * 0.03;
    Art.rr(ctx, h.x, h.y, h.w, h.h, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    Art.glow(ctx, h.x + h.w / 2, h.y + h.h / 2, Math.max(h.w, h.h) * 0.62, 'rgba(255,220,150,A)', 0.14);
    ctx.restore();
    // Tooltip following the cursor.
    ctx.font = '600 15px Georgia, serif';
    const tw = ctx.measureText(h.label).width + 26;
    const tx = Math.min(Math.max(S.mouse.x + 16, 8), W - tw - 8);
    const ty = Math.max(S.mouse.y - 44, 72);
    Art.fillRR(ctx, tx, ty, tw, 32, 8, 'rgba(14,18,28,0.92)');
    ctx.strokeStyle = 'rgba(220,190,120,0.65)';
    ctx.lineWidth = 1.5;
    Art.rr(ctx, tx, ty, tw, 32, 8);
    ctx.stroke();
    Art.text(ctx, h.label, tx + tw / 2, ty + 17, 15, '#f3e5c3', 'center', 600);
  }
  if (S.message && performance.now() < S.messageUntil) {
    const fade = Math.min(1, (S.messageUntil - performance.now()) / 500);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.font = '500 17px Georgia, serif';
    const words = S.message.split(/\s+/);
    const lines = [];
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > 880 && line) { lines.push(line); line = word; }
      else line = test;
    }
    if (line) lines.push(line);
    const boxH = lines.length * 24 + 24;
    const boxW = 940;
    const boxX = (W - boxW) / 2;
    const boxY = INV_Y - boxH - 14;
    Art.fillRR(ctx, boxX, boxY, boxW, boxH, 12, 'rgba(12,16,26,0.93)');
    ctx.strokeStyle = 'rgba(220,190,120,0.7)';
    ctx.lineWidth = 1.8;
    Art.rr(ctx, boxX, boxY, boxW, boxH, 12);
    ctx.stroke();
    lines.forEach((l, i) => {
      Art.text(ctx, l, W / 2, boxY + 24 + i * 24, 17, '#f6ecd4', 'center', 500);
    });
    ctx.restore();
  }
}

function drawModal(t) {
  if (!S.modal) return;
  ctx.fillStyle = 'rgba(5,8,14,0.72)';
  ctx.fillRect(0, 0, W, H);
  const r = modalRect();
  const kind = S.modal.kind;

  if (kind === 'note' || kind === 'journal' || kind === 'hint') {
    Art.paper(ctx, r.x, r.y, r.w, r.h);
    if (kind === 'note') {
      Art.text(ctx, 'The folded note', r.x + r.w / 2, r.y + 44, 26, '#5a4630', 'center', 700);
      const body = '“If you are reading this, the house has locked itself again.\n\n'
        + 'The clock stopped when she left — I could not bear to wind it. '
        + 'Everything you need is where I left it: a code in plain sight, '
        + 'a poem among the books, and numbers in the plaster.\n\n'
        + 'Open the vault, and the letter inside is yours.\n\n— A. Wren”';
      let y = r.y + 92;
      for (const para of body.split('\n')) {
        if (!para) { y += 14; continue; }
        y = Art.wrapText(ctx, para, r.x + 52, y, r.w - 104, 27, 18, '#4a3826', 'left') + 6;
      }
      Art.gear(ctx, r.x + r.w - 62, r.y + r.h - 58, 26, 10, 'rgba(160,120,50,0.5)', 'rgba(246,236,212,0)', t * 0.0004);
    } else if (kind === 'journal') {
      Art.text(ctx, '📖 Journal — clues found', r.x + r.w / 2, r.y + 42, 24, '#5a4630', 'center', 700);
      if (S.journal.length === 0) {
        Art.wrapText(ctx, 'Nothing yet. Examine the room — paintings, clocks and poems all remember things.',
          r.x + 52, r.y + 96, r.w - 104, 27, 17, '#4a3826', 'left');
      } else {
        let y = r.y + 84;
        for (const entry of S.journal.slice(-5)) {
          Art.text(ctx, `✦ ${entry.title}`, r.x + 52, y + 8, 17, '#7a5a1e', 'left', 700);
          y = Art.wrapText(ctx, entry.body, r.x + 52, y + 22, r.w - 104, 23, 15.5, '#4a3826', 'left') + 12;
          if (y > r.y + r.h - 60) break;
        }
      }
    } else {
      Art.text(ctx, '💡 Hint', r.x + r.w / 2, r.y + 48, 27, '#5a4630', 'center', 700);
      Art.wrapText(ctx, currentHint(), r.x + 56, r.y + 110, r.w - 112, 32, 20, '#4a3826', 'left');
      Art.text(ctx, `Hints used: ${S.hintsUsed}`, r.x + r.w / 2, r.y + r.h - 42, 15, 'rgba(90,70,48,0.75)', 'center', 600);
    }
  } else if (kind === 'keypad') {
    Art.fillRR(ctx, r.x, r.y, r.w, r.h, 16, Art.grad(ctx, r.x, r.y, r.w, r.h, [[0, '#2c3542'], [1, '#171e29']]));
    ctx.strokeStyle = 'rgba(220,190,120,0.65)';
    ctx.lineWidth = 2.5;
    Art.rr(ctx, r.x, r.y, r.w, r.h, 16);
    ctx.stroke();
    Art.text(ctx, 'DESK DRAWER', r.x + r.w / 2, r.y + 40, 20, '#f3e5c3', 'center', 700);
    Art.text(ctx, 'Enter the four-digit code', r.x + r.w / 2, r.y + 68, 14.5, 'rgba(220,232,248,0.75)', 'center', 500);
    // Display.
    Art.fillRR(ctx, r.x + 42, r.y + 92, r.w - 84, 46, 8, '#0d1420');
    ctx.strokeStyle = 'rgba(140,240,220,0.5)';
    ctx.lineWidth = 1.5;
    Art.rr(ctx, r.x + 42, r.y + 92, r.w - 84, 46, 8);
    ctx.stroke();
    const shown = (S.keypadEntry + '····').slice(0, 4).split('').join(' ');
    Art.text(ctx, shown, r.x + r.w / 2, r.y + 116, 30, '#8ef0dc', 'center', 700, '"Courier New", monospace');
    for (const b of modalButtons()) {
      if (b.id === 'close') continue;
      const hover = S.mouse.x >= b.x && S.mouse.x <= b.x + b.w && S.mouse.y >= b.y && S.mouse.y <= b.y + b.h;
      Art.fillRR(ctx, b.x, b.y, b.w, b.h, 9, hover ? '#46536a' : '#333f52');
      ctx.strokeStyle = 'rgba(200,215,235,0.35)';
      ctx.lineWidth = 1.5;
      Art.rr(ctx, b.x, b.y, b.w, b.h, 9);
      ctx.stroke();
      Art.text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 21, '#eef3fa', 'center', 700);
    }
  } else if (kind === 'dials') {
    Art.fillRR(ctx, r.x, r.y, r.w, r.h, 16, Art.grad(ctx, r.x, r.y, r.w, r.h, [[0, '#2c3542'], [1, '#171e29']]));
    ctx.strokeStyle = 'rgba(220,190,120,0.65)';
    ctx.lineWidth = 2.5;
    Art.rr(ctx, r.x, r.y, r.w, r.h, 16);
    ctx.stroke();
    Art.text(ctx, 'VAULT DIALS', r.x + r.w / 2, r.y + 42, 21, '#f3e5c3', 'center', 700);
    Art.text(ctx, S.flags.dialsSolved ? 'The bolts have retracted.' : 'Set the three numbers. The study wall remembers them.',
      r.x + r.w / 2, r.y + 70, 14.5, S.flags.dialsSolved ? '#9fe8b0' : 'rgba(220,232,248,0.75)', 'center', 500);
    for (let i = 0; i < 3; i++) {
      const cx = r.x + 110 + i * 140;
      const cy = r.y + 176;
      ctx.fillStyle = '#121926';
      ctx.beginPath();
      ctx.arc(cx, cy, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = Art.brass(ctx, cx - 44, cy - 44, 88, 88);
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(cx, cy, 41, 0, Math.PI * 2);
      ctx.stroke();
      for (let n = 0; n < 10; n++) {
        const a = -Math.PI / 2 + ((n - S.dials[i]) / 10) * Math.PI * 2;
        const current = n === S.dials[i];
        Art.text(ctx, String(n), cx + Math.cos(a) * 29, cy + Math.sin(a) * 29,
          current ? 21 : 13, current ? '#ffe9a8' : 'rgba(200,212,228,0.5)', 'center', 700);
      }
      ctx.fillStyle = S.flags.dialsSolved ? '#69e58a' : '#ff8a5c';
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy - 54);
      ctx.lineTo(cx + 8, cy - 54);
      ctx.lineTo(cx, cy - 43);
      ctx.closePath();
      ctx.fill();
    }
    for (const b of modalButtons()) {
      if (b.id === 'close') continue;
      const hover = S.mouse.x >= b.x && S.mouse.x <= b.x + b.w && S.mouse.y >= b.y && S.mouse.y <= b.y + b.h;
      Art.fillRR(ctx, b.x, b.y, b.w, b.h, 9, hover ? '#46536a' : '#333f52');
      ctx.strokeStyle = 'rgba(200,215,235,0.35)';
      ctx.lineWidth = 1.5;
      Art.rr(ctx, b.x, b.y, b.w, b.h, 9);
      ctx.stroke();
      Art.text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 18, '#f3d98b', 'center', 700);
    }
  }
  // Close button on every modal.
  const close = modalButtons().find((b) => b.id === 'close');
  const hoverClose = S.mouse.x >= close.x && S.mouse.x <= close.x + close.w
    && S.mouse.y >= close.y && S.mouse.y <= close.y + close.h;
  Art.fillRR(ctx, close.x, close.y, close.w, close.h, 10, hoverClose ? '#8a3030' : 'rgba(30,38,52,0.9)');
  Art.text(ctx, '✕', close.x + 20, close.y + 21, 19, '#f6ecd4', 'center', 700);
}

function drawTitle(t) {
  // The study behind, dimmed — the room you are about to escape.
  drawStudy(ctx, S, t);
  ctx.fillStyle = 'rgba(6,9,16,0.66)';
  ctx.fillRect(0, 0, W, H);
  Art.gear(ctx, 640, 208, 74, 12, 'rgba(201,162,77,0.9)', 'rgba(6,9,16,0.9)', t * 0.00035);
  Art.gear(ctx, 540, 262, 42, 10, 'rgba(160,128,60,0.75)', 'rgba(6,9,16,0.9)', -t * 0.0006);
  Art.gear(ctx, 742, 262, 42, 10, 'rgba(160,128,60,0.75)', 'rgba(6,9,16,0.9)', -t * 0.0006);
  Art.keyIcon(ctx, 640, 208, 1.7, '#f3d98b');
  Art.text(ctx, 'THE CLOCKMAKER’S VAULT', 640, 356, 54, '#f6ecd4', 'center', 700);
  Art.text(ctx, 'an escape room in three rooms · three locks · one stopped clock', 640, 398, 19, 'rgba(220,232,248,0.85)', 'center', 500);
  const lines = [
    'You wake in A. Wren’s study at 7:24 — the minute the house stopped.',
    'Find the code in plain sight, follow the poem of Moon, Comet, Star and Sun,',
    'and open the vault. Click anything that glows. Hints and a journal are up top.',
  ];
  lines.forEach((line, i) => {
    Art.text(ctx, line, 640, 448 + i * 27, 17.5, 'rgba(240,236,224,0.92)', 'center', 500);
  });
  const bx = 520; const by = 556; const bw = 240; const bh = 62;
  const hover = S.mouse.x >= bx && S.mouse.x <= bx + bw && S.mouse.y >= by && S.mouse.y <= by + bh;
  Art.fillRR(ctx, bx, by, bw, bh, 14, hover ? '#c9a24d' : '#a8832f');
  ctx.strokeStyle = '#f3d98b';
  ctx.lineWidth = 2.5;
  Art.rr(ctx, bx, by, bw, bh, 14);
  ctx.stroke();
  Art.text(ctx, '▶  Begin escaping', 640, by + bh / 2 + 1, 22, '#241a08', 'center', 700);
  Art.text(ctx, 'Mouse to explore · M mute · H hint · J journal · Esc close', 640, 664, 14.5, 'rgba(200,214,232,0.7)', 'center', 500);
  S.titleButton = { x: bx, y: by, w: bw, h: bh };
}

function drawEnding(t) {
  drawVaultRoom(ctx, S, t);
  ctx.fillStyle = 'rgba(6,9,16,0.62)';
  ctx.fillRect(0, 0, W, H);
  // Confetti gears.
  const rand = Art.rng(2026);
  for (let i = 0; i < 26; i++) {
    const fx = rand() * W;
    const fy = ((rand() * H + t * (0.03 + rand() * 0.05)) % (H + 60)) - 30;
    Art.gear(ctx, fx, fy, 7 + rand() * 13, 9,
      ['rgba(243,217,139,0.85)', 'rgba(160,220,190,0.8)', 'rgba(240,190,160,0.8)'][i % 3],
      'rgba(6,9,16,0.9)', t * 0.001 + i);
  }
  Art.paper(ctx, 390, 130, 500, 500);
  Art.text(ctx, '🔓 You escaped!', 640, 196, 40, '#5a4630', 'center', 700);
  const body = 'Inside the vault: stacked clocks, all ticking again, '
    + 'and a letter in a careful hand —\n\n'
    + '“You found the hour she left, and you did not flinch from it. '
    + 'The house is yours now. Wind the clocks.”\n\n— A. Wren';
  let y = 240;
  for (const para of body.split('\n')) {
    if (!para) { y += 12; continue; }
    y = Art.wrapText(ctx, para, 448, y, 384, 27, 17.5, '#4a3826', 'left') + 4;
  }
  const stats = [
    ['Time', formatTime(S.finishedMs)],
    ['Hints used', String(S.hintsUsed)],
    ['Golden gears', `${gearsFound()} / 3`],
    ['Clicks', String(S.clicks)],
  ];
  stats.forEach(([label, value], i) => {
    const sy = 452 + i * 34;
    Art.text(ctx, label, 480, sy, 17, '#7a5a1e', 'left', 700);
    Art.text(ctx, value, 800, sy, 17, '#4a3826', 'right', 700);
  });
  const rank = S.hintsUsed === 0 && gearsFound() === 3
    ? '★ Master Clockmaker ★'
    : S.hintsUsed <= 2 ? '★ Journeyman of Hours ★' : '★ Apprentice of Minutes ★';
  Art.text(ctx, rank, 640, 604, 19, '#8a6a24', 'center', 700);
  const bx = 520; const by = 664; const bw = 240; const bh = 54;
  const hover = S.mouse.x >= bx && S.mouse.x <= bx + bw && S.mouse.y >= by && S.mouse.y <= by + bh;
  Art.fillRR(ctx, bx, by, bw, bh, 13, hover ? '#c9a24d' : '#a8832f');
  Art.text(ctx, '↻  Play again', 640, by + bh / 2 + 1, 20, '#241a08', 'center', 700);
  S.endingButton = { x: bx, y: by, w: bw, h: bh };
}

function drawRoom(t) {
  if (S.room === 'study') drawStudy(ctx, S, t);
  else if (S.room === 'library') drawLibrary(ctx, S, t);
  else drawVaultRoom(ctx, S, t);
  // Navigation arrows at the room edges.
  const arrows = [];
  if (S.room === 'library') arrows.push({ id: 'back-study', x: 8, y: 300, w: 54, h: 180, glyph: '‹' });
  if (S.room === 'vault') arrows.push({ id: 'back-library', x: 8, y: 300, w: 54, h: 180, glyph: '‹' });
  for (const a of arrows) {
    const hover = S.hover && S.hover.id === a.id;
    Art.fillRR(ctx, a.x, a.y, a.w, a.h, 12, hover ? 'rgba(70,86,112,0.9)' : 'rgba(24,32,46,0.72)');
    ctx.strokeStyle = 'rgba(220,190,120,0.6)';
    ctx.lineWidth = 1.8;
    Art.rr(ctx, a.x, a.y, a.w, a.h, 12);
    ctx.stroke();
    Art.text(ctx, a.glyph, a.x + a.w / 2, a.y + a.h / 2, 44, '#f3d98b', 'center', 700);
  }
}

// ---- Main loop ---------------------------------------------------------------

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

let lastTickSecond = -1;
function frame(t) {
  const { scale, ox, oy } = viewTransform();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0e16';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  if (S.shake > 0) {
    ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
    S.shake *= 0.82;
    if (S.shake < 0.3) S.shake = 0;
  }
  // Vault door swing animation.
  if (S.flags.vaultOpen && S.vaultAnim < 1) {
    S.vaultAnim = Math.min(1, S.vaultAnim + 0.008);
  }
  // The restored clock ticks once a second in the study.
  if (S.screen === 'play' && S.room === 'study' && S.flags.power && !shotMode) {
    const sec = Math.floor(t / 1000);
    if (sec !== lastTickSecond) {
      lastTickSecond = sec;
      if (sec % 2) Sound.tick(); else Sound.tock();
    }
  }

  if (S.screen === 'title') {
    drawTitle(t);
  } else if (S.screen === 'ending') {
    drawEnding(t);
  } else {
    drawRoom(t);
    drawHUD(t);
    drawInventory();
    drawHoverAndMessage(t);
    drawModal(t);
  }
  requestAnimationFrame(frame);
}

// ---- Input -------------------------------------------------------------------

canvas.addEventListener('mousemove', (e) => {
  const p = toGame(e.clientX, e.clientY);
  S.mouse = p;
  if (S.screen === 'play' && !S.modal) {
    const h = hotspotAt(p.x, p.y);
    if (h && (!S.hover || S.hover.id !== h.id)) Sound.hover();
    S.hover = h;
  } else {
    S.hover = null;
  }
});

canvas.addEventListener('click', (e) => {
  const p = toGame(e.clientX, e.clientY);
  S.mouse = p;
  Sound.unlock();
  if (S.screen === 'title') {
    const b = S.titleButton;
    if (b && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      S.screen = 'play';
      S.startedAt = performance.now();
      Sound.unlock();
      say('The door clicks shut behind you. 7:24. Somewhere in this house is a way out — start by looking around.', 6);
    }
    return;
  }
  if (S.screen === 'ending') {
    const b = S.endingButton;
    if (b && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      const keepShot = shotMode;
      S = freshState();
      if (keepShot) applyShot(keepShot);
      Sound.click();
    }
    return;
  }
  S.clicks++;
  if (S.modal) {
    const b = buttonAt(modalButtons(), p.x, p.y);
    if (b) {
      if (b.id === 'close') { S.modal = null; Sound.click(); }
      else if (b.id.startsWith('key-')) keypadPress(b.id.slice(4));
      else if (b.id.startsWith('dial-up-')) dialPress(Number(b.id.slice(8)), 1);
      else if (b.id.startsWith('dial-down-')) dialPress(Number(b.id.slice(10)), -1);
    } else {
      const r = modalRect();
      if (p.x < r.x || p.x > r.x + r.w || p.y < r.y || p.y > r.y + r.h) {
        S.modal = null;
        Sound.click();
      }
    }
    return;
  }
  const hud = buttonAt(HUD_BUTTONS, p.x, p.y);
  if (hud) {
    if (hud.id === 'hint') {
      S.hintsUsed++;
      S.modal = { kind: 'hint' };
      Sound.paper();
    } else if (hud.id === 'journal') {
      S.modal = { kind: 'journal' };
      Sound.paper();
    } else if (hud.id === 'sound') {
      const muted = Sound.toggleMute();
      say(muted ? 'Sound off. The house holds its breath.' : 'Sound on. Tick… tock…');
    }
    return;
  }
  // Inventory selection.
  for (let i = 0; i < S.inventory.length; i++) {
    const slot = inventorySlot(i);
    if (p.x >= slot.x && p.x <= slot.x + slot.w && p.y >= slot.y && p.y <= slot.y + slot.h) {
      const item = S.inventory[i];
      S.selected = S.selected === item ? null : item;
      Sound.click();
      if (S.selected) say(`${ITEMS[item].name} selected. Click where it belongs — or just click the object; the house is forgiving.`);
      return;
    }
  }
  const h = hotspotAt(p.x, p.y);
  if (h) interact(h.id);
});

window.addEventListener('keydown', (e) => {
  if (S.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
    S.screen = 'play';
    S.startedAt = performance.now();
    Sound.unlock();
    say('The door clicks shut behind you. 7:24. Start by looking around.', 6);
    return;
  }
  if (S.screen !== 'play') return;
  const key = e.key.toLowerCase();
  if (key === 'escape') S.modal = null;
  else if (key === 'm') Sound.toggleMute();
  else if (key === 'h' && !S.modal) { S.hintsUsed++; S.modal = { kind: 'hint' }; }
  else if (key === 'j' && !S.modal) S.modal = { kind: 'journal' };
  else if (S.modal && S.modal.kind === 'keypad' && /^[0-9]$/.test(key)) keypadPress(key);
  else if (S.modal && S.modal.kind === 'keypad' && key === 'backspace') keypadPress('⌫');
});

// ---- Screenshot staging (?shot=…) --------------------------------------------
// Each shot plays the real state forward to a representative moment, so the
// screenshots are honest renders of the game's own code and art.
function applyShot(shot) {
  S.screen = 'play';
  S.startedAt = performance.now() - 187000;
  if (shot === 'study') {
    S.flags.noteRead = true;
    S.flags.drawerOpen = true;
    S.flags.ventOpen = true;
    S.flags.fuseTaken = true;
    S.flags.fuseIn = true;
    S.flags.power = true;
    S.flags.gear1 = true;
    S.inventory = ['note', 'screwdriver'];
    S.room = 'study';
    say('The fuse clicks home. Lights bloom — and numbers glow on the study wall: 4 · 1 · 9.', 999);
  } else if (shot === 'keypad') {
    S.flags.noteRead = true;
    S.inventory = ['note'];
    S.room = 'study';
    S.modal = { kind: 'keypad' };
    S.keypadEntry = '07';
  } else if (shot === 'library') {
    S.flags.noteRead = true;
    S.flags.drawerOpen = true;
    S.flags.power = true;
    S.flags.compartmentOpen = true;
    S.bookSeq = [...BOOK_ORDER];
    S.inventory = ['note', 'screwdriver'];
    S.room = 'library';
    say('Moon… Comet… Star… Sun. A secret compartment swings open behind the shelves.', 999);
  } else if (shot === 'vault') {
    S.flags.noteRead = true;
    S.flags.drawerOpen = true;
    S.flags.power = true;
    S.flags.compartmentOpen = true;
    S.flags.crankTaken = true;
    S.flags.musicPlayed = true;
    S.flags.brassKeyTaken = true;
    S.flags.gear1 = true;
    S.flags.gear2 = true;
    S.inventory = ['note', 'screwdriver', 'brasskey'];
    S.dials = [4, 1, 9];
    S.flags.dialsSolved = true;
    S.room = 'vault';
    say('4-1-9. Eight bolts retract around the rim. Now the brass key…', 999);
  } else if (shot === 'ending') {
    S.flags.vaultOpen = true;
    S.flags.dialsSolved = true;
    S.flags.keyTurned = true;
    S.flags.gear1 = true;
    S.flags.gear2 = true;
    S.flags.gear3 = true;
    S.vaultAnim = 1;
    S.room = 'vault';
    S.finishedMs = 412000;
    S.hintsUsed = 1;
    S.clicks = 47;
    S.screen = 'ending';
  }
}

if (shotMode) applyShot(shotMode);
requestAnimationFrame(frame);
