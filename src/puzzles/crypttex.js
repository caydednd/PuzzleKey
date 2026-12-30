"use strict";

/**
 * Kryptex-Puzzle
 * Ein Rästsel bei dem man Buchstaben durch Zahlen ersetzt, um ein Wort zu bilden.
 */

const CrypttexPuzzle = {

  type: "crypttex",

  // Erstellt die UI für das Kryptex-Puzzle
  async createDialog(document, lockConfig) {
    const form = await DocumentSheet.create({
      title: `${this.name}: ${lockConfig.lockText || "Crypttex Lock"}`,
      template: "templates/puzzle-crypttex.html",
      data: {
        lock: lockConfig,
        puzzleType: this.type,
        onSubmit: this.handleSubmit.bind(this),
        onCancel: this.handleCancel.bind(this)
      }
    });

    return form;
  },

  // Verarbeitet die Kryptex-Eingabe
  async handleSubmit(formData, html) {
    const enteredCode = formData.crypttexInput || "";
    const lock = this.getLockFromElement(html);

    // Prüfen, ob der Code korrekt ist
    const isCorrect = enteredCode === lock.secret;

    if (isCorrect) {
      await this.solvePuzzle(lock);
      ui.notifications.success("Puzzle gelöst! Das Dokument ist nun entsperrt.");
    } else {
      lock.attempts = (lock.attempts || 0) + 1;
      this.checkAttempts(lock);
      ui.notifications.warn(`Falscher Code. Versuch ${lock.attempts}/${lock.maxAttempts || 3}`);
    }
  },

  // Holt den Lock-Datensatz aus dem HTML-Element
  getLockFromElement(html) {
    return {
      secret: "SECRET", // Das zu lösende Wort/Code
      maxAttempts: 3,
      attempts: 0,
      isLocked: true
    };
  },

  // Löst das Puzzle und entsperrt das Dokument
  async solvePuzzle(lock) {
    lock.solved = true;
    lock.isLocked = false;
    lock.attempts = 0;

    // Run success macro if defined
    if (lock.onSuccess) {
      await foundry.commands.execute(lock.onSuccess);
    }

    // Remove the lock from the document
    const document = lock.document;
    if (document) {
      document.flags.puzzleLocks = {
        ...document.flags.puzzleLocks,
        [this.type]: lock
      };
    }
  },

  // Prüft, ob Versuche aufgebraucht sind
  checkAttempts(lock) {
    const max = lock.maxAttempts || 3;
    if (lock.attempts >= max) {
      // Run failure macro if defined
      if (lock.onFailure) {
        foundry.commands.execute(lock.onFailure);
      }
      ui.notifications.error(`Versuche aufgebraucht! ${this.name} wurde zurückgesetzt.`);
      lock.isLocked = true;
      lock.solved = false;
      lock.attempts = 0;
    }
  }

};

module.exports = CrypttexPuzzle;