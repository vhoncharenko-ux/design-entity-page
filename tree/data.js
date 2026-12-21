/* Weekly report data: Entity page prototype, Devices + Device profiles, 11–17 December 2026.
   Baseline ("було") = build of commit 17b9961 (10.12, 21:52). Current ("стало") = build of 17.12.
   status: "was" (existed at the start of 11.12) | "new" (added in the period) | "gone" (existed, removed in the period)
   changed: true = existed and was reworked in the period
   kind: "screen" (page, panel) | "part" (tab or section of a screen) | "modal" (dialog, menu, wizard) | "rule" (shared UI rule)
   states: [text, "was" | "new", optional "ab"]; text reads "what · which variant or state"; "ab" marks an A/B design variant still to be chosen; shots: [file, "before" | "after" | "now" | "platform", caption]; "now" = re-taken from the build of 18.12; platformNote: why a node has no platform screenshot; "platform" = thingsboard.cloud, captured 10.12 (27.11 for the details page) and 18.12 (dialogs, groups, wizards; access tokens and the tenant e-mail are masked) */
window.REPORT = {
  period: "11–17 грудня 2026",
  commits: 196,
  baseline: "початок 11.12, коміт 17b9961",
  tree: {
    id: "root", label: "Entity page", kind: "screen", status: "was",
    note: "Прототип сторінок сутностей ThingsBoard. У звіті дві сутності, над якими йшла робота цього тижня.",
    children: [
      {
        id: "devices", label: "Devices", kind: "screen", status: "was",
        note: "Список девайсів, панель девайса (split view) і повна сторінка.",
        children: [
          {
            id: "dev-list", label: "Devices list", kind: "screen", status: "was", changed: true, when: "14–17.12",
            changes: [
              "Групи переїхали з випадаючого меню в заголовку в окрему колонку зліва.",
              "Рядки стали 40 px: компактні чекбокси, дії рядка з’являються на ховер, Delete з рядка прибрано.",
              "Статус показується чіпом з маркером: крапка для Active, кільце для Inactive.",
              "Add device, Device filter і Add group були заглушками, тепер відкривають свої меню, панель і модалки.",
              "Пошук у тулбарі справді фільтрує рядки."
            ],
            states: [["Ширина · повний список з усіма колонками", "was"], ["Ширина · вузький список поруч із панеллю", "was"], ["Пагінація", "was"], ["Статус рядка · Active або Inactive чіпом", "new"], ["Дії рядка · згорнуті в ⋮ у вузькому списку", "new"], ["Пошук · результати фільтрації", "new"], ["Рядок gateway · маркер біля назви", "new"], ["Відкритий рядок · шеврон у кінці", "new"]],
            shots: [["o_dev-list", "before", "Список на 11.12"], ["n_dev-list", "after", "Список зараз"], ["n_sys-status", "after", "Рядки 40 px, чіпи статусу, дії на ховер"], ["p_dev-list", "platform", "Список девайсів на thingsboard.cloud"]],
            children: [
              {
                id: "grp-col", label: "Groups column", kind: "part", status: "new", when: "11–17.12",
                changes: [
                  "Окрема колонка груп замість меню в заголовку сторінки.",
                  "Пошук груп, вкладки All / Public / Private, ⋮ на ховер.",
                  "Згортається в рейку 44 px з назвою поточної групи; згорнута за замовчуванням."
                ],
                states: [["Колонка · розгорнута", "new"], ["Колонка · згорнута в рейку", "new"], ["Пошук груп · результати", "new"], ["Фільтр · All, Public або Private", "new"], ["Група · вибрана", "new"], ["Група · меню ⋮ на ховер", "new"]],
                shots: [["o_grp-col", "before", "Було: групи у випадаючому меню заголовка"], ["n_grp-col_1", "after", "Колонка груп"], ["n_grp-col_2", "after", "Меню групи"], ["n_grp-col_3", "after", "Згорнута в рейку"], ["p_dev-list", "platform", "На платформі групи відкриваються окремою вкладкою Groups"], ["p_grp-list", "platform", "На платформі: вкладка Groups зі списком груп (18.12)"], ["p_grp-open", "platform", "На платформі: відкрита група — девайси групи окремою сторінкою"]],
                children: [
                  {
                    id: "grp-add", label: "Add entity group", kind: "modal", status: "new", when: "14.12",
                    changes: ["Створення групи в один крок.", "Доступ як на платформі: Private або Share with customer з правами.", "На платформі це візард на 2 кроки (Entity group details, потім Share entity group); у прототипі все в одному кроці."],
                    states: [["Доступ · Private", "new"], ["Доступ · Share with customer, з Users і Permissions", "new"], ["Кнопка Add · неактивна без назви", "new"]],
                    shots: [["n_grp-add", "after", "Add entity group"], ["p_grp-add_1", "platform", "Add entity group на платформі, крок 1 · Entity group details"], ["p_grp-add_2", "platform", "Add entity group на платформі, крок 2 · Share entity group"]]
                  },
                  {
                    id: "grp-details", label: "Entity group details", kind: "modal", status: "new", when: "15.12",
                    changes: ["Повноекранна модалка, звірена з thingsboard.cloud.", "Живе за правилами entity page: дії в заголовку, Edit по блоках, без FAB."],
                    states: [["Вкладка · Details", "new"], ["Вкладка · Columns", "new"], ["Вкладка · Settings", "new"], ["Вкладка · Actions", "new"], ["Вкладка · Permissions", "new"], ["Вкладка · Attributes", "new"], ["Вкладка · Latest telemetry", "new"], ["Вкладка · Audit logs", "new"], ["Вкладка · Version control", "new"], ["Блок · у редагуванні", "new"]],
                    shots: [["n_grp-details", "after", "Entity group details"], ["p_grp-details_1", "platform", "Entity group details на платформі · Details"], ["p_grp-details_2", "platform", "Entity group details на платформі · Columns"], ["p_grp-details_3", "platform", "Entity group details на платформі · Settings"], ["p_grp-details_4", "platform", "Entity group details на платформі · Actions"], ["p_grp-details_5", "platform", "Entity group details на платформі · Permissions"]]
                  },
                  {
                    id: "grp-actions", label: "Group actions", kind: "modal", status: "new", when: "14–15.12",
                    changes: ["Три діалоги з меню групи: Share entity group, підтвердження Make public і Delete entity group."],
                    states: [["Діалог · Share entity group", "new"], ["Діалог · Make entity group public?", "new"], ["Діалог · Delete entity group?", "new"]],
                    shots: [["n_grp-col_2", "after", "Меню групи, з якого відкриваються діалоги"], ["p_grp-share", "platform", "Share entity group на платформі"], ["p_grp-public", "platform", "Make entity group public? на платформі"], ["p_grp-delete", "platform", "Delete entity group? на платформі"]]
                  }
                ]
              },
              {
                id: "dev-filter", label: "Device filter", kind: "modal", status: "new", when: "15.12",
                changes: ["Панель фільтра як на платформі: Device profile і Device state, Reset / Update."],
                states: [["Фільтр · порожній", "new"], ["Фільтр · за Device profile", "new"], ["Фільтр · за Device state", "new"]],
                shots: [["n_dev-filter", "after", "Device filter"], ["p_dev-filter", "platform", "Device filter на платформі"]]
              },
              {
                id: "add-menu", label: "Add device menu", kind: "modal", status: "new", when: "15–17.12",
                changes: ["Меню кнопки Add device з тими самими пунктами, що на платформі."],
                states: [["Пункт · Add new device", "new"], ["Пункт · Add emulator", "new"], ["Пункт · Import device", "new"], ["Пункт · Add from IoT Hub", "new"]],
                shots: [["n_add-menu", "after", "Меню Add device"], ["p_add-menu", "platform", "Меню Add device на платформі"]],
                children: [
                  {
                    id: "add-dev", label: "Add new device", kind: "modal", status: "new", when: "17.12",
                    changes: [
                      "Візард на два кроки: Device details і Credentials.",
                      "Три типи credentials з генерацією значень.",
                      "Відповідь сервера перемикається: створено, створено без діалогу, ліміт девайсів."
                    ],
                    states: [["Крок 1 · Device details", "new"], ["Крок 2 · Credentials: Access token", "new"], ["Крок 2 · Credentials: X.509", "new"], ["Крок 2 · Credentials: MQTT Basic", "new"], ["Помилка · обов’язкове поле порожнє", "new"], ["Відповідь сервера · ліміт девайсів вичерпано", "new"], ["Відповідь сервера · девайс створено", "new"]],
                    shots: [["n_add-dev_1", "after", "Крок 1 · Device details"], ["n_add-dev_2", "after", "Крок 2 · Access token"], ["n_add-dev_3", "after", "Крок 2 · MQTT Basic"], ["p_add-dev_1", "platform", "Add new device на платформі, крок 1 · Device details"], ["p_add-dev_2", "platform", "Add new device на платформі, крок 2 · Credentials (токен приховано)"]]
                  },
                  {
                    id: "add-created", label: "Device created", kind: "modal", status: "new", when: "17.12",
                    changes: ["Після створення відкривається Check connectivity для нового девайса.", "Перемикач Do not show again вимикає цей діалог."],
                    states: [["Телеметрія · ще немає даних", "new"], ["Перемикач · Do not show again", "new"]],
                    shots: [["n_add-created", "after", "Device created. Let’s check connectivity!"], ["p_add-created", "platform", "Device created. Let's check connectivity! на платформі (токен приховано)"]]
                  },
                  {
                    id: "add-import", label: "Import device", kind: "modal", status: "new", when: "17.12",
                    changes: ["Імпорт зі зразком devices.csv, тексти як на платформі.", "18.12: степер горизонтальний на три кроки, як в інших візардах; створення — стан завантаження, результат показується в тому ж діалозі. На платформі степер вертикальний на п’ять кроків.", "18.12: у Select columns type звичайні поля з рамкою."],
                    states: [["Крок 1 · Select a file", "new"], ["Крок 2 · Import configuration", "new"], ["Крок 3 · Select columns type", "new"], ["Стан · створення, діалог заблоковано", "new"], ["Результат · created, updated або error", "new"]],
                    shots: [["n_add-import_1", "now", "Крок 1 · Select a file"], ["n_add-import_2", "now", "Крок 3 · Select columns type"], ["n_add-import_3", "now", "Результат у тому ж діалозі"], ["p_add-import_1", "platform", "Import device на платформі, крок 1 · Select a file"], ["p_add-import_2", "platform", "Import device на платформі, крок 2 · Import configuration"]]
                  },
                  {
                    id: "add-hub", label: "Add from IoT Hub", kind: "modal", status: "new", when: "17.12",
                    changes: ["Каталог пристроїв з IoT Hub: 60 позицій на 5 сторінках.", "Візард підключення на чотири кроки з реальними текстами інструкцій.", "18.12: інструкція подана пронумерованими кроками з тим самим блоком коду, що в Check connectivity."],
                    states: [["Каталог · список пристроїв", "new"], ["Каталог · пошук і Filter", "new"], ["Connect, крок 1 · Prerequisites", "new"], ["Connect, крок 2 · Configuration", "new"], ["Connect, крок 3 · Provisioning", "new"], ["Connect, крок 4 · Run script & verify", "new"]],
                    shots: [["n_add-hub_1", "after", "Каталог IoT Hub"], ["n_add-hub_2", "now", "Connect “Raspberry Pi 4”, крок 1 · Prerequisites"], ["n_add-hub_3", "now", "Connect “Raspberry Pi 4”, крок 4 · Run Script & Verify"], ["p_add-hub", "platform", "IoT Hub на thingsboard.cloud"]]
                  }
                ]
              }
            ]
          },
          {
            id: "dev-panel", label: "Device panel", kind: "screen", status: "was", changed: true, when: "14–17.12",
            changes: [
              "У заголовку з’явилась смужка здоров’я; статусний чіп і олівець прибрано, Copy ID винесено кнопкою.",
              "Overview перебудовано: Details, закріплені атрибути, телеметрія графіками, аларми, далі решта секцій.",
              "Редагування має два варіанти, однакові в панелі й на сторінці: By sections або Inline."
            ],
            states: [["Девайс · активний", "was"], ["Девайс · неактивний, з повідомленням про причину", "was"], ["Заголовок · смужка здоров’я", "new"], ["Редагування, варіант 1 · By sections", "new", "ab"], ["Редагування, варіант 2 · Inline", "new", "ab"]],
            shots: [["o_dev-panel", "before", "Панель на 11.12"], ["n_dev-panel", "after", "Панель зараз"], ["o_dev-panel_2", "before", "Неактивний девайс, 11.12"], ["n_dev-panel_2", "after", "Неактивний девайс зараз"], ["p_dev-panel", "platform", "Панель девайса на thingsboard.cloud"]],
            children: [
              {
                id: "health", platformNote: "Відповідника на платформі немає: це рішення прототипу.", label: "Health strip", kind: "part", status: "new", when: "15–17.12",
                changes: ["Три факти, які видно одразу: стан, остання телеметрія, аларми.", "Alarms веде на вкладку Alarms.", "21.12: перший факт тепер State — Active / Inactive з last activity. Раніше тут стояло Connected / Disconnected, хоча це був той самий Active під іншою назвою."],
                states: [["State · Active, з last activity", "new"], ["State · Inactive", "new"], ["Last telemetry · дані застаріли", "new"], ["Alarms · N active із severity", "new"], ["Alarms · No active alarms", "new"]],
                shots: [["n_health_1", "now", "Active девайс"], ["n_health_2", "now", "Inactive девайс"]]
              },
              {
                id: "overview", platformNote: "Відповідника на платформі немає: це рішення прототипу.", label: "Overview", kind: "part", status: "was", changed: true, when: "14–17.12",
                changes: ["Порядок блоків: Details, закріплені атрибути, Telemetry, Alarms, Processing, Organization, Firmware & software."],
                states: [["Вкладка за замовчуванням", "was"]],
                children: [
                  {
                    id: "details", label: "Details", kind: "part", status: "was", changed: true, when: "15–17.12",
                    changes: [
                      "Connectivity і Credentials стали рядками Details; токен з копіюванням.",
                      "Посилання на сутності — пігулки з іконкою; на полях підказки «?».",
                      "Device Credentials і Manage owner and groups більше не діалоги: редагування на місці.",
                      "Плейсхолдери підказують, що вводити, а не повторюють назву поля.",
                      "21.12: рядок Connectivity став Connection і показує окремий стан — чи відкрита сесія: Connected, Disconnected, Never connected або No session для девайсів без постійного з’єднання (HTTP). Він не залежить від Active / Inactive: девайс може бути Disconnected, але ще Active, і Connected, але Inactive."
                    ],
                    states: [["Перегляд · поля рядками", "was"], ["Редагування · уся секція одразу", "was"], ["Перегляд · підказки «?» на полях", "new"], ["Перегляд · посилання пігулками", "new"], ["Редагування, варіант 2 (Inline) · олівець на ховер", "new", "ab"], ["Редагування, варіант 2 (Inline) · підсвічено лише рядок", "new", "ab"], ["Credentials у редагуванні · Access token", "new"], ["Credentials у редагуванні · X.509", "new"], ["Credentials у редагуванні · MQTT Basic", "new"], ["Connection · Connected", "new"], ["Connection · Disconnected", "new"], ["Connection · Never connected", "new"], ["Connection · No session (HTTP)", "new"]],
                    shots: [
                      ["o_details_1", "before", "Details на 11.12"], ["n_details_1", "now", "Details зараз · Connection: Connected"],
                      ["n_details_6", "now", "Connection · Disconnected, девайс ще Active"], ["n_details_8", "now", "Connection · Connected, девайс Inactive"], ["n_details_7", "now", "Connection · No session (HTTP)"],
                      ["o_details_2", "before", "Редагування на 11.12"], ["n_details_2", "after", "Редагування, варіант 1 · By sections: редагується вся секція"],
                      ["n_details_3", "after", "Редагування, варіант 2 · Inline: дії в заголовку, олівець у рядку"], ["n_details_4", "after", "Редагування, варіант 2 · Inline: редагується один рядок"],
                      ["n_details_5", "after", "Credentials на місці, MQTT Basic"]
                    , ["p_dev-panel", "platform", "Details на thingsboard.cloud: кнопки дій і поля форми"]]
                  },
                  {
                    id: "sections", platformNote: "Відповідника на платформі немає: це рішення прототипу.", label: "Processing · Organization · Firmware", kind: "part", status: "new", when: "15–16.12",
                    changes: ["Rule chain і Owner були рядками Details, тепер три окремі секції.", "Processing показує Queue і Rule chain з профілю та веде в профіль."],
                    states: [["Секція · Processing", "new"], ["Секція · Organization з Owner і Groups", "new"], ["Секція · Firmware & software", "new"], ["Firmware · None assigned", "new"]],
                    shots: [["o_details_1", "before", "Було: Rule chain і Owner у Details"], ["n_sections_1", "after", "Три секції"]]
                  },
                  {
                    id: "telemetry", platformNote: "Відповідника на платформі немає: це рішення прототипу.", label: "Telemetry timeline", kind: "part", status: "was", changed: true, when: "14–17.12",
                    changes: [
                      "Точки замінено графіками з областю; останнє значення і час стоять під назвою ключа.",
                      "Діапазони 1h / 6h / 24h / 7d замість 7h / 24h / 3d.",
                      "На ховер — плашка зі значеннями всіх ключів у цей момент."
                    ],
                    states: [["Вигляд · точки на шкалі часу", "was"], ["Діапазон · 7h, 24h або 3d", "was"], ["Рядок Connection", "was"], ["Вигляд · графіки з областю", "new"], ["Діапазон · 1h, 6h, 24h або 7d", "new"], ["Ховер · плашка значень", "new"], ["Графік · межі max і min", "new"], ["Дані · немає за період", "new"]],
                    shots: [["o_telemetry_1", "before", "Timeline на 11.12"], ["n_telemetry_1", "after", "Timeline зараз"], ["n_telemetry_2", "after", "Плашка значень на ховер"]]
                  },
                  {
                    id: "attrs-card", platformNote: "Відповідника на платформі немає: це рішення прототипу.", label: "Pinned attributes", kind: "part", status: "new", when: "16–17.12",
                    changes: ["Закріплені атрибути вийшли з таймлайну у власний блок над телеметрією."],
                    states: [["Кількість · один атрибут рядком", "new"], ["Кількість · кілька атрибутів картками", "new"], ["Меню ⋮ · Edit value і Unpin", "new"]],
                    shots: [["n_attrs-card_1", "after", "Закріплені атрибути"]]
                  },
                  {
                    id: "alarms-lanes", platformNote: "Відповідника на платформі немає: це рішення прототипу.", label: "Alarms on timeline", kind: "part", status: "was", changed: true, when: "16–17.12",
                    changes: ["Рядки алармів у форматі телеметрії, severity пігулкою.", "Клік по смужці відкриває Alarm details."],
                    states: [["Аларм · Active", "was"], ["Аларм · Cleared", "was"], ["Клік по смужці · відкриває Alarm details", "new"]],
                    shots: [["o_alarms-lanes_1", "before", "Аларми на 11.12"], ["n_alarms-lanes_1", "after", "Аларми зараз"]],
                    children: [
                      {
                        id: "alarm-details", label: "Alarm details", kind: "modal", status: "new", when: "16.12",
                        changes: ["Поля як у діалозі платформи; Acknowledge і Clear.", "18.12: це картка для читання, тому поля показані рядками «назва — значення», як у Details, а не неактивними інпутами. Єдиний контрол — Assignee.", "18.12: повернуто Activity з коментарями, як на платформі: поле Add a comment, сортування."],
                        states: [["Статус · Active Unacknowledged", "new"], ["Статус · Cleared", "new"], ["Activity · без коментарів", "new"], ["Activity · з коментарями", "new"]],
                        shots: [["n_alarm-details", "now", "Alarm details · рядки замість інпутів"], ["n_alarm-details_2", "now", "Assignee і коментарі в Activity"], ["p_alarm-details", "platform", "Alarm details на платформі"]]
                      }
                    ]
                  },
                  {
                    id: "pin-empty", platformNote: "Відповідника на платформі немає: це рішення прототипу.", label: "Nothing pinned", kind: "part", status: "new", when: "17.12",
                    changes: ["Порожній стан окремою секцією: пояснює, навіщо закріплювати.", "18.12: кнопку прибрано. Лишилась підказка з малюнком кнопки-шпильки в рядку таблиці та посиланнями на Latest telemetry й Attributes; її можна закрити."],
                    states: [["Підказка · показана", "new"], ["Підказка · закрита", "new"]],
                    shots: [["n_pin-empty_1", "now", "Підказка з малюнком шпильки"], ["n_pin-empty_2", "now", "Overview без закріплених ключів"]],
                    children: [
                      {
                        id: "pin-dlg", platformNote: "Відповідника на платформі немає: це рішення прототипу.", label: "Pin to Overview", kind: "modal", status: "new", when: "17.12",
                        changes: ["Список ключів телеметрії й атрибутів з поточними значеннями.", "18.12: діалог більше не відкривається з інтерфейсу — кнопку в порожньому стані прибрано."],
                        states: [["Вибір · порожній, Pin неактивна", "new"], ["Вибір · ключі позначено", "new"]],
                        shots: [["n_pin-dlg", "after", "Pin to Overview"]]
                      }
                    ]
                  }
                ]
              },
              {
                id: "tab-attributes", label: "Attributes", kind: "part", status: "was", changed: true, when: "16–17.12",
                changes: ["Дати показано читабельно, сире значення в підказці.", "Дії рядка зібрано в ⋮.", "Show on widget — акцентна кнопка панелі вибору."],
                states: [["Scope · Server, Client або Shared", "was"], ["Вибір · рядки позначено", "was"], ["Дати · читабельний формат", "new"], ["Меню ⋮ · Edit value, Copy, Show on widget, Delete", "new"]],
                shots: [["o_tab-attributes_1", "before", "Attributes на 11.12"], ["n_tab-attributes_1", "after", "Attributes зараз"], ["n_tab-attributes_2", "after", "Панель вибору"], ["p_tab-attributes", "platform", "Attributes на thingsboard.cloud"]]
              },
              {
                id: "tab-telemetry", label: "Latest telemetry", kind: "part", status: "was", changed: true, when: "16–17.12",
                changes: ["Закріплення позначено шпилькою замість зірки.", "Show on widget відкриває widget mode, як на платформі."],
                states: [["Таблиця ключів", "was"], ["Вибір · рядки позначено", "was"], ["Закріплення · шпилька замість зірки", "new"]],
                shots: [["o_tab-telemetry_1", "before", "Latest telemetry на 11.12"], ["n_tab-telemetry_1", "after", "Latest telemetry зараз"], ["p_tab-telemetry", "platform", "Latest telemetry на thingsboard.cloud"]],
                children: [
                  {
                    id: "widget-mode", label: "Widget mode", kind: "part", status: "new", when: "16–17.12",
                    changes: ["Таблиця перетворюється на вибір віджета: бандл, карусель, Add to dashboard.", "Займає всю висоту панелі."],
                    states: [["Бандл · не вибрано", "new"], ["Бандл · Charts, 14 віджетів", "new"], ["Бандл · Tables", "new"], ["Бандл · без змодельованих віджетів", "new"]],
                    shots: [["o_tab-telemetry_2", "before", "Було: панель вибору, Show on widget не вела нікуди"], ["n_widget-mode_1", "after", "Widget mode"], ["n_widget-mode_2", "after", "Наступний віджет"], ["p_attr-selected", "platform", "На платформі: вибраний рядок і кнопка Show on widget"], ["p_widget-mode_1", "platform", "На платформі: вибір бандла і віджета, Add to dashboard"]],
                    children: [
                      {
                        id: "widget-add", label: "Add widget to dashboard", kind: "modal", status: "new", when: "16.12",
                        changes: ["Вибір наявного дашборда або створення нового, Open dashboard."],
                        states: [["Дашборд · Select existing dashboard", "new"], ["Дашборд · Create new dashboard", "new"], ["Опція · Open dashboard", "new"]],
                        shots: [["n_widget-add", "after", "Add widget to dashboard"], ["p_widget-add", "platform", "Add widget to dashboard на платформі"]]
                      }
                    ]
                  }
                ]
              },
              {
                id: "tab-alarms", label: "Alarms", kind: "part", status: "was", changed: true, when: "15.12",
                changes: ["Фільтр, часове вікно і порядок колонок звірено з платформою."],
                states: [["Таблиця алармів", "was"], ["Фільтр · Any status", "new"], ["Часове вікно · For all time", "new"]],
                shots: [["o_tab-alarms_1", "before", "Alarms на 11.12"], ["n_tab-alarms_1", "after", "Alarms зараз"], ["p_tab-alarms", "platform", "Alarms на thingsboard.cloud"]]
              },
              {
                id: "tab-logic", label: "Logic", kind: "part", status: "was",
                note: "Цього тижня без змін, крім спільних правил (кнопки, рядки таблиць).",
                states: [["Підвкладка · Calculated fields", "was"], ["Підвкладка · Alarm rules", "was"]],
                shots: [["n_tab-logic_1", "after", "Logic зараз"], ["p_tab-logic_1", "platform", "Calculated fields на thingsboard.cloud"], ["p_tab-logic_2", "platform", "Alarm rules на thingsboard.cloud"]]
              },
              {
                id: "tab-relations", label: "Relations", kind: "part", status: "was", changed: true, when: "14–15.12",
                changes: ["Зв’язки показано діаграмою: батьки, ця сутність, діти.", "Додавання зв’язку прямо з діаграми."],
                states: [["Вигляд · таблиця", "was"], ["Вигляд · діаграма parents → this → children", "new"], ["Дія · Add parent або Add child", "new"]],
                shots: [["o_tab-relations_1", "before", "Relations на 11.12"], ["n_tab-relations_1", "after", "Relations зараз"], ["p_tab-relations", "platform", "Relations на thingsboard.cloud"]],
                children: [
                  {
                    id: "rel-add", label: "Add parent / child", kind: "modal", status: "new", when: "15.12",
                    changes: ["Діалог додавання зв’язку: тип зв’язку, тип сутності, сутність."],
                    states: [["Напрям · Add parent", "new"], ["Напрям · Add child", "new"]],
                    shots: [["n_rel-add", "after", "Add parent"], ["p_rel-add", "platform", "Add relation на платформі"]]
                  }
                ]
              },
              {
                id: "tab-activity", label: "Activity", kind: "part", status: "was", changed: true, when: "15.12",
                changes: ["Events і Audit logs звірено з платформою: часове вікно, фільтр, колонки."],
                states: [["Підвкладка · Events", "was"], ["Підвкладка · Audit logs", "was"], ["Підвкладка · Version control", "was"], ["Часове вікно · last 30 days", "new"]],
                shots: [["o_tab-activity_1", "before", "Activity на 11.12"], ["n_tab-activity_1", "after", "Activity зараз"], ["p_tab-activity_1", "platform", "Events на thingsboard.cloud"], ["p_tab-activity_2", "platform", "Audit logs на thingsboard.cloud"], ["p_tab-activity_3", "platform", "Version control на thingsboard.cloud"]]
              },
              {
                id: "check-conn", label: "Check connectivity", kind: "modal", status: "was", changed: true, when: "15–17.12",
                changes: [
                  "Protocol і Operating system — два списки в одному рядку; стан девайса стоїть у заголовку.",
                  "Команди залежать від transport і credentials девайса: MQTT Basic, X.509, Docker.",
                  "Той самий діалог відкривається після створення девайса.",
                  "18.12: набір протоколів береться з Transport type профілю девайса (Default — HTTP, MQTT і CoAP; MQTT — лише MQTT). Раніше вибір бачив тільки девайс із профілем default.",
                  "18.12: якщо протокол один, поле Protocol лишається видимим, але неактивним, з поясненням."
                ],
                states: [["Protocol · HTTP, MQTT або CoAP", "was"], ["ОС · Windows, MacOS або Linux", "was"], ["Latest telemetry · таблиця", "was"], ["Вибір Protocol і ОС · списками", "new"], ["Стан девайса · у заголовку", "new"], ["Команди · для MQTT Basic і X.509", "new"], ["Режим · після створення девайса", "new"], ["Protocol · один, поле неактивне з поясненням", "new"]],
                shots: [["o_check-conn", "before", "Check connectivity на 11.12"], ["n_check-conn", "now", "Protocol · вибір із HTTP, MQTT і CoAP"], ["n_check-conn_2", "now", "Protocol · один, заданий профілем"], ["p_check-conn_1", "platform", "Check connectivity на платформі · HTTP (токен приховано)"], ["p_check-conn_2", "platform", "Check connectivity на платформі · MQTT, з вкладкою Docker"]]
              },
              {
                id: "delete", label: "Header menu · Delete", kind: "modal", status: "was", changed: true, when: "15–16.12",
                changes: ["Copy ID винесено з меню кнопкою в заголовок.", "Підтвердження видалення з текстом платформи."],
                states: [["Пункт меню · Generate dashboard with AI", "was"], ["Пункт меню · Delete device", "was"], ["Copy ID · кнопкою в заголовку", "new"]],
                shots: [["o_header-menu", "before", "Меню заголовка на 11.12"], ["n_header-menu", "after", "Меню заголовка зараз"], ["n_delete", "after", "Підтвердження видалення"], ["p_delete", "platform", "Підтвердження Delete device на платформі"]]
              },
              {
                id: "old-dialogs", label: "Credentials · Owner dialogs", kind: "modal", status: "gone", when: "15–16.12",
                changes: ["Обидва діалоги прибрано: credentials, owner і groups редагуються на місці в Details та Organization."],
                states: [["Діалог · Device Credentials", "was"], ["Діалог · Manage owner and groups", "was"]],
                shots: [["o_credentials", "before", "Device Credentials, 11.12"], ["o_owner", "before", "Manage owner and groups, 11.12"], ["n_details_5", "after", "Тепер: credentials на місці"], ["p_credentials", "platform", "Device Credentials на платформі (токен приховано)"], ["p_owner", "platform", "Manage owner and groups на платформі"]]
              }
            ]
          },
          {
            id: "dev-page", label: "Device page", kind: "screen", status: "was", changed: true, when: "16–17.12",
            changes: [
              "Дві колонки: картки з даними про сутність зліва на третину, дані справа на дві третини.",
              "Connection — окрема картка з Connectivity і Credentials.",
              "Редагування працює так само, як у панелі."
            ],
            states: [["Компонування · таймлайн зліва, Details справа", "was"], ["Компонування · Details зліва, дані справа", "new"], ["Картка Connection", "new"], ["Редагування, варіант 1 · By sections", "new", "ab"], ["Редагування, варіант 2 · Inline", "new", "ab"]],
            shots: [["o_dev-page_1", "before", "Сторінка на 11.12"], ["n_dev-page_1", "after", "Сторінка зараз · редагування, варіант 1: By sections (вся секція)"], ["n_dev-page_2", "after", "Сторінка зараз · редагування, варіант 2: Inline (один рядок)"], ["p_dev-page", "platform", "Сторінка девайса на thingsboard.cloud"]]
          }
        ]
      },
      {
        id: "profiles", label: "Device profiles", kind: "screen", status: "was",
        note: "Список профілів, панель і сторінка профілю.",
        children: [
          {
            id: "prof-list", label: "Profiles list", kind: "screen", status: "was", changed: true, when: "15–17.12",
            changes: ["Add device profile була заглушкою, тепер відкриває меню і візард.", "Ті самі правила списку, що в Devices: компактні рядки, дії на ховер."],
            states: [["Список профілів", "was"], ["Рядок Default · позначка", "was"], ["Ширина · вузький список з панеллю", "was"], ["Дії рядка · на ховер", "new"]],
            shots: [["o_prof-list", "before", "Список профілів на 11.12"], ["n_prof-list", "after", "Список профілів зараз"], ["p_prof-list", "platform", "Список Device profiles на платформі"]],
            children: [
              {
                id: "prof-addmenu", label: "Add profile menu", kind: "modal", status: "new", when: "17.12",
                changes: ["Два пункти, як на платформі."],
                states: [["Пункт · Create new device profile", "new"], ["Пункт · Import device profile", "new"]],
                shots: [["n_prof-addmenu", "after", "Меню Add"], ["p_prof-addmenu", "platform", "Меню Add device profile на платформі"]],
                children: [
                  {
                    id: "prof-add", label: "Add device profile", kind: "modal", status: "new", when: "17.12",
                    changes: ["Візард на три кроки.", "Усі п’ять типів transport і чотири стратегії provisioning зі своїми полями."],
                    states: [["Крок 1 · Device profile details", "new"], ["Крок 2 · Transport: Default", "new"], ["Крок 2 · Transport: MQTT", "new"], ["Крок 2 · Transport: CoAP", "new"], ["Крок 2 · Transport: LwM2M", "new"], ["Крок 2 · Transport: SNMP", "new"], ["Крок 3 · Provisioning: Disabled", "new"], ["Крок 3 · Provisioning: Allow to create new devices", "new"], ["Крок 3 · Provisioning: Check pre-provisioned devices", "new"], ["Крок 3 · Provisioning: X509 Certificates Chain", "new"]],
                    shots: [["n_prof-add_1", "after", "Крок 1 · Device profile details"], ["n_prof-add_2", "after", "Крок 2 · Transport MQTT"], ["n_prof-add_3", "after", "Крок 3 · Provisioning"], ["p_prof-add_1", "platform", "Add device profile на платформі, крок 1 · Device profile details"], ["p_prof-add_2", "platform", "Add device profile на платформі, крок 2 · Transport configuration"], ["p_prof-add_3", "platform", "Add device profile на платформі, крок 3 · Device provisioning"]]
                  }
                ]
              }
            ]
          },
          {
            id: "prof-panel", label: "Profile panel & page", kind: "screen", status: "was", changed: true, when: "15–17.12",
            changes: [
              "Профіль зібрано з блоків: Details, Processing, Firmware & software, Mobile app.",
              "Під заголовком ключові факти: Transport type, Queue, Rule chain.",
              "Devices with this profile — список девайсів замість таймлайну підключень."
            ],
            states: [["Details · лише назва", "was"], ["Summary", "was"], ["Таймлайн девайсів профілю", "was"], ["Заголовок · факти Transport, Queue, Rule chain", "new"], ["Блоки · кожен зі своїм Edit", "new"], ["Devices with this profile · список", "new"]],
            shots: [["o_prof-panel_1", "before", "Панель профілю на 11.12"], ["n_prof-panel_1", "after", "Панель профілю зараз"], ["o_prof-page_1", "before", "Сторінка профілю на 11.12"], ["n_prof-page_1", "after", "Сторінка профілю зараз"], ["p_prof-panel_1", "platform", "Details профілю на thingsboard.cloud"], ["p_prof-panel_2", "platform", "Transport configuration на thingsboard.cloud"], ["p_prof-panel_3", "platform", "Device provisioning на thingsboard.cloud"]],
            children: [
              {
                id: "prof-proc", label: "Processing · queue", kind: "part", status: "new", when: "15–16.12",
                changes: ["Вибір черги з поясненням простими словами, що кожна робить.", "Порядок полів як шлях повідомлення: Queue, потім Rule chain."],
                states: [["Queue · Main", "new"], ["Queue · HighPriority", "new"], ["Queue · SequentialByOriginator", "new"], ["Queue · LowPriority, deprecated", "new"]],
                shots: [["n_prof-proc_1", "after", "Processing в редагуванні"], ["p_prof-panel_1", "platform", "На платформі Queue і rule chain — поля у Details профілю"]],
                children: [
                  {
                    id: "prof-queue", platformNote: "Відповідника на платформі немає: це рішення прототипу.", label: "Change processing?", kind: "modal", status: "new", when: "15.12",
                    changes: ["Підтвердження перед зміною черги: показує, скількох девайсів це стосується."],
                    states: [["Діалог · підтвердження зміни черги", "new"]],
                    shots: [["n_prof-queue", "after", "Підтвердження"]]
                  }
                ]
              },
              {
                id: "prof-image", label: "Profile image", kind: "modal", status: "new", when: "16.12",
                changes: ["Галерея зображень платформи і поле Set link."],
                states: [["Зображення · не вибрано", "new"], ["Зображення · Browse from gallery", "new"], ["Зображення · Set link", "new"]],
                shots: [["n_prof-details_2", "after", "Details профілю в редагуванні"], ["n_prof-image", "after", "Галерея Images"], ["p_prof-add_1", "platform", "На платформі Device profile image — поле внизу першого кроку візарда"]]
              }
            ]
          }
        ]
      },
      {
        id: "rules", label: "Спільні правила", kind: "rule", status: "new",
        note: "Правила, які діють на всіх екранах і модалках одразу.",
        children: [
          {
            id: "rule-edit", label: "Edit: By sections / Inline", kind: "rule", status: "new", when: "17.12",
            changes: [
              "Два способи редагування замість трьох змішаних; однакові в панелі й на сторінці.",
              "Це A/B: два варіанти на вибір, фінальний ще не обрано. У прототипі вони перемикаються в панелі дизайнера.",
              "By sections: Edit у заголовку секції, редагується вся секція.",
              "Inline: олівець у кінці рядка, підсвічується лише цей рядок."
            ],
            states: [["Варіант 1 · By sections", "new", "ab"], ["Варіант 2 · Inline", "new", "ab"]],
            shots: [["n_details_2", "after", "Варіант 1 · By sections"], ["n_details_4", "after", "Варіант 2 · Inline"]]
          },
          {
            id: "rule-ib", label: "Icon button", kind: "rule", status: "new", when: "17.12",
            changes: ["Один компонент для всіх кнопок-іконок: квадрат, радіус 4, сірий ховер.", "Два розміри: 24 px у рядках і картках, 28 px у заголовках і тулбарах.", "До цього було чотири розміри й круглі та квадратні ховери впереміш."],
            states: [["Розмір · 24 px у рядках і картках", "new"], ["Розмір · 28 px у заголовках і тулбарах", "new"], ["Стан · ховер", "new"], ["Стан · disabled", "new"]],
            shots: [["n_sys-ib", "after", "Кнопки в заголовку, тулбарі й рядках таблиці"]]
          },
          {
            id: "rule-status", label: "Status chips", kind: "rule", status: "new", when: "17.12",
            changes: ["Статус у списку, в Details і в заголовку має один вигляд: чіп 13/500 з маркером."],
            states: [["Статус · Active з крапкою", "new"], ["Статус · Inactive з кільцем", "new"]],
            shots: [["n_sys-status", "after", "Статуси в списку"]]
          },
          {
            id: "rule-modal", label: "Modals", kind: "rule", status: "new", when: "17.12",
            changes: ["Модалки говорять мовою сторінки: назва поля зліва, значення справа, групи розділено широким дівайдером.", "Степер разом із заголовком, завжди в один рядок.", "Компактні кнопки 28 px, один рядок футера."],
            states: [["Поля · рядками, назва зліва", "new"], ["Степер · в один рядок", "new"], ["Футер · Back, Cancel, Next, Add", "new"]],
            shots: [["n_add-dev_1", "after", "Add new device"], ["n_prof-add_2", "after", "Add device profile"]]
          },
          {
            id: "rule-ph", label: "Placeholders", kind: "rule", status: "new", when: "17.12",
            changes: ["Плейсхолдер більше не повторює назву поля: він дає приклад, заклик до дії або пояснення."],
            states: [["Тип підказки · приклад: e.g. Thermostat T-101", "new"], ["Тип підказки · заклик: Start typing a group name", "new"], ["Тип підказки · пояснення: What it is, where it is installed", "new"]],
            shots: [["n_add-dev_1", "after", "Підказки у візарді"]]
          }
        ]
      }
    ]
  }
};
