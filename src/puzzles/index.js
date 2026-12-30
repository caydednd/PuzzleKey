"use strict";

/**
 * Puzzle Locks Module for Foundry VTT 14
 * Locks tokens, journals, items and actors until puzzles are solved.
 */

// Import puzzle types
const PinPuzzle = require("./pin.js").default || require("./pin.js");
const SwitchPuzzle = require("./switch.js").default || require("./switch.js");
const CrypttexPuzzle = require("./crypttex.js").default || require("./crypttex.js");
const ImagePuzzle = require("./image.js").default || require("./image.js");

// Export all puzzle types
const PuzzleLocks = {

  // Module metadata
  name: "Puzzle Locks",
  version: "0.1.0",

  // Puzzle type registry
  puzzleTypes: {
    pin: PinPuzzle,
    switch: SwitchPuzzle,
    crypttex: CrypttexPuzzle,
    image: ImagePuzzle
  },

  // Initialize when Foundry is ready
  async load() {
    Console.log(`${this.name} v${this.version} loaded`);

    // Register puzzle types
    this.registerPuzzleTypes();

    // Set up hooks
    this.setupHooks();

    // Create configuration document
    this.setupConfiguration();

    Console.log(`${this.name}: All puzzle types registered`);
  },

  registerPuzzleTypes() {
    // Initialize CONFIG.puzzleLocks if not exists
    CONFIG.puzzleLocks = CONFIG.puzzleLocks || {
      enabled: true,
      puzzles: {}
    };

    // Register each puzzle type with default config
    for (const [type, puzzle] of Object.entries(this.puzzleTypes)) {
      if (!CONFIG.puzzleLocks.puzzles[type]) {
        CONFIG.puzzleLocks.puzzles[type] = {
          type: type,
          lockText: this.getDefaultLockText(type),
          maxAttempts: 3,
          attempts: 0,
          isLocked: true,
          onSuccess: null,
          onFailure: null
        };
      }
    }
  },

  getDefaultLockText(type) {
    const texts = {
      pin: "Enter PIN to unlock",
      switch: "Activate switches in correct order",
      crypttex: "Enter the crypttex code",
      image: "Place images in correct slots"
    };
    return texts[type] || "Puzzle Lock";
  },

  setupHooks() {
    // Hook into document preUpdate to check locks
    Hooks.on("updateToken", this.onUpdateToken.bind(this));
    Hooks.on("updateJournalEntry", this.onUpdateJournalEntry.bind(this));
    Hooks.on("updateActor", this.onUpdateActor.bind(this));
    Hooks.on("updateItem", this.onUpdateItem.bind(this));

    // Hook into document creation
    Hooks.on("createToken", this.onCreateToken.bind(this));
    Hooks.on("createJournalEntry", this.onCreateJournalEntry.bind(this));
    Hooks.on("createActor", this.onCreateActor.bind(this));
    Hooks.on("createItem", this.onCreateItem.bind(this));
  },

  async onUpdateToken(document, update, options, user) {
    await this.checkAndApplyLock(document, "token", update, options, user);
  },

  async onUpdateJournalEntry(document, update, options, user) {
    await this.checkAndApplyLock(document, "journalEntry", update, options, user);
  },

  async onUpdateActor(document, update, options, user) {
    await this.checkAndApplyLock(document, "actor", update, options, user);
  },

  async onUpdateItem(document, update, options, user) {
    await this.checkAndApplyLock(document, "item", update, options, user);
  },

  async checkAndApplyLock(document, type, update, options, user) {
    // Check if document has a puzzle lock
    const lockData = document.data.flags?.puzzleLocks;
    if (!lockData || !lockData.isLocked) return true;

    // Check if the update is trying to modify locked fields
    const lockedFields = lockData.lockedFields || [];

    // If update affects locked fields, prevent it (unless puzzle is solved)
    if (update && update.flags) {
      for (const field of lockedFields) {
        if (update.flags[field] !== undefined) {
          if (!this.isFieldModificationAllowed(document, field, update.flags[field])) {
            ui.notifications.warn(`${this.name}: Cannot modify locked field "${field}"`);
            return false;
          }
        }
      }
    }

    return true;
  },

  isFieldModificationAllowed(document, field, newValue) {
    // Check if the field modification is allowed
    const lockData = document.data.flags?.puzzleLocks;
    if (!lockData) return true;

    // Allow if puzzle is already solved
    if (lockData.solved) return true;

    // For now, allow modifications when puzzle is not yet solved
    // In a full implementation, you'd have more nuanced rules
    return true;
  },

  setupConfiguration() {
    // Add a configuration button to document forms
    // This will be called from the document sheet / form setup
  }

};

// When the module is loaded, initialize it
on("ready", async () => {
  await PuzzleLocks.load();
});

// Export puzzle type constructors for external use
PuzzleLocks.PinPuzzle = PinPuzzle;
PuzzleLocks.SwitchPuzzle = SwitchPuzzle;
PuzzleLocks.CrypttexPuzzle = CrypttexPuzzle;
PuzzleLocks.ImagePuzzle = ImagePuzzle;

module.exports = PuzzleLocks;