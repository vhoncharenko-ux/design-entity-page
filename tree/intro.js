/* The "About this report" popup: a short summary of the week, what is still in progress, and how to read the tree.
   `nodes` are ids from data.js / plan.js; each becomes a chip that opens that node. Keep every text to one or two sentences. */
window.INTRO = {
  title: "Що в цьому звіті",
  lead: "Тиждень роботи над прототипом Entity page: Devices і Device profiles. Нижче — що вже можна подивитись, що ще в роботі і як користуватись деревом.",
  groups: [
    {
      title: "Зроблено, можна подивитись",
      items: [
        { t: "Групи девайсів",
          d: "Весь флоу: колонка груп зі списком і пошуком, створення групи, дії Share, Make public і Delete, сторінка групи Entity group details з дев’ятьма вкладками.",
          nodes: ["grp-col", "grp-add", "grp-actions", "grp-details"] },
        { t: "Список девайсів",
          d: "Рядки 40 px, статус чіпом, дії рядка на ховер. Пошук, Device filter і меню Add device були заглушками, тепер працюють.",
          nodes: ["dev-list", "dev-filter", "add-menu"] },
        { t: "Health strip і Details",
          d: "Смужка в заголовку показує зв’язок, останню телеметрію й аларми. Credentials, owner і groups редагуються на місці в Details — окремі діалоги прибрано.",
          nodes: ["health", "details", "sections", "old-dialogs"] },
        { t: "Закріплена телеметрія, новий варіант",
          d: "Ключі закріплюються шпилькою в таблицях. На Overview телеметрія показана графіками з останнім значенням, атрибути — окремим блоком; коли нічого не закріплено, є підказка.",
          nodes: ["telemetry", "attrs-card", "pin-empty", "tab-telemetry"] },
        { t: "Аларми на Overview",
          d: "Аларми показані смугами на шкалі часу; клік по смузі відкриває Alarm details.",
          nodes: ["alarms-lanes", "alarm-details", "tab-alarms"] },
        { t: "Relations, концепт",
          d: "Зв’язки показано діаграмою: батьки, ця сутність, діти. Новий зв’язок додається прямо з діаграми.",
          nodes: ["tab-relations", "rel-add"] },
        { t: "Check connectivity",
          d: "Protocol і Operating system списками, стан девайса в заголовку, команди залежать від transport і credentials. Той самий діалог відкривається після створення девайса.",
          nodes: ["check-conn", "add-created"] },
        { t: "Widget mode",
          d: "Show on widget з таблиць відкриває вибір бандла й віджета, далі Add widget to dashboard — як на платформі.",
          nodes: ["widget-mode", "widget-add"] },
        { t: "Спільні правила інтерфейсу",
          d: "Один компонент icon button, статуси чіпами, єдиний вигляд модалок і степера, підказки в полях із прикладом або закликом до дії.",
          nodes: ["rule-ib", "rule-status", "rule-modal", "rule-ph"] },
        { t: "Звірка з платформою",
          d: "Додавання девайса, профілю та групи звірено з thingsboard.cloud. У панелі кожного вузла скріни платформи стоять поруч зі скрінами прототипу.",
          nodes: [] }
      ]
    },
    {
      title: "Ще в роботі",
      items: [
        { t: "Панель девайса і повна сторінка",
          d: "Зроблено: смужка здоров’я в заголовку, перебудований Overview, редагування у двох варіантах (By sections або Inline), повна сторінка на дві колонки. Який варіант редагування лишається, ще не вирішено.",
          nodes: ["dev-panel", "health", "overview", "details", "dev-page"] },
        { t: "Додавання девайса та імпорт",
          d: "Додані концепти: візард Add new device на два кроки, Import device на три кроки, каталог IoT Hub з візардом підключення, діалог Device created. Не всі стани платформи ще покриті.",
          nodes: ["add-menu", "add-dev", "add-import", "add-hub", "add-created"] },
        { t: "Device profiles",
          d: "Зроблено: меню Add і візард на три кроки з усіма типами transport, профіль зібрано з блоків, Processing пояснює черги простими словами. У роботі: Transport для CoAP, LwM2M і SNMP у панелі та Import device profile.",
          nodes: ["prof-list", "prof-add", "prof-panel", "prof-proc", "pl-prof-transport", "pl-prof-import"] }
      ]
    }
  ],
  howTitle: "Як користуватись деревом",
  how: [
    "Дерево читається зліва направо: сутність, екран, далі вкладка або модалка.",
    "Колір маркера: зелений — додано за тиждень, синій — було і змінено, білий — без змін, червоний — прибрано, пунктир — у планах.",
    "Форма маркера: квадрат — екран, мале коло — вкладка або секція, коло — модалка чи меню, ромб — спільне правило.",
    "Числа біля назви — кількість станів: синє було, зелене додано, у пунктирі заплановано. Наведення на вузол показує їх список.",
    "Клік відкриває панель: що змінилось, стани і скріни «Платформа», «Було», «Стало».",
    "Кнопка «Відкрити в прототипі» біля скріна «Стало» показує цей екран у живому прототипі.",
    "Під деревом — список відкритих рішень."
  ],
  cta: "Перейти до дерева"
};
