# AI-RELEASE-DASHBOARD — спецификация проекта

Версия документа: 1.0 · дата: 2026-12-15 · ветка `arena/e19cc5e7-ai-release-dashboard`.

Дашборд — оперативный центр наблюдения за рынком ИИ: последние релизы, бенчмарки, цены, прогнозы,
активность руководителей и накопленная хроника. Цель — не «ещё одна обзорная страница», а плотный,
проверяемый срез: каждое число и каждое утверждение имеют источник, дату и понятное происхождение.

---

## 1. Принципы

1. **Только публичные источники.** У каждой карточки, новости, цитаты и события есть ссылка, открывающая
   исходник. Данные, которые нельзя подтвердить — не попадают в базу.
2. **Не выдумывать.** Числа, даты, цитаты и названия моделей либо взяты из источника, либо явно помечены
   в `notes` как self-reported/приблизительные. Для пересказов (отзывы, цитаты, события лидеров) —
   парафраз с ссылкой, а не подделанная дословная цитата.
3. **Не смешивать измерения.** Self-reported вендора и независимые лидерборды (Artificial Analysis,
   LMArena) не склеиваются молча: версия/источник — в `notes`, различия отмечаются.
4. **Один формат.** Даты — ISO `YYYY-MM-DD`; цены — USD за 1M токенов; параметры — млрд;
   контекст — тысячи токенов; `type: "open"` — только если веса реально опубликованы.
5. **Накопление, а не перезапись.** Импорт обновляет существующие записи по `id`, не удаляет остальные;
   история остаётся читаемой (хроника).
6. **Плотность.** Экран — оперативная панель, а не маркетинговая страница: статы, таблица/карточки,
   графики и списки ссылок без декоративных разделов.

---

## 2. Требования (исходная постановка)

1. Основная вкладка — сортируемая таблица моделей (параметры, open/closed, бенчмарки, цена,
   контекст, отзывы), фильтры, карточки, выбор колонок; рабочий стол сравнения с перетаскиванием
   и столбиками (`CompareDesk`).
2. Отдельно показывать open-source и закрытые модели; сравнение по странам (количество моделей,
   отставание от лидера, разрыв open↔closed).
3. Forecast — компании с датами последней SOTA/не-SOTA модели; прогноз по историческим интервалам
   и недавним окнам; сигналы (сливы(leaks), официальные подтверждения, рынок); список невышедших моделей;
   явная пометка «запаздывает на N дн.».
4. AI-Центр — сводки по моделям и отзывам, лучшие бесплатные модели, shrinkflation, новости,
   цитаты/картинки/видео со ссылками на первоисточник.
5. Данные импортируются по JSON, добавляются/обновляются в существующей базе, с выбором записей
   и полей; ИИ-промпт для обновления — `src/lib/prompt.ts`.
6. По запросу — больше типов данных (цитаты, картинки, видео) и отдельные категории моделей
   изображений/видео/аудио.

Дополнительно (по ходу работы): вкладки «Лидеры» (фото, активность руководителей) и «Хроника»
(накопительная история новостей, релизов и заявлений); встроенные видео; сборка, всегда лежащая в
проекте в актуальном виде.

### Ограничения и коррекции пользователя

- Язык интерфейса и контента — русский.
- Все данные — только из публичных источников; в карточках обязательны ссылки на первоисточник.
- Отзывы — парафраз/сводка со ссылкой на пост, а не выдуманная дословная цитата.
- Self-reported бенчмарков вендоров нельзя молча смешивать с независимыми (Artificial Analysis,
  LMArena): версия/источник — в `notes`, различия помечаются.
- Даты — ISO `YYYY-MM-DD`; цены — USD за 1M токенов; параметры — млрд; контекст — тысячи токенов;
  `type: "open"` — только при реально опубликованных весах.
- Импорт — «дополнить/обновить»: для существующих записей тот же `id` (меняются только переданные
  поля), новые — новый `id`; выборочное включение записей и отдельных полей.
- Forecast учитывает каденцию компании, недавнее окно релизов и официальные сигналы; если окно
  закрылось — статус `overdue` и метка «запаздывает на N дн.».
- «Пройдись по багам», «добавь больше данных и источников», «исправь AI-Центр — при выборе
  вкладки задействован только пол экрана», «нужно больше типов данных, цитат, картинок, видео;
  нет звуковых, видео- и image-моделей — добавить» — всё учтено: модели медиа, цитаты, галерея,
  видео-раздел и inline-встраивание YouTube реализованы.

