// Ratlos — feste Themen. Begriffe in data/de/words/<id>.js, einer pro Zeile.
import tiere from './words/tiere.js';
import essen from './words/essen.js';
import filme from './words/filme.js';
import berufe from './words/berufe.js';
import pantomime from './words/pantomime.js';
import sport from './words/sport.js';
import orte from './words/orte.js';
import promis from './words/promis.js';
import social from './words/social.js';
import memes from './words/memes.js';
import gaming from './words/gaming.js';
import musik from './words/musik.js';
import jugendsprache from './words/jugendsprache.js';
import party from './words/party.js';
import schule from './words/schule.js';
import sprueche from './words/sprueche.js';

const t = (id, name, emoji, text) => ({
  id,
  name,
  emoji,
  words: text.split('\n').map((w) => w.trim()).filter(Boolean),
});

export const BUILTIN_TOPICS_DE = [
  t('tiere', 'Tiere', '🐾', tiere),
  t('essen', 'Essen & Trinken', '🍕', essen),
  t('filme', 'Filme & Serien', '🎬', filme),
  t('berufe', 'Berufe', '👷', berufe),
  t('pantomime', 'Pantomime', '🎭', pantomime),
  t('sport', 'Sport', '⚽', sport),
  t('orte', 'Länder & Städte', '🌍', orte),
  t('promis', 'Promis & Influencer', '⭐', promis),
  t('social', 'Social Media & Apps', '📱', social),
  t('memes', 'Memes & Internet', '😂', memes),
  t('gaming', 'Gaming', '🎮', gaming),
  t('musik', 'Musik & Deutschrap', '🎤', musik),
  t('jugendsprache', 'Jugendsprache', '🗣️', jugendsprache),
  t('party', 'Party & Festival', '🎉', party),
  t('schule', 'Schule, Abi & Uni', '🎓', schule),
  t('sprueche', 'Sprüche & Zitate', '💬', sprueche),
];
