/* Change tree data: the tree of screens, and for every node what changed on which day of the current week.
   Written by hand (by Claude, from the commits of the day); tools/report/report.js rollover resets it on Monday. Plain JSON after "window.REPORT = ".
   week:   Monday of the week, the same as in week.js.
   days:   { "2026-12-21": ["short summary line", ...] } - what was done that day, shown in "Day summary".
   node:   id, label, kind ("screen" page or panel | "part" tab or section | "modal" dialog, menu, wizard | "rule" shared UI rule),
           status ("was" existed at the start of the week | "new" added this week | "gone" removed this week), since (the day, for "new" and "gone"),
           note, go (route of the prototype, index.html#go-<route>, or a list of routes: one screenshot per route and day),
           changes [[day, text]], states [[text, "was" | "new", "ab" or "", day]] ("ab" = an A/B design variant still to be chosen; day for "new"),
           platform [[file in img/ without .jpg, caption]] (thingsboard.cloud; access tokens and the tenant e-mail are masked), platformNote, children.
   Texts are Ukrainian; names of the product's UI stay English. */
window.REPORT = {
  "week": "2026-12-21",
  "scope": "Devices and Device profiles",
  "days": {
    "2026-12-21": ["Вигляд усього прототипу вирівняно під AI-блок платформи: кнопки з обводкою, контроли 32 px, іконки Material Icons Round, тонкі дивайдери, таблиці й діалоги в одному стилі.", "Overview тепер складається з таблиць Telemetry, Alarms і Attributes замість графіків на шкалі часу; шкала часу лишилась варіантом.", "Inline-редагування стало типовим; у Details змінено порядок полів і показ credentials.", "Нові діалоги: Add attribute, Add telemetry, Edit value, New widget, підтвердження для Gateway; новий флоу New AI dashboard.", "Статус Connected / Disconnected прибрано: у девайса лишився один State, Active або Inactive.", "Relations показано таблицями Parents і Children; додано сторінку Rule chain."],
    "2026-12-22": ["Панель груп у вигляді рейки (AI rail) стала типовою.", "Alarm details отримав коментарі та новий вигляд; аларми у вкладці й на Overview показано рядками списку.", "New widget: галерея віджетів майже на весь екран, степер і крок Dashboard.", "Check connectivity перебудовано: налаштування і телеметрія у двох колонках, кроки інструкції, один протокол показано як інформацію.", "Add new device: банер-пояснення про девайс, Owner and groups окремим кроком.", "Name, Label і Description редагуються прямо в заголовку та в Details.", "Додано скелетон завантаження сторінки сутності та мітку збірки в кутку прототипу.", "Тести через перемикачі дизайнера: відступи замість широких дивайдерів, Logic рядками списку."],
    "2026-12-23": ["Великий раунд рев’ю: понад 40 пакетів правок за день.", "Аларми: активні, непідтверджені й підтверджені розрізняються з першого погляду; Acknowledge і Clear змінюють рядки; Alarm details перебудовано.", "Вибрані рядки в таблицях і списку показує темний острів унизу з діями.", "Overview: Alarms стоїть першим, угорі повідомлення, групи Organization, Processing і Firmware сховано за однією кнопкою Show.", "Діалоги отримали єдині заголовки; перероблено Add parent / child, Check connectivity, Add attribute і підтвердження для Gateway.", "Нові ілюстрації в поясненнях про девайс і gateway.", "Прототип сам перевіряє, чи опубліковано новішу збірку; дерево змін стало окремою сторінкою з перемикачем днів.", "Швидкодія: кліки більше не перераховують стилі всієї сторінки й не перебудовують список; вкладки, панель і діалоги відкриваються у 4–7 разів швидше, вигляд не змінився."],
    "2026-12-24": ["Рев’ю 24.12: близько 50 раундів правок за день; усі 45 екранів звіту виглядають інакше, ніж учора.", "Заголовок сутності перебудовано: зверху смужка з типом і діями, під нею назва й опис; Label переїхав у Details, смужку фактів сховано.", "Add device і Add entity group відкриваються новим компактним діалогом із кроками та поясненням; Credentials type — radio buttons з описом кожного типу.", "Групи: один діалог Manage access замість Share і Make public / private; Change owner та Add to group — підменю з пошуком просто в меню рядка, з підтвердженням.", "Діалоги показують під заголовком, до чого застосовується дія (applies to); відступи, поля вводу, списки й перемикачі зведено до одного вигляду.", "Аларми: пігулка Active в активного аларму, прочитані рядки приглушено, вкладка Alarms стає другою, угорі панелі одне повідомлення."]
  },
  "tree": {
    "id": "root",
    "label": "Entity page",
    "kind": "screen",
    "status": "was",
    "note": "Прототип сторінок сутностей ThingsBoard. У звіті дві сутності, над якими йшла робота цього тижня.",
    "children": [
      {
        "id": "devices",
        "label": "Devices",
        "kind": "screen",
        "status": "was",
        "note": "Список девайсів, панель девайса (split view) і повна сторінка.",
        "children": [
          {
            "id": "dev-list",
            "label": "Devices list",
            "kind": "screen",
            "status": "was",
            "go": "dev-list",
            "states": [
              ["Ширина · повний список з усіма колонками", "was"],
              ["Ширина · вузький список поруч із панеллю", "was"],
              ["Пагінація", "was"],
              ["Статус рядка · Active або Inactive чіпом", "was"],
              ["Дії рядка · згорнуті в ⋮ у вузькому списку", "was"],
              ["Пошук · результати фільтрації", "was"],
              ["Рядок gateway · маркер біля назви", "was"],
              ["Відкритий рядок · шеврон у кінці", "was"],
              ["Вибір рядків · острів з діями унизу", "new", "", "2026-12-23"],
              ["Меню рядка · підменю Change owner і Add to group з пошуком", "new", "", "2026-12-24"],
              ["Дії з власником і групами, варіант · Dropdown", "new", "ab", "2026-12-24"],
              ["Дії з власником і групами, варіант · Dialog", "new", "ab", "2026-12-24"]
            ],
            "platform": [
              ["p_dev-list", "Список девайсів на thingsboard.cloud"]
            ],
            "children": [
              {
                "id": "grp-col",
                "label": "Groups column",
                "kind": "part",
                "status": "was",
                "go": "grp-col",
                "states": [
                  ["Колонка · розгорнута", "was"],
                  ["Колонка · згорнута в рейку", "was"],
                  ["Пошук груп · результати", "was"],
                  ["Фільтр · All, Public або Private", "was"],
                  ["Група · вибрана", "was"],
                  ["Група · меню ⋮ на ховер", "was"],
                  ["Вигляд, варіант · Card", "new", "ab", "2026-12-21"],
                  ["Вигляд, варіант · AI rail", "new", "ab", "2026-12-21"],
                  ["Група · позначки public і shared", "new", "", "2026-12-24"]
                ],
                "platform": [
                  ["p_dev-list", "На платформі групи відкриваються окремою вкладкою Groups"],
                  ["p_grp-list", "На платформі: вкладка Groups зі списком груп (18.12)"],
                  ["p_grp-open", "На платформі: відкрита група — девайси групи окремою сторінкою"]
                ],
                "children": [
                  {
                    "id": "grp-add",
                    "label": "Add entity group",
                    "kind": "modal",
                    "status": "was",
                    "go": "grp-add",
                    "states": [
                      ["Доступ · Private", "was"],
                      ["Доступ · Share with customer, з Users і Permissions", "was"],
                      ["Кнопка Add · неактивна без назви", "was"],
                      ["Вигляд, варіант · Quick", "new", "ab", "2026-12-24"],
                      ["Вигляд, варіант · Current (попередня форма)", "new", "ab", "2026-12-24"],
                      ["Крок · Owner and access", "new", "", "2026-12-24"],
                      ["Банер · пояснення What an entity group is", "new", "", "2026-12-24"]
                    ],
                    "platform": [
                      ["p_grp-add_1", "Add entity group на платформі, крок 1 · Entity group details"],
                      ["p_grp-add_2", "Add entity group на платформі, крок 2 · Share entity group"]
                    ],
                    "changes": [
                      ["2026-12-21", "Поля стоять рядками: назва зліва, поле справа."],
                      ["2026-12-22", "General access став випадаючим списком; форму вирівняно під загальний стиль діалогів."],
                      ["2026-12-24", "Типовим став компактний діалог (перемикач Create dialog, варіант Quick): велике поле назви, опис і пояснення What an entity group is з картинкою."],
                      ["2026-12-24", "Два кроки: Group details та Owner and access (Owner, Access, Public)."]
                    ]
                  },
                  {
                    "id": "grp-details",
                    "label": "Entity group details",
                    "kind": "modal",
                    "status": "was",
                    "go": "grp-details",
                    "states": [
                      ["Вкладка · Details", "was"],
                      ["Вкладка · Columns", "was"],
                      ["Вкладка · Settings", "was"],
                      ["Вкладка · Actions", "was"],
                      ["Вкладка · Permissions", "was"],
                      ["Вкладка · Attributes", "was"],
                      ["Вкладка · Latest telemetry", "was"],
                      ["Вкладка · Audit logs", "was"],
                      ["Вкладка · Version control", "was"],
                      ["Блок · у редагуванні", "was"]
                    ],
                    "platform": [
                      ["p_grp-details_1", "Entity group details на платформі · Details"],
                      ["p_grp-details_2", "Entity group details на платформі · Columns"],
                      ["p_grp-details_3", "Entity group details на платформі · Settings"],
                      ["p_grp-details_4", "Entity group details на платформі · Actions"],
                      ["p_grp-details_5", "Entity group details на платформі · Permissions"]
                    ],
                    "changes": [
                      ["2026-12-21", "Entity group details переведено в новий стиль контролів і таблиць."]
                    ]
                  },
                  {
                    "id": "grp-actions",
                    "label": "Group actions",
                    "kind": "modal",
                    "status": "was",
                    "go": "grp-menu",
                    "states": [
                      ["Діалог · Share entity group", "was"],
                      ["Діалог · Make entity group public?", "was"],
                      ["Діалог · Delete entity group?", "was"],
                      ["Пункт меню · Manage access", "new", "", "2026-12-24"]
                    ],
                    "platform": [
                      ["p_grp-share", "Share entity group на платформі"],
                      ["p_grp-public", "Make entity group public? на платформі"],
                      ["p_grp-delete", "Delete entity group? на платформі"]
                    ],
                    "changes": [
                      ["2026-12-24", "У меню групи один пункт Manage access замість Share і Make public / private."]
                    ]
                  },
                  {
                    "id": "grp-access",
                    "label": "Manage access",
                    "kind": "modal",
                    "status": "new",
                    "since": "2026-12-24",
                    "note": "Доступ до групи в одному діалозі. Відкривається з меню групи; окремого deep link ще немає, тому скріншота тут немає.",
                    "changes": [
                      ["2026-12-24", "Додано діалог Manage access: General access і перемикач Public в одному місці. Він замінив Share entity group та Make entity group public / private."],
                      ["2026-12-24", "Під заголовком показано групу, до якої застосовується дія."]
                    ],
                    "states": [
                      ["General access · Private", "new", "", "2026-12-24"],
                      ["Public · On або Off, незалежно від спільного доступу", "new", "", "2026-12-24"]
                    ],
                    "platform": [
                      ["p_grp-share", "Share entity group на платформі"],
                      ["p_grp-public", "Make entity group public? на платформі"]
                    ]
                  }
                ],
                "changes": [
                  ["2026-12-21", "Додано варіант панелі груп у вигляді рейки чатів AI-асистента (перемикач Groups panel)."],
                  ["2026-12-21", "Фільтр All, Public, Private став сегментованим перемикачем."],
                  ["2026-12-22", "Варіант AI rail став типовим."],
                  ["2026-12-22", "Рівний ховер рядків, фільтр без бокових відступів, згорнута рейка в тому ж стилі."],
                  ["2026-12-22", "New group стоїть поруч зі згортанням панелі."],
                  ["2026-12-24", "Групи мають позначки public і shared, також на згорнутій рейці."],
                  ["2026-12-24", "Кнопка ⋮ групи тримає своє місце; позначки не зсуваються на ховер."]
                ]
              },
              {
                "id": "dev-filter",
                "label": "Device filter",
                "kind": "modal",
                "status": "was",
                "go": "dev-filter",
                "states": [
                  ["Фільтр · порожній", "was"],
                  ["Фільтр · за Device profile", "was"],
                  ["Фільтр · за Device state", "was"]
                ],
                "platform": [
                  ["p_dev-filter", "Device filter на платформі"]
                ]
              },
              {
                "id": "cred-dlg",
                "label": "Device Credentials",
                "kind": "modal",
                "since": "2026-12-23",
                "go": "cred-dlg",
                "note": "Діалог credentials, який відкривається зі списку девайсів.",
                "changes": [
                  ["2026-12-23", "Manage credentials у меню рядка списку відкриває діалог Device Credentials, не відкриваючи панель девайса."],
                  ["2026-12-24", "Діалог зібрано з того самого блоку credentials, що й у редагуванні Details: поле з Generate і примітка, що зміна credentials від’єднує девайс."],
                  ["2026-12-24", "Credentials type — список radio buttons із рядком пояснення до кожного типу."],
                  ["2026-12-24", "Під заголовком показано девайс, до якого застосовується дія (applies to)."]
                ],
                "platform": [
                  ["p_credentials", "Device Credentials на платформі (токен приховано)"]
                ],
                "status": "new"
              },
              {
                "id": "add-menu",
                "label": "Add device menu",
                "kind": "modal",
                "status": "was",
                "go": "add-menu",
                "states": [
                  ["Пункт · Add new device", "was"],
                  ["Пункт · Add emulator", "was"],
                  ["Пункт · Import device", "was"],
                  ["Пункт · Add from IoT Hub", "was"]
                ],
                "platform": [
                  ["p_add-menu", "Меню Add device на платформі"]
                ],
                "children": [
                  {
                    "id": "add-dev",
                    "label": "Add new device",
                    "kind": "modal",
                    "status": "was",
                    "go": "add-dev",
                    "states": [
                      ["Крок 1 · Device details", "was"],
                      ["Крок 2 · Credentials: Access token", "was"],
                      ["Крок 2 · Credentials: X.509", "was"],
                      ["Крок 2 · Credentials: MQTT Basic", "was"],
                      ["Помилка · обов’язкове поле порожнє", "was"],
                      ["Відповідь сервера · ліміт девайсів вичерпано", "was"],
                      ["Відповідь сервера · девайс створено", "was"],
                      ["Банер · пояснення What a device is", "new", "", "2026-12-22"],
                      ["Крок · Owner and groups", "new", "", "2026-12-22"],
                      ["Рядок Gateway · пояснення, що таке gateway", "new", "", "2026-12-23"],
                      ["Вигляд, варіант · Quick", "new", "ab", "2026-12-24"],
                      ["Вигляд, варіант · Current (майстер)", "new", "ab", "2026-12-24"],
                      ["Поля Quick, варіант · Rows", "new", "ab", "2026-12-24"],
                      ["Поля Quick, варіант · Chips", "new", "ab", "2026-12-24"]
                    ],
                    "platform": [
                      ["p_add-dev_1", "Add new device на платформі, крок 1 · Device details"],
                      ["p_add-dev_2", "Add new device на платформі, крок 2 · Credentials (токен приховано)"]
                    ],
                    "changes": [
                      ["2026-12-22", "Угорі з’явився банер-пояснення What a device is з картинкою."],
                      ["2026-12-22", "Owner and groups винесено в окремий крок; Credentials type стоїть в один рядок."],
                      ["2026-12-23", "У банері нова ілюстрація: девайс, дані, ThingsBoard."],
                      ["2026-12-23", "Під рядком Gateway з’явилось тихе пояснення, що таке gateway."],
                      ["2026-12-23", "Credentials type — звичайні radio buttons."],
                      ["2026-12-23", "Іконки біля назв Device profile і Gateway; довгі чіпи груп обрізаються в один рядок."],
                      ["2026-12-24", "Типовим став компактний діалог (перемикач Create dialog, варіант Quick): тип сутності у верхньому рядку, велике поле назви з описом, далі Profile, Label і Gateway рядками форми."],
                      ["2026-12-24", "Кроки ті самі: Device details, Owner and groups, Credentials; пояснення What a device is стоїть під полями першого кроку."],
                      ["2026-12-24", "Gateway — чекбокс This device is a gateway з підказкою."],
                      ["2026-12-24", "Credentials type — radio buttons із рядком пояснення до кожного типу замість перемикача."]
                    ]
                  },
                  {
                    "id": "add-created",
                    "label": "Device created",
                    "kind": "modal",
                    "status": "was",
                    "go": "add-created",
                    "states": [
                      ["Телеметрія · ще немає даних", "was"],
                      ["Перемикач · Do not show again", "was"]
                    ],
                    "platform": [
                      ["p_add-created", "Device created. Let's check connectivity! на платформі (токен приховано)"]
                    ],
                    "changes": [
                      ["2026-12-22", "Діалог після створення повторює новий Check connectivity: налаштування, інструкція і телеметрія."],
                      ["2026-12-23", "Protocol став перемикачем із підписом; телеметрія на всю ширину внизу."],
                      ["2026-12-24", "Під заголовком показано щойно створений девайс (applies to)."],
                      ["2026-12-24", "Protocol і Operating system стоять у сірій смузі на всю ширину; блок команди світлий, у рамці."]
                    ]
                  },
                  {
                    "id": "add-import",
                    "label": "Import device",
                    "kind": "modal",
                    "status": "was",
                    "go": "add-import",
                    "states": [
                      ["Крок 1 · Select a file", "was"],
                      ["Крок 2 · Import configuration", "was"],
                      ["Крок 3 · Select columns type", "was"],
                      ["Стан · створення, діалог заблоковано", "was"],
                      ["Результат · created, updated або error", "was"]
                    ],
                    "platform": [
                      ["p_add-import_1", "Import device на платформі, крок 1 · Select a file"],
                      ["p_add-import_2", "Import device на платформі, крок 2 · Import configuration"]
                    ]
                  },
                  {
                    "id": "add-hub",
                    "label": "Add from IoT Hub",
                    "kind": "modal",
                    "status": "was",
                    "go": "add-hub",
                    "states": [
                      ["Каталог · список пристроїв", "was"],
                      ["Каталог · пошук і Filter", "was"],
                      ["Connect, крок 1 · Prerequisites", "was"],
                      ["Connect, крок 2 · Configuration", "was"],
                      ["Connect, крок 3 · Provisioning", "was"],
                      ["Connect, крок 4 · Run script & verify", "was"]
                    ],
                    "platform": [
                      ["p_add-hub", "IoT Hub на thingsboard.cloud"]
                    ]
                  }
                ]
              }
            ],
            "changes": [
              ["2026-12-21", "Тулбар списку в стилі AI-блоку: кнопки з обводкою, контроли 32 px."],
              ["2026-12-21", "Дії рядка зведено до тих, що є на платформі."],
              ["2026-12-23", "Вибрані рядки показує темний острів унизу: лічильник, Select all, дії, закриття."],
              ["2026-12-23", "Manage credentials у меню рядка відкриває діалог Device Credentials."],
              ["2026-12-23", "Дивайдери рядків тієї ж сили, що й в інших таблицях."],
              ["2026-12-24", "Меню рядка: Change owner та Add to group (у групі також Move to group) мають шеврон і відкривають поруч підменю зі списком і пошуком; дія просить підтвердження."],
              ["2026-12-24", "Кнопка ⋮ у рядка є і в широкому списку."],
              ["2026-12-24", "У тулбарі Share і Settings групи стали кнопками-іконками; оновлення списку стоїть біля фільтра."],
              ["2026-12-24", "Текст рядка чорний, крім Created time; назва середньої жирності."]
            ]
          },
          {
            "id": "dev-panel",
            "label": "Device panel",
            "kind": "screen",
            "status": "was",
            "go": "dev-panel",
            "states": [
              ["Девайс · активний", "was"],
              ["Девайс · неактивний, з повідомленням про причину", "was"],
              ["Заголовок · смужка здоров’я", "was"],
              ["Редагування, варіант 1 · By sections", "was", "ab"],
              ["Редагування, варіант 2 · Inline", "was", "ab"],
              ["Заголовок · Name у редагуванні", "new", "", "2026-12-22"],
              ["Заголовок, варіант · Top bar", "new", "ab", "2026-12-24"],
              ["Заголовок, варіант · Current (дії поруч із назвою)", "new", "ab", "2026-12-24"],
              ["Тип сутності, варіант · Label над назвою", "new", "ab", "2026-12-24"],
              ["Тип сутності, варіант · Icon tile", "new", "ab", "2026-12-24"],
              ["Вкладки · Alarms друга, коли є активний аларм", "new", "", "2026-12-24"]
            ],
            "platform": [
              ["p_dev-panel", "Панель девайса на thingsboard.cloud"]
            ],
            "children": [
              {
                "id": "health",
                "label": "Health strip",
                "kind": "part",
                "status": "was",
                "go": "health",
                "states": [
                  ["State · Active, з last activity", "was"],
                  ["State · Inactive", "was"],
                  ["Last telemetry · дані застаріли", "was"],
                  ["Alarms · N active із severity", "was"],
                  ["Alarms · No active alarms", "was"],
                  ["Показ, варіант · Hidden", "new", "ab", "2026-12-24"],
                  ["Показ, варіант · Shown", "new", "ab", "2026-12-24"]
                ],
                "platformNote": "Відповідника на платформі немає: це рішення прототипу.",
                "changes": [
                  ["2026-12-21", "Connectivity зі смужки прибрано; тепер у ній Last telemetry, Alarms, Customer і Groups."],
                  ["2026-12-23", "У смужці Owner замість Customer."],
                  ["2026-12-24", "Смужку фактів за замовчуванням сховано (перемикач Facts strip: Shown або Hidden)."]
                ]
              },
              {
                "id": "skeleton",
                "label": "Loading skeleton",
                "kind": "part",
                "since": "2026-12-22",
                "go": "skeleton",
                "note": "Схематичний скелетон, який видно, поки відкривається сутність. Один для всіх сутностей.",
                "changes": [
                  ["2026-12-22", "Додано скелетон завантаження сторінки сутності; перемикач дизайнера Skeleton тримає його на екрані для перегляду."],
                  ["2026-12-24", "По заглушках скелетона пробігає відблиск."]
                ],
                "states": [
                  ["Режим · Auto, показується коротко", "new", "", "2026-12-22"],
                  ["Режим · Hold, для перегляду", "new", "", "2026-12-22"]
                ],
                "platformNote": "Відповідника на платформі немає: це рішення прототипу.",
                "status": "new"
              },
              {
                "id": "overview",
                "label": "Overview",
                "kind": "part",
                "status": "was",
                "go": "overview",
                "states": [
                  ["Вкладка за замовчуванням", "was"],
                  ["Вигляд, варіант · Tables", "new", "ab", "2026-12-21"],
                  ["Вигляд, варіант · Timeline", "new", "ab", "2026-12-21"],
                  ["Кнопки секцій, варіант · Green text", "new", "ab", "2026-12-24"],
                  ["Кнопки секцій, варіант · Outlined", "new", "ab", "2026-12-24"]
                ],
                "platformNote": "Відповідника на платформі немає: це рішення прототипу.",
                "children": [
                  {
                    "id": "details",
                    "label": "Details",
                    "kind": "part",
                    "status": "was",
                    "go": "details",
                    "states": [
                      ["Перегляд · поля рядками", "was"],
                      ["Редагування · уся секція одразу", "was"],
                      ["Перегляд · підказки «?» на полях", "was"],
                      ["Перегляд · посилання пігулками", "was"],
                      ["Редагування, варіант 2 (Inline) · олівець на ховер", "was", "ab"],
                      ["Редагування, варіант 2 (Inline) · підсвічено лише рядок", "was", "ab"],
                      ["Credentials у редагуванні · Access token", "was"],
                      ["Credentials у редагуванні · X.509", "was"],
                      ["Credentials у редагуванні · MQTT Basic", "was"],
                      ["State · Active", "was"],
                      ["State · Inactive", "was"],
                      ["Is gateway · дія Enable або Disable", "new", "", "2026-12-21"],
                      ["Редагування inline · Label і Description", "new", "", "2026-12-22"],
                      ["Назви полів, варіант · Black 500", "new", "ab", "2026-12-24"],
                      ["Назви полів, варіант · Grey", "new", "ab", "2026-12-24"],
                      ["Іконки біля назв, варіант · No icons", "new", "ab", "2026-12-24"],
                      ["Іконки біля назв, варіант · Icons", "new", "ab", "2026-12-24"]
                    ],
                    "platform": [
                      ["p_dev-panel", "Details на thingsboard.cloud: кнопки дій і поля форми"]
                    ],
                    "changes": [
                      ["2026-12-21", "Змінено порядок полів; credentials показано рядками за типом."],
                      ["2026-12-21", "Inline-редагування стало типовим."],
                      ["2026-12-21", "Is gateway має дію Enable або Disable в кінці рядка, з підтвердженням."],
                      ["2026-12-21", "Client ID замасковано посередині."],
                      ["2026-12-22", "Label і Description редагуються inline; Description стоїть під State."],
                      ["2026-12-22", "Credentials: вкладені рядки для складених типів."],
                      ["2026-12-23", "Gateway показує Enabled або Disabled."],
                      ["2026-12-23", "Check connectivity — дія в кінці рядка State."],
                      ["2026-12-24", "Label — рядок у Details; Description переїхав під назву в заголовку."],
                      ["2026-12-24", "Назви полів чорні, 14 px medium (перемикач Row labels), без іконок (перемикач Label icons); рядки 40 px."],
                      ["2026-12-24", "Check connectivity і Manage credentials стоять у заголовку секції зеленим текстом."],
                      ["2026-12-24", "Credentials у редагуванні — один блок: тип списком radio buttons з поясненнями, Generate біля кожного поля, примітка про від’єднання."],
                      ["2026-12-24", "Рядки State, Is gateway та Overwrite activity time мають ховер; олівець лишається на рядку значення."],
                      ["2026-12-24", "Пігулка Device profile на ховер показує картку сутності."]
                    ],
                    "children": [
                      {
                        "id": "gw-dlg",
                        "label": "Gateway: enable / disable",
                        "kind": "modal",
                        "since": "2026-12-21",
                        "go": "gw-dlg",
                        "note": "Підтвердження, коли девайс роблять gateway або знімають цю роль. Gateway — девайс, через який до платформи підключаються інші девайси.",
                        "changes": [
                          ["2026-12-21", "Додано підтвердження для кнопки Gateway."],
                          ["2026-12-23", "Вмикання: заголовок Make this device a gateway? і банер-пояснення з ілюстрацією."],
                          ["2026-12-23", "Вимикання — небезпечна дія: червона кнопка стає активною після чекбокса, наслідки перелічено."],
                          ["2026-12-24", "Під заголовком показано девайс, до якого застосовується дія, — і у вмиканні, і у вимиканні."],
                          ["2026-12-24", "Пояснення про gateway — компактний банер, як в Add device, з більшою картинкою."]
                        ],
                        "states": [
                          ["Діалог · Make this device a gateway?", "new", "", "2026-12-21"],
                          ["Діалог · вимкнення з чекбоксом-підтвердженням", "new", "", "2026-12-23"]
                        ],
                        "verify": "Чи платформа видаляє дочірні девайси або зв’язки після вимкнення gateway. У коді знайдено лише те, що gateway API перестає працювати.",
                        "status": "new"
                      }
                    ]
                  },
                  {
                    "id": "ov-msg",
                    "label": "Messages",
                    "kind": "part",
                    "since": "2026-12-23",
                    "go": "overview",
                    "note": "Повідомлення вгорі Overview: активний аларм, неактивний девайс тощо.",
                    "changes": [
                      ["2026-12-23", "Повідомлення мають два вигляди: Plain з темним кольоровим текстом і Coloured на кольоровій плашці (перемикач Messages); типовий Coloured."],
                      ["2026-12-23", "Дія в повідомленні — чорне посилання з шевроном."],
                      ["2026-12-23", "Повідомлення про rate limit прибрано: такої функції на платформі немає."],
                      ["2026-12-24", "Угорі панелі показано одне повідомлення: аларм має перевагу, з кількох — найсерйозніший."],
                      ["2026-12-24", "Банер аларму бордовий, з відтінком чіпа Inactive."]
                    ],
                    "states": [
                      ["Вигляд, варіант · Coloured", "new", "ab", "2026-12-23"],
                      ["Вигляд, варіант · Plain", "new", "ab", "2026-12-23"],
                      ["Повідомлення · активний аларм", "new", "", "2026-12-23"],
                      ["Повідомлення · лише одне, найважливіше", "new", "", "2026-12-24"]
                    ],
                    "platformNote": "Відповідника на платформі немає: це рішення прототипу.",
                    "status": "new"
                  },
                  {
                    "id": "sections",
                    "label": "Organization · Processing · Firmware",
                    "kind": "part",
                    "status": "was",
                    "go": "sections",
                    "states": [
                      ["Секція · Processing", "was"],
                      ["Секція · Organization з Owner і Groups", "was"],
                      ["Секція · Firmware & software", "was"],
                      ["Firmware · None assigned", "was"],
                      ["Місце, варіант · Under Details", "new", "ab", "2026-12-23"],
                      ["Місце, варіант · Bottom", "new", "ab", "2026-12-23"],
                      ["Показ, варіант · Show more", "new", "ab", "2026-12-23"],
                      ["Показ, варіант · Collapsed rows", "new", "ab", "2026-12-23"]
                    ],
                    "platformNote": "Відповідника на платформі немає: це рішення прототипу.",
                    "changes": [
                      ["2026-12-21", "Групи полів стали акордеонами."],
                      ["2026-12-22", "Processing показано двома рядками; згорнута група показує підсумок на рівні колонки значень."],
                      ["2026-12-23", "Групи стоять одразу під Details, першою Organization (перемикач Groups place)."],
                      ["2026-12-23", "Групи сховано за однією кнопкою Show Organization, Processing and Firmware & software; відкриваються розгорнутими (перемикач Groups reveal)."],
                      ["2026-12-23", "Якщо на Overview під групами нічого немає, кнопки немає і групи відкриті."],
                      ["2026-12-23", "Іконки в назвах груп прибрано."],
                      ["2026-12-24", "Кнопка Show… сіра, з іконкою ока; на ховер темніє на сірій плашці."]
                    ]
                  },
                  {
                    "id": "telemetry",
                    "label": "Telemetry on Overview",
                    "kind": "part",
                    "status": "was",
                    "go": "telemetry",
                    "states": [
                      ["Вигляд · точки на шкалі часу", "was"],
                      ["Діапазон · 7h, 24h або 3d", "was"],
                      ["Рядок State", "was"],
                      ["Вигляд · графіки з областю", "was"],
                      ["Діапазон · 1h, 6h, 24h або 7d", "was"],
                      ["Ховер · плашка значень", "was"],
                      ["Графік · межі max і min", "was"],
                      ["Дані · немає за період", "was"],
                      ["Вигляд · таблиця ключів", "new", "", "2026-12-21"]
                    ],
                    "platformNote": "Відповідника на платформі немає: це рішення прототипу.",
                    "changes": [
                      ["2026-12-21", "Типовий вигляд — таблиця закріплених ключів: Key, Value, Last update time. Графіки на шкалі часу лишились варіантом Timeline."],
                      ["2026-12-23", "Ключі показано чіпами з іконкою типу значення."]
                    ]
                  },
                  {
                    "id": "attrs-card",
                    "label": "Attributes on Overview",
                    "kind": "part",
                    "status": "was",
                    "go": "attrs-card",
                    "states": [
                      ["Кількість · один атрибут рядком", "was"],
                      ["Кількість · кілька атрибутів картками", "was"],
                      ["Меню ⋮ · Edit value і Unpin", "was"],
                      ["Вигляд · таблиця", "new", "", "2026-12-21"]
                    ],
                    "platformNote": "Відповідника на платформі немає: це рішення прототипу.",
                    "changes": [
                      ["2026-12-21", "Закріплені атрибути показано таблицею Attributes замість карток."]
                    ]
                  },
                  {
                    "id": "alarms-lanes",
                    "label": "Alarms on Overview",
                    "kind": "part",
                    "status": "was",
                    "go": "alarms-lanes",
                    "states": [
                      ["Аларм · Active", "was"],
                      ["Аларм · Cleared", "was"],
                      ["Клік по смужці · відкриває Alarm details", "was"],
                      ["Вигляд · список алармів", "new", "", "2026-12-21"]
                    ],
                    "platformNote": "Відповідника на платформі немає: це рішення прототипу.",
                    "children": [
                      {
                        "id": "alarm-details",
                        "label": "Alarm details",
                        "kind": "modal",
                        "status": "was",
                        "go": "alarm-details",
                        "states": [
                          ["Статус · Active Unacknowledged", "was"],
                          ["Статус · Cleared", "was"],
                          ["Activity · без коментарів", "was"],
                          ["Activity · з коментарями", "was"],
                          ["Activity · системний рядок про зміну assignee", "new", "", "2026-12-23"],
                          ["Activity · картка користувача на ховер", "new", "", "2026-12-24"]
                        ],
                        "platform": [
                          ["p_alarm-details", "Alarm details на платформі"]
                        ],
                        "changes": [
                          ["2026-12-21", "Діалог переведено в новий стиль контролів."],
                          ["2026-12-22", "Додано коментарі; діалог перебудовано: дві колонки, Activity у стилі чату."],
                          ["2026-12-23", "Type стоїть першим, статус показано пігулками, originator — посиланням-пігулкою."],
                          ["2026-12-23", "Close стоїть угорі праворуч; бокові відступи 20 px."],
                          ["2026-12-23", "Зміна assignee записує системний рядок в Activity; системні рядки показано лініями, зеленим."],
                          ["2026-12-23", "Severity, статус і тип лише для читання, як на платформі; змінити можна Acknowledge, Clear та assignee."],
                          ["2026-12-24", "Події в Activity — світлі нейтральні плашки, час стоїть окремо."],
                          ["2026-12-24", "Пігулки користувачів клікабельні й на ховер показують картку користувача; у списку Assignee є аватар."],
                          ["2026-12-24", "Active показано в тому ж бордовому стилі, що й у рядках алармів; назви полів ідуть за перемикачем Row labels."]
                        ]
                      }
                    ],
                    "changes": [
                      ["2026-12-21", "Аларми на Overview показано таблицею замість смужок на шкалі часу."],
                      ["2026-12-22", "Таблицю замінено рядками списку з типом, severity та assignee."],
                      ["2026-12-23", "Блок показує лише активні аларми і стоїть першим; без активних алармів його немає."],
                      ["2026-12-23", "Рядки без фонового кольору; активний аларм позначено червоним дзвінком."],
                      ["2026-12-24", "Назва активного аларму бордова; після неї пігулка Active з обводкою і ромбом."],
                      ["2026-12-24", "Assignee показано з міні-аватаром з ініціалами; Unassigned — сірий текст зі штриховою позначкою людини."]
                    ]
                  },
                  {
                    "id": "pin-empty",
                    "label": "Nothing pinned",
                    "kind": "part",
                    "status": "was",
                    "go": "pin-empty",
                    "states": [
                      ["Підказка · показана", "was"],
                      ["Підказка · закрита", "was"]
                    ],
                    "platformNote": "Відповідника на платформі немає: це рішення прототипу.",
                    "children": [
                      {
                        "id": "pin-dlg",
                        "label": "Pin to Overview",
                        "kind": "modal",
                        "status": "was",
                        "states": [
                          ["Вибір · порожній, Pin неактивна", "was"],
                          ["Вибір · ключі позначено", "was"]
                        ],
                        "platformNote": "Відповідника на платформі немає: це рішення прототипу."
                      }
                    ],
                    "changes": [
                      ["2026-12-23", "Підказка про закріплення стоїть під групами полів."],
                      ["2026-12-23", "Підказка лежить в округлій плашці з обводкою."]
                    ]
                  }
                ],
                "changes": [
                  ["2026-12-21", "Overview складається з таблиць Telemetry, Alarms і Attributes; графіки на шкалі часу лишились варіантом (перемикач Overview data)."],
                  ["2026-12-22", "Тест: відступи замість широких дивайдерів між блоками (перемикач Section dividers)."],
                  ["2026-12-23", "Alarms стоїть першим серед таблиць і показує лише активні аларми; якщо їх немає, блок сховано."],
                  ["2026-12-23", "Заголовки секцій без іконок; View all без обводки."],
                  ["2026-12-23", "Section dividers: варіант No lines став типовим."],
                  ["2026-12-24", "Заголовки секцій 18 px; кнопки в заголовках секцій (Check connectivity, Manage credentials, View all) — зелений текст без обводки (перемикач Section buttons)."]
                ]
              },
              {
                "id": "tab-attributes",
                "label": "Attributes",
                "kind": "part",
                "status": "was",
                "go": "tab-attributes",
                "states": [
                  ["Scope · Server, Client або Shared", "was"],
                  ["Вибір · рядки позначено", "was"],
                  ["Дати · читабельний формат", "was"],
                  ["Меню ⋮ · Edit value, Copy, Show on widget, Delete", "was"],
                  ["Ключ · чіп з позначкою fx", "new", "ab", "2026-12-22"],
                  ["Ключ · замок на ключі, який рахує сервер", "new", "", "2026-12-23"],
                  ["Фільтр ключів · за типом значення, ключем і значенням", "new", "", "2026-12-24"]
                ],
                "platform": [
                  ["p_tab-attributes", "Attributes на thingsboard.cloud"]
                ],
                "changes": [
                  ["2026-12-21", "У тулбарі з’явились Add attribute і New widget; меню рядка веде на діалог Edit value."],
                  ["2026-12-21", "Delete червоний."],
                  ["2026-12-22", "Додано варіант, де ключі показано чіпами, а обчислювані мають позначку fx (перемикач Table keys)."],
                  ["2026-12-22", "Колонка часу стала останньою."],
                  ["2026-12-23", "Чіпи ключів стали типовими; у чіпі іконка типу значення, а ключ, який рахує сервер, позначено замком."],
                  ["2026-12-23", "У рядку з’явилась швидка дія Create widget."],
                  ["2026-12-23", "Рядки без ховера: вони нічого не відкривають."],
                  ["2026-12-24", "Після пошуку з’явилась іконка фільтра: тип значення, умова для ключа, вміст значення. Це пропозиція прототипу: на платформі є лише пошук."],
                  ["2026-12-24", "У вузькій панелі дії рядка згортаються в меню рядка; у ньому є Pin і Unpin."],
                  ["2026-12-24", "Колонка Last update time називається Last update."]
                ],
                "children": [
                  {
                    "id": "kv-dlg",
                    "label": "Add attribute · Add telemetry · Edit value",
                    "kind": "modal",
                    "since": "2026-12-21",
                    "go": "kv-add",
                    "note": "Діалоги додавання ключа і зміни значення з таблиць Attributes та Latest telemetry.",
                    "changes": [
                      ["2026-12-21", "Додано діалоги Add attribute, Add telemetry та Edit value; ключ підказується автодоповненням."],
                      ["2026-12-23", "В Add attribute тип атрибута вибирають картками Server або Shared з поясненням різниці; Client додати з інтерфейсу не можна, про це є примітка."],
                      ["2026-12-24", "В Add attribute тип атрибута — список radio buttons з поясненнями замість карток."],
                      ["2026-12-24", "Під заголовком показано девайс, до якого застосовується дія."]
                    ],
                    "states": [
                      ["Діалог · Add attribute", "new", "", "2026-12-21"],
                      ["Діалог · Add telemetry", "new", "", "2026-12-21"],
                      ["Діалог · Edit value", "new", "", "2026-12-21"],
                      ["Attribute type · Server або Shared картками", "new", "", "2026-12-23"]
                    ],
                    "status": "new"
                  }
                ]
              },
              {
                "id": "tab-telemetry",
                "label": "Latest telemetry",
                "kind": "part",
                "status": "was",
                "go": "tab-telemetry",
                "states": [
                  ["Таблиця ключів", "was"],
                  ["Вибір · рядки позначено", "was"],
                  ["Закріплення · шпилька замість зірки", "was"],
                  ["Фільтр ключів · за типом значення, ключем і значенням", "new", "", "2026-12-24"]
                ],
                "platform": [
                  ["p_tab-telemetry", "Latest telemetry на thingsboard.cloud"]
                ],
                "children": [
                  {
                    "id": "widget-mode",
                    "label": "New widget",
                    "kind": "part",
                    "status": "was",
                    "go": "widget-mode",
                    "states": [
                      ["Бандл · не вибрано", "was"],
                      ["Бандл · Charts, 14 віджетів", "was"],
                      ["Бандл · Tables", "was"],
                      ["Бандл · без змодельованих віджетів", "was"],
                      ["Діалог · New widget", "new", "", "2026-12-21"],
                      ["Галерея · фільтр за типом віджета", "new", "", "2026-12-22"],
                      ["Keys layout, варіант · Chips", "new", "ab", "2026-12-24"],
                      ["Keys layout, варіант · Layers", "new", "ab", "2026-12-24"]
                    ],
                    "platform": [
                      ["p_attr-selected", "На платформі: вибраний рядок і кнопка Show on widget"],
                      ["p_widget-mode_1", "На платформі: вибір бандла і віджета, Add to dashboard"]
                    ],
                    "children": [
                      {
                        "id": "widget-add",
                        "label": "New widget · Dashboard step",
                        "kind": "modal",
                        "status": "was",
                        "go": "widget-add",
                        "states": [
                          ["Дашборд · Select existing dashboard", "was"],
                          ["Дашборд · Create new dashboard", "was"],
                          ["Опція · Open dashboard", "was"]
                        ],
                        "platform": [
                          ["p_widget-add", "Add widget to dashboard на платформі"]
                        ],
                        "changes": [
                          ["2026-12-21", "Вибір дашборда — другий крок діалогу New widget: Create new dashboard або один з наявних."],
                          ["2026-12-22", "Крок Dashboard у степері: картки дашбордів і New dashboard."],
                          ["2026-12-23", "Крок Dashboard допрацьовано."],
                          ["2026-12-24", "Крок без степера: Back to widget стоїть поруч із Cancel."],
                          ["2026-12-24", "Картки дашбордів лежать на сірому тлі, вибір позначає radio; у картках скріншоти дашбордів з тестового акаунта thingsboard.cloud з даними емулятора."]
                        ]
                      }
                    ],
                    "note": "Створення віджета з вибраних ключів. Замінило Widget mode минулого тижня.",
                    "changes": [
                      ["2026-12-21", "Widget mode замінено діалогом New widget: вибрані ключі, бандл і прев’ю віджета."],
                      ["2026-12-21", "Порядок змінено: спершу вибір ключів у таблиці, потім діалог."],
                      ["2026-12-22", "Діалог майже на весь екран: галерея віджетів з фільтром за типом і прев’ю з платформи."],
                      ["2026-12-22", "Додано степер Widget, Dashboard."],
                      ["2026-12-23", "Ключі в діалозі мають іконки типу значення; відкриття діалогу знімає вибір рядків."],
                      ["2026-12-24", "Другий вигляд ключів Layers: один ключ у рядку, порядок міняють перетягуванням; перемикач Keys layout стоїть під прев’ю."],
                      ["2026-12-24", "Степер прибрано; прев’ю на 20% вужче."],
                      ["2026-12-24", "Під фільтром типів віджетів з’являється тінь, коли галерею прокручено."]
                    ]
                  },
                  {
                    "id": "ai-dash",
                    "label": "New AI dashboard",
                    "kind": "part",
                    "since": "2026-12-21",
                    "go": "ai-dash",
                    "note": "Вибір ключів для дашборда, який згенерує AI.",
                    "changes": [
                      ["2026-12-21", "Додано флоу New AI dashboard: кнопка в тулбарі вмикає режим вибору ключів."],
                      ["2026-12-23", "У режимі вибору острів показує лише Select all, дію створення і закриття; кнопки тулбара в цей час неактивні."]
                    ],
                    "states": [
                      ["Режим вибору · острів із дією створення", "new", "", "2026-12-23"]
                    ],
                    "status": "new"
                  }
                ],
                "changes": [
                  ["2026-12-21", "У тулбарі з’явились New widget і New AI dashboard; спершу вибирають ключі, потім дію."],
                  ["2026-12-22", "Колонка часу стала останньою."],
                  ["2026-12-23", "Ключі показано чіпами з іконкою типу значення; заголовок колонки значень — Latest value."],
                  ["2026-12-23", "Рядки без ховера; вибір в одній таблиці знімає вибір в іншій."],
                  ["2026-12-24", "Після пошуку з’явилась іконка фільтра: тип значення, умова для ключа, вміст значення (пропозиція прототипу)."],
                  ["2026-12-24", "У вузькій панелі дії рядка згортаються в меню рядка з Pin і Unpin; колонка часу називається Last update."]
                ]
              },
              {
                "id": "tab-alarms",
                "label": "Alarms",
                "kind": "part",
                "status": "was",
                "go": "tab-alarms",
                "states": [
                  ["Таблиця алармів", "was"],
                  ["Фільтр · Any status", "was"],
                  ["Часове вікно · For all time", "was"],
                  ["Вигляд · рядки списку", "new", "", "2026-12-22"],
                  ["Рядок · непідтверджений", "new", "", "2026-12-23"],
                  ["Рядок · підтверджений", "new", "", "2026-12-23"],
                  ["Рядок · меню дій", "new", "", "2026-12-23"],
                  ["Вигляд рядків, варіант · Plain", "new", "ab", "2026-12-24"],
                  ["Вигляд рядків, варіант · Current (з фоном)", "new", "ab", "2026-12-24"],
                  ["Рядок · активний, з пігулкою Active", "new", "", "2026-12-24"]
                ],
                "platform": [
                  ["p_tab-alarms", "Alarms на thingsboard.cloud"]
                ],
                "changes": [
                  ["2026-12-21", "Додано масові дії над вибраними алармами."],
                  ["2026-12-22", "Аларми показано рядками списку: назва, статус під нею, колонки type, severity та assignee."],
                  ["2026-12-22", "Фільтр алармів відкривається поповером."],
                  ["2026-12-23", "Активний аларм позначено червоним дзвінком; непідтверджені рядки білі з виразнішою назвою, підтверджені сірі з подвійною галочкою."],
                  ["2026-12-23", "Клік по рядку відкриває Alarm details; у рядка є меню дій."],
                  ["2026-12-23", "Acknowledge і Clear змінюють рядки одразу."],
                  ["2026-12-24", "Фільтр — кнопка-іконка одразу після пошуку; вона позначена, коли фільтр задано."],
                  ["2026-12-24", "Типовим став вигляд рядків Plain (перемикач Alarm rows): без фону, непрочитані чорні й жирні, прочитані приглушені цілком; подвійна галочка лишилась."],
                  ["2026-12-24", "Активний аларм: бордова назва і пігулка Active з обводкою та ромбом."],
                  ["2026-12-24", "Assignee з міні-аватаром; Unassigned — сірий текст. У вузькій панелі колонки Assignee немає."],
                  ["2026-12-24", "Прочитані рядки мають ховер і стан вибору."]
                ]
              },
              {
                "id": "tab-logic",
                "label": "Logic",
                "kind": "part",
                "status": "was",
                "go": "tab-logic",
                "states": [
                  ["Підвкладка · Calculated fields", "was"],
                  ["Підвкладка · Alarm rules", "was"],
                  ["Вигляд, варіант · List", "new", "ab", "2026-12-22"],
                  ["Вигляд, варіант · Table", "new", "ab", "2026-12-22"]
                ],
                "platform": [
                  ["p_tab-logic_1", "Calculated fields на thingsboard.cloud"],
                  ["p_tab-logic_2", "Alarm rules на thingsboard.cloud"]
                ],
                "changes": [
                  ["2026-12-22", "Тест: Calculated fields і Alarm rules рядками списку з описом, що робить кожне правило (перемикач Logic rows)."],
                  ["2026-12-23", "У рядках calculated fields показано вираз."],
                  ["2026-12-24", "Код у таблицях набрано меншим шрифтом."]
                ]
              },
              {
                "id": "tab-relations",
                "label": "Relations",
                "kind": "part",
                "status": "was",
                "go": "tab-relations",
                "states": [
                  ["Вигляд · таблиця", "was"],
                  ["Вигляд · діаграма parents → this → children", "was"],
                  ["Дія · Add parent або Add child", "was"],
                  ["Вигляд · дві таблиці, Parents і Children", "new", "", "2026-12-21"]
                ],
                "platform": [
                  ["p_tab-relations", "Relations на thingsboard.cloud"]
                ],
                "children": [
                  {
                    "id": "rel-add",
                    "label": "Add parent / child",
                    "kind": "modal",
                    "status": "was",
                    "go": "rel-add",
                    "states": [
                      ["Напрям · Add parent", "was"],
                      ["Напрям · Add child", "was"],
                      ["Relation type · Custom із власною назвою", "new", "", "2026-12-23"]
                    ],
                    "platform": [
                      ["p_rel-add", "Add relation на платформі"]
                    ],
                    "changes": [
                      ["2026-12-23", "Діалог перебудовано: зв’язок показано в сірому блоці пігулками сутностей, тип — текстом на лінії."],
                      ["2026-12-23", "Relation type — перемикач Contains, Manages, Custom із полем для власного типу."],
                      ["2026-12-23", "Тип сутності вибирають перемикачем з іконками, саму сутність — у таблиці з пошуком і radio."],
                      ["2026-12-23", "Additional info стоїть під типом зв’язку."]
                    ]
                  }
                ],
                "changes": [
                  ["2026-12-21", "Перемикач вигляду повернувся у вкладку; типовий вигляд — таблиці Parents і Children."],
                  ["2026-12-21", "Іконки Parents і Children без стрілок."],
                  ["2026-12-23", "Parents і Children — дві окремі таблиці."]
                ]
              },
              {
                "id": "tab-activity",
                "label": "Activity",
                "kind": "part",
                "status": "was",
                "go": "tab-activity",
                "states": [
                  ["Підвкладка · Events", "was"],
                  ["Підвкладка · Audit logs", "was"],
                  ["Підвкладка · Version control", "was"],
                  ["Часове вікно · last 30 days", "was"]
                ],
                "platform": [
                  ["p_tab-activity_1", "Events на thingsboard.cloud"],
                  ["p_tab-activity_2", "Audit logs на thingsboard.cloud"],
                  ["p_tab-activity_3", "Version control на thingsboard.cloud"]
                ],
                "changes": [
                  ["2026-12-21", "Тип події вибирають сегментованим перемикачем замість списку."],
                  ["2026-12-23", "Рядки Events і Audit logs без ховера: вони нічого не відкривають."]
                ]
              },
              {
                "id": "check-conn",
                "label": "Check connectivity",
                "kind": "modal",
                "status": "was",
                "go": "check-conn",
                "states": [
                  ["Protocol · HTTP, MQTT або CoAP", "was"],
                  ["ОС · Windows, MacOS або Linux", "was"],
                  ["Latest telemetry · таблиця", "was"],
                  ["Вибір Protocol і ОС · списками", "was"],
                  ["Стан девайса · у заголовку", "was"],
                  ["Команди · для MQTT Basic і X.509", "was"],
                  ["Режим · після створення девайса", "was"],
                  ["Protocol · один, поле неактивне з поясненням", "was"],
                  ["Protocol · один, показано як інформацію", "new", "", "2026-12-22"],
                  ["Телеметрія · надходить наживо", "new", "", "2026-12-23"]
                ],
                "platform": [
                  ["p_check-conn_1", "Check connectivity на платформі · HTTP (токен приховано)"],
                  ["p_check-conn_2", "Check connectivity на платформі · MQTT, з вкладкою Docker"]
                ],
                "changes": [
                  ["2026-12-21", "Прибрано вступний рядок; перемикачі Protocol і ОС отримали іконки."],
                  ["2026-12-22", "Діалог перебудовано: налаштування та інструкція зліва, стан і телеметрія справа; інструкція кроками."],
                  ["2026-12-22", "Один протокол показано як інформацію, а не як вибір."],
                  ["2026-12-22", "Додано Docker серед ОС."],
                  ["2026-12-23", "Ширина 650 px; Protocol — перемикач із підписом, Protocol та ОС у сірому блоці."],
                  ["2026-12-23", "Телеметрія внизу на всю ширину, значення надходять наживо; стан стоїть біля кроку 3."],
                  ["2026-12-23", "Заголовки Settings та Instructions прибрано; лінії кроків вирівняно."],
                  ["2026-12-24", "Під заголовком показано девайс, до якого застосовується дія (applies to)."],
                  ["2026-12-24", "Protocol і Operating system стоять у сірій смузі на всю ширину діалогу, під нею дивайдер."],
                  ["2026-12-24", "Блоки команд світлі, у рамці; біля команди є перемикач MQTT / MQTTs."],
                  ["2026-12-24", "Отримана телеметрія — світла таблиця в округлому блоці."]
                ]
              },
              {
                "id": "delete",
                "label": "Header menu · Delete",
                "kind": "modal",
                "status": "was",
                "go": "header-menu",
                "states": [
                  ["Пункт меню · Generate dashboard with AI", "was"],
                  ["Пункт меню · Delete device", "was"],
                  ["Copy ID · кнопкою в заголовку", "was"]
                ],
                "platform": [
                  ["p_delete", "Підтвердження Delete device на платформі"]
                ],
                "changes": [
                  ["2026-12-21", "Delete device у меню і кнопка підтвердження червоні."],
                  ["2026-12-23", "Заголовок підтвердження називає девайс; під заголовком є дивайдер."],
                  ["2026-12-24", "Підтвердження видалення: під заголовком показано девайс, до якого застосовується дія."],
                  ["2026-12-24", "Меню ⋮ стоїть у верхній смужці заголовка, поруч із AI dashboard і Copy ID."]
                ]
              }
            ],
            "changes": [
              ["2026-12-21", "Вкладки й перемикачі другого рівня в новому стилі; другий рівень — сегментований перемикач."],
              ["2026-12-21", "Тулбари таблиць у вкладках стали 56 px заввишки."],
              ["2026-12-22", "Name і Description редагуються прямо в заголовку."],
              ["2026-12-22", "Тулбар таблиці лишається на місці під час прокрутки."],
              ["2026-12-23", "Угорі Overview з’явились повідомлення; у смужці фактів Owner замість Customer."],
              ["2026-12-24", "Заголовок за замовчуванням — варіант Top bar (перемикач Entity header): угорі смужка з типом сутності зліва та діями справа (AI dashboard, Copy ID, розгорнути, меню, закрити), під нею назва."],
              ["2026-12-24", "Опис стоїть під назвою; Label став рядком у Details."],
              ["2026-12-24", "Назву й опис редагують у звичайному полі з обводкою на всю ширину, з галочкою і хрестиком у тому ж рядку."],
              ["2026-12-24", "З активним алармом вкладка Alarms стоїть одразу після Overview."],
              ["2026-12-24", "Дії заголовка лишаються у верхньому правому куті за будь-якої ширини; довга назва обрізається трьома крапками."],
              ["2026-12-24", "Вузька панель (600 px і менше): кнопки тулбара з текстом згортаються в іконки, у таблицях ключів час стоїть у два рядки."]
            ]
          },
          {
            "id": "dev-page",
            "label": "Device page",
            "kind": "screen",
            "status": "was",
            "go": "dev-page",
            "states": [
              ["Компонування · таймлайн зліва, Details справа", "was"],
              ["Компонування · Details зліва, дані справа", "was"],
              ["Картка Connection", "was"],
              ["Редагування, варіант 1 · By sections", "was", "ab"],
              ["Редагування, варіант 2 · Inline", "was", "ab"]
            ],
            "platform": [
              ["p_dev-page", "Сторінка девайса на thingsboard.cloud"]
            ],
            "changes": [
              ["2026-12-21", "Бічну колонку перебудовано: факти сторінки та картки секцій."],
              ["2026-12-21", "Rule chain із Processing відкривається окремою сторінкою."],
              ["2026-12-22", "У бічній картці з’явилась смужка фактів; рівні вкладок розведено."],
              ["2026-12-23", "У фактах Owner замість Customer; факти стоять в один ряд."],
              ["2026-12-23", "Таблиці й списки на повній сторінці в тому ж стилі, що в панелі; картки Overview вирівняно."],
              ["2026-12-24", "Тип сутності показано малим рядком з іконкою над назвою замість великої плитки; опис стоїть під назвою."],
              ["2026-12-24", "Смужку фактів за замовчуванням сховано; угорі одне повідомлення про активний аларм."]
            ],
            "children": [
              {
                "id": "rule-chain",
                "label": "Rule chain page",
                "kind": "screen",
                "since": "2026-12-21",
                "go": "rule-chain",
                "note": "Сторінка rule chain, на яку веде посилання з Processing. Rule chain — ланцюжок правил, який обробляє повідомлення девайса.",
                "changes": [
                  ["2026-12-21", "Додано сторінку Rule chain: редактор із вузлами, як на платформі."]
                ],
                "status": "new"
              }
            ]
          }
        ]
      },
      {
        "id": "profiles",
        "label": "Device profiles",
        "kind": "screen",
        "status": "was",
        "note": "Список профілів, панель і сторінка профілю.",
        "children": [
          {
            "id": "prof-list",
            "label": "Profiles list",
            "kind": "screen",
            "status": "was",
            "go": "prof-list",
            "states": [
              ["Список профілів", "was"],
              ["Рядок Default · позначка", "was"],
              ["Ширина · вузький список з панеллю", "was"],
              ["Дії рядка · на ховер", "was"]
            ],
            "platform": [
              ["p_prof-list", "Список Device profiles на платформі"]
            ],
            "children": [
              {
                "id": "prof-addmenu",
                "label": "Add profile menu",
                "kind": "modal",
                "status": "was",
                "go": "prof-addmenu",
                "states": [
                  ["Пункт · Create new device profile", "was"],
                  ["Пункт · Import device profile", "was"]
                ],
                "platform": [
                  ["p_prof-addmenu", "Меню Add device profile на платформі"]
                ],
                "children": [
                  {
                    "id": "prof-add",
                    "label": "Add device profile",
                    "kind": "modal",
                    "status": "was",
                    "go": "prof-add",
                    "states": [
                      ["Крок 1 · Device profile details", "was"],
                      ["Крок 2 · Transport: Default", "was"],
                      ["Крок 2 · Transport: MQTT", "was"],
                      ["Крок 2 · Transport: CoAP", "was"],
                      ["Крок 2 · Transport: LwM2M", "was"],
                      ["Крок 2 · Transport: SNMP", "was"],
                      ["Крок 3 · Provisioning: Disabled", "was"],
                      ["Крок 3 · Provisioning: Allow to create new devices", "was"],
                      ["Крок 3 · Provisioning: Check pre-provisioned devices", "was"],
                      ["Крок 3 · Provisioning: X509 Certificates Chain", "was"]
                    ],
                    "platform": [
                      ["p_prof-add_1", "Add device profile на платформі, крок 1 · Device profile details"],
                      ["p_prof-add_2", "Add device profile на платформі, крок 2 · Transport configuration"],
                      ["p_prof-add_3", "Add device profile на платформі, крок 3 · Device provisioning"]
                    ]
                  }
                ]
              }
            ]
          },
          {
            "id": "prof-panel",
            "label": "Profile panel & page",
            "kind": "screen",
            "status": "was",
            "go": "prof-panel",
            "states": [
              ["Details · лише назва", "was"],
              ["Summary", "was"],
              ["Таймлайн девайсів профілю", "was"],
              ["Заголовок · факти Transport, Queue, Rule chain", "was"],
              ["Блоки · кожен зі своїм Edit", "was"],
              ["Devices with this profile · список", "was"]
            ],
            "platform": [
              ["p_prof-panel_1", "Details профілю на thingsboard.cloud"],
              ["p_prof-panel_2", "Transport configuration на thingsboard.cloud"],
              ["p_prof-panel_3", "Device provisioning на thingsboard.cloud"]
            ],
            "children": [
              {
                "id": "prof-proc",
                "label": "Processing · queue",
                "kind": "part",
                "status": "was",
                "go": "prof-proc",
                "states": [
                  ["Queue · Main", "was"],
                  ["Queue · HighPriority", "was"],
                  ["Queue · SequentialByOriginator", "was"],
                  ["Queue · LowPriority, deprecated", "was"]
                ],
                "platform": [
                  ["p_prof-panel_1", "На платформі Queue і rule chain — поля у Details профілю"]
                ],
                "children": [
                  {
                    "id": "prof-queue",
                    "label": "Change processing?",
                    "kind": "modal",
                    "status": "was",
                    "states": [
                      ["Діалог · підтвердження зміни черги", "was"]
                    ],
                    "platformNote": "Відповідника на платформі немає: це рішення прототипу.",
                    "go": "prof-proc"
                  }
                ]
              },
              {
                "id": "prof-image",
                "label": "Profile image",
                "kind": "modal",
                "status": "was",
                "states": [
                  ["Зображення · не вибрано", "was"],
                  ["Зображення · Browse from gallery", "was"],
                  ["Зображення · Set link", "was"]
                ],
                "platform": [
                  ["p_prof-add_1", "На платформі Device profile image — поле внизу першого кроку візарда"]
                ],
                "go": "prof-panel"
              }
            ],
            "changes": [
              ["2026-12-21", "Processing, Firmware & software та Mobile app стали згорнутими групами з підсумком."],
              ["2026-12-21", "Queue показано пігулкою."],
              ["2026-12-23", "Групи полів відкриті за замовчуванням (перемикач Field groups)."],
              ["2026-12-24", "Заголовок у варіанті Top bar: тип Device profile і дії у верхній смужці, назва під нею."]
            ]
          }
        ]
      },
      {
        "id": "rules",
        "label": "Спільні правила",
        "kind": "rule",
        "status": "was",
        "note": "Правила, які діють на всіх екранах і модалках одразу.",
        "children": [
          {
            "id": "rule-edit",
            "label": "Edit: By sections / Inline",
            "kind": "rule",
            "status": "was",
            "states": [
              ["Варіант 1 · By sections", "was", "ab"],
              ["Варіант 2 · Inline", "was", "ab"]
            ],
            "changes": [
              ["2026-12-21", "Варіант Inline став типовим."],
              ["2026-12-22", "У варіанті Inline тепер редагуються Name, Label і Description."],
              ["2026-12-24", "Назва й опис у заголовку редагуються у звичайному полі з обводкою, з галочкою і хрестиком у рядку."],
              ["2026-12-24", "Deep links більше не перемикають прототип на By sections: після Open in prototype лишається типове inline-редагування."]
            ],
            "go": "details"
          },
          {
            "id": "rule-ib",
            "label": "Icon button",
            "kind": "rule",
            "status": "was",
            "states": [
              ["Розмір · 24 px у рядках і картках", "was"],
              ["Розмір · 28 px у заголовках і тулбарах", "was"],
              ["Стан · ховер", "was"],
              ["Стан · disabled", "was"]
            ],
            "changes": [
              ["2026-12-21", "Icon button зведено до одного розміру контролів сторінки."]
            ],
            "go": "dev-list"
          },
          {
            "id": "rule-status",
            "label": "Status chips",
            "kind": "rule",
            "status": "was",
            "states": [
              ["Статус · Active з крапкою", "was"],
              ["Статус · Inactive з кільцем", "was"],
              ["Аларм · пігулка Active з ромбом", "new", "", "2026-12-24"]
            ],
            "changes": [
              ["2026-12-21", "Статус Connected / Disconnected прибрано: у девайса один State, Active або Inactive."],
              ["2026-12-22", "State на Overview показано чіпом."],
              ["2026-12-24", "Чіпи State темніших зеленого і червоного; у Inactive товстіше кільце. Чіпи severity тієї ж ваги."],
              ["2026-12-24", "Активний аларм позначає бордова пігулка Active з обводкою і ромбом."]
            ],
            "go": "dev-list"
          },
          {
            "id": "rule-modal",
            "label": "Modals",
            "kind": "rule",
            "status": "was",
            "states": [
              ["Поля · рядками, назва зліва", "was"],
              ["Степер · в один рядок", "was"],
              ["Футер · Back, Cancel, Next, Add", "was"],
              ["Контекст, варіант · Applies to під заголовком", "new", "ab", "2026-12-24"],
              ["Контекст, варіант · Current (кожен діалог по-своєму)", "new", "ab", "2026-12-24"]
            ],
            "changes": [
              ["2026-12-21", "Діалоги зібрано з тих самих контролів, що й сторінка."],
              ["2026-12-22", "У діалогах з’явилась картка сутності; степер як в Add new device."],
              ["2026-12-23", "Єдиний заголовок: 56 px, назва по центру висоти, під ним дивайдер. У діалогах зі степером дивайдера немає."],
              ["2026-12-23", "У футері Cancel зліва, дія справа; кнопка видалення червона."],
              ["2026-12-23", "Вибір типу — картки з описом або radio buttons залежно від кількості тексту."],
              ["2026-12-24", "Єдиний спосіб показати, до чого застосовується діалог: під заголовком applies to з іконкою і назвою сутності; якщо сутностей кілька — їх кількість, назви на ховер (перемикач Dialog context)."],
              ["2026-12-24", "Бокові відступи в усіх діалогах 20 px замість 24."],
              ["2026-12-24", "Вибір типу з поясненнями — список radio buttons (credentials, тип атрибута)."],
              ["2026-12-24", "Підтвердження видалення: короткий заголовок, під ним те, що видаляють."]
            ],
            "go": "add-dev"
          },
          {
            "id": "rule-ph",
            "label": "Placeholders",
            "kind": "rule",
            "status": "was",
            "states": [
              ["Тип підказки · приклад: e.g. Thermostat T-101", "was"],
              ["Тип підказки · заклик: Start typing a group name", "was"],
              ["Тип підказки · пояснення: What it is, where it is installed", "was"]
            ],
            "go": "add-dev"
          },
          {
            "id": "rule-ai",
            "label": "AI block style",
            "kind": "rule",
            "since": "2026-12-21",
            "go": "dev-panel",
            "note": "Вигляд прототипу вирівняно під AI-блок платформи: з нього взято стилі елементів.",
            "changes": [
              ["2026-12-21", "Кнопки з обводкою, контроли 32 px, один вигляд чекбокса; іконки Material Icons Round; тонкі дивайдери."],
              ["2026-12-21", "Заголовки таблиць, блоки коду, малі контроли, діалоги та пігулки сутностей у тому ж стилі."],
              ["2026-12-22", "Кути кнопок на 2 px менші: 6 px замість 8, у малих кнопок рядка 4 замість 6."],
              ["2026-12-23", "Пояснення в діалогах темно-зелені; дія в повідомленні — чорне посилання."],
              ["2026-12-24", "Поля вводу й випадаючі списки в одному вигляді: обводка 1 px, радіус 6 px."],
              ["2026-12-24", "Switch — проста пігулка, зелена, коли ввімкнено."],
              ["2026-12-24", "Блок коду світлий, у рамці."],
              ["2026-12-24", "Контекстні меню, які не вміщаються під кнопкою, відкриваються вгору й не виходять за екран."]
            ],
            "states": [
              ["Кнопка · з обводкою, 32 px", "new", "", "2026-12-21"],
              ["Іконки · Material Icons Round", "new", "", "2026-12-21"]
            ],
            "status": "new"
          },
          {
            "id": "rule-table",
            "label": "Tables",
            "kind": "rule",
            "since": "2026-12-21",
            "go": "tab-attributes",
            "note": "Правила для таблиць у вкладках, на Overview і в списку сутностей.",
            "changes": [
              ["2026-12-21", "Тулбар таблиці 56 px; заголовки колонок у стилі AI-блоку."],
              ["2026-12-22", "Колонка часу остання; тулбар лишається на місці під час прокрутки."],
              ["2026-12-23", "Усі дивайдери рядків однакові; під заголовком одна лінія."],
              ["2026-12-23", "Рядки, які нічого не відкривають, не мають ховера."],
              ["2026-12-23", "Відносний час скорочено: N h ago, N d ago."],
              ["2026-12-24", "Колонка Last update time називається Last update; у тулбарах таблиць лівий відступ 12 px."],
              ["2026-12-24", "У вузькій панелі таблиці ключів віддають місце значенню, а дії рядка згортаються в меню рядка."],
              ["2026-12-24", "У Latest telemetry та Attributes після пошуку є фільтр ключів (пропозиція прототипу)."]
            ],
            "status": "new"
          },
          {
            "id": "rule-select",
            "label": "Selection island",
            "kind": "rule",
            "since": "2026-12-23",
            "go": "sel-island",
            "note": "Як показано вибрані рядки в таблицях вкладок і в списку сутностей.",
            "changes": [
              ["2026-12-23", "Вибрані рядки показує темний плаваючий острів унизу: лічильник, Select all, дії, Delete останнім, закриття."],
              ["2026-12-23", "Якщо острів не вміщається в панель, дії згортаються в іконки."],
              ["2026-12-23", "Вибір у другій таблиці знімає вибір у першій; кнопки тулбара неактивні, поки йде вибір для дії."]
            ],
            "states": [
              ["Острів · масові дії", "new", "", "2026-12-23"],
              ["Острів · режим вибору для однієї дії", "new", "", "2026-12-23"],
              ["Острів · згорнутий в іконки", "new", "", "2026-12-23"],
              ["Вигляд, варіант · Island", "new", "ab", "2026-12-23"],
              ["Вигляд, варіант · Top", "new", "ab", "2026-12-23"]
            ],
            "status": "new"
          },
          {
            "id": "rule-entcard",
            "label": "Entity hover card",
            "kind": "rule",
            "status": "new",
            "since": "2026-12-24",
            "note": "Картка, яка з’являється на ховер над пігулкою сутності. Окремого deep link немає, тому скріншота тут немає.",
            "changes": [
              ["2026-12-24", "Додано картку на ховер для пігулок девайсів і device profiles: назва з типом, під нею кілька полів (для профілю — Profile type, Transport type, Default)."],
              ["2026-12-24", "Картка працює на пігулці Device profile в Details та на originator в Alarm details; кнопки Open у ній немає."],
              ["2026-12-24", "В Activity аларму пігулки користувачів показують картку користувача."]
            ],
            "states": [
              ["Картка · device profile", "new", "", "2026-12-24"],
              ["Картка · device", "new", "", "2026-12-24"],
              ["Картка · користувач", "new", "", "2026-12-24"]
            ],
            "platformNote": "Відповідника на платформі немає: це рішення прототипу."
          },
          {
            "id": "rule-ill",
            "label": "Illustrations",
            "kind": "rule",
            "since": "2026-12-23",
            "go": "add-dev",
            "note": "Ілюстрації для пояснень у діалогах.",
            "changes": [
              ["2026-12-23", "Намальовано дві ілюстрації: девайс надсилає дані в ThingsBoard, і девайси підключаються через gateway."],
              ["2026-12-23", "Стиль: градієнтні заливки, круглі форми, товсті лінії; темно-зелений, зелений і бежевий."],
              ["2026-12-23", "Додано другий варіант обох ілюстрацій: схема з ліній і точок (перемикач Illustrations)."],
              ["2026-12-23", "У картинці девайса плитка світло-зелена з темним ядром, як девайси в картинці gateway; сама картинка трохи більша."],
              ["2026-12-23", "Ніжки девайса того ж кольору, що й плитка; точки в ядрі немає; бежеві кола й дрібні деталі стали білими."],
              ["2026-12-24", "Третя ілюстрація — для пояснення про entity group: девайси в теці, customer поруч."],
              ["2026-12-24", "Ілюстрації анімовано: точки даних рухаються вздовж зв’язків; у картинці групи девайси по одному стають у теку. Підписів у картинках немає."],
              ["2026-12-24", "Картинку девайса спрощено: без кола позаду і двох малих квадратів; у gateway прибрано малий квадрат."]
            ],
            "states": [
              ["Вигляд, варіант · Filled", "new", "ab", "2026-12-23"],
              ["Вигляд, варіант · Lines and dots", "new", "ab", "2026-12-23"],
              ["Ілюстрація · entity group", "new", "", "2026-12-24"]
            ],
            "verify": "Точні кольори бренду: зелений і бежевий підібрано на око.",
            "status": "new"
          },
          {
            "id": "rule-proto",
            "label": "Prototype tools",
            "kind": "rule",
            "since": "2026-12-22",
            "note": "Службові речі самого прототипу; у продукт не йдуть.",
            "changes": [
              ["2026-12-22", "У кутку з’явилась мітка збірки з номером і часом; перемикач сутностей переїхав у лівий нижній кут."],
              ["2026-12-22", "Якщо збережені налаштування старіші за збірку, прототип попереджає про це."],
              ["2026-12-23", "Сторінка перевіряє, чи опубліковано новішу збірку, і лише тоді пропонує перезавантажитись."],
              ["2026-12-23", "Дерево змін стало окремою сторінкою з перемикачем робочих днів."],
              ["2026-12-23", "Кнопка дерева в панелі інструментів підписана днем звіту, наприклад Report 23.12."],
              ["2026-12-23", "Чистка швидкодії: вкладки, панель і діалоги відкриваються у 4–7 разів швидше; збірка сама зупиняється, якщо в стилі потрапляє правило, що гальмує сторінку."],
              ["2026-12-24", "Поки сторінка збирається, її закривають три крапки завантаження, як на платформі; раніше було видно напівзібрані стани."],
              ["2026-12-24", "Deep links відкривають екрани в типовому inline-редагуванні, тому сьогоднішні скріни екранів девайса відрізняються від попередніх днів ще й цим."],
              ["2026-12-24", "Нові перемикачі дизайнера: Entity header, Header type, Facts strip, Create dialog, Create fields, Section buttons, Row labels, Label icons, Alarm rows, Dialog context, Owner / group actions."],
              ["2026-12-24", "Експеримент Shell: логотип у верхній смузі на всю ширину вікна замість логотипа в боковому меню (типово Logo in menu)."]
            ],
            "status": "new"
          }
        ]
      }
    ]
  }
};
