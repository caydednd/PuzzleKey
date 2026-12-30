"use strict";

/**
 * Schalter-Puzzle
 * Der Spieler muss Schalter in der richtigen Reihenfolge aktivieren.
 */

const SwitchPuzzle = {

  type: "switch",

  // Erstellt die UI für das Schalter-Puzzle
  async createDialog(document, lockConfig) {
    const form = await DocumentSheet.create({
      title: `${this.name}: ${lockConfig.lockText || "Switch Lock"}`,
      template: "templates/puzzle-switch.html",
      data: {
        lock: lockConfig,
        puzzleType: this.type,
        onSubmit: this.handleSubmit.bind(this),
        onCancel: this.handleCancel.bind(this)
      }
    });

    return form;
  },

  // Verarbeitet die Schalter-Eingabe
  async handleSubmit(formData, html) {
    const selectedSwitches = formData.selectedSwitches || [];
    const lock = this.getLockFromElement(html);

    // Prüfen, ob die richtigen Schalter aktiviert sind
    const isCorrect = this.checkSwitchOrder(selectedSwitches, lock);

    if (isCorrect) {
      await this.solvePuzzle(lock);
      ui.notifications.success("Puzzle gelöst! Das Dokument ist nun entsperrt.");
    } else {
      lock.attempts = (lock.attempts || 0) + 1;
      this.checkAttempts(lock);
      ui.notifications.warn(`Falsche Reihenfolge. Versuch ${lock.attempts}/${lock.maxAttempts || 3}`);
    }
  },

  // Prüft, ob die Schalter in der richtigen Reihenfolge sind
  checkSwitchOrder(selectedSwitches, lock) {
    const correctOrder = lock.correctOrder || [];
    const correctIds = lock.correctIds || [];

    // Wenn spezifische IDs definiert sind, prüfen wir danach
    if (correctIds && correctIds.length > 0) {
      return selectedSwitches.length === correctIds.length &&
        correctIds.every(id => selectedSwitches.includes(id));
    }

    // Wenn Reihenfolge wichtig ist, prüfen wir die Reihenfolge
    if (correctOrder && correctOrder.length > 0) {
      return JSON.stringify(selectedSwitches) === JSON.stringify(correctOrder);
    }

    // Fallback: jede Kombination aus 2 Schaltern als "richtig" betrachten
    return selectedSwitches.length >= 2;
  },

  // Holt den Lock-Datensatz aus dem HTML-Element
  getLockFromElement(html) {
    return {
      secret: "", // Nicht wirklich ein "Geheimnis", aber für Kompatibilität
      correctOrder: [], // Die korrekte Reihenfolge der Schalter-IDs
      correctIds: [], // Die korrekten Schalter-IDs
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

module.exports = SwitchPuzzle;