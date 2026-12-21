/* save-and-restart.js — keyboard controls, restart, and booting the room */

function restartGame() {
  game = createGameState();
  document.getElementById("stage").classList.remove("escaped");
  document.getElementById("win-panel").hidden = true;
  closeAllPanels();
  document.getElementById("vine-over-bench").style.opacity = "1";
  document.getElementById("oil-flask-on-bench").style.opacity = "1";
  document.getElementById("shears-on-hook").style.opacity = "1";
  renderInventory(game); refreshLockChips(game); refreshKeypadDisplay(game); refreshRunStats(game);
  showMessage("Midnight again. The glasshouse door has locked itself — three locks between you and dawn.");
  playSound("click");
}

function reflectTakenItems() {
  document.getElementById("shears-on-hook").style.opacity = game.shearsTaken ? "0.15" : "1";
  document.getElementById("vine-over-bench").style.opacity = game.vineCut ? "0.15" : "1";
  document.getElementById("oil-flask-on-bench").style.opacity = game.oilTaken ? "0.15" : "1";
}

function handleKeyboard(event) {
  var keypadOpen = !document.getElementById("keypad-panel").hidden;
  var dialOpen = !document.getElementById("dial-panel").hidden;
  if (event.key === "Escape") { closeAllPanels(); return; }
  if (event.key === "h" || event.key === "H") { showMessage(nextHint(game)); playSound("click"); return; }
  if (event.key === "m" || event.key === "M") { toggleSound(); return; }
  if (event.key === "r" || event.key === "R") { restartGame(); return; }
  if (keypadOpen) {
    if (/^[0-9]$/.test(event.key)) handleKeypadKey(event.key);
    else if (event.key === "Backspace") handleKeypadKey("DEL");
    else if (event.key === "Enter") handleKeypadKey("ENTER");
    return;
  }
  if (dialOpen) {
    if (event.key === "ArrowLeft") { game.focusedRing = (game.focusedRing + 2) % 3; buildDialRings(); }
    else if (event.key === "ArrowRight") { game.focusedRing = (game.focusedRing + 1) % 3; buildDialRings(); }
    else if (event.key === "ArrowUp") turnDialRing(game.focusedRing, 1);
    else if (event.key === "ArrowDown") turnDialRing(game.focusedRing, -1);
    else if (event.key === "Enter") tryDialFromPanel();
  }
}

function bootGlasshouse() {
  buildKeypadKeys();
  wireHotspots();
  renderInventory(game); refreshLockChips(game); refreshKeypadDisplay(game); refreshRunStats(game);
  startTimer();
  document.getElementById("hint-button").addEventListener("click", function () { showMessage(nextHint(game)); playSound("click"); });
  document.getElementById("sound-button").addEventListener("click", toggleSound);
  document.getElementById("restart-button").addEventListener("click", restartGame);
  document.getElementById("win-restart-button").addEventListener("click", restartGame);
  document.getElementById("dial-try-button").addEventListener("click", tryDialFromPanel);
  document.querySelectorAll(".panel-close").forEach(function (button) {
    button.addEventListener("click", function () { closePanel(button.dataset.close); playSound("click"); });
  });
  document.addEventListener("keydown", handleKeyboard);
  setInterval(reflectTakenItems, 400);
  stageScreenshotIfRequested();
}

document.addEventListener("DOMContentLoaded", bootGlasshouse);
