"use strict";

/**
 * Puzzle Locks Module for Foundry VTT 14
 * Locks tokens, journals, items and actors until puzzles are solved.
 */

// Import the main PuzzleLocks module
const PuzzleLocks = require("./src/puzzles/index.js").default || require("./src/puzzles/index.js");

// When Foundry is ready, initialize the module
on("ready", async () => {
  await PuzzleLocks.load();
  Console.log(`${PuzzleLocks.name} v${PuzzleLocks.version} is now active.`);
});

// Make the module available globally for debugging/access
window.puzzleLocksModule = PuzzleLocks;

module.exports = PuzzleLocks;