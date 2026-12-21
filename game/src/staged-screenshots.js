/* staged-screenshots.js — ?shot=1..4 poses real mid-game states for the maker's screenshots */

function stageScreenshotIfRequested() {
  var match = /[?&]shot=([1-4])/.exec(window.location.search);
  if (!match) return;
  var shot = match[1];
  game.startedAt = Date.now() - 187000; // a believable 03:07 on the clock
  takeShears(game); addItem(game, "shears");
  cutVineWithShears(game); takeOilFlask(game); addItem(game, "oil");

  if (shot === "2") {
    pressKeypadDigit(game, "4"); pressKeypadDigit(game, "1");
    openPanel("keypad-panel"); refreshKeypadDisplay(game);
    showMessage("Four plants, four counts: 4 · 1 · 7 · 3 — the blooms are the code.");
  } else {
    game.keypadEntry = KEYPAD_CODE; submitKeypadCode(game); addItem(game, "rusted-key");
    if (shot === "1") {
      game.selectedItem = "oil";
      showMessage("🔓 Lock 1 open! Rusted key found — now wake the moon dial.");
    } else if (shot === "3") {
      game.dialRings = ["moon", "leaf", "flame"]; game.focusedRing = 2;
      openPanel("dial-panel"); buildDialRings();
      showMessage("The frieze said MOON · LEAF · STAR. One ring still lies…");
    } else if (shot === "4") {
      game.dialRings = DIAL_SOLUTION.slice(); tryMoonDial(game); addItem(game, "crank");
      var combined = combineItems(game, "oil", "rusted-key"); addItem(game, combined.item);
      useItemOnFinalBolt(game, "gleaming-key");
      var done = useItemOnFinalBolt(game, "crank");
      celebrateEscape(done.message);
      document.getElementById("win-panel").hidden = false;
    }
  }
  reflectTakenItems();
  renderInventory(game); refreshLockChips(game); refreshRunStats(game);
}
