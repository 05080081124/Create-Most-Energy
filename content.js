// Edit this file to update the site. Each translation is [English, Русский, Українська].
// Copy a post to the top of posts. Keep the commas between entries.
const content = {
  game: "Minecraft 1.21.1", loader: "NeoForge",
  repository: "https://github.com/05080081124/Create-Most-Energy",
  lead: [
    "Build a nuclear power plant in Minecraft. Run your Create factory on steam from a VVER or an RBMK.",
    "Постройте АЭС в Minecraft. Подайте пар от ВВЭР или РБМК на турбину и запустите фабрику в Create.",
    "Побудуйте АЕС у Minecraft. Подайте пару від ВВЕР чи РБМК на турбіну й запустіть фабрику в Create."
  ],
  what: [
    "When the factory stalls",
    "Когда фабрика встаёт",
    "Коли фабрика зупиняється"
  ],
  intro: [
    "You connect one more pair of crushing wheels and every shaft in the factory stops turning. You know how to build a bigger boiler. Finding room for it is the hard part.",
    "Подключаете ещё одну пару дробильных колёс, и на всей фабрике останавливаются валы. Вы знаете, как собрать котёл побольше. Осталось найти, куда его поставить.",
    "Під’єднуєте ще одну пару дробильних коліс, і на всій фабриці зупиняються вали. Ви знаєте, як зібрати більший котел. Залишилося знайти, куди його поставити."
  ],
  story: [
    "I started Create: Most Energy because I wanted one turbine to drive my whole factory through a single shaft. HBM's Nuclear Tech Mod gave me another idea. What if you still had that reactor on your mind long after you left the plant?\n\nYou’re deep in a mine. You’ve just found the ore you came for. Then you remember the water pump you moved before you left. Did you ever reconnect it?\n\nBack at the plant, build a VVER or an RBMK, load the fuel assemblies and run the steam pipes. The terminal shows you how much water is getting in and how much steam is getting out. On an RBMK, the roof panels can start lifting under pressure. If you see that, check the steam line.\n\nI want to let you experiment with uranium, thorium and plutonium using Create machines. I also plan to add more power sources and ways to convert kinetic energy into other forms.\n\nWhich would you build first, a VVER or an RBMK?",
    "В Create мне часто не хватало кинетической энергии. Хотелось собрать одну турбину, подключить к её валу всю фабрику и наконец заняться чем-то ещё. Так я взялся за Create: Most Energy. А у HBM’s Nuclear Tech Mod я позаимствовал идею, которая не даст вам надолго забыть о реакторе.\n\nВот вы уже глубоко в шахте. Наконец нашли нужную руду. И тут вспоминаете, что перед уходом переставили насос. А воду в реактор вы снова подали?\n\nСоберите ВВЭР или РБМК, загрузите топливные сборки и проложите паропровод. На терминале видно, сколько воды поступает в реактор и сколько пара уходит. У РБМК есть и другая подсказка. Если плиты на крышке начали подпрыгивать, пора проверить, куда уходит пар.\n\nВ планах у меня эксперименты с ураном, торием и плутонием на механизмах Create. Хочу добавить и другие способы выработки энергии, а ещё преобразователи, чтобы использовать её за пределами механической сети.\n\nЧто построите первым — ВВЭР или РБМК?",
    "У Create мені часто бракувало кінетичної енергії. Хотілося зібрати одну турбіну, під’єднати до її вала всю фабрику й нарешті зайнятися чимось іншим. Так я взявся за Create: Most Energy. А в HBM’s Nuclear Tech Mod запозичив ідею, яка не дасть вам надовго забути про реактор.\n\nОт ви вже глибоко в шахті. Нарешті знайшли потрібну руду. І тут згадуєте, що перед виходом переставили насос. А воду до реактора знову під’єднали?\n\nЗберіть ВВЕР чи РБМК, завантажте паливні збірки й прокладіть паропровід. На терміналі видно, скільки води надходить до реактора й скільки пари виходить. У РБМК є й інша підказка. Якщо плити на кришці почали підстрибувати, час перевірити, куди йде пара.\n\nПланую додати можливість експериментувати з ураном, торієм і плутонієм за допомогою механізмів Create. Хочу додати й інші способи виробництва енергії та перетворювачі, щоб використовувати її за межами механічної мережі.\n\nЩо збудуєте спочатку — ВВЕР чи РБМК?"
  ],
  posts: [
    {
      version: "0.8.6",
      title: ["Lowering the hook outside the core", "Спуск крюка за пределами активной зоны", "Опускання гака за межами активної зони"],
      body: ["Outside the 3 × 3 core, the crane now checks for a floor directly below the hook. It used to do this only over the landing pad.", "За пределами активной зоны 3 × 3 кран теперь ищет пол прямо под крюком. Раньше он проверял глубину только над площадкой выгрузки.", "За межами активної зони 3 × 3 кран тепер шукає підлогу прямо під гаком. Раніше він перевіряв глибину лише над майданчиком розвантаження."]
    },
    {
      version: "0.8.5",
      title: ["Crane movement and collisions", "Движение крана и коллизии", "Рух крана та колізії"],
      body: ["Updated the crane’s collision blocks and how the carriage moves along the rails.", "Обновлены блоки коллизии крана и движение тележки по рельсам.", "Оновлено блоки колізії крана та рух візка рейками."]
    },
    {
      version: "0.8.4",
      title: ["New supports for the crane", "Новые опоры крана", "Нові опори крана"],
      body: ["Light gray concrete pillars now support the rails. The crane also has a landing pad for fuel assemblies.", "Рельсы теперь стоят на опорах из светло-серого бетона. У крана появилась площадка для топливных сборок.", "Рейки тепер стоять на опорах зі світло-сірого бетону. У крана з’явився майданчик для паливних збірок."]
    },
    {
      version: "0.8.3",
      title: ["Fuel handling crane", "Кран для загрузки ТВЭЛов", "Кран для завантаження ТВЕЛів"],
      body: ["A new overhead crane lifts fuel assemblies out of the reactor and lowers fresh ones into place.", "Мостовой кран извлекает из реактора отработанные сборки и опускает на их место новые.", "Мостовий кран виймає з реактора відпрацьовані збірки й опускає на їхнє місце нові."]
    },
  ],
  plans: [
    ["Refine crane movement and align the rail sections", "Доработать движение крана и стыки рельсов", "Доопрацювати рух крана та стики рейок"],
    ["Expand RBMK reactor mechanics", "Расширить игровые механики РБМК", "Розширити ігрові механіки РБМК"],
    ["Balance the plant before the first public release", "Настроить баланс АЭС перед первым публичным релизом", "Налаштувати баланс АЕС перед першим публічним релізом"],
  ],
  private: ["Follow Create: Most Energy on GitHub.", "Следи за разработкой Create: Most Energy на GitHub.", "Стеж за розробкою Create: Most Energy на GitHub."],
};
