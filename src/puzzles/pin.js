"use strict";

/**
 * PIN/Passwort Puzzle
 * Ein einfaches Text-Eingabepuzzle, bei dem ein Code eingegeben werden muss.
 */

const PinPuzzle = {

  type: "pin",

  // Erstellt die UI für das PIN-Puzzle
  async createDialog(document, lockConfig) {
    const form = await DocumentSheet.create({
      title: `${this.name}: ${lockConfig.lockText || "PIN Lock"}`,
      template: "templates/puzzle-pin.html",
      data: {
        lock: lockConfig,
        puzzleType: this.type,
        onSubmit: this.handleSubmit.bind(this),
        onCancel: this.handleCancel.bind(this)
      }
    });

    return form;
  },

  // Verarbeitet die PIN-Eingabe
  async handleSubmit(formData, html) {
    const pin = formData.pinInput || "";
    const lock = this.getLockFromElement(html);

    if (!pin) {
      ui.notifications.warn("Bitte PIN eingeben");
      return;
    }

    // Prüfen, ob PIN korrekt ist
    const isCorrect = pin === lock.secret;

    if (isCorrect) {
      await this.solvePuzzle(lock);
      ui.notifications.success("Puzzle gelöst! Das Dokument ist nun entsperrt.");
    } else {
      lock.attempts = (lock.attempts || 0) + 1;
      this.checkAttempts(lock);
      ui.notifications.warn(`Falsche PIN. Versuch ${lock.attempts}/${lock.maxAttempts || 3}`);
    }
  },

  // Holt den Lock-Datensatz aus dem HTML-Element
  getLockFromElement(html) {
    // In a real implementation, we'd get this from the form data
    // For now, return a default
    return {
      secret: "1234",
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

module.exports = PinPuzzle;