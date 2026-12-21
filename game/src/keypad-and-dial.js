/* keypad-and-dial.js — Lock 1 keypad panel and Lock 2 three-ring moon dial panel */

function buildKeypadKeys() {
  var grid = document.getElementById("keypad-keys");
  grid.innerHTML = "";
  ["1","2","3","4","5","6","7","8","9","DEL","0","ENTER"].forEach(function (label) {
    var key = document.createElement("button");
    key.type = "button"; key.textContent = label;
    if (label.length > 1) key.style.fontSize = "19px";
    key.className = label === "ENTER" ? "key-enter" : label === "DEL" ? "key-clear" : "";
    key.addEventListener("click", function () { handleKeypadKey(label); });
    grid.appendChild(key);
  });
}

function refreshKeypadDisplay(state) {
  var shown = (state.keypadEntry + "····").slice(0, 4).split("").join(" ");
  document.getElementById("keypad-display").textContent = shown;
  document.getElementById("cabinet-display").textContent = (state.keypadEntry + "····").slice(0, 4);
}

function handleKeypadKey(label) {
  if (label === "DEL") { clearKeypadEntry(game); playSound("click"); }
  else if (label === "ENTER") submitKeypadFromPanel();
  else { var r = pressKeypadDigit(game, label); playSound("click"); if (!r.ok) showMessage(r.message); }
  refreshKeypadDisplay(game); refreshRunStats(game);
}

function submitKeypadFromPanel() {
  var result = submitKeypadCode(game);
  if (result.ok) {
    playSound("unlock"); addItem(game, result.item); resetHintLadder(game);
    closePanel("keypad-panel"); refreshLockChips(game);
  } else {
    playSound("reject"); shakePanel("keypad-panel");
  }
  showMessage(result.message); refreshKeypadDisplay(game); refreshRunStats(game);
}

var RING_GLYPHS = { moon: "☾", leaf: "♧", star: "★", sun: "☀", wave: "≋", flame: "♨" };

function buildDialRings() {
  var wrap = document.getElementById("dial-rings");
  wrap.innerHTML = "";
  game.dialRings.forEach(function (symbol, index) {
    var cell = document.createElement("div");
    var ring = document.createElement("button");
    ring.type = "button";
    ring.className = "dial-ring" + (game.focusedRing === index ? " focused" : "");
    ring.textContent = RING_GLYPHS[symbol];
    ring.style.color = { moon: "#fde68a", leaf: "#34d399", star: "#fbbf24", sun: "#fdba74", wave: "#67e8f9", flame: "#f87171" }[symbol];
    ring.setAttribute("aria-label", "Ring " + (index + 1) + ": " + symbol + ". Click to turn.");
    ring.addEventListener("click", function () { turnDialRing(index, 1); });
    var label = document.createElement("div");
    label.className = "dial-ring-label";
    label.textContent = "RING " + (index + 1) + " · " + symbol.toUpperCase();
    cell.appendChild(ring); cell.appendChild(label); wrap.appendChild(cell);
  });
  document.getElementById("dial-readout").textContent = dialReadout(game);
}

function turnDialRing(index, direction) {
  game.focusedRing = index;
  rotateDialRing(game, index, direction);
  playSound("dial");
  document.getElementById("dial-wheel-spokes").style.transform = "rotate(" + (game.moves * 24) + "deg)";
  buildDialRings(); refreshRunStats(game);
}

function tryDialFromPanel() {
  var result = tryMoonDial(game);
  if (result.ok) {
    playSound("unlock"); addItem(game, result.item); resetHintLadder(game);
    closePanel("dial-panel"); refreshLockChips(game);
  } else {
    playSound("reject"); shakePanel("dial-panel");
  }
  showMessage(result.message); refreshRunStats(game);
}

function shakePanel(panelId) {
  var panel = document.getElementById(panelId);
  panel.classList.remove("shake"); void panel.offsetWidth; panel.classList.add("shake");
}
