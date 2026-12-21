/* inventory.js — what you carry: item catalogue, select-to-use, combine-by-clicking */

var ITEM_CATALOGUE = {
  "shears":       { icon: "✂️", name: "Pruning Shears", about: "Sharp, red-handled. Vines beware." },
  "oil":          { icon: "🛢️", name: "Oil Flask",      about: "Machine oil. Loosens what rust has seized." },
  "rusted-key":   { icon: "🗝️", name: "Rusted Key",     about: "Brass, furred with rust. Forcing it would snap it." },
  "gleaming-key": { icon: "🔑", name: "Gleaming Key",   about: "Oiled and bright. Ready for the final bolt." },
  "crank":        { icon: "⚙️", name: "Crank Handle",   about: "Heavy iron. Winds a bolt back — once it is unlocked." }
};
var INVENTORY_SLOT_COUNT = 5;

function hasItem(state, itemId) { return state.inventory.indexOf(itemId) !== -1; }

function addItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
  renderInventory(state);
  return itemId;
}

function removeItem(state, itemId) {
  state.inventory = state.inventory.filter(function (id) { return id !== itemId; });
  if (state.selectedItem === itemId) state.selectedItem = null;
  renderInventory(state);
}

function selectOrCombineItem(state, itemId, announce) {
  if (!state.selectedItem || state.selectedItem === itemId) {
    state.selectedItem = state.selectedItem === itemId ? null : itemId;
    renderInventory(state);
    if (state.selectedItem) announce(ITEM_CATALOGUE[itemId].icon + " " + ITEM_CATALOGUE[itemId].name + " — " + ITEM_CATALOGUE[itemId].about);
    return { ok: true, selected: state.selectedItem };
  }
  var result = combineItems(state, state.selectedItem, itemId);
  if (result.ok && result.item) { state.selectedItem = null; addItem(state, result.item); }
  announce(result.message);
  renderInventory(state);
  return result;
}

function renderInventory(state) {
  if (typeof document === "undefined") return;
  var slots = document.getElementById("inventory-slots");
  if (!slots) return;
  slots.innerHTML = "";
  for (var i = 0; i < INVENTORY_SLOT_COUNT; i++) {
    var itemId = state.inventory[i];
    var slot = document.createElement("button");
    slot.type = "button";
    slot.className = "inventory-slot" + (itemId ? " filled" : "") + (itemId && state.selectedItem === itemId ? " selected" : "");
    slot.dataset.item = itemId || "";
    slot.setAttribute("aria-label", itemId ? ITEM_CATALOGUE[itemId].name : "Empty slot");
    slot.innerHTML = itemId
      ? "<span class='item-icon'>" + ITEM_CATALOGUE[itemId].icon + "</span><span class='item-name'>" + ITEM_CATALOGUE[itemId].name + "</span>"
      : "<span class='item-icon'>·</span><span class='item-name'>empty</span>";
    if (itemId) slot.addEventListener("click", makeSlotClickHandler(itemId));
    slots.appendChild(slot);
  }
}

function makeSlotClickHandler(itemId) {
  return function () { selectOrCombineItem(game, itemId, showMessage); playSound("click"); };
}
