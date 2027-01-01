/* Учебный контент практикума. Все блоки рендерятся в app.js */
window.COURSE = {
  modules: [
    /* ===================== 1. ОБЗОР ===================== */
    {
      id: "overview",
      title: "Обзор проекта",
      subtitle: "Что мы собираем, из каких частей и что для этого нужно",
      blocks: [
        { type: "text", html:
          "<p class=\"lead\">Этот практикум повторяет путь создания проекта <b>D1 «Научный текст»</b> — браузерного приложения с ассистентом-помощником по написанию научных текстов, — а также его серверного дополнения <b>litellm-gateway</b>: локального шлюза, который приводит запросы к единому OpenAI-совместимому формату.</p>" +
          "<p>Материал рассчитан на новичка: каждый шаг — с командой, которую можно скопировать, и с пояснением, зачем он нужен.</p>" },

        { type: "text", title: "Из чего состоит система", html:
          "<ul class=\"plain\">" +
          "<li><b>D1 «Научный текст»</b> — статическое веб-приложение (HTML/CSS/JS), которое работает в браузере и публикуется на GitHub Pages. Внутри: редактор текста, страница «Ассистент» с настройками, инструкциями и профилем, хранение данных в IndexedDB.</li>" +
          "<li><b>Прокси на хостинге</b> — небольшой серверный скрипт (например, на PHP) по адресу вида <code class=\"inline\">https://текст.ушаковсветло.рф/v1</code>. Он принимает запросы из браузера, проверяет общий код доступа (<code class=\"inline\">client_token</code>) и пересылает запрос дальше.</li>" +
          "<li><b>litellm-gateway</b> — локальный OpenAI-совместимый шлюз (пакет <code class=\"inline\">litellm[proxy]</code>). Он знает ключ провайдера и отдаёт наружу одну модель <code class=\"inline\">support-external</code>.</li>" +
          "<li><b>Провайдер LLM</b> (в нашем случае ProxyAPI) — то, что реально генерирует ответ.</li>" +
          "</ul>" +
          "<p>Ключевая идея: <b>мастер-ключ провайдера никогда не попадает в браузер</b>. Браузер знает только общий код доступа прокси, прокси — адрес шлюза, а шлюз — настоящий ключ.</p>" },

        { type: "text", title: "Что понадобится", html:
          "<ul class=\"plain\">" +
          "<li>Компьютер на Windows (подойдёт и Linux/macOS — команды почти те же).</li>" +
          "<li><b>Python</b> через менеджер <code class=\"inline\">uv</code> — версия 3.14 (подробности в модуле «Окружение»).</li>" +
          "<li><b>Git</b> и аккаунт <b>GitHub</b> — для публикации D1 на GitHub Pages.</li>" +
          "<li><b>Хостинг</b> с поддержкой PHP (например, Reg.ru) и поддомен для прокси.</li>" +
          "<li><b>Ключ API провайдера</b> (ProxyAPI) и его базовый URL.</li>" +
          "</ul>" +
          "<p>Ориентировочное время прохождения: 2–4 часа, если всё делать не спеша.</p>" },

        { type: "warn", title: "Про ключи и пароли", html:
          "<p>Все токены, ключи и пароли в этом практикуме — <b>вымышленные примеры</b>. Никогда не коммитьте <code class=\"inline\">.env</code> в репозиторий, не вставляйте мастер-ключ в код, который уходит в браузер. Если ключ утёк — сразу перевыпустите его у провайдера.</p>" },

        { type: "tip", title: "Как проходить", html:
          "<p>Отмечайте шаги галочкой — прогресс сохраняется в браузере и виден в верхней полосе. Код копируйте кнопкой в правом верхнем углу блока. Во 2-м модуле — интерактивная схема запроса, в 8-м — переключатель провайдеров (облако ↔ локальная модель), в последнем — квиз.</p>" }
      ]
    },

    /* ===================== 2. АРХИТЕКТУРА ===================== */
    {
      id: "architecture",
      title: "Архитектура",
      subtitle: "Как запрос идёт от браузера до провайдера и обратно",
      blocks: [
        { type: "text", html:
          "<p>Прежде чем что-то устанавливать, посмотрите на путь одного запроса. Нажмите «Отправить запрос» — схема подсветит узлы по очереди, а ниже появится журнал с данными на каждом шаге.</p>" },

        { type: "arch" },

        { type: "text", title: "Зачем столько слоёв", html:
          "<ul class=\"plain\">" +
          "<li><b>D1 (браузер)</b> формирует сообщения, системный промпт из инструкций и профиль пользователя. Он не знает ключей провайдера — только адрес прокси и <code class=\"inline\">client_token</code>.</li>" +
          "<li><b>Прокси</b> отсекает лишних (проверяет общий код), ограничивает запрос по длине/времени и подставляет адрес шлюза. Он же — точка входа, которую легко сменить, не переписывая приложение.</li>" +
          "<li><b>Шлюз litellm-gateway</b> хранит мастер-ключ и отдаёт один стабильный идентификатор модели (<code class=\"inline\">support-external</code>). Благодаря этому D1 не зависит от того, какой провайдер выбран сегодня.</li>" +
          "<li><b>Провайдер</b> — модель, которая генерирует текст.</li>" +
          "</ul>" },

        { type: "table", title: "Кто что знает", head: ["Компонент", "Что хранит", "Что видит в запросе"], rows: [
          ["D1 в браузере", "настройки, инструкции, профиль (IndexedDB)", "адрес прокси и client_token"],
          ["Прокси на хостинге", "client_token, адрес шлюза", "тело запроса, заголовок Authorization"],
          ["litellm-gateway", "PROXYAPI_API_KEY, LITELLM_MASTER_KEY", "запрос + мастер-ключ шлюза"],
          ["Провайдер", "ничего из нашего", "наш запрос и ключ провайдера"]
        ] },

        { type: "tip", title: "Почему прокси и шлюз — это разные вещи", html:
          "<p>Прокси живёт на публичном хостинге и доступен из интернета. Шлюз — локально (или на закрытом сервере) и настраивается один раз. Если поменять провайдера или модель, меняется только <code class=\"inline\">config.yaml</code> шлюза — приложение D1 и прокси остаются прежними.</p>" }
      ]
    },

    /* ===================== 3. ОКРУЖЕНИЕ ===================== */
    {
      id: "environment",
      title: "Окружение",
      subtitle: "Python 3.14 через uv, git и аккаунты",
      blocks: [
        { type: "text", html:
          "<p>Шлюз <code class=\"inline\">litellm[proxy]</code> — это Python-пакет. В нашем проекте использовалась версия <b>1.101.0</b>, и она требует Python <b>ниже 3.15</b>. Поэтому окружение создано на <b>Python 3.14.11</b> через менеджер <code class=\"inline\">uv</code>: он скачивает нужный интерпретатор сам и не трогает системный.</p>" },

        { type: "step", id: "env-1", title: "Шаг 1. Установить uv",
          html: "<p>В PowerShell выполните команду установки (она ставит <code class=\"inline\">uv</code> в пользовательскую папку и прописывает путь):</p>",
          code: { label: "PowerShell", lang: "powershell", code: "powershell -ExecutionPolicy ByPass -c \"irm https://astral.sh/uv/install.ps1 | iex\"" } },

        { type: "step", id: "env-2", title: "Шаг 2. Проверить установку",
          html: "<p>Откройте <b>новое</b> окно терминала (чтобы подхватился PATH) и проверьте:</p>",
          code: { label: "Терминал", lang: "shell", code: "uv --version" } },

        { type: "step", id: "env-3", title: "Шаг 3. Установить Python 3.14.11",
          html: "<p>uv скачает нужную версию интерпретатора и сделает её доступной. Список установленных версий проверяется командой ниже.</p>",
          code: { label: "Терминал", lang: "shell", code: "uv python install 3.14.11\nuv python list" } },

        { type: "warn", title: "Почему не 3.15", html:
          "<p>Пакет <code class=\"inline\">litellm[proxy]==1.101.0</code> заявляет ограничение <code class=\"inline\">&lt;3.15</code>. На 3.15 установка либо не пройдёт, либо шлюз упадёт при старте. Если ваш глобальный Python — 3.15, это не проблема: мы всё равно создаём отдельное окружение на 3.14.</p>" },

        { type: "step", id: "env-4", title: "Шаг 4. Установить Git и проверить",
          html: "<p>Git нужен для публикации D1 на GitHub Pages. Скачайте с официального сайта, затем проверьте:</p>",
          code: { label: "Терминал", lang: "shell", code: "git --version" } },

        { type: "step", id: "env-5", title: "Шаг 5. Аккаунты и доступы",
          html:
          "<ul class=\"plain\">" +
          "<li>Аккаунт GitHub (для репозитория D1 и GitHub Pages).</li>" +
          "<li>Хостинг с PHP и поддомен для прокси (например, Reg.ru).</li>" +
          "<li>Личный кабинет провайдера LLM: <b>API-ключ</b> и <b>базовый URL</b> (в нашем примере — ProxyAPI).</li>" +
          "</ul>" },

        { type: "tip", title: "Проверьте себя", html:
          "<p>После этого модуля у вас должно работать: <code class=\"inline\">uv --version</code>, <code class=\"inline\">uv python list</code> (в списке есть 3.14.11), <code class=\"inline\">git --version</code>.</p>" }
      ]
    },

    /* ===================== 4. ПРОЕКТ D1 ===================== */
    {
      id: "d1",
      title: "Проект D1",
      subtitle: "Браузерное приложение «Научный текст»: файлы, ассистент, инструкции, генерация",
      blocks: [
        { type: "text", html:
          "<p><b>D1</b> — обычное статическое приложение: HTML, CSS и JavaScript, без сервера и без сборки. Данные пользователя (настройки, инструкции, профиль) хранятся в браузере в <b>IndexedDB</b>, а генерацию текста выполняет внешний сервис, к которому приложение обращается по HTTP.</p>" },

        { type: "step", id: "d1-1", title: "Шаг 1. Создать папку проекта и файлы",
          html: "<p>Сделайте папку <code class=\"inline\">D1</code> и положите в неё файлы. Пока достаточно пустых — наполним по шагам.</p>",
          code: { label: "PowerShell", lang: "powershell", code: "mkdir D1\ncd D1\nmkdir css, js\nNew-Item index.html -ItemType File" } },

        { type: "tree", title: "Ориентировочная структура D1", items: [
          { name: "index.html", note: "Точка входа: редактор, вкладки «Текст» и «Ассистент»" },
          { name: "css/", note: "Оформление", children: [
            { name: "style.css", note: "Общие стили и тёмная тема" }
          ]},
          { name: "js/", note: "Логика приложения", children: [
            { name: "db.js", note: "Работа с IndexedDB: таблицы settings, instructions, profile" },
            { name: "assistant.js", note: "Страница «Ассистент»: провайдер, инструкции, объём, профиль" },
            { name: "api.js", note: "Запрос к прокси и разбор потокового ответа" },
            { name: "app.js", note: "Связывание интерфейса и логики" }
          ]},
          { name: ".github/workflows/", note: "Публикация на GitHub Pages", children: [
            { name: "pages.yml", note: "Автодеплой при коммите в main" }
          ]}
        ]},

        { type: "step", id: "d1-2", title: "Шаг 2. Каркас страницы с двумя вкладками",
          html: "<p>Минимальный HTML: панель вкладок и два раздела. Ничего лишнего — стили и скрипты подключим позже.</p>",
          code: { label: "index.html", lang: "html", code: `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>D1 — Научный текст</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <nav class="tabs">
    <button data-tab="editor" class="active">Текст</button>
    <button data-tab="assistant">Ассистент</button>
  </nav>

  <section id="editor" class="tab active">
    <textarea id="doc" placeholder="Здесь будет ваш текст"></textarea>
  </section>

  <section id="assistant" class="tab">
    <form id="assistant-form">
      <label>Провайдер
        <select id="provider">
          <option value="proxy">Прокси на хостинге</option>
          <option value="local">Локальный шлюз</option>
        </select>
      </label>
      <label>Адрес API
        <input id="api-url" placeholder="https://текст.ушаковсветло.рф/v1">
      </label>
      <label>Общий код доступа
        <input id="api-token" type="password" placeholder="client_token">
      </label>
      <label>Объём
        <select id="length">
          <option value="1000-1500">1000–1500 слов, 6 абзацев</option>
        </select>
      </label>
      <button type="submit">Сохранить</button>
    </form>
  </section>

  <script type="module" src="js/app.js"></script>
</body>
</html>` } },

        { type: "step", id: "d1-3", title: "Шаг 3. Хранилище на IndexedDB",
          html: "<p>Создайте базу <code class=\"inline\">d1</code> с тремя таблицами: <code class=\"inline\">settings</code> (настройки), <code class=\"inline\">instructions</code> (инструкции ассистента) и <code class=\"inline\">profile</code> (сведения о пользователе). Ключ записи — её <code class=\"inline\">id</code>.</p>",
          code: { label: "js/db.js", lang: "js", code: `const DB_NAME = "d1";
const DB_VERSION = 1;

export function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = () => {
      const db = req.result;
      for (const name of ["settings", "instructions", "profile"]) {
        if (!db.objectStoreNames.contains(name)) {
          db.createObjectStore(name, { keyPath: "id" });
        }
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function getAll(db, store) {
  return new Promise((resolve, reject) => {
    const req = db.transaction(store, "readonly").objectStore(store).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function put(db, store, value) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    tx.objectStore(store).put(value);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}` } },

        { type: "step", id: "d1-4", title: "Шаг 4. Четыре инструкции по умолчанию",
          html: "<p>У инструкции есть <b>область действия</b> (scope): <code class=\"inline\">always</code> — добавляется всегда, <code class=\"inline\">action</code> — для конкретного действия (например, «улучшить абзац»), <code class=\"inline\">section</code> — для конкретного раздела документа. Ниже — четыре шаблона, которые создаются при первом запуске.</p>",
          code: { label: "js/defaults.js", lang: "js", code: `export const DEFAULT_INSTRUCTIONS = [
  {
    id: "instr-style",
    scope: "always",
    title: "Научный стиль",
    text: "Пиши в научном стиле: без разговорных слов и местоимения «я», термины используй точно, каждое утверждение — с опорой на факт или логику."
  },
  {
    id: "instr-structure",
    scope: "always",
    title: "Структура абзацев",
    text: "Один абзац — одна мысль. Начинай абзац с тезиса, заканчивай выводом или переходом к следующему."
  },
  {
    id: "instr-action",
    scope: "action",
    title: "Действие «Улучшить»",
    text: "При улучшении абзаца сохрани смысл и объём, исправь ошибки, убери повторы, добавь связки между предложениями."
  },
  {
    id: "instr-section",
    scope: "section",
    title: "Раздел «Введение»",
    text: "Во введении укажи актуальность темы, цель работы и краткую постановку задачи. Не более двух абзацев."
  }
];` } },

        { type: "step", id: "d1-5", title: "Шаг 5. Сборка запроса: инструкции + профиль + объём",
          html: "<p>Перед отправкой приложение собирает <b>системный промпт</b> из инструкций, подходящих по области действия, и сведений профиля. Объём задаётся явно — в нашем случае <b>1000–1500 слов, 6 абзацев</b>.</p>",
          code: { label: "js/prompt.js", lang: "js", code: `export function buildSystemPrompt(instructions, profile, action, section) {
  const active = instructions.filter(
    (i) => i.scope === "always" || i.scope === action || i.scope === section
  );

  const parts = [
    "Ты — ассистент по научным текстам.",
    profile ? \`Профиль автора: \${profile}\` : "",
    "Объём ответа: 1000–1500 слов, 6 абзацев.",
    ...active.map((i) => \`\${i.title}: \${i.text}\`)
  ].filter(Boolean);

  return parts.join("\\n\\n");
}` } },

        { type: "step", id: "d1-6", title: "Шаг 6. Отправка запроса и потоковый ответ",
          html: "<p>Запрос уходит в OpenAI-совместимом формате <code class=\"inline\">POST /chat/completions</code>. Если указать <code class=\"inline\">\"stream\": true</code>, ответ придёт кусочками, и текст появится в редакторе постепенно.</p>",
          code: { label: "js/api.js", lang: "js", code: `export async function generate({ url, token, model, system, user, onChunk }) {
  const res = await fetch(url + "/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + token
    },
    body: JSON.stringify({
      model,
      stream: true,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user }
      ]
    })
  });

  if (!res.ok) throw new Error("HTTP " + res.status + ": " + await res.text());

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    for (const line of buffer.split("\\n")) {
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (data === "[DONE]") return;
      try {
        const delta = JSON.parse(data).choices[0].delta.content;
        if (delta) onChunk(delta);
      } catch (e) { /* неполная строка — придёт в следующем куске */ }
    }
    buffer = buffer.slice(buffer.lastIndexOf("\\n") + 1);
  }
}` } },

        { type: "tip", title: "Проверьте себя", html:
          "<p>Откройте <code class=\"inline\">index.html</code> через локальный сервер (<code class=\"inline\">python -m http.server 8080</code>) — модули <code class=\"inline\">type=\"module\"</code> не работают с файловой системы напрямую. Вкладки переключаются, настройки сохраняются в IndexedDB (видны во вкладке Application → IndexedDB в инструментах разработчика).</p>" }
      ]
    },

    /* ===================== 5. ШЛЮЗ litellm-gateway ===================== */
    {
      id: "gateway",
      title: "Шлюз litellm-gateway",
      subtitle: "Локальный OpenAI-совместимый шлюз: окружение, .env, config.yaml, запуск и проверка",
      blocks: [
        { type: "text", html:
          "<p><b>litellm-gateway</b> — отдельный проект (не внутри D1). Это Python-пакет <code class=\"inline\">litellm[proxy]</code> с одним конфигом: он хранит ключ провайдера и отдаёт наружу одну модель с понятным именем <code class=\"inline\">support-external</code>.</p>" },

        { type: "step", id: "gw-1", title: "Шаг 1. Создать папку проекта и виртуальное окружение",
          html: "<p>Окружение создаём строго на Python 3.14.11 — uv скачает его при необходимости.</p>",
          code: { label: "Терминал", lang: "shell", code: "mkdir litellm-gateway\ncd litellm-gateway\nuv venv --python 3.14.11" } },

        { type: "step", id: "gw-2", title: "Шаг 2. Установить litellm[proxy] нужной версии",
          html: "<p>Версия закреплена, чтобы шлюз не сломался после обновления пакета.</p>",
          code: { label: "Терминал", lang: "shell", code: "uv pip install \"litellm[proxy]==1.101.0\"" } },

        { type: "step", id: "gw-3", title: "Шаг 3. Создать .env с ключами",
          html: "<p>Файл <code class=\"inline\">.env</code> лежит рядом с <code class=\"inline\">config.yaml</code> и <b>никогда не коммитится</b>. Добавьте его в <code class=\"inline\">.gitignore</code>.</p>",
          code: { label: ".env", lang: "ini", code: `PROXYAPI_API_KEY=sk-ваш-настоящий-ключ
PROXYAPI_BASE_URL=https://api.proxyapi.ru/openai/v1
LITELLM_MASTER_KEY=sk-локальный-мастер-ключ` } },

        { type: "step", id: "gw-4", title: "Шаг 4. Написать config.yaml",
          html: "<p>В <code class=\"inline\">model_list</code> одно имя модели — <code class=\"inline\">support-external</code> — и параметры провайдера. Ключ и адрес берутся из переменных окружения. В <code class=\"inline\">general_settings</code> задан мастер-ключ шлюза, в <code class=\"inline\">litellm_settings</code> отключены повторы.</p>",
          code: { label: "config.yaml", lang: "yaml", code: `model_list:
  - model_name: support-external
    litellm_params:
      model: openai/openai/gpt-6-luna
      api_key: os.environ/PROXYAPI_API_KEY
      api_base: os.environ/PROXYAPI_BASE_URL

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY

litellm_settings:
  num_retries: 0` } },

        { type: "text", title: "Что означают поля", html:
          "<div class=\"table-wrap\"><table>" +
          "<tr><th>Поле</th><th>Смысл</th></tr>" +
          "<tr><td><code class=\"inline\">model_name</code></td><td>Имя, которое видит клиент (D1). Его и указывайте в запросах.</td></tr>" +
          "<tr><td><code class=\"inline\">litellm_params.model</code></td><td>Провайдер и настоящая модель: <code class=\"inline\">openai/</code> — тип провайдера, остальное — имя модели у него.</td></tr>" +
          "<tr><td><code class=\"inline\">os.environ/...</code></td><td>Подстановка значения из переменной окружения.</td></tr>" +
          "<tr><td><code class=\"inline\">master_key</code></td><td>Ключ, которым клиент авторизуется в шлюзе (заголовок <code class=\"inline\">Authorization: Bearer ...</code>).</td></tr>" +
          "<tr><td><code class=\"inline\">num_retries: 0</code></td><td>Без автоматических повторов — ошибка видна сразу, а не после долгого ожидания.</td></tr>" +
          "</table></div>" },

        { type: "step", id: "gw-5", title: "Шаг 5. Запустить шлюз",
          html: "<p>Обязательно с <code class=\"inline\">PYTHONUTF8=1</code>: без него баннер LiteLLM падает с <code class=\"inline\">UnicodeEncodeError</code> в консоли Windows (кодировка cp1251).</p>",
          code: { label: "PowerShell", lang: "powershell", code: `$env:PYTHONUTF8 = "1"
.venv\\Scripts\\litellm.exe --config config.yaml --port 4000` } },

        { type: "step", id: "gw-6", title: "Шаг 6. Проверить список моделей",
          html: "<p>В другом окне терминала запросите <code class=\"inline\">/models</code> с мастер-ключом. Ответ <b>200</b> и <code class=\"inline\">support-external</code> в списке — шлюз работает.</p>",
          code: { label: "Терминал", lang: "shell", code: "curl http://localhost:4000/models -H \"Authorization: Bearer sk-локальный-мастер-ключ\"" } },

        { type: "step", id: "gw-7", title: "Шаг 7. Проверить генерацию",
          html: "<p>Теперь настоящий запрос к чату. Если пришёл текст — связка «шлюз → провайдер» настроена.</p>",
          code: { label: "Терминал", lang: "shell", code: `curl http://localhost:4000/v1/chat/completions ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer sk-локальный-мастер-ключ" ^
  -d "{\\"model\\":\\"support-external\\",\\"messages\\":[{\\"role\\":\\"user\\",\\"content\\":\\"Привет!\\"}]}"` } },

        { type: "warn", title: "Без ключа /models отдаёт 500", html:
          "<p>В этой версии LiteLLM запрос без заголовка <code class=\"inline\">Authorization</code> приводит к ошибке <b>500</b> (падение на отсутствующем модуле prisma), а не к аккуратному 401. Это не поломка вашей настройки: просто всегда передавайте мастер-ключ. С ключом <code class=\"inline\">/models</code> отвечает 200.</p>" },

        { type: "tip", title: "Проверьте себя", html:
          "<p>Шлюз слушает порт 4000. <code class=\"inline\">/models</code> с ключом — 200, <code class=\"inline\">/v1/chat/completions</code> — текст ответа. Файл <code class=\"inline\">.env</code> не попал в git.</p>" }
      ]
    },

    /* ===================== 6. ПРОКСИ НА ХОСТИНГЕ ===================== */
    {
      id: "proxy",
      title: "Прокси на хостинге",
      subtitle: "Публичная точка входа: поддомен, общий код доступа, лимиты и пересылка к шлюзу",
      blocks: [
        { type: "text", html:
          "<p>Браузер не может обратиться к <code class=\"inline\">localhost</code> вашего компьютера, а мастер-ключ шлюза отдавать в браузер нельзя. Поэтому между D1 и шлюзом стоит маленький прокси на хостинге. В проекте он доступен по адресу <code class=\"inline\">https://текст.ушаковсветло.рф/v1</code>.</p>" },

        { type: "step", id: "px-1", title: "Шаг 1. Поддомен и папка",
          html:
          "<ul class=\"plain\">" +
          "<li>В панели хостинга создайте поддомен, например <code class=\"inline\">текст.ушаковсветло.рф</code>.</li>" +
          "<li>Включите для него PHP и HTTPS (бесплатный сертификат Let's Encrypt).</li>" +
          "<li>Создайте в корне поддомена папку <code class=\"inline\">v1</code> — она будет играть роль префикса <code class=\"inline\">/v1</code> в адресе API.</li>" +
          "</ul>" },

        { type: "step", id: "px-2", title: "Шаг 2. Файл прокси",
          html: "<p>Скрипт проверяет общий код доступа, ограничивает размер запроса и пересылает его на шлюз. Адрес шлюза и код доступа хранятся в переменных в начале файла — в учебном примере они заданы константами, в реальном проекте лучше вынести их в файл вне веб-корня.</p>",
          code: { label: "v1/index.php", lang: "php", code: `<?php
declare(strict_types=1);

const CLIENT_TOKEN = "proxy-2026-ok";          // общий код доступа из D1
const GATEWAY_URL  = "http://127.0.0.1:4000";  // адрес шлюза
const MAX_BODY     = 200000;                   // лимит размера запроса, байт
const TIMEOUT      = 180;                      // секунд на ответ

header("Content-Type: application/json; charset=utf-8");

$auth = $_SERVER["HTTP_AUTHORIZATION"] ?? "";
if ($auth !== "Bearer " . CLIENT_TOKEN) {
  http_response_code(401);
  echo json_encode(["error" => "unauthorized"]);
  exit;
}

$body = file_get_contents("php://input");
if (strlen($body) > MAX_BODY) {
  http_response_code(413);
  echo json_encode(["error" => "request too large"]);
  exit;
}

$ch = curl_init(GATEWAY_URL . $_SERVER["REQUEST_URI"]);
curl_setopt_array($ch, [
  CURLOPT_POST           => true,
  CURLOPT_POSTFIELDS     => $body,
  CURLOPT_HTTPHEADER     => [
    "Content-Type: application/json",
    "Authorization: Bearer " . getenv("LITELLM_MASTER_KEY")
  ],
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_TIMEOUT        => TIMEOUT,
]);

$response = curl_exec($ch);
$status   = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

http_response_code($status ?: 502);
echo $response !== false ? $response : json_encode(["error" => "gateway unavailable"]);` } },

        { type: "step", id: "px-3", title: "Шаг 3. Разрешить запросы из браузера (CORS)",
          html: "<p>D1 открыт на другом домене (GitHub Pages), поэтому прокси должен разрешить кросс-доменные запросы и ответить на предварительный <code class=\"inline\">OPTIONS</code>.</p>",
          code: { label: "v1/.htaccess", lang: "apache", code: `Header set Access-Control-Allow-Origin "https://vlad19527352.github.io"
Header set Access-Control-Allow-Headers "Content-Type, Authorization"
Header set Access-Control-Allow-Methods "POST, GET, OPTIONS"

RewriteEngine On
RewriteCond %{REQUEST_METHOD} OPTIONS
RewriteRule ^(.*)$ - [R=204,L]` } },

        { type: "step", id: "px-4", title: "Шаг 4. Лимиты и параметры запроса",
          html:
          "<p>Прокси дополнительно ограничивает генерацию, чтобы один запрос не съел весь бюджет:</p>" +
          "<ul class=\"plain\">" +
          "<li><code class=\"inline\">effort: low</code> — невысокое «усилие» модели, быстрее и дешевле;</li>" +
          "<li><code class=\"inline\">max_steps: 8</code> — предел шагов обработки;</li>" +
          "<li><code class=\"inline\">timeout: 180</code> — не дольше 180 секунд.</li>" +
          "</ul>" +
          "<p>Эти значения можно задавать в теле запроса при пересылке или хранить рядом с настройками прокси.</p>",
          code: { label: "фрагмент пересылки", lang: "php", code: `$payload = json_decode($body, true) ?: [];
$payload["effort"]    = $payload["effort"]    ?? "low";
$payload["max_steps"] = $payload["max_steps"] ?? 8;
$payload["timeout"]   = $payload["timeout"]   ?? 180;
$body = json_encode($payload);` } },

        { type: "step", id: "px-5", title: "Шаг 5. Проверить прокси из терминала",
          html: "<p>Отправьте тестовый запрос так же, как это сделает D1: с общим кодом доступа в заголовке.</p>",
          code: { label: "Терминал", lang: "shell", code: `curl https://текст.ушаковсветло.рф/v1/chat/completions ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer proxy-2026-ok" ^
  -d "{\\"model\\":\\"support-external\\",\\"messages\\":[{\\"role\\":\\"user\\",\\"content\\":\\"Проверка прокси\\"}]}"` } },

        { type: "danger", title: "Общий код — не секрет на века", html:
          "<p><code class=\"inline\">client_token</code> виден в браузере, поэтому он защищает только от случайных запросов. Настоящая защита — мастер-ключ шлюза, который в браузер не попадает. Периодически меняйте общий код и следите за журналом запросов прокси.</p>" }
      ]
    },

    /* ===================== 7. СВЯЗКА D1 ↔ ШЛЮЗ ===================== */
    {
      id: "link",
      title: "Связка D1 ↔ шлюз",
      subtitle: "Настройки в приложении, формат запроса, поток и обработка ошибок",
      blocks: [
        { type: "text", html:
          "<p>Когда шлюз запущен и прокси отвечает, остаётся настроить D1. В приложении есть страница «Ассистент»: там выбирается провайдер (прокси на хостинге или локальный шлюз), адрес API, общий код доступа и объём ответа.</p>" },

        { type: "step", id: "lk-1", title: "Шаг 1. Два профиля подключения",
          html: "<p>Удобно держать две записи в таблице <code class=\"inline\">settings</code>: публичную (через прокси) и локальную (напрямую к шлюзу при разработке).</p>",
          code: { label: "js/settings.js", lang: "js", code: `export const CONNECTIONS = {
  proxy: {
    url: "https://текст.ушаковсветло.рф/v1",
    token: "proxy-2026-ok",
    model: "support-external"
  },
  local: {
    url: "http://localhost:4000/v1",
    token: "sk-локальный-мастер-ключ",
    model: "support-external"
  }
};` } },

        { type: "step", id: "lk-2", title: "Шаг 2. Формат запроса и ответа",
          html: "<p>Оба варианта используют один и тот же OpenAI-совместимый контракт — поэтому переключение провайдера не меняет код приложения.</p>",
          code: { label: "JSON запроса", lang: "json", code: `{
  "model": "support-external",
  "stream": true,
  "messages": [
    { "role": "system", "content": "Ты — ассистент по научным текстам..." },
    { "role": "user",   "content": "Улучши второй абзац..." }
  ]
}` } },

        { type: "step", id: "lk-3", title: "Шаг 3. Понятные сообщения об ошибках",
          html: "<p>Ошибки нужно разбирать по коду, иначе пользователь увидит пустое поле и не поймёт, что случилось.</p>",
          code: { label: "js/errors.js", lang: "js", code: `export function describeError(status) {
  switch (status) {
    case 401: return "Неверный код доступа. Проверьте client_token в настройках.";
    case 403: return "Доступ запрещён. Проверьте разрешённый домен в CORS.";
    case 404: return "Адрес API не найден. Проверьте путь /v1.";
    case 413: return "Запрос слишком большой — сократите текст.";
    case 429: return "Слишком много запросов. Подождите минуту.";
    case 500:
    case 502: return "Шлюз или провайдер недоступен. Попробуйте позже.";
    default:  return "Ошибка запроса: HTTP " + status;
  }
}` } },

        { type: "step", id: "lk-4", title: "Шаг 4. Собираем генерацию в редакторе",
          html: "<p>Обработчик кнопки «Сгенерировать»: берём настройки, собираем промпт, вызываем API и дописываем кусочки текста в редактор.</p>",
          code: { label: "js/editor.js", lang: "js", code: `import { buildSystemPrompt } from "./prompt.js";
import { generate } from "./api.js";
import { describeError } from "./errors.js";

export async function runAssistant({ settings, instructions, profile, action, section, userText, editor }) {
  const system = buildSystemPrompt(instructions, profile, action, section);

  try {
    await generate({
      url: settings.url,
      token: settings.token,
      model: settings.model,
      system,
      user: userText,
      onChunk: (delta) => { editor.value += delta; }
    });
  } catch (err) {
    const code = Number(String(err.message).match(/HTTP (\\d+)/)?.[1]);
    alert(code ? describeError(code) : "Нет связи с сервером. Проверьте адрес API.");
  }
}` } },

        { type: "table", title: "Быстрая диагностика", head: ["Симптом", "Где искать", "Что сделать"], rows: [
          ["В браузере ошибка CORS", "вкладка Network, красный запрос", "проверить Access-Control-Allow-Origin и OPTIONS в .htaccess"],
          ["401 от прокси", "ответ прокси", "сверить client_token в D1 и в index.php"],
          ["502/504", "прокси не достучался до шлюза", "проверить, что шлюз запущен и адрес GATEWAY_URL верный"],
          ["500 от шлюза", "журнал litellm", "передан ли мастер-ключ в Authorization"],
          ["Пустой ответ", "вкладка Network → Response", "проверить имя модели support-external и ключ провайдера"]
        ] }
      ]
    },

    /* ===================== 8. СМЕНА ПРОВАЙДЕРА ===================== */
    {
      id: "switch",
      title: "Смена провайдера",
      subtitle: "Perplexity (облако) ↔ локальная модель на компьютере: что меняется в запросе",
      blocks: [
        { type: "text", html:
          "<p>D1, прокси и шлюз общаются по одному и тому же OpenAI-совместимому контракту: <code class=\"inline\">POST /chat/completions</code> с <code class=\"inline\">model</code>, <code class=\"inline\">messages</code> и заголовком <code class=\"inline\">Authorization</code>. Поэтому при смене провайдера <b>код приложения не меняется</b> — меняется только то, что делает шлюз на последнем шаге. Переключите вариант ниже и сравните.</p>" },

        { type: "provider-switch", variants: [
          {
            id: "cloud",
            label: "Perplexity (облако)",
            path: ["D1 в браузере", "Прокси", "Шлюз :4000", "api.perplexity.ai"],
            note: "Запрос уходит в интернет по HTTPS. Ключ Perplexity хранит только шлюз (в .env), в браузер он не попадает.",
            rows: [
              ["Адрес API", "https://api.perplexity.ai/chat/completions"],
              ["Авторизация", "Authorization: Bearer pplx-… (ключ в .env шлюза)"],
              ["Модель", "sonar / sonar-pro"],
              ["Транспорт", "HTTPS, нужен интернет"],
              ["Приватность", "текст запроса уходит на сервер провайдера"],
              ["Скорость и цена", "платно за токены, скорость зависит от сети"],
              ["Особенность ответа", "кроме текста приходят citations — ссылки на источники"]
            ],
            request: { label: "Запрос к провайдеру (его делает шлюз)", lang: "http", code: `POST https://api.perplexity.ai/chat/completions HTTP/1.1
Authorization: Bearer pplx-ваш-ключ
Content-Type: application/json

{
  "model": "sonar",
  "messages": [
    { "role": "system", "content": "Ты — ассистент по научным текстам..." },
    { "role": "user",   "content": "Улучши второй абзац..." }
  ],
  "stream": true
}` },
            config: { label: "config.yaml шлюза", lang: "yaml", code: `model_list:
  - model_name: support-external
    litellm_params:
      model: perplexity/sonar
      api_key: os.environ/PERPLEXITY_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY

litellm_settings:
  num_retries: 0` },
            commands: { label: "Проверка через шлюз", lang: "shell", code: `curl http://localhost:4000/v1/chat/completions ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer sk-локальный-мастер-ключ" ^
  -d "{\\"model\\":\\"support-external\\",\\"messages\\":[{\\"role\\":\\"user\\",\\"content\\":\\"Привет!\\"}]}"` }
          },
          {
            id: "local",
            label: "Локальная модель (Ollama)",
            path: ["D1 в браузере", "Прокси", "Шлюз :4000", "Ollama :11434 на этом ПК"],
            note: "Запрос никуда не уходит из компьютера: шлюз обращается к Ollama по петле localhost. Ключ не нужен, интернет не нужен.",
            rows: [
              ["Адрес API", "http://localhost:11434/v1/chat/completions"],
              ["Авторизация", "не нужна; в заголовок ставят любую строку (например, ollama)"],
              ["Модель", "скачанная локально, например qwen2.5:7b"],
              ["Транспорт", "HTTP на localhost, интернет не нужен"],
              ["Приватность", "текст остаётся на компьютере"],
              ["Скорость и цена", "бесплатно, скорость зависит от вашего CPU/GPU"],
              ["Особенность ответа", "обычный текст, без citations; качество зависит от модели"]
            ],
            request: { label: "Запрос к провайдеру (его делает шлюз)", lang: "http", code: `POST http://localhost:11434/v1/chat/completions HTTP/1.1
Authorization: Bearer ollama
Content-Type: application/json

{
  "model": "qwen2.5:7b",
  "messages": [
    { "role": "system", "content": "Ты — ассистент по научным текстам..." },
    { "role": "user",   "content": "Улучши второй абзац..." }
  ],
  "stream": true
}` },
            config: { label: "config.yaml шлюза", lang: "yaml", code: `model_list:
  - model_name: support-external
    litellm_params:
      model: ollama/qwen2.5:7b
      api_base: http://localhost:11434/v1
      api_key: ollama

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY

litellm_settings:
  num_retries: 0` },
            commands: { label: "Подготовка Ollama на компьютере", lang: "shell", code: `ollama pull qwen2.5:7b
ollama serve

# проверка, что локальный OpenAI-совместимый эндпоинт жив:
curl http://localhost:11434/v1/models

# если D1 открыт по HTTPS и обращается к localhost напрямую (без прокси),
# разрешите домен в CORS Ollama:
set OLLAMA_ORIGINS=https://vlad19527352.github.io
ollama serve` }
          }
        ] },

        { type: "text", title: "Что меняется, а что нет", html:
          "<ul class=\"plain\">" +
          "<li><b>Не меняется:</b> код D1, прокси, имя модели <code class=\"inline\">support-external</code>, формат запроса и разбор потока <code class=\"inline\">data: {...}</code>.</li>" +
          "<li><b>Меняется только config.yaml шлюза:</b> блок <code class=\"inline\">litellm_params</code> — провайдер (<code class=\"inline\">perplexity/</code> ↔ <code class=\"inline\">ollama/</code>), имя модели, адрес <code class=\"inline\">api_base</code> и ключ.</li>" +
          "<li><b>Меняется сеть:</b> облако — HTTPS в интернет и ключ провайдера; локальная модель — HTTP на <code class=\"inline\">localhost</code> без ключа и без интернета.</li>" +
          "<li><b>Меняется приватность и цена:</b> облако — платно, текст уходит провайдеру; локально — бесплатно, текст остаётся на компьютере.</li>" +
          "</ul>" },

        { type: "warn", title: "Локальный вариант: два подводных камня", html:
          "<p><b>1. CORS.</b> Если браузер обращается к Ollama напрямую (без прокси), Ollama должна разрешить origin вашего сайта — переменная <code class=\"inline\">OLLAMA_ORIGINS</code>. <b>2. HTTPS → localhost.</b> Страница на GitHub Pages открыта по HTTPS; современные браузеры считают <code class=\"inline\">localhost</code> доверенным и обычно разрешают запрос, но если браузер блокирует — откройте D1 локально по <code class=\"inline\">http://localhost:8080</code>.</p>" },

        { type: "step", id: "sw-1", title: "Шаг. Переключить шлюз на другого провайдера",
          html: "<p>Поменяйте <code class=\"inline\">litellm_params</code> в <code class=\"inline\">config.yaml</code>, перезапустите шлюз с <code class=\"inline\">PYTHONUTF8=1</code> и проверьте <code class=\"inline\">/models</code>. D1 и прокси при этом не трогаем: для них по-прежнему существует одна модель <code class=\"inline\">support-external</code>.</p>",
          code: { label: "PowerShell", lang: "powershell", code: `$env:PYTHONUTF8 = "1"
.venv\\Scripts\\litellm.exe --config config.yaml --port 4000` } },

        { type: "tip", title: "Проверьте себя", html:
          "<p>Сформулируйте вслух: что изменится в D1, если завтра вместо Perplexity подключить локальную модель? Правильный ответ — <b>ничего</b>: меняется только <code class=\"inline\">config.yaml</code> шлюза.</p>" }
      ]
    },

    /* ===================== 9. ПУБЛИКАЦИЯ ===================== */
    {
      id: "deploy",
      title: "Публикация",
      subtitle: "GitHub Pages для D1 и обновление шлюза",
      blocks: [
        { type: "text", html:
          "<p>D1 — статическое приложение, поэтому его публикация сводится к коммиту в репозиторий и включению GitHub Pages. В проекте адрес — <code class=\"inline\">https://vlad19527352.github.io/D1/</code>.</p>" },

        { type: "step", id: "dp-1", title: "Шаг 1. Инициализировать репозиторий и сделать первый коммит",
          html: "<p>В папке D1:</p>",
          code: { label: "Терминал", lang: "shell", code: "git init\ngit add .\ngit commit -m \"D1: каркас приложения\"\ngit branch -M main\ngit remote add origin https://github.com/vlad19527352/D1.git\ngit push -u origin main" } },

        { type: "step", id: "dp-2", title: "Шаг 2. Включить GitHub Pages",
          html:
          "<ul class=\"plain\">" +
          "<li>В репозитории откройте <b>Settings → Pages</b>.</li>" +
          "<li>Source выберите <b>GitHub Actions</b>.</li>" +
          "<li>Если хотите публиковать вручную — выберите ветку <code class=\"inline\">main</code> и папку <code class=\"inline\">/ (root)</code>.</li>" +
          "</ul>" },

        { type: "step", id: "dp-3", title: "Шаг 3. Автодеплой через GitHub Actions",
          html: "<p>Файл ниже публикует сайт при каждом коммите в <code class=\"inline\">main</code>.</p>",
          code: { label: ".github/workflows/pages.yml", lang: "yaml", code: `name: Deploy D1 to Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: .
      - id: deployment
        uses: actions/deploy-pages@v4` } },

        { type: "step", id: "dp-4", title: "Шаг 4. Проверить публикацию",
          html: "<p>После успешного запуска workflow (вкладка Actions) сайт будет доступен по адресу <code class=\"inline\">https://vlad19527352.github.io/D1/</code>. Откройте его и проверьте вкладки и сохранение настроек.</p>" },

        { type: "step", id: "dp-5", title: "Шаг 5. Обновление шлюза",
          html: "<p>Шлюз на GitHub не публикуется. Чтобы обновить его на сервере: подтяните изменения (или скопируйте файлы), перезапустите процесс с <code class=\"inline\">PYTHONUTF8=1</code> и снова проверьте <code class=\"inline\">/models</code>.</p>",
          code: { label: "PowerShell", lang: "powershell", code: `$env:PYTHONUTF8 = "1"
.venv\\Scripts\\litellm.exe --config config.yaml --port 4000` } },

        { type: "warn", title: "Никаких секретов в репозитории", html:
          "<p>Перед первым <code class=\"inline\">git push</code> убедитесь, что в <code class=\"inline\">.gitignore</code> есть <code class=\"inline\">.env</code>, а в коде D1 нет мастер-ключа. Если секрет уже попал в историю — перевыпустите ключ.</p>" }
      ]
    },

    /* ===================== 10. ОШИБКИ ===================== */
    {
      id: "troubles",
      title: "Типичные ошибки",
      subtitle: "Что ломается чаще всего и как это чинить",
      blocks: [
        { type: "table", title: "Сводка", head: ["Ошибка", "Причина", "Решение"], rows: [
          ["UnicodeEncodeError в консоли Windows", "консоль в кодировке cp1251, баннер LiteLLM не помещается", "запускать с PYTHONUTF8=1"],
          ["Установка litellm не проходит на Python 3.15", "пакет требует Python < 3.15", "создать окружение на 3.14.11 через uv venv --python 3.14.11"],
          ["/models без ключа отдаёт 500", "в этой версии LiteLLM падает на отсутствующем модуле prisma", "всегда передавать Authorization: Bearer <мастер-ключ>"],
          ["401 от прокси", "не совпал client_token", "сверить значение в D1 и в index.php"],
          ["CORS-ошибка в браузере", "нет заголовков или ответа на OPTIONS", "проверить .htaccess и разрешённый Origin"],
          ["502/504 от прокси", "шлюз не запущен или адрес неверный", "проверить GATEWAY_URL и что порт 4000 слушается"],
          ["404 на /v1/chat/completions", "неверный путь или модель", "проверить префикс /v1 и имя support-external"]
        ] },

        { type: "step", id: "tr-1", title: "Проверка 1. Шлюз отвечает локально?",
          html: "<p>Если не работает через прокси — сначала убедитесь, что шлюз жив сам по себе.</p>",
          code: { label: "Терминал", lang: "shell", code: "curl http://localhost:4000/models -H \"Authorization: Bearer sk-локальный-мастер-ключ\"" } },

        { type: "step", id: "tr-2", title: "Проверка 2. Прокси достучался до шлюза?",
          html: "<p>Смотрите журнал ошибок PHP на хостинге: там будет видно, дошёл ли запрос до шлюза и что вернул curl.</p>" },

        { type: "step", id: "tr-3", title: "Проверка 3. D1 отправляет правильный запрос?",
          html: "<p>Откройте инструменты разработчика → вкладка <b>Network</b>, найдите запрос к <code class=\"inline\">/chat/completions</code> и проверьте заголовок Authorization, тело и код ответа.</p>" }
      ]
    },

    /* ===================== 11. ИТОГ ===================== */
    {
      id: "finish",
      title: "Итог и квиз",
      subtitle: "Сводка прогресса и самопроверка",
      blocks: [
        { type: "summary" },

        { type: "text", title: "Чек-лист готовности", html:
          "<ul class=\"plain\">" +
          "<li>Окружение: <code class=\"inline\">uv</code>, Python 3.14.11, git.</li>" +
          "<li>D1: вкладки, IndexedDB с тремя таблицами, 4 инструкции, сборка промпта, потоковый ответ.</li>" +
          "<li>Шлюз: <code class=\"inline\">.env</code>, <code class=\"inline\">config.yaml</code>, запуск с <code class=\"inline\">PYTHONUTF8=1</code>, <code class=\"inline\">/models</code> отвечает 200.</li>" +
          "<li>Прокси: поддомен, PHP-скрипт с проверкой кода, CORS, лимиты, проверка через curl.</li>" +
          "<li>Связка: D1 получает потоковый текст через прокси.</li>" +
          "<li>Публикация: GitHub Pages открывается по адресу репозитория.</li>" +
          "</ul>" },

        { type: "quiz", title: "Квиз: проверьте себя", questions: [
          { q: "Зачем нужен прокси на хостинге между D1 и шлюзом?",
            options: [
              "Чтобы хранить мастер-ключ провайдера в браузере",
              "Чтобы дать браузеру публичную точку входа и не отдавать ему мастер-ключ",
              "Чтобы ускорить генерацию текста"
            ],
            answer: 1,
            explain: "Прокси — публичная точка входа с общим кодом доступа; настоящий ключ остаётся на шлюзе и в браузер не попадает." },
          { q: "Какой Python нужен для litellm[proxy]==1.101.0?",
            options: ["Любой, начиная с 3.10", "Строго 3.15", "Ниже 3.15, в проекте — 3.14.11"],
            answer: 2,
            explain: "Пакет требует Python < 3.15, поэтому окружение создано на 3.14.11 через uv." },
          { q: "Почему шлюз запускают с PYTHONUTF8=1?",
            options: [
              "Иначе баннер LiteLLM падает с UnicodeEncodeError в консоли Windows (cp1251)",
              "Чтобы ускорить ответы модели",
              "Чтобы включить потоковый вывод"
            ],
            answer: 0,
            explain: "Без этой переменной вывод в cp1251 ломается на символах баннера." },
          { q: "Что произойдёт при запросе /models без заголовка Authorization?",
            options: ["Всегда 401", "Ответ 500 — в этой версии падение на модуле prisma", "Пустой список моделей"],
            answer: 1,
            explain: "Это особенность версии: без ключа /models отдаёт 500, с ключом — 200." },
          { q: "Где хранятся инструкции ассистента в D1?",
            options: ["В localStorage", "В IndexedDB, таблица instructions", "В файле config.yaml"],
            answer: 1,
            explain: "D1 хранит инструкции (со scope always/action/section), настройки и профиль в IndexedDB." },
          { q: "Каким именем модели пользуется D1 в запросе?",
            options: ["openai/openai/gpt-6-luna", "support-external", "gpt-6-luna"],
            answer: 1,
            explain: "Клиент видит имя model_name из config.yaml — support-external; настоящее имя провайдера скрыто внутри шлюза." }
        ] }
      ]
    }
  ]
};
