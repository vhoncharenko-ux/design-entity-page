/* Plan layer for the change tree: what is still missing and what is planned. Written on 18.12.2026, revised on 23.12.2026.
   Kept apart from data.js (the weekly facts) so that either file can be replaced on its own; index.html merges this into the tree.
   side:   open decisions; a list under the tree, never a branch.
   add:    planned nodes; `under` = id of the parent in data.js (or in this file). Every planned node gets status "plan".
   states: planned states for nodes that already exist: [text, prio, src].
   prio:   "next" (Далі) | "later" (Пізніше) — a proposal, to be corrected by the designer.
   src:    "gap" (on thingsboard.cloud, not in the prototype) | "decision" (open decision or unanswered question)
           | "work" (a block of work not started) | "idea" (a proposal beyond the platform, not a fact about ThingsBoard)
   verify: what has not been checked against the platform yet.
   Sources: project docs gap-device-page-vs-platform (15.12), device-profile-page (15.12), add-flows-vs-platform (17.12),
   questions-for-tech-team (09.12), jtbd-flows (09.12) and the prototype code as of 17.12. */
window.PLAN = {
  asof: "23.12.2026", asofEn: "23 Dec",
  add: [
    /* ---------------- Devices ---------------- */
    { under: "add-menu", node: {
      id: "pl-emulator", label: "Add emulator", kind: "screen", prio: "later", src: "gap",
      note: "У прототипі пункт меню Add emulator — заглушка. На thingsboard.cloud він веде на окрему сторінку емуляторів (є лише в cloud). Емулятор — віртуальний девайс, який сам надсилає тестові дані.",
      changes: [
        "Сторінка /entities/emulators: вкладки Emulator Catalog і Emulators, фільтри All / Verified, Categories, Types, пошук.",
        "Сторінка профілю емулятора: Scenarios, Manual Actions, Telemetry Reference.",
        "Панель Create Emulator: Emulator Name, Start Scenario, Telemetry Rate, Bulk creation, кнопка Create & Start."
      ],
      verify: "Що відбувається після Create & Start, на платформі ще не перевірено.",
      states: [["Сторінка · каталог емуляторів", "later"], ["Сторінка · профіль емулятора", "later"], ["Панель · Create Emulator", "later"]],
      shots: [["p_emulator_1", "platform", "Emulator Catalog на платформі"]]
    } },
    { under: "overview", node: {
      id: "pl-dev-transport", label: "Transport configuration", kind: "part", prio: "later", src: "gap",
      note: "На платформі цей блок з’являється в Details лише для девайсів, чий профіль працює через CoAP, LwM2M або SNMP. Transport — протокол, яким девайс спілкується з платформою. У прототипі блоку немає.",
      changes: [
        "CoAP і LwM2M: Power mode (PSM або eDRX) — режим економії енергії девайса.",
        "SNMP: host, port, protocol version, community або v3 security."
      ],
      states: [["Transport · CoAP, Power mode", "later"], ["Transport · LwM2M, Power mode", "later"], ["Transport · SNMP, host і security", "later"]]
    } },
    { under: "telemetry", node: {
      id: "pl-conn-history", label: "Connection history", kind: "part", prio: "later", src: "decision",
      note: "Блок Connection зі смужками прибрано з Overview ще 11–17.12: платформа за замовчуванням не зберігає історію з’єднання. Стан девайса лежить в атрибутах, а там є лише останнє значення.",
      changes: [
        "Історія можлива тільки там, де ввімкнено PERSIST_STATE_TO_TELEMETRY, або якщо її зберігає rule chain клієнта.",
        "Запасний варіант: будувати історію з епізодів inactivity alarm, а без них показувати «зараз» і «мовчить N».",
        "Чекає відповіді tech team на питання про connection history; воно позначене як таке, що блокує рішення."
      ]
    } },
    { under: "overview", node: {
      id: "pl-pin-profile", label: "Pinned keys на рівні профілю", kind: "part", prio: "later", src: "decision",
      note: "Закріплені ключі найкорисніші, якщо задати їх один раз для всіх девайсів профілю, а не на кожному девайсі окремо.",
      changes: [
        "Потрібне місце, де зберігати це налаштування, і правило, хто може його задавати: лише tenant administrator чи будь-який користувач.",
        "Питання 13 до tech team ще без відповіді."
      ]
    } },
    { under: "tab-logic", node: {
      id: "pl-logic-dlg", label: "Add alarm rule · Add calculated field", kind: "modal", prio: "next", src: "gap",
      note: "У вкладці Logic є кнопки Add alarm rule, Add calculated field та Import, але діалогів за ними немає. Alarm rule — умова, за якої платформа створює аларм; calculated field — значення, яке платформа рахує з телеметрії.",
      changes: [
        "На платформі кнопка Add відкриває меню: Create new, Import, Add from IoT Hub; далі діалог Alarm rule або Calculated field (скріни зняті 18.12).",
        "Побудувати їх за спільними правилами модалок прототипу.",
        "Ті самі діалоги використати у вкладці Logic профілю."
      ],
      states: [["Меню Add · Create new, Import, Add from IoT Hub", "next"], ["Діалог · Alarm rule", "next"], ["Діалог · Calculated field", "next"], ["Діалог · Import alarm rule або calculated field", "later"]],
      shots: [["p_logic-rule", "platform", "Меню Add у вкладці Alarm rules (18.12)"], ["p_logic-rule_2", "platform", "Діалог Alarm rule: General, Arguments, Trigger conditions, Clear condition"], ["p_logic-cf", "platform", "Меню Add у вкладці Calculated fields"], ["p_logic-cf_2", "platform", "Діалог Calculated field: General, Type, Arguments, Expression"], ["p_tab-logic_1", "platform", "Calculated fields на thingsboard.cloud"], ["p_tab-logic_2", "platform", "Alarm rules на thingsboard.cloud"]]
    } },
    { under: "dev-page", node: {
      id: "pl-prevnext", label: "Previous / Next між девайсами", kind: "part", prio: "later", src: "idea",
      note: "Пропозиція: на повній сторінці, де списку поруч немає, дати перехід до попереднього і наступного девайса, щоб перевіряти кілька поспіль.",
      changes: [
        "Спершу отримати відповіді на питання 10–11 до tech team: як часто так працюють і чи заважає повна сторінка без списку.",
        "Якщо перевіряють поспіль рідко, достатньо split view зі списком."
      ]
    } },

    /* ---------------- Device profiles ---------------- */
    { under: "prof-addmenu", node: {
      id: "pl-prof-import", label: "Import device profile", kind: "modal", prio: "next", src: "gap",
      note: "Пункт меню є, діалог за ним не побудовано.",
      changes: [
        "Діалог як на платформі: вибір JSON-файлу, кнопки Cancel і Import.",
        "Помилка платформи: «Unable to import device profile: Invalid device profile data structure.»"
      ],
      states: [["Файл · не вибрано", "next"], ["Файл · вибрано", "next"], ["Помилка · Invalid device profile data structure", "next"]],
      shots: [["p_prof-import", "platform", "Import device profile на платформі"]]
    } },
    { under: "prof-panel", node: {
      id: "pl-prof-transport", label: "Transport · CoAP, LwM2M, SNMP", kind: "part", prio: "next", src: "gap",
      note: "У панелі профілю промальовано лише типи Default і MQTT. Для CoAP, LwM2M і SNMP зараз стоїть примітка, що налаштувань у прототипі немає.",
      changes: [
        "CoAP: CoAP device type, CoAP device payload, Power Saving Mode.",
        "SNMP: Timeout, Retries, communication configs з мапінгом Data type / Data key / OID.",
        "LwM2M: вкладки LWM2M Model, Bootstrap, Other settings, JSON Config Profile Device.",
        "Поля CoAP і SNMP уже є у візарді Add device profile, їх можна перенести в панель."
      ],
      verify: "Вкладки Bootstrap, Other settings і JSON Config на платформі ще не звіряли.",
      states: [["Transport · CoAP", "next"], ["Transport · SNMP", "next"], ["Transport · LwM2M, чотири вкладки", "later"]],
      shots: [["p_prof-panel_2", "platform", "Transport configuration на thingsboard.cloud"]]
    } },
    { under: "prof-proc", node: {
      id: "pl-queue-q", label: "Питання про queue", kind: "decision", prio: "next", src: "decision",
      note: "Queue — черга, у якій повідомлення девайсів чекають обробки. Пояснення черг і підтвердження «Change processing for N devices?» — наші тексти, і вони спираються на неперевірені припущення.",
      changes: [
        "Чи зміна queue діє на нові повідомлення одразу після Save.",
        "Чи Checkpoint rule node переводить повідомлення в іншу чергу.",
        "Як точно називається і де лежить сторінка Queues в інтерфейсі system administrator."
      ]
    } },
    { under: "prof-panel", node: {
      id: "pl-prof-vc", label: "Version control", kind: "part", prio: "later", src: "gap",
      note: "На платформі у профілю є вкладка Version control. У прототипі в профілі її не показано.",
      shots: [["p_prof-vc", "platform", "Version control у профілі на платформі: без репозиторію показує Repository settings"]]
    } },
    { under: "prof-panel", node: {
      id: "pl-prof-impact", label: "Вплив зміни на девайси", kind: "modal", prio: "later", src: "idea",
      note: "Пропозиція: показувати, скільки девайсів зачепить зміна, не лише для queue і rule chain, а й для Transport configuration та Device provisioning.",
      changes: [
        "На платформі такого підтвердження немає навіть для queue: це доповнення прототипу.",
        "Спершу з’ясувати в tech team, що відбувається з уже підключеними девайсами після зміни transport."
      ]
    } },
    { under: "prof-panel", node: {
      id: "pl-prof-bulk", label: "Атрибут для всіх девайсів профілю", kind: "modal", prio: "later", src: "idea",
      note: "Профіль задає поведінку девайсів, але не передає їм атрибути. Пропозиція: задавати атрибут один раз для всіх девайсів профілю.",
      changes: [
        "Потребує роботи backend; питання до dev unit ще відкрите.",
        "З’ясувати, як клієнти роблять це зараз."
      ]
    } },

    /* ---------------- Shared rules ---------------- */
    { under: "rules", node: {
      id: "pl-perm", label: "Стани прав доступу", kind: "rule", prio: "later", src: "gap",
      note: "Прототип показує все так, як бачить tenant administrator — адміністратор окремого клієнта платформи. На платформі частина вкладок і дій залежить від прав користувача.",
      changes: [
        "Вкладки Calculated fields, Alarm rules і Version control бачить лише tenant administrator.",
        "Delete, Manage credentials і Manage owner and groups залежать від прав.",
        "Без права змінювати credentials користувач бачить їх лише на перегляд.",
        "Generate dashboard with AI показується, лише коли дозволено; Check connectivity можна сховати через white-labeling."
      ],
      states: [["Роль · tenant administrator, усе доступно", "later"], ["Роль · обмежені права, частину вкладок і дій сховано", "later"], ["Credentials · лише перегляд", "later"]]
    } }
  ],
  /* Open decisions that belong to no single screen. Shown as a list under the tree, not as a branch. Blocks of work are deliberately not part of this report. */
  sideTitle: "Відкриті рішення",
  sideNote: "Не частина дерева: місця, де треба вибрати варіант або дочекатись відповіді. Стосуються всього прототипу, а не одного екрана.",
  side: [
    { id: "plan-dec", label: "Відкриті рішення", items: [
            { id: "dec-edit", label: "Edit: By sections чи Inline", kind: "decision", prio: "next", src: "decision",
              note: "У прототипі два варіанти редагування; вони перемикаються в панелі дизайнера. З 21.12 типовий варіант — Inline, By sections лишився перемикачем.",
              changes: ["Варіант 1, By sections: кнопка Edit у заголовку секції, редагується вся секція.", "Варіант 2, Inline: олівець на рядку, редагується один рядок.", "Після вибору другий варіант прибрати з прототипу."] },
            { id: "dec-sheet", label: "Рядки без рішення у звірці", kind: "decision", prio: "next", src: "decision",
              note: "У таблиці «Devices — звірка флоу додавання з платформою» лишилось 10 рядків без рішення, у документі про попапи — три суперечності.",
              changes: ["Рядки таблиці: 4, 5, 14–17, 22, 31–33.", "Суперечності 1, 2 і 4 в документі «Попапи Device і Device profile»."] },
            { id: "dec-cred", label: "Попередження при зміні credentials", kind: "decision", prio: "later", src: "decision",
              note: "Текст про те, що зміна credentials від’єднає девайс, — припущення.",
              changes: ["Перевірити в tech team, що насправді відбувається з підключеним девайсом."] },
            { id: "dec-ib", label: "Icon button: 24 і 28 чи всі 24", kind: "decision", prio: "later", src: "decision",
              note: "21.12 контроли сторінки зведено до одного розміру за зразком AI-блоку платформи. Питання про 24 і 28 px треба переглянути на новому вигляді." },
            { id: "dec-gw", label: "Що стається після вимкнення gateway", kind: "decision", prio: "next", src: "decision",
              note: "Діалог вимкнення gateway перелічує наслідки. Частина з них — припущення.",
              changes: ["У коді платформи видно лише, що gateway API перестає працювати для цього девайса.", "Чи лишаються дочірні девайси та зв’язки — спитати в tech team."] },
            { id: "dec-ab", label: "Перемикачі дизайнера цього тижня", kind: "decision", prio: "next", src: "decision",
              note: "За тиждень додано перемикачі Messages, Groups place, Groups reveal, Section dividers, Logic rows, Table keys, Groups panel, Selection bar, Skeleton, Illustrations. Типові значення погоджено 23.12.",
              changes: ["Вирішити, які невибрані варіанти прибрати з прототипу.", "Після цього прибрати їхній код."] },
            { id: "dec-brand", label: "Кольори бренду в ілюстраціях", kind: "decision", prio: "later", src: "decision",
              note: "Зелений і бежевий в ілюстраціях підібрано на око. Потрібні точні кольори бренду." },
            { id: "dec-copy", label: "Тексти підказок у полях", kind: "decision", prio: "later", src: "decision",
              note: "Підказки в полях переписано за трьома типами (приклад, заклик, пояснення), але самі тексти ще не вичитані." }
    ] }
  ],
  states: {
    "dev-list": [["Список · порожній, без жодного девайса", "next", "gap"]],
    "add-dev": [
      ["Крок 1 · Overwrite activity time для gateway", "next", "gap"],
      ["Помилка · девайс із такою назвою вже є", "next", "gap"],
      ["Крок 1 · Device profile з кнопками Clear і Edit", "later", "gap"],
      ["Крок 1 · створення профілю прямо з поля", "later", "gap"],
      ["Крок 2 · Credentials: LwM2M", "later", "gap"]
    ],
    "add-import": [["Помилка · файл не підходить", "next", "gap"]],
    "add-hub": [
      ["Каталог · панель Filter: Vendor, Hardware Type, Connectivity, Use case", "later", "gap"],
      ["Connect · візарди для інших девайсів, не лише Raspberry Pi 4", "later", "gap"]
    ],
    "health": [["Last error · де сталась остання помилка, потрібен backend", "later", "idea"]],
    "details": [
      ["Зміна Device profile · скидає Firmware і Software", "next", "gap"],
      ["Credentials · LwM2M", "later", "gap"],
      ["Credentials · лише перегляд, без права змінювати", "later", "gap"]
    ],
    "check-conn": [
      ["MQTT · варіант Sparkplug", "later", "gap"],
      ["SNMP і LwM2M · посилання на документацію замість команд", "later", "gap"]
    ],
    "tab-activity": [["Version control · з підключеним репозиторієм", "later", "gap"]],
    "prof-add": [
      ["Після Add · що відкривається після створення профілю", "next", "gap"],
      ["Крок 2 · LwM2M: вкладки Bootstrap, Other settings, JSON Config", "later", "gap"]
    ],
    "prof-panel": [
      ["Logic · діалоги Add alarm rule і Add calculated field", "next", "gap"],
      ["Devices with this profile · спершу проблемні, з лічильником", "later", "idea"]
    ]
  }
};