---

## 3. Стек и структура

- React 19 + Vite 7 + TypeScript (strict: `noUnusedLocals`, `noUnusedParameters`).
- Tailwind CSS 4; тёмная тема, радиоградиенты, `.num`, анимация `.pulse-soft`.
- `vite-plugin-singlefile`: итоговая сборка — один самодостаточный `dist/index.html`.
- Алиас `@` → `src`; табы выбираются через hash-роутинг в `App.tsx`.

```
src/
  App.tsx              — шапка, навигация, hash-роутинг
  components/
    ModelsTab.tsx      — таблица/карточки моделей + фильтры
    CompareDesk.tsx    — стол сравнения (DnD)
    AnalyticsTab.tsx   — статы, страны, open/closed, графики
    ForecastTab.tsx    — прогнозы компаний и невышедших моделей
    HubTab.tsx         — AI-Центр (домены, сводки, отзывы, цитаты, freePicks,
                         shrinkflation, новости, медиа)
    LeadersTab.tsx     — вкладка «Лидеры»
    ChronicleTab.tsx   — вкладка «Хроника»
    ModelDetail.tsx    — модальная карточка модели
    MediaCard.tsx      — твит-превью (fixupx/fxtwitter), YouTube, картинки, видео
    DataTab.tsx        — импорт JSON / ИИ-промпт / прямая правка / экспорт
    ui.tsx             — Card, Segmented, DomainBadge, TypeBadge, Pill, Stat,
                         ExtLink, SourceLink, Empty, Meter, Modal, sentimentColor
  data/
    seed.ts            — агрегированная база (meta, companies, models, pending, hub)
    seedModels.ts      — реестр моделей (текст + image/video/speech/music)
    seedForecast.ts    — истории релизов компаний + невышедшие модели
    seedHub.ts         — новости, shrinkflation, freePicks, reviews, media, quotes
    seedMedia.ts       — медиассылки
    seedQuotes.ts      — цитаты/заявления
    seedLeaders.ts     — руководители и события
  lib/
    store.tsx          — контекст БД, today, композит, desk, localStorage
    merge.ts           — parseImport / buildDiff / applyDiff
    prompt.ts          — схема и ИИ-промпт обновления
    forecast.ts        — каденция и прогноз
    util.ts            — даты, форматирование, домены, метрики
```

---

## 4. Модель данных

`DB = { schemaVersion, meta: { asOf, note?, sources? }, companies, models, pending, hub }`.

`hub` содержит: `news`, `shrinkflation`, `freePicks`, `media`, `reviews`, `quotes`, `leaders`.

Ключевые типы (`src/types.ts`):

- `AIModel` — id, name, company, country (ISO-2), releaseDate, type (`open|closed`),
  params/activeParams (млрд), context (тыс. токенов), priceIn/priceOut ($/1M),
  license, freeTier, isSota, modalities, domain, modalityBenchmarks,
  unitPrice/unitLabel (для image/video/audio), sentiment, notes, links.
- `Benchmarks` — 7 метрик: aaIndex, gpqa, hle, terminalBench, deepswe, osworld, arena.
- `ModelDomain` — text, multimodal, image, video, speech, music, embedding, agents.
- `ModalityBenchmarks` — arena/index/leaderboard для доменного лидерборда; не входят в текстовый
  композит.
- `Company` — id, name, country, color, history[{name, date, sota, major, approx}].
- `PendingModel` — id, company, name, status (confirmed|testing|leaked|rumor|training),
  sotaPotential, summary, signals[{kind, text, date?, expected?, confidence?, url, source}].
- `NewsItem` — id, date, title, summary, tags, importance (1–5), url, source, models.
- `ShrinkItem` — model, kind, severity (1–5), date, title, summary, status, url, source.
- `FreePick` — category, model, where, limits, verdict, rating, url, source.
- `ReviewItem` — model, platform, community, mood, text (парафраз), date?, url.
- `QuoteItem` — date, text, person, role?, company?, model?, context?, kind
  (official|analyst|community|opinion), verified (true — дословная формулировка;
  false — пересказ), url, source.
