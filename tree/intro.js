/* The "About this report" popup. The first block (what was done on the selected day) is built by the page from data.js: days[date] and
   the nodes touched that day. This file holds the rest: the week in short and how to read the tree.
   `nodes` are ids from data.js / plan.js; each becomes a chip that opens that node. Keep every text to one or two sentences.
   Update `groups` when the week's picture changes (at least on Friday); `how` stays as it is. */
window.INTRO = {
  title: "Що в цьому звіті",
  lead: "Робота над прототипом Entity page за тиждень, день за днем. Перемикач днів показує стан на кінець дня проти початку тижня; зроблене саме цього дня підсвічено.",
  groups: [
    {
      title: "Тиждень коротко",
      items: [
        { t: "Новий вигляд за зразком AI-блоку",
          d: "Контроли, іконки, таблиці й діалоги приведено до стилю AI-блоку платформи. Таблиці мають однакові дивайдери й тулбари, діалоги — єдиний заголовок.",
          nodes: ["rule-ai", "rule-table", "rule-modal"] },
        { t: "Overview",
          d: "Замість графіків на шкалі часу — таблиці Alarms, Telemetry і Attributes. Угорі повідомлення, групи Organization, Processing і Firmware сховано за однією кнопкою.",
          nodes: ["overview", "ov-msg", "sections", "telemetry", "alarms-lanes"] },
        { t: "Аларми",
          d: "Аларми показано рядками: активні, непідтверджені й підтверджені видно одразу. Alarm details має коментарі, а Acknowledge і Clear змінюють рядки.",
          nodes: ["tab-alarms", "alarm-details", "alarms-lanes"] },
        { t: "Таблиці ключів і віджети",
          d: "Нові діалоги Add attribute, Add telemetry та Edit value. Віджет створюється з вибраних ключів у діалозі New widget; вибрані рядки показує острів унизу.",
          nodes: ["tab-attributes", "kv-dlg", "tab-telemetry", "widget-mode", "widget-add", "ai-dash", "rule-select"] },
        { t: "Діалоги девайса",
          d: "Перебудовано Check connectivity, Add new device та Add parent / child; з’явились підтвердження для Gateway з поясненням і новими ілюстраціями.",
          nodes: ["check-conn", "add-dev", "rel-add", "gw-dlg", "rule-ill"] },
        { t: "Групи, Relations, повна сторінка",
          d: "Панель груп стала рейкою, Relations показано таблицями, на повній сторінці оновлено бічну колонку і додано сторінку Rule chain.",
          nodes: ["grp-col", "tab-relations", "dev-page", "rule-chain"] }
      ]
    },
    {
      title: "Що лишається відкритим",
      items: [
        { t: "Варіанти під перемикачами",
          d: "За тиждень додано дев’ять перемикачів дизайнера. Типові значення погоджено; невибрані варіанти ще в прототипі.",
          nodes: ["dec-ab", "dec-edit"] },
        { t: "Питання до tech team",
          d: "Що відбувається з дочірніми девайсами після вимкнення gateway і з підключеним девайсом після зміни credentials.",
          nodes: ["dec-gw", "dec-cred"] }
      ]
    }
  ],
  howTitle: "Як користуватись деревом",
  how: [
    "Перемикач днів угорі: дерево показує стан на кінець вибраного дня проти початку тижня. Число біля дня — кількість комітів.",
    "Колір маркера: зелений — додано цього тижня, синій — змінено, білий — без змін від початку тижня, червоний — прибрано, пунктир — у планах.",
    "Яскравий маркер з обводкою і кольорова назва — зроблено саме у вибраний день. Приглушений — раніше цього тижня.",
    "Форма маркера: квадрат — екран, мале коло — вкладка або секція, коло — модалка чи меню, ромб — спільне правило.",
    "Числа біля назви — кількість станів: синє було на початок тижня, зелене додано, у пунктирі заплановано.",
    "Клік відкриває панель: спершу скріни від найновішого до початку тижня і платформа, далі зміни по днях і стани.",
    "«Відкрити в прототипі» біля найновішого скріна веде на цей екран у живому прототипі; кнопка Prototype угорі повертає назад.",
    "Під деревом — список відкритих рішень."
  ],
  cta: "Перейти до дерева"
};
