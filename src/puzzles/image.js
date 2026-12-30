"use strict";

/**
 * Bild-Puzzle
 * Der Spieler muss Icons/Objekte in bestimmte Positionen auf einem Grid platzieren.
 */

const ImagePuzzle = {

  type: "image",

  // Erstellt die UI für das Bild-Puzzle
  async createDialog(document, lockConfig) {
    const form = await DocumentSheet.create({
      title: `${this.name}: ${lockConfig.lockText || "Image Lock"}`,
      template: "templates/puzzle-image.html",
      data: {
        lock: lockConfig,
        puzzleType: this.type,
        onSubmit: this.handleSubmit.bind(this),
        onCancel: this.handleCancel.bind(this)
      }
    });

    return form;
  },

  // Verarbeitet die Bild-Platzierung
  async handleSubmit(formData, html) {
    const placedItems = formData.placedItems || [];
    const lock = this.getLockFromElement(html);

    // Prüfen, ob alle Items in der richtigen Position sind
    const isCorrect = this.checkPlacement(placedItems, lock);

    if (isCorrect) {
      await this.solvePuzzle(lock);
      ui.notifications.success("Puzzle gelöst! Das Dokument ist nun entsperrt.");
    } else {
      lock.attempts = (lock.attempts || 0) + 1;
      this.checkAttempts(lock);
      ui.notifications.warn(`Falsche Platzierung. Versuch ${lock.attempts}/${lock.maxAttempts || 3}`);
    }
  },

  // Prüft, ob die Items in der richtigen Position platziert wurden
  checkPlacement(placedItems, lock) {
    const correctPositions = lock.correctPositions || [];

    // Wenn spezifische Positionen definiert sind, prüfen wir danach
    if (correctPositions && correctPositions.length > 0) {
      // Alle correctPositions müssen getroffen werden und keine zusätzlichen
      const correctSet = new Set(correctPositions.map(p => p.id));
      const placedSet = new Set(placedItems.map(i => i.id));

      // Überprüfen, ob die platzierten Items genau die correctPositions sind
      if (placedSet.size !== correctSet.size) return false;
      return correctSet.forEach(id => placedSet.has(id));
    }

    // Fallback: jede Kombination aus 2 Items als "richtig" betrachten
    return placedItems.length >= 2;
  },

  // Holt den Lock-Datensatz aus dem HTML-Element
  getLockFromElement(html) {
    return {
      secret: "", // Nicht wirklich ein "Geheimnis"
      correctPositions: [], // Die korrekten Positionen {id, x, y}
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

module.exports = ImagePuzzle;