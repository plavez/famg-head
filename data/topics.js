// Готовые темы FamG Head. Слова — в data/words/<id>.js, по одному в строке.
import animals from './words/animals.js';
import food from './words/food.js';
import movies from './words/movies.js';
import jobs from './words/jobs.js';
import act from './words/act.js';
import sport from './words/sport.js';
import home from './words/home.js';
import places from './words/places.js';
import celebs from './words/celebs.js';
import holidays from './words/holidays.js';
import music from './words/music.js';
import series from './words/series.js';
import retro from './words/retro.js';
import characters from './words/characters.js';
import transport from './words/transport.js';
import phrases from './words/phrases.js';

const t = (id, name, emoji, text) => ({
  id,
  name,
  emoji,
  words: text.split('\n').map((w) => w.trim()).filter(Boolean),
});

export const BUILTIN_TOPICS = [
  t('animals', 'Животные', '🐾', animals),
  t('food', 'Еда', '🍕', food),
  t('movies', 'Фильмы и мультфильмы', '🎬', movies),
  t('jobs', 'Профессии', '👷', jobs),
  t('act', 'Изобрази', '🎭', act),
  t('sport', 'Спорт', '⚽', sport),
  t('home', 'Предметы дома', '🏠', home),
  t('places', 'Страны и города', '🌍', places),
  t('celebs', 'Знаменитости', '⭐', celebs),
  t('holidays', 'Праздники', '🎄', holidays),
  t('music', 'Песни и музыканты', '🎵', music),
  t('series', 'Сериалы и передачи', '📺', series),
  t('retro', 'Детство в СССР и 90-е', '🧸', retro),
  t('characters', 'Персонажи', '🦸', characters),
  t('transport', 'Транспорт', '🚗', transport),
  t('phrases', 'Фразы и пословицы', '💬', phrases),
];
