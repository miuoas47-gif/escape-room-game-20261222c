/* hints-and-timer.js — clock, move counter, and stage-aware hints that escalate only when you stall */

var HINT_LADDERS = {
  "keypad": [
    "The sign is not decoration: something in this room can be counted.",
    "Count the glowing night-blooms on each plant, left to right. Four plants, four digits.",
    "The blooms read 4 · 1 · 7 · 3. Enter 4173 on the keypad cabinet."
  ],
  "dial": [
    "Stone remembers what gardeners forget — look above the keypad cabinet.",
    "The frieze shows three symbols in order. Set the three dial rings to match it.",
    "Set the rings to MOON · LEAF · STAR, then turn the mechanism."
  ],
  "final-bolt": [
    "A rusted key forced into a lock is a broken key. What loosens rust?",
    "Combine the oil flask with the rusted key in your inventory. Then: key first, crank second.",
    "Oil + rusted key → gleaming key. Use it on the door, then use the crank handle on the door."
  ],
  "escaped": ["You are out. Dawn, tea, and a stern word with the gardener."]
};

function formatElapsed(seconds) {
  var m = Math.floor(seconds / 60), s = seconds % 60;
  return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
}

function elapsedSeconds(state) { return Math.floor((Date.now() - state.startedAt) / 1000); }

function refreshRunStats(state) {
  if (typeof document === "undefined") return;
  document.getElementById("timer").textContent = "⏱ " + formatElapsed(elapsedSeconds(state));
  document.getElementById("move-counter").textContent = "Moves " + state.moves;
}

function startTimer() {
  return setInterval(function () { if (!game.escaped) refreshRunStats(game); }, 500);
}

function secondsSinceLastAction(state) { return Math.floor((Date.now() - state.lastActionAt) / 1000); }

function nextHint(state) {
  var ladder = HINT_LADDERS[currentStage(state)];
  var level = Math.min(state.hintLevel, ladder.length - 1);
  state.hintLevel += 1; state.hintsUsed += 1;
  return "💡 Hint " + (level + 1) + "/" + ladder.length + ": " + ladder[level];
}

function resetHintLadder(state) { state.hintLevel = 0; }