- `MediaItem` — id, type (x|youtube|image|video|reddit|link), title, url, source, date?, note.
- `LeaderItem` — id, name, company, role, country, photo, photoCredit?, bio, events.
- `LeaderEvent` — id, date, kind (interview|product|article|statement|post), title,
  summary (пересказ), url, source.

Семантика `domain`:
- `domainOf(model)` — `domain` или `text` по умолчанию;
- `isMultimodal(model)` — явный `multimodal`, либо наличие не-текстовых модальностей;
- `modelMatchesDomain(model, d)` — для «мультимодальных» — `isMultimodal`, для остальных —
  точное совпадение домена; в счётчиках «текст» мультимодальные модели исключаются,
  чтобы домены не пересекались.

---

## 5. Вкладки

| Вкладка | Компонент | Содержание |
|---|---|---|
| Модели | `ModelsTab` | сортируемая таблица, режим «карточки», фильтры, выбор колонок, стол сравнения |
| Аналитика | `AnalyticsTab` | статы, разрыв open/closed, сравнение стран, домены в периоде, open vs closed во времени, рейтинг компаний, scatter цена↔композит |
| Лидеры | `LeadersTab` | руководители и их события (см. §11) |
| Хроника | `ChronicleTab` | накопительная история по месяцам (см. §12) |
| Forecast | `ForecastTab` | прогнозы компаний и невышедших моделей (см. §9) |
| AI-Центр | `HubTab` | сводки, отзывы, цитаты, freePicks, shrinkflation, новости, медиа |
| Данные & ИИ | `DataTab` | импорт, промпт, прямая правка, экспорт/сброс |

Hash-роутинг: `#models`, `#analytics`, `#leaders`, `#chronicle`, `#forecast`, `#hub`, `#data`;
неизвестный hash → «Модели».

---

## 6. Таблица моделей (`ModelsTab`)

- Колонки: модель, тип (open/closed), дата, параметры, контекст, `$ in`, `$ out`, **«Цена/ед.»**
  (для медиа — `$0.10 за секунду`, `$0.30 за 1M символов` и т.п.), AA Index, GPQA, HLE,
  Terminal-Bench, DeepSWE, OSWorld, Arena, композит, настроение.
- Сортировка по любому ключу; для `unit` — по возрастанию (дешевле вверх), для имён — по алфавиту.
- Фильтры: поиск (название, компания, лицензия, заметки, модальности), тип, домен
  (все/мультимодальные/текст/изображения/видео/речь/музыка), страна, компания, период
  (3/6/12 мес./всё), «только с бенчмарками», «бесплатные / open», «только SOTA»;
  кнопка сброса.
- Режимы: таблица и карточки; плотный (`dense`) и обычный.
- В строках/карточках — бейдж домена и мультимодальности.
- Пустой результат: строка с `colSpan = visibleCols.length + 3`.

---

## 7. Стол сравнения (`CompareDesk`)

- DnD: модели перетаскиваются из таблицы (MIME `application/x-ai-model`) или добавляются кнопкой
  «＋» в модели/модалке; пиннинг и «свернуть».
- Режимы: «Один показатель» (метрика: композит или одна из 7 бенчмарков) и «Все показатели»
  (7 цветных столбиков на модель).
- Пресеты: Top-6, Top open, Top closed, «Цена/качество» (топ-6 по композиту / blended-цена;
  только модели с токенной ценой).
- Сортировка, закрепление, удаление модели; пустое состояние — «перетащите сюда модели».

---

## 8. Аналитика (`AnalyticsTab`)

Статы: число релизов, open/closed, разрыв по композиту и AA Index.
Сравнение стран: число моделей, лучшая модель, «отрыв от лидера» (в пунктах), раздельная
по open/closed полоса.
Домены в периоде: сколько моделей каждого домена в выбранном окне.
Open vs closed во времени: лучший композит открытых и закрытых к концу месяца.
Рейтинг компаний и scatter «цена ↔ композит».

---

## 9. Forecast (`ForecastTab` и `lib/forecast.ts`)

Для каждой компании:

- берётся последний крупный релиз (`major: true`; мелкие `major: false` отбрасываются при ≥3
  крупных) + интервалы между крупными релизами;
- `cadence`: среднее/медиана/среднее последних 3 с экспоненциальным весом (более ранние окна
  весят в ~2.5 раза меньше), prior ~110 дней для компаний без истории;
- `expected` — ожидаемый интервал; `sigma` — 7–35 дней;
- окно ожидания — `±0.9σ`; статусы: `upcoming` / `in-window` / `overdue`;
- `overdue`, если сегодня > конец исходного окна; `lateDays` — отсчитывается от исходной оценки,
  а не от сдвинутой;
- сигналы (`official`, `insider`, `leak`, `market`, `rumor`) с `expected` и `confidence`
  сдвигают прогноз; просроченные сигналы тоже корректируют оценку;
- `prob30`/`prob14` — вероятность релиза в окне по нормальному распределению каденции.

В UI: карточки компаний (последняя модель, последняя SOTA, окно, статус, вероятности,
«как посчитано»), таймлайн ожидаемых релизов, список «Ожидаемые / невышедшие» с пометкой
«запаздывает на N дн.».

---

## 10. AI-Центр (`HubTab`)

Разделы: домены моделей; сводка по моделям (топ по композиту); «Радар релизов»; отзывы сообщества
(фильтр по платформе, mood); **цитаты и заявления** (по типу, с пометкой verified/пересказ);
лучшие бесплатные модели (с категориями, включая изображения/видео/речь); shrinkflation (фильтр
по типу, шкала серьёзности, статус confirmed/reported/disputed); новости (фильтр по тегу и
важности); медиа — три блока: галерея (изображения), видео и демо (YouTube inline + ссылки),
ссылки и лидерборды.

Отдельно: статы (лидер closed/open, лучшая цена/качество, новости за 7 дней, shrinkflation-алерты,
запаздывающие компании).

---

## 11. Вкладка «Лидеры» (`LeadersTab`)

- Данные: `hub.leaders[]` с `events[]`.
- События сгруппированы в карточке лидера; вид события определяет бейдж: 🎙 Интервью,
  🚀 Продукт, 📄 Статья, 📣 Заявление, ✍ Пост.
- Фильтры: период (7/30 дней/всё) и тип события; лидеры без событий в окне не скрываются
  (показывается пометка).
- Каждое событие: дата, заголовок, короткий пересказ, ссылка «открыть источник».
- Фото: внешний URL (Wikimedia Commons), при ошибке загрузки — инициалы на градиенте.

---

## 12. Вкладка «Хроника» (`ChronicleTab`)

- Три ленты: новости, релизы моделей, заявления/цитаты — каждая сгруппирована по месяцу.
- Срезы: «Всё / Новости / Релизы / Заявления».
- Смысл: показывать накопленную историю, а не только текущий снимок; записи не удаляются при
  обновлениях, поэтому длина ленты растёт.

---

## 13. Данные и ИИ (`DataTab`, `lib/merge.ts`, `lib/prompt.ts`)

### Импорт

- `parseImport(text)` принимает JSON-объект или markdown-обёртку ` ```json … ``` `; известные
  коллекции: `models`, `companies`, `pending`, `hub.*` (news, shrinkflation, freePicks, reviews,
  media, quotes, leaders). Если у записи нет `id` — генерируется slug.
- `buildDiff(db, parsed)` строит список изменений: `new` / `update` / `same`; для update — поля
  (`path`, `from`, `to`, `kind: set|array-add`).
- Пользователь выбирает записи и отдельные поля (по умолчанию — всё новое/изменённое).
- `applyDiff` добавляет новые записи и применяет выбранные изменения; ничего не удаляет;
  `meta.asOf` двигается только вперёд.

### ИИ-промпт

`buildPrompt(db, { scope, task, includeIds, includeFull, today })` собирает промпт:

1. роль («аналитик-исследователь рынка ИИ»), дата, указание искать и открывать первоисточники;
2. задача (свободный текст или дефолт);
3. список включённых разделов (SCOPE_LABEL);
4. правила 1–12;
5. схема `SCHEMA_DOC` и пример `EXAMPLE_JSON`;
6. при `includeIds` — список существующих id (для обновления);
7. при `includeFull` — снапшот текущих данных в JSON;
8. финальная строка «Верни только JSON».

Правила (дословно, из `prompt.ts`):

1. НЕ выдумывай данные. Если значение не найдено — не включай поле (никаких 0 и «n/a»).
2. У каждого объекта стабильный id (kebab-case); для существующих записей — тот же id,
   чтобы обновились только изменённые поля; новые — новый id.
3. Бенчмарки: указывай версию/источник в notes; self-reported и независимые замеры не смешивать молча.
4. Для pending обязательно сигналы с url-источником; `kind`: official / insider / leak / market / rumor;
   `confidence` — оценка 0..1; `expected` — дата релиза, на которую указывает сигнал.
5. Если модель из pending вышла — добавить её в models и в companies[].history,
   а в pending — сигнал о релизе.
6. Отзывы (reviews): краткий парафраз + ПРЯМАЯ ссылка на пост/тред; не придумывать цитаты и ссылки;
   твиты — в формате `https://x.com/<user>/status/<id>` (fixupx-превью строится автоматически).
7. Shrinkflation — только с доказательствами (пост, замер, changelog); status confirmed/reported/disputed.
8. Цитаты (quotes): не выдумывать точные слова; пересказ — `verified: false` с пометкой «по источнику»,
   проверенная формулировка — `verified: true`; для community-цитат — ссылка на конкретный пост/тред.
9. Модальности: для image/video/speech/music — `domain` и при наличии `modalityBenchmarks`
   (arena/index/leaderboard); Elo разных доменов не сравнивать и не включать в текстовый композит.
10. Даты — ISO `YYYY-MM-DD`; цены — USD за 1M токенов; параметры — млрд; контекст — тыс. токенов.
11. Страна — ISO-2; `type: "open"` — только если веса реально опубликованы.
12. Лидеры (`leaders`): имя, роль, компания, страна, фото (Wikimedia Commons) и события с датой;
    для каждого события — url первоисточника и короткий пересказ без выдуманных цитат.

### Прямая правка агента

`buildAgentInstruction()` описывает, какие файлы править (`seedModels.ts`, `seedForecast.ts`,
`seedHub.ts`, `seedLeaders.ts`, `seed.ts`) и предупреждает: если в браузере был импорт,
база берётся из localStorage — нужен «Сбросить к сиду» перед проверкой правок.

---

## 14. Качество данных и метрики

- **Композит** = средний процент от лучшего значения в базе по доступным бенчмаркам ×
  `0.85 + 0.15·min(1, n/4)` (штраф за малое число метрик).
- **blendedPrice** = 3:1 (вход/выход) для текстовых моделей; для медиа — `unitPrice`/`unitLabel`.
- **Откачество** (`sentiment`) — редакционная оценка с `basis` («откуда оценка»).
- **Цитаты**: `verified` отделён от факта наличия ссылки; пересказ не выдаётся за цитату.
- **Обновление**: `meta.asOf` — дата среза; «сегодня» в UI = `max(настоящая дата, asOf)`.

---

## 15. UI-примитивы (`ui.tsx`)

`Card` (заголовок/подзаголовок/правая панель/тело), `Segmented` (включая `full` и `className`),
`DomainBadge`, `TypeBadge`, `Pill` (tone), `Stat`, `ExtLink`, `SourceLink`, `Empty`, `Meter`,
`Modal`, `sentimentColor`, `TYPE_COLOR`. Стили — Tailwind 4 + глобальные классы в `index.css`.

---

## 16. Сборка, запуск, хранение

- `npm install` → `npm run dev` (Vite, порт 5173) → `npm run build` (один `dist/index.html`).
- `npm run build:watch` — пересборка `dist/index.html` на каждое изменение исходников;
  так сборка в проекте всегда соответствует последней версии.
- Данные пользователя: `localStorage` ключи `aird.db.v1` (база) и `aird.desk.v1` (стол сравнения).
- Предпросмотр: сервер должен слушать `0.0.0.0`; `vite.config.ts` содержит `server.allowedHosts: true`
  (иначе preview-хост отбивается 403).

---

## 17. Известные ограничения

- **Внешние медиа.** В песочнице нет выхода в интернет, поэтому в скриншотах изображения и iframe не
  грузятся; в браузере пользователя — загружаются. YouTube-видео встраиваются iframe сразу
  (без автозапуска); при отсутствии связи — остаётся ссылка «открыть на YouTube».
- **YouTube-поисковые ссылки.** Часть медиассылок — `youtube.com/results?search_query=…`;
  такие страницы нельзя встроить (YouTube не отдаёт их в iframe), поэтому показывается кнопка
  перехода. Для встраивания нужны прямые ссылки `watch/embed/youtu.be`.
- **Синтетичность сида.** Датасет собран из публичных обзоров и лидербордов в формате «как будто
  сейчас декабрь 2026»; даты и цифры — часть сида, а не прогноз реального мира. Любые правки —
  через импорт или seed-файлы.
- **Изображения лидеров** — внешние URL; при блокировке показываются инициалы.

---

## 18. Критерии приёмки

- [ ] Все 7 вкладок открываются по hash и рендерятся без ошибок.
- [ ] Таблица сортируется, фильтруется, меняет режим и число колонок; пустой режим корректен.
- [ ] Стол сравнения принимает модели перетаскиванием и строит столбики в обоих режимах.
- [ ] Аналитика показывает страновой разрыв и open↔closed с диапазоном оси.
- [ ] Forecast помечает просрочку с числом дней и учитывает сигналы.
- [ ] AI-Центр содержит все разделы, у каждого элемента — ссылка.
- [ ] «Лидеры»: фото, роль и события с датой и ссылкой; фильтры работают.
- [ ] «Хроника»: месяцы, сортировка, новые записи не затирают старые.
- [ ] Импорт: обновление по id, выбор полей, без удаления; `meta.asOf` только вперёд.
- [ ] Промпт содержит схему, правила и список существующих id.

---

## Приложение A — схема JSON (`SCHEMA_DOC`)

```json
{
  "schemaVersion": 1,
  "meta": { "asOf": "YYYY-MM-DD", "note": "что обновлено", "sources": ["домен1", "домен2"] },

  "models": [{
    "id": "kebab-case-уникальный-id",
    "name": "Claude Fable 5.2",
    "company": "Anthropic",
    "country": "US",
    "releaseDate": "2026-11-09",
    "dateApprox": false,
    "type": "closed",
    "tier": "flagship",
    "params": 2800,
    "activeParams": 104,
    "context": 1000,
    "priceIn": 8, "priceOut": 40,
    "license": "MIT | Proprietary | ...",
    "freeTier": false,
    "isSota": false,
    "modalities": ["text", "image"],
    "benchmarks": {
      "aaIndex": 64.8,
      "gpqa": 94.2, "hle": 70.0, "terminalBench": 65.7,
      "deepswe": 75.5, "osworld": 79.6, "arena": 1759
    },
    "sentiment": { "score": 0-100, "pros": ["..."], "cons": ["..."], "summary": "...", "basis": "откуда оценка" },
    "notes": "важные оговорки (self-reported, API-only и т.д.)",
    "links": [{ "title": "...", "url": "https://...", "source": "домен" }]
  }],

  "companies": [{
    "id": "openai", "name": "OpenAI", "country": "US", "color": "#10b981",
    "history": [{ "name": "GPT-6.3 Astra", "date": "2026-12-11", "sota": true, "major": true, "approx": false }]
  }],

  "pending": [{
    "id": "grok-4-8", "company": "xai", "name": "Grok 4.8",
    "status": "testing",
    "sotaPotential": false,
    "summary": "что известно",
    "signals": [{
      "kind": "official",
      "text": "что именно сказано/найдено",
      "date": "2026-11-17",
      "expected": "2026-12-31",
      "confidence": 0.5,
      "url": "https://...", "source": "домен"
    }]
  }],

  "hub": {
    "news": [{ "id": "n-...", "date": "YYYY-MM-DD", "title": "", "summary": "", "tags": ["релиз"], "importance": 1-5, "url": "https://...", "source": "домен", "models": ["id модели"] }],
    "shrinkflation": [{ "id": "s-...", "model": "название", "kind": "quality|price|limits|benchmark-gap|deprecation|hallucination", "severity": 1-5, "date": "YYYY-MM-DD", "title": "", "summary": "", "status": "confirmed|reported|disputed", "url": "https://...", "source": "домен" }],
    "freePicks": [{ "id": "f-...", "category": "Чат|Код|Локально|Ризонинг", "model": "", "where": "где использовать", "limits": "лимиты", "verdict": "вывод", "rating": 1-5, "url": "https://...", "source": "" }],
    "reviews": [{ "id": "rv-...", "model": "id модели", "platform": "reddit|x|hn|youtube|other", "community": "r/LocalLLaMA | @handle", "mood": "pos|neg|mixed", "text": "краткий парафраз (НЕ выдуманная цитата)", "date": "YYYY-MM-DD", "url": "ПРЯМАЯ ссылка на пост/тред" }],
    "media": [{ "id": "m-...", "type": "x|youtube|image|video|reddit|link", "title": "", "url": "https://x.com/user/status/123", "source": "x.com", "date": "YYYY-MM-DD", "note": "" }],
    "quotes": [{ "id": "q-...", "date": "YYYY-MM-DD", "kind": "official|analyst|community|opinion", "text": "цитата или тезис (не выдумывай точные слова)", "person": "кто сказал/опубликовал", "role": "роль/организация", "company": "компания", "model": "id модели", "context": "контекст", "verified": true, "url": "https://...", "source": "домен" }],
    "leaders": [{
      "id": "l-...", "name": "Имя Фамилия", "company": "OpenAI", "role": "CEO", "country": "US",
      "photo": "https://... (Wikimedia Commons)", "photoCredit": "Wikimedia Commons",
      "bio": "1–2 предложения",
      "events": [{ "id": "l-...-1", "date": "YYYY-MM-DD", "kind": "interview|product|article|statement|post", "title": "заголовок", "summary": "краткий пересказ (без выдуманных цитат)", "url": "https://...", "source": "домен" }]
    }]
  }
}
```

