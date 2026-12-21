/* puzzle-chain.js — the three chained locks and every rule that opens them.
   Pure logic only: no DOM here, so the whole chain can be driven headlessly. */

var BLOOM_COUNTS_LEFT_TO_RIGHT = [4, 1, 7, 3];      // glowing night-blooms on the four plants
var KEYPAD_CODE = BLOOM_COUNTS_LEFT_TO_RIGHT.join(""); // "4173", hidden in plain sight
var DIAL_SYMBOLS = ["moon", "leaf", "star", "sun", "wave", "flame"];
var DIAL_GLYPHS = { moon: "🌙", leaf: "🍃", star: "⭐", sun: "☀️", wave: "🌊", flame: "🔥" };
var DIAL_SOLUTION = ["moon", "leaf", "star"];        // the gardener's frieze, left to right

function createGameState() {
  return {
    startedAt: Date.now(), moves: 0, hintsUsed: 0, wrongAttempts: 0,
    inventory: [], selectedItem: null,
    shearsTaken: false, vineCut: false, oilTaken: false,
    lockOneOpen: false, lockTwoOpen: false, lockThreeOpen: false,
    keyInserted: false, crankFitted: false, escaped: false,
    keypadEntry: "", dialRings: ["sun", "wave", "flame"], focusedRing: 0,
    hintLevel: 0, lastActionAt: Date.now()
  };
}

function currentStage(state) {
  if (state.escaped) return "escaped";
  if (!state.lockOneOpen) return "keypad";
  if (!state.lockTwoOpen) return "dial";
  return "final-bolt";
}

function countMove(state) { state.moves += 1; state.lastActionAt = Date.now(); return state.moves; }

function takeShears(state) {
  if (state.shearsTaken) return { ok: false, message: "The hook is empty — the shears are already yours." };
  state.shearsTaken = true; countMove(state);
  return { ok: true, item: "shears", message: "✂️ Pruning shears taken. Sharp enough for that vine." };
}

function cutVineWithShears(state) {
  if (state.vineCut) return { ok: false, message: "The vine is already cut away from the bench." };
  if (!hasItem(state, "shears")) return { ok: false, message: "A thick vine strangles the bench. You need something sharp — check the hook." };
  state.vineCut = true; countMove(state);
  return { ok: true, message: "✂️ Snip! The vine falls away. An oil flask glints on the bench." };
}

function takeOilFlask(state) {
  if (state.oilTaken) return { ok: false, message: "The bench holds only empty pots now." };
  if (!state.vineCut) return { ok: false, message: "The vine blocks the bench. Cut it first." };
  state.oilTaken = true; countMove(state);
  return { ok: true, item: "oil", message: "🛢️ Oil flask taken. It smells of machine oil and roses." };
}

function pressKeypadDigit(state, digit) {
  if (state.lockOneOpen) return { ok: false, message: "The cabinet is already open." };
  if (state.keypadEntry.length >= 4) return { ok: false, message: "Four digits entered — press ENTER or clear with DEL." };
  state.keypadEntry += String(digit); countMove(state);
  return { ok: true, entry: state.keypadEntry, message: "" };
}

function clearKeypadEntry(state) { state.keypadEntry = ""; return { ok: true, entry: "" }; }

function submitKeypadCode(state) {
  if (state.lockOneOpen) return { ok: false, message: "Lock 1 is already open." };
  if (state.keypadEntry.length < 4) return { ok: false, message: "The keypad wants four digits." };
  countMove(state);
  if (state.keypadEntry !== KEYPAD_CODE) {
    state.wrongAttempts += 1; state.keypadEntry = "";
    return { ok: false, rejected: true, message: "🚫 Buzz! Wrong code. Count what glows, left to right." };
  }
  state.lockOneOpen = true; state.keypadEntry = "";
  return { ok: true, item: "rusted-key", message: "🔓 LOCK 1 OPEN! Inside the cabinet: a rusted brass key." };
}

function rotateDialRing(state, ringIndex, direction) {
  if (state.lockTwoOpen) return { ok: false, message: "The moon dial has already done its work." };
  var at = DIAL_SYMBOLS.indexOf(state.dialRings[ringIndex]);
  var next = (at + direction + DIAL_SYMBOLS.length) % DIAL_SYMBOLS.length;
  state.dialRings[ringIndex] = DIAL_SYMBOLS[next]; countMove(state);
  return { ok: true, rings: state.dialRings.slice(), message: "" };
}

function dialReadout(state) {
  return state.dialRings.map(function (s) { return DIAL_GLYPHS[s] + " " + s.toUpperCase(); }).join(" · ");
}

function tryMoonDial(state) {
  if (state.lockTwoOpen) return { ok: false, message: "Lock 2 is already open." };
  if (!state.lockOneOpen) return { ok: false, message: "The dial is dead — its power runs through the keypad cabinet. Open Lock 1 first." };
  countMove(state);
  var solved = DIAL_SOLUTION.every(function (s, i) { return state.dialRings[i] === s; });
  if (!solved) {
    state.wrongAttempts += 1;
    return { ok: false, rejected: true, message: "⚙️ Clunk. The rings refuse. The gardener carved the order in stone…" };
  }
  state.lockTwoOpen = true;
  return { ok: true, item: "crank", message: "🔓 LOCK 2 OPEN! The dial releases a heavy crank handle." };
}

function combineItems(state, firstId, secondId) {
  var pair = [firstId, secondId].sort().join("+");
  if (pair === "oil+rusted-key") {
    removeItem(state, "oil"); removeItem(state, "rusted-key"); countMove(state);
    return { ok: true, item: "gleaming-key", message: "✨ Oil + rusted key = a gleaming key that will actually turn." };
  }
  if (pair === "crank+rusted-key" || pair === "crank+gleaming-key")
    return { ok: false, message: "The crank and key do different jobs — one turns the bolt, one winds it back." };
  if (pair === "oil+shears") return { ok: false, message: "The shears are sharp already. Save the oil for something rusted." };
  return { ok: false, message: "Those two don't belong together." };
}

function useItemOnFinalBolt(state, itemId) {
  if (state.escaped) return { ok: false, message: "You are already out." };
  if (!state.lockOneOpen || !state.lockTwoOpen)
    return { ok: false, message: "The final bolt won't budge while earlier locks still hold the door." };
  countMove(state);
  if (itemId === "rusted-key")
    return { ok: false, rejected: true, message: "⚠️ The rusted key would snap in the lock. Clean it up first — oil, perhaps?" };
  if (itemId === "oil")
    return { ok: false, message: "Oil on the bolt alone won't do it. What is rusted and needs to turn?" };
  if (itemId === "gleaming-key") {
    if (state.keyInserted) return { ok: false, message: "The gleaming key is already in the lock." };
    state.keyInserted = true; removeItem(state, "gleaming-key");
    return { ok: true, message: "🗝️ The gleaming key slides in and turns with a sigh. Now wind the bolt back…" };
  }
  if (itemId === "crank") {
    if (!state.keyInserted)
      return { ok: false, message: "The crank socket spins freely — the bolt is still keyed shut. Key first, then crank." };
    state.crankFitted = true; state.lockThreeOpen = true; state.escaped = true;
    removeItem(state, "crank");
    return { ok: true, escaped: true, message: "🌅 LOCK 3 OPEN! The crank winds the bolt back and dawn pours in." };
  }
  return { ok: false, message: "That won't help with the final bolt." };
}

function starRating(state, elapsedSeconds) {
  var score = 3;
  if (state.hintsUsed > 1 || state.wrongAttempts > 2) score -= 1;
  if (elapsedSeconds > 600 || state.hintsUsed > 3 || state.wrongAttempts > 5) score -= 1;
  return Math.max(1, score);
}
