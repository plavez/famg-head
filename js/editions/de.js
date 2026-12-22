// Ratlos — deutsche Ausgabe für junge Leute.
import { BUILTIN_TOPICS_DE } from '../../data/de/topics.js';

export default {
  id: 'de',
  storagePrefix: 'ratlos',
  topics: BUILTIN_TOPICS_DE,
  t: {
    minutes: '{n} Min',
    wordCount: '{n} Begriffe',
    editTopic: 'Thema bearbeiten',
    newTopic: 'Eigenes Thema',
    needName: 'Gib dem Thema einen Namen',
    needWord: 'Füge mindestens einen Begriff hinzu',
    saved: 'Thema „{name}“ gespeichert',
    confirmDelete: 'Thema „{name}“ löschen?',
    needNameWords: 'Erst Namen und Begriffe eingeben',
    shareTitle: 'Ratlos: {name}',
    shareText: 'Thema für Ratlos: „{name}“',
    copied: 'Link kopiert',
    copyPrompt: 'Link kopieren:',
    safariHint: 'Hast du Ratlos auf dem Home-Bildschirm? Dann füge den Link dort ein: „Thema per Link“',
    pastePrompt: 'Link zum Thema einfügen:',
    badLink: 'Thema konnte nicht geöffnet werden',
    confirmAdd: 'Thema „{name}“ ({n} Begriffe) hinzufügen?',
    added: 'Thema „{name}“ hinzugefügt',
    correct: 'Richtig!',
    skip: 'Weiter',
    timeUp: 'Zeit!',
    confirmQuit: 'Runde beenden?',
  },
  countLabel: (n) => (n === 1 ? 'Begriff erraten' : 'Begriffe erraten'),
};