## Приложение B — пример ответа (`EXAMPLE_JSON`, сокращённо)

```json
{
  "schemaVersion": 1,
  "meta": { "asOf": "2026-12-20", "note": "Пример обновления", "sources": ["artificialanalysis.ai"] },
  "models": [{
    "id": "grok-4-8", "name": "Grok 4.8", "company": "xAI", "country": "US",
    "releaseDate": "2026-12-18", "type": "closed", "tier": "flagship",
    "params": 2500, "context": 500, "priceIn": 2, "priceOut": 6,
    "benchmarks": { "aaIndex": 55.3, "terminalBench": 48.0 },
    "notes": "Бенчмарки — по данным xAI (self-reported)",
    "links": [{ "title": "Анонс xAI", "url": "https://x.ai/news", "source": "x.ai" }]
  }],
  "pending": [{
    "id": "grok-4-8", "company": "xai", "name": "Grok 4.8", "status": "confirmed",
    "signals": [{ "kind": "official", "text": "Релиз состоялся", "date": "2026-12-18", "confidence": 1, "url": "https://x.ai/news", "source": "x.ai" }]
  }],
  "hub": {
    "news": [{ "id": "n-grok48", "date": "2026-12-18", "title": "Вышел Grok 4.8", "summary": "…", "tags": ["релиз", "xAI"], "importance": 4, "url": "https://x.ai/news", "source": "x.ai" }],
    "media": [{ "id": "m-grok48-tweet", "type": "x", "title": "Анонс Grok 4.8", "url": "https://x.com/xai/status/1234567890", "source": "x.com" }],
    "quotes": [{ "id": "q-grok48", "date": "2026-12-18", "kind": "official", "text": "…", "person": "xAI", "role": "заявление", "company": "xAI", "verified": true, "url": "https://x.ai/news", "source": "x.ai" }],
    "leaders": [{ "id": "l-sam-altman", "name": "Сэм Альтман", "company": "OpenAI", "role": "CEO", "country": "US", "photo": "https://commons.wikimedia.org/...", "photoCredit": "Wikimedia Commons", "bio": "CEO OpenAI с 2019", "events": [{ "id": "l-altman-1", "date": "2026-12-18", "kind": "product", "title": "Sora 3: доступ через API", "summary": "Пересказ анонса.", "url": "https://www.cloudquell.com/blog/new-ai-models/", "source": "CloudQuell" }] }]
  }
}
```

## Приложение C — диагностика и скриншоты

- Сборка: `npm run build` (один файл `dist/index.html`); `npm run build:watch` — мгновенная
  пересборка после правок.
- Дебаг-скриншоты: headless Chromium (через `@sparticuz/chromium` + `puppeteer-core`) на порту
  5173; сценарии: все вкладки, режимы таблицы, карточки, модалка, длинная страница AI-Центра.
  Артефакты — `screenshots/*.png`. Проверка: отсутствие JS-ошибок, горизонтального переполнения
  и обрезанного текста (визуальная оценка изображений в песочке невозможна — нет сети).
