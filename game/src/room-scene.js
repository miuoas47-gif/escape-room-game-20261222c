/* room-scene.js — hotspot wiring, examine text, lock chips and the objective tracker */

var game = createGameState();

var HOTSPOT_LABELS = {
  plants: "🌸 Night-blooming plants", frieze: "🪨 The gardener's frieze", bench: "🪴 Potting bench",
  keypad: "🔒 Lock 1 · Keypad cabinet", dial: "🔒 Lock 2 · Moon dial", door: "🔒 Lock 3 · Final bolt"
};

function showMessage(text) {
  if (!text) return;
  var toast = document.getElementById("message-toast");
  toast.textContent = text;
}

function openPanel(panelId) {
  ["keypad-panel", "dial-panel", "examine-panel"].forEach(function (id) {
    document.getElementById(id).hidden = id !== panelId;
  });
}

function closePanel(panelId) { document.getElementById(panelId).hidden = true; }
function closeAllPanels() { ["keypad-panel", "dial-panel", "examine-panel"].forEach(closePanel); }

function examine(title, text) {
  document.getElementById("examine-title").textContent = title;
  document.getElementById("examine-text").textContent = text;
  openPanel("examine-panel"); playSound("click");
}

function refreshLockChips(state) {
  var chips = [
    ["lock-one-chip", "objective-one", state.lockOneOpen, "LOCK 1 · KEYPAD"],
    ["lock-two-chip", "objective-two", state.lockTwoOpen, "LOCK 2 · MOON DIAL"],
    ["lock-three-chip", "objective-three", state.lockThreeOpen, "LOCK 3 · FINAL BOLT"]
  ];
  var stage = currentStage(state);
  chips.forEach(function (chip, i) {
    var group = document.getElementById(chip[0]);
    group.querySelector("rect").setAttribute("fill", chip[2] ? "#166534" : "#7f1d1d");
    group.querySelector("text").textContent = chip[2] ? "✅ " + chip[3].split(" · ")[0] + " · OPEN" : "🔒 " + chip[3];
    var objective = document.getElementById(chip[1]);
    objective.className = chip[2] ? "done" : (["keypad", "dial", "final-bolt"][i] === stage ? "current" : "");
    objective.innerHTML = (chip[2] ? "✅" : "🔒") + " <b>Lock " + (i + 1) + "</b> " +
      ["Keypad cabinet", "Moon dial", "Final bolt — oil, key, crank"][i] + (chip[2] ? " — OPEN" : "");
  });
}

function collectFrom(result) {
  if (result.ok && result.item) { addItem(game, result.item); playSound("pickup"); }
  else if (result.ok) playSound("snip");
  showMessage(result.message); refreshRunStats(game);
}

function handleBenchClick() {
  if (!game.shearsTaken) return collectFrom(takeShears(game));
  if (!game.vineCut) {
    if (game.selectedItem === "shears" || hasItem(game, "shears")) return collectFrom(cutVineWithShears(game));
    return examine("🪴 Potting bench", "A vine strangles the bench. Something glints behind the leaves — an oil flask, perhaps. You need something sharp.");
  }
  if (!game.oilTaken) return collectFrom(takeOilFlask(game));
  examine("🪴 Potting bench", "Empty pots, a cut vine, and the smell of machine oil. Nothing more here.");
}

function handleDoorClick() {
  if (game.escaped) return;
  if (game.selectedItem) {
    var result = useItemOnFinalBolt(game, game.selectedItem);
    if (result.escaped) return celebrateEscape(result.message);
    playSound(result.ok ? "unlock" : "reject");
    showMessage(result.message); refreshRunStats(game); renderInventory(game);
    return;
  }
  if (!game.lockOneOpen || !game.lockTwoOpen)
    return examine("🚪 The iron door", "Three locks: a keypad cabinet, a moon dial, and this final bolt. The bolt is last — oil, key and crank, in that understanding. Open Locks 1 and 2 first.");
  examine("🚪 Lock 3 — final bolt", game.keyInserted
    ? "The gleaming key has turned. The bolt still needs winding back — select the crank handle, then click the door."
    : "A keyhole and a crank socket. A rusted key would snap here. Select a prepared key, then click the door.");
}

function celebrateEscape(message) {
  playSound("escape");
  document.getElementById("stage").classList.add("escaped");
  refreshLockChips(game); renderInventory(game); refreshRunStats(game);
  var seconds = elapsedSeconds(game), stars = starRating(game, seconds);
  document.getElementById("win-stars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  document.getElementById("win-summary").textContent =
    message + " Escaped in " + formatElapsed(seconds) + " with " + game.moves + " moves, " +
    game.hintsUsed + " hint(s) and " + game.wrongAttempts + " wrong attempt(s).";
  setTimeout(function () { document.getElementById("win-panel").hidden = false; }, 900);
  showMessage(message);
}

function handleHotspot(action) {
  ensureAudioContext();
  if (action === "plants") examine("🌸 Night-blooming plants",
    "Four plants, glowing pink in the dark. The sign says COUNT THE NIGHT-BLOOMS. Left to right they carry 4, 1, 7 and 3 blooms — a number hiding in plain sight.");
  else if (action === "frieze") examine("🪨 The gardener's frieze",
    "Carved in stone above the cabinet: MOON, then LEAF, then STAR. 'The gardener's order' — three symbols, in order. Something with three rings must care.");
  else if (action === "bench") handleBenchClick();
  else if (action === "keypad") {
    if (game.lockOneOpen) examine("🔓 Lock 1 — open", "The cabinet stands open and empty. The rusted key is yours now — it just needs oil before it dares the final bolt.");
    else { openPanel("keypad-panel"); refreshKeypadDisplay(game); playSound("click"); }
  }
  else if (action === "dial") {
    if (game.lockTwoOpen) examine("🔓 Lock 2 — open", "The moon dial rests at MOON · LEAF · STAR. The crank handle it released is yours.");
    else if (!game.lockOneOpen) examine("🔒 Lock 2 — moon dial", "Three brass rings, dead and unpowered. Their power runs through the keypad cabinet — open Lock 1 first.");
    else { openPanel("dial-panel"); buildDialRings(); playSound("click"); }
  }
  else if (action === "door") handleDoorClick();
}

function wireHotspots() {
  var label = document.getElementById("hotspot-label");
  document.querySelectorAll(".hotspot").forEach(function (spot) {
    var action = spot.dataset.action;
    spot.setAttribute("tabindex", "0");
    spot.addEventListener("mouseenter", function () { label.textContent = HOTSPOT_LABELS[action]; label.setAttribute("opacity", "1"); });
    spot.addEventListener("mouseleave", function () { label.setAttribute("opacity", "0"); });
    spot.addEventListener("click", function () { handleHotspot(action); });
    spot.addEventListener("keydown", function (event) { if (event.key === "Enter" || event.key === " ") handleHotspot(action); });
  });
}
