// FamG Head — русская семейная игра.
import { BUILTIN_TOPICS } from '../../data/topics.js';

export default {
  id: 'ru',
  storagePrefix: 'famg',
  topics: BUILTIN_TOPICS,
  t: {
    minutes: '{n} мин',
    wordCount: '{n} слов',
    editTopic: 'Изменить тему',
    newTopic: 'Своя тема',
    needName: 'Введите название темы',
    needWord: 'Добавьте хотя бы одно слово',
    saved: 'Тема «{name}» сохранена',
    confirmDelete: 'Удалить тему «{name}»?',
    needNameWords: 'Сначала введите название и слова',
    shareTitle: 'FamG Head: {name}',
    shareText: 'Тема для FamG Head: «{name}»',
    copied: 'Ссылка скопирована',
    copyPrompt: 'Скопируйте ссылку:',
    safariHint: 'Если игра установлена на экран «Домой» — вставьте ссылку там: «Тема по ссылке»',
    pastePrompt: 'Вставьте ссылку на тему:',
    badLink: 'Не удалось открыть тему',
    confirmAdd: 'Добавить тему «{name}» ({n} слов)?',
    added: 'Тема «{name}» добавлена',
    correct: 'Угадал!',
    skip: 'Пропуск',
    timeUp: 'Время!',
    lastWord: 'Последнее слово!',
    noMotion: 'Нет доступа к наклону. Закройте игру, откройте снова и нажмите «Разрешить».',
    confirmQuit: 'Закончить раунд?',
  },
  countLabel(n) {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 'слово угадано';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'слова угадано';
    return 'слов угадано';
  },
};
