import { ipcRenderer } from "electron";

const messages = {
  官方服务器: "Official servers",
  私服: "Private servers",
  正式服: "Retail",
  大灾变怀旧服: "Cata Classic",
  经典怀旧服: "Classic",
  熊猫人之谜: "Mists of Pandaria",
  大灾变: "Cataclysm",
  巫妖王之怒私服: "WotLK Private",
  燃烧的远征: "The Burning Crusade",
  原版: "Vanilla",
  "原版（水花）": "Vanilla (splash)",
  "选择你希望脚本运行的游戏版本。":
    "Choose the version of the game you want the bot to work on.",
  "钓鱼键：": "Fishing Key:",
  "交互键：": "Int. Key:",
  "停止键：": "Stop Key:",
  "语言：": "Language:",
  中文: "Chinese",
  英文: "English",
  "设置与游戏中钓鱼相同的按键。如果你使用 /castFishing 命令，也应为钓鱼设置一个按键。":
    "Assign the same key you use for fishing. If you use /castFishing instead, then you should assign a key for fishing.",
  "仅适用于正式服（Retail）。使用交互键代替鼠标来收杆。":
    "Exclusively for Retail. Use interaction key instead of mouse for catching.",
  "设置用于停止脚本的按键。": "Assign a key that you will use to stop the bot.",
  "Alt-Tab 钓鱼": "Alt-Tab Fishing",
  多窗口钓鱼: "Multiple Fishing",
  "仅支持 DirectX 11。脚本会在抛竿后自动 Alt+Tab（返回之前的窗口），并在需要收杆时自动聚焦游戏窗口。如果在 Alt-Tab 钓鱼期间频繁使用鼠标，白名单功能可能不稳定。":
    "ONLY ON DIRECTX 11. The bot will automatically alt+tab after it casts (bringing back the previous window) and automatically focus the window of the game when it needs to catch. If you use your mouse too much during Alt-Tab Fishing the whitelist feature might be unstable.",
  "仅支持 DirectX 11。如果你想使用多个窗口，请勾选此项。你需要启动每个窗口并正确配置，确保每个窗口都处于 DirectX 11 模式。此选项使用不同的库来分析屏幕；如果默认方式因某种原因无法使用，即使只有一个窗口也可以尝试勾选。":
    "ONLY ON DIRECTX 11. If you want to use multiple windows check this option. You need to launch every window and configure them properly, make sure every window is in DirectX 11 mode. This option uses a different library to analyze your screen, you can check it even for one window if for some reason the default way doesn't work for you.",
  高级设置: "Advanced Settings",
  "调整脚本的详细运行参数。": "Fine-tune how the bot runs.",
  自动钓鱼助手: "AutoFish Studio",
  待机: "Standby",
  运行中: "Running",
  基础配置: "Basics",
  检测参数: "Detection",
  运行状态: "Live Status",
  配置: "Preferences",
  精细控制: "Fine Control",
  高级: "Advanced",
  设置: "Settings",
  游戏版本: "Game version",
  运行日志: "Log",
  等待启动: "Idle",
  条: "entries",
  浮漂颜色: "Bobber Color",
  "在蓝色和红色羽毛之间切换。": "Switch between blue and red feathers.",
  "启动脚本后，运行状态会显示在这里。":
    "Run status will be shown here after the bot starts.",
  开始: "Start",
  停止运行: "Stop",
  颜色: "Color",
  强度: "Intensity",
  灵敏度: "Sensitivity",
  钓鱼区域: "Fishing Zone",
  聊天区域: "Chat Zone",
  检测区域: "Detection Zone",
  自动: "Auto",
  "模式：": "Mode:",
  "强度：": "Intensity:",
  "灵敏度：": "Sensitivity:",
  默认: "Default",
  像素比对: "Pixelmatch",
  保存: "Save",
  取消: "Cancel",
  确定: "OK",
  默认值: "Defaults",
  水面为蓝色: "Water is blue",
  水面为红色: "Water is red",
  "请避开红色元素！": "Avoid elements with red color!",
  "请避开蓝色元素！": "Avoid elements with blue color!",
  警告: "Warning",
  "警告！": "Warning!",
  是: "Yes",
  否: "No",
  接受: "Accept",
  拒绝: "Decline",
  初始配置: "Initial configuration",
  "正在查找游戏窗口...": "Looking for the windows of the game...",
  无法访问该窗口: "Can't access this window",
  "找不到任何游戏窗口！请前往高级设置手动选择游戏窗口。":
    "Can't find any window of the game! Go to the Advanced Settings and choose the window of the game manually.",
  "正在设置钓鱼区域...": "Setting Fishing Zone...",
  "正在设置聊天区域...": "Setting Chat Zone...",
  "钓鱼区域设置成功！": "Set Fishing Zone Succesfully!",
  "聊天区域设置成功！": "Set Chat Zone Succesfully!",
  "已取消。": "Canceled.",
  "这是你第一次启动。要先设置钓鱼区域吗？（推荐）":
    "This is your first launch. Do you want to set your Fishing Zone first? (recommended)",
  "AutoFish 不支持你按下的按键。":
    "The key you pressed is not supported by AutoFish.",
  "正在执行预检查...": "Preliminary checks...",
  "一切正常！": "Everything is fine!",
  "正在登出...": "Logging out...",
  "已重新登录！": "Logged back!",
  "休息中...": "Sleeping...",
  "正在使用鱼饵...": "Applying lures...",
  "正在抛竿...": "Casting fishing...",
  "正在寻找浮漂...": "Looking for the bobber...",
  "找到浮漂！": "Found the bobber!",
  "找不到浮漂，重新抛竿。": "Can't find the bobber, recast.",
  "正在检查收杆时机...": "Checking the hook...",
  "已故意漏掉这条鱼！": "Missed the fish on purpose!",
  "漏掉了鱼！": "Missed the fish!",
  "已钓到鱼！": "Caught the fish!",
  "正在启动脚本...": "Starting the bot...",
  "正在停止脚本...": "Stopping the bot...",
  "已用时间：": "Time Passed:",
  "总计：": "Total:",
  "已钓到：": "Caught:",
  "漏掉：": "Missed:",
  "故意漏掉：": "Missed on purpose:",
  "无法识别：": "Couldn't recognize:",
  常规: "General",
  钓鱼行为: "Fishing",
  "高级 / 关键": "Advanced / Critical",
  用钓鱼键启动脚本: "Start Bot By Fishing Key",
  模拟人类移动: "Human-like Movement",
  模拟人类精度: "Human-like Accuracy",
  "使用 Shift + 点击": "Use Shift + Click",
  自动确认灵魂绑定物品: "Auto-Confirm SB Items",
  尝试次数上限: "Attempts Limit",
  动态阈值: "Dynamic Threshold",
  收杆鼠标按键: "Catch With Mouse Button",
  鼠标与键盘: "Mouse & Keyboard",
  随机鼠标速度: "Random Mouse Speed",
  随机鼠标曲率: "Random Mouse Curvature",
  "高亮浮漂概率（%）": "Highlight Bobber (%)",
  输入库: "Input Library",
  "鼠标/键盘随机延迟（毫秒）": "Mouse/Keyboard random delay (ms)",
  过滤: "Filter",
  启用过滤: "Use Filter",
  模式: "Mode",
  语言: "Language",
  关闭拾取窗口方式: "Close Loot Window With",
  拾取窗口在鼠标位置: "Loot Window At Mouse",
  窗口: "Window",
  自定义窗口: "Custom Window",
  启动后隐藏脚本窗口: "Hide Bot After Start",
  鱼饵: "Lures",
  使用鱼饵: "Use Lures",
  鱼饵键: "Lures Key",
  "鱼饵重复使用时间（分钟）": "Reuse Lure (min)",
  "上鱼饵延迟（毫秒）": "Applying lures delay (ms)",
  跳过首次上饵: "Omit Initial Application",
  自动确认鱼饵: "Auto-Confirm Lures",
  计时器: "Timer",
  启用计时器: "Use Timer",
  "时间（分钟）": "Time (min)",
  计时结束后: "Do After Timer",
  炉石键: "HS Key",
  "炉石延迟（秒）": "HS Delay (sec)",
  退出后关机: "Shut Down Computer After Quitting",
  故意漏鱼: "Miss On Purpose",
  "随机故意漏鱼概率（每次抛竿，%）": "Random Miss On Purpose (per throw) (%)",
  "故意漏鱼延迟（秒）": "Miss On Purpose Delay (sec)",
  "登录/登出": "Logging Out",
  "登出/重新登录": "Log Out/Log In",
  "随机登出间隔（分钟）": "Random Log Out Every (min)",
  "随机登出时长（秒）": "Random Log Out For (sec)",
  "登出后等待（秒）": "Random Log Out After (sec)",
  使用宏: "Use Macro",
  随机休息: "Random Sleep",
  "随机休息间隔（分钟）": "Random Sleep Every (min)",
  "随机休息时长（秒）": "Random Sleep For (sec)",
  反应时间: "Reaction Time",
  随机反应: "Random Reaction",
  "随机反应延迟（毫秒）": "Random Reaction delay (ms)",
  钓后休息: "Sleep After Catch",
  "钓后随机延迟（毫秒）": "After Catch Random Delay (ms)",
  关键设置: "Critical",
  视觉库: "Visual Library",
  忽略预检查: "Ignore Preliminary Checks",
  "拾取窗口关闭延迟（毫秒）": "Loot Window Closing Delay (ms)",
  "最长检查时间（秒）": "Max Check Time (sec)",
  超过最长检查时间后: "Do After Max Check Time",
  水花颜色: "Splash color",
  "浮漂检查间隔（毫秒）": "Bobber Check Interval (ms)",
  "抛竿动画延迟（毫秒）": "Cast Animation Delay (ms)",
  寻找浮漂方向: "Looking For Bobber Direction",
  从: "From",
  到: "To",
  鼠标: "Mouse",
  "随机：鼠标 + Esc": "Random: Mouse + Escape",
  停止: "Stop",
  重新抛竿: "Recast",
  商人: "Trader",
  连接: "Connect",
  正向: "Normal",
  反向: "Reverse",
  居中: "Center",
  炉石: "HS",
  退出游戏: "Quit",
  "炉石 + 退出游戏": "HS + Quit",
  白名单: "Whitelist",
  黑名单: "Blacklist",
  英语: "English",
  西班牙语: "Spanish",
  "西班牙语（旧）": "Spanish Old",
  德语: "German",
  葡萄牙语: "Portuguese",
  法语: "French",
  意大利语: "Italian",
  简体中文: "Simplified Chinese",
  繁体中文: "Traditional Chinese",
  韩语: "Korean",
  俄语: "Russian",
  右键: "Right",
  左键: "Left",
  中键: "Middle",
  "红鲑鱼, 鲫鱼, 龙虾虎鱼": "Red Salmon, Curcian Carp, Dragon Goby",
  "在游戏中按下你为脚本设置的钓鱼键即可启动脚本，无需 Alt+Tab 手动启动。你仍需通过停止键或手动停止（仅移开不会像游戏中那样自动停止）。警告！你为钓鱼键设置的按键将在本机被屏蔽，按下它会启动脚本。请在所有设置配置完成后再开启此功能。":
    "Your Fishing Key (the same assigned in the bot) in the game will start the bot and you don't need to alt-tab to start it manually, you still need to stop it either by Stop Key or manually (the bot won't stop if you just move away as it happens in the game). Warning! The key you assigned for Fishing Key will be blocked on your machine and if used will start the bot. Turn this feature on only after you have configured all the settings.",
  "脚本会以类似人类的方式移动鼠标：速度随机，并带有轻微的随机偏移。否则鼠标会瞬间移动，如果你使用很多窗口，这可能更合适。":
    "The bot will move your mouse in a human way: random speed and with a slight random deviation in the movement. Otherwise it will move the mouse instantly, which might be a better option if you use a lot of windows.",
  "脚本移动到浮漂后会对鼠标位置进行“微调”，模仿人类到达鼠标移动目标位置的方式。":
    'The bot will "fine-tune" the mouse position after moving to the bobber, imitating a human-like way of reaching the mouse-movement target position.',
  "使用 Shift + 点击代替自动拾取。如果你不想在游戏中开启自动拾取，请勾选此项。游戏中的“拾取键”应设置为 Shift。":
    'Use shift + click instead of Auto Loot. Check this option if you don\'t want to turn on Auto Loot option in the game. Your "Loot key" in the game should be assigned to shift.',
  "脚本会在每次钓到鱼后检查确认窗口，并自动确认灵魂绑定物品（即使在自动拾取模式下）。":
    "The bot will check for confirmation window after every catch and will auto-confirm soulbound items (even in AutoLoot mode).",
  "脚本在停止前允许多少次找不到浮漂。":
    "How many times the bot will fail finding bobber before stopping.",
  "仅用于手动模式。达到尝试次数上限后，脚本会按设定值动态调整阈值。":
    "ONLY FOR MANUAL MODE. After attempts limit the bot will dynamically change threshold by the provided value.",
  "选择脚本收杆时要点击的鼠标按键。":
    "Choose the button you want the bot to click when it wants to catch the fish.",
  "脚本会在设定范围内随机生成速度。值越高，光标移动越快。仅在开启“模拟人类移动”时生效。":
    "The bot will generate a random speed within the provided value. The higher the value the faster the bot moves the cursor. Works only if Like a human option is on.",
  "脚本会在设定范围内随机生成数值。值越高，移动偏移越明显。仅在开启“模拟人类移动”时生效。":
    "The bot will generate a random number within the provided value. The higher the value the stronger is the deviation of the movement. Works only if Like a human option is on.",
  "脚本在检查浮漂前高亮它的频率（如果高亮后游戏中的浮漂会变得更亮或颜色更鲜艳，而你不在意随机性，可将此值设为 100%）。":
    "How often the bot should highlight the bobber before checking on it (if in your game the bobber become brigther or more colourfull after highlighting, then change this value to 100% if you don't care for randomness)",
  "模拟键盘和鼠标操作的不同方式。":
    "Different ways of simulating keyboard and mouse actions.",
  "脚本会在设定范围内随机生成数值。每次使用鼠标或键盘时都会生成，表示按下/释放鼠标或键盘点击之间的延迟。":
    "The bot will generate a random number between the provided values. The number is generated every time bot utilizes your mouse or keyboard and represents the delay between pressing/releasing of mouse/keyboard clicks and pressing.",
  "脚本只会拾取白名单中的物品。使用前请关闭游戏中的自动拾取，并将界面缩放设为默认。物品名称必须与游戏内完全一致，用逗号分隔。":
    "The bot will loot only items in the whitelist. Before using, turn off AutoLoot in the game and set UI Scale to default. The names of the items must be exactly the same as in the game, separated by comma.",
  "过滤模式决定是拾取列表中的物品还是忽略它们。":
    "Filter Mode will decide whether to pick or to ignore items in the list.",
  "如果你第一次使用列表中的某种语言，请等待脚本下载对应语言的 Tesseract 数据。":
    "If it's the first time you using a language from the list, wait until the bot downloads the tesseract data for your language.",
  "过滤拾取物品时，脚本会使用鼠标、Esc 或随机选择其中一种来关闭拾取窗口。":
    "The bot will use mouse/esc or randomly one of them to close the loot window while filtering the loot.",
  "“拾取窗口在鼠标位置”用于告知脚本应检查鼠标处的拾取窗口，还是屏幕左侧的默认拾取窗口。":
    "Loot window at mouse will tell the bot whether it should check the loot window at mouse or the default loot window at the left side of the screen.",
  "如果你的游戏窗口名称不是“World of Warcraft”，可以从电脑上所有已打开的窗口中选择一个自定义窗口。":
    'If for some reason your game window isn\'t "World of Warcraft" you can choose a custom window from all the windows opened on your computer.',
  "脚本窗口将被隐藏，你只能通过停止键来停止它。":
    "The window of the bot will be hidden and you will be able to stop it only by using the stop key.",
  "如果希望使用鱼饵，请勾选此项。如果你的游戏需要手动上鱼饵，请为此创建宏，并将该宏绑定到“鱼饵键”。":
    "Check this option if you want to use fishing lures. If your game requires manual application of lures, use a macros for that and assign that macro to Lures Key option.",
  "设置与游戏中使用鱼饵相同的按键。":
    "Assign the same key you use for using fishing lures.",
  "鱼饵的持续生效时间（分钟）。": "Fishing lures expiration time in minutes.",
  "脚本使用鱼饵所需的时间。": "How much it takes the bot to apply the lure.",
  "开始时不上鱼饵，等待计时器结束。":
    "Don't apply lures at the beggining, wait until timer elapses.",
  "如果你希望脚本在鱼饵过期前提前重新上饵，某些游戏可能需要确认操作。开启后，脚本会在这种情况下自动确认。你也可以使用宏实现同样效果，那样就无需开启此选项。":
    "If you want the bot to apply lures earlier than they expire, some games might require confirmation for this. If on, the bot will auto-confirm in such cases. You can also use a macro for the same, in that case you don't need to turn on this option.",
  "脚本会按设定的时间运行，时间到后执行指定操作。":
    "Run the bot for the given time, then perform the selected action.",
  "脚本将运行指定的分钟数。":
    "The bot will work for the given period of minutes.",
  "计时器结束后的操作（也可在主窗口中设置）。":
    "What the bot should do after the timer elapses (you can set it in the main window)",
  "设置为你的炉石按键。": "A key your HS is assigned.",
  "使用炉石所需的时间。": "How long it take to use HS",
  "脚本会按下左 Windows 键并打开命令行，然后输入 shutdown -s -t 10 命令，在 10 秒后关闭电脑。":
    "The bot will press Left Windows Key and launch command line, after that it will write shutdown -s -t 10 command which will shut down your computer in 10 seconds.",
  "脚本会故意漏掉鱼，以模拟人为失误。该值是每次抛竿时漏掉的概率百分比（不是整场会话的百分比，实际结果可能差异很大）。":
    "The bot will miss fish on purpose to simulate a human mistake. The value is % chance per cast that the bot will miss (it's not % of the whole session, so it might be drastically different).",
  "脚本会在设定范围内随机生成数值。每次钓鱼会话都会重新生成，因此下次启动脚本时，该值会始终不同（在设定范围内随机生成）。":
    "The bot will generate a random number from the provided values. The number is generated every fishing session: so the next time you start the bot, it will be always different (randomly generated) between the given values.",
  "脚本故意漏鱼前的随机延迟。脚本会在设定范围内随机生成数值，每次钓鱼会话都会重新生成，因此下次启动脚本时该值会始终不同（在设定范围内随机生成）。":
    "Random delay after which the bot will miss on purpuse. The bot will generate a random number from the provided values. The number is generated every fishing session: so the next time you start the bot, it will be always different (randomly generated) between the given values.",
  "脚本会在指定时间后从游戏登出，等待几分钟后重新登录游戏。":
    "The bot will log out from the game after the given time, wait for a couple of minutes and log back to the game.",
  "脚本会在设定范围内随机生成数值。每次登出时都会重新生成，因此下次登出时该值会始终不同（随机生成）。":
    "The bot will generate a random number from the provided values. The number is generated every time the bot logs out: so the next time the bot logs out, it will be always different (randomly generated).",
  "脚本应保持登出状态的时间。脚本会在设定范围内随机生成数值，每次登出时都会重新生成，因此下次登出时该值会始终不同（随机生成）。":
    "How long the bot should be stayed logged out. The bot will generate a random number from the provided values. The number is generated every time the bot logs out: so the next time the bot logs out, it will be always different (randomly generated).",
  "脚本重新开始钓鱼前应等待的时间。脚本会在设定范围内随机生成数值，每次登出时都会重新生成，因此下次登出时该值会始终不同（随机生成）。":
    "How long the bot should wait before starting fishing again. The bot will generate a random number from the provided values. The number is generated every time the bot logs out: so the next time the bot logs out, it will be always different (randomly generated).",
  "使用你在游戏中的宏，而不是由脚本输入 /logout 命令。":
    "Use your own macro in the game instead of the bot typing /logout command.",
  "脚本会不时随机休息一段时间。":
    "The bot will sleep randomly from time to time for the random duration.",
  "脚本会在设定范围内随机生成数值。每次休息时都会重新生成，因此下次休息时该值会始终不同（随机生成）。":
    "The bot will generate a random number from the provided values. The number is generated every time the bot goes to sleep: so the next time the bot goes to sleep it will be always different (randomly generated).",
  "在每次操作前随机化反应时间。": "Randomise reaction time before any action.",
  "脚本会在设定范围内随机生成数值。每次需要移动/按下/点击时都会重新生成，因此下次使用鼠标或键盘时反应时间会始终不同（随机生成）。":
    "The bot will generate a random number from the provided values. The number is generated every time the bot needs to move/press/click something: so the next time the bot uses your mouse/keyboard the reaction time will be always different(randomly generated)",
  "脚本在钓到鱼后会随机休息一段时间。":
    "The bot will sleep after it hooked the fish for the random duration.",
  "脚本会在设定范围内随机生成数值。每次钓到鱼时都会重新生成。":
    "The bot will generate a random number from the provided values. The number is generated every time the bot hooked the fish.",
  "如果默认库无法正常工作，可以改用另一个。注意 keysender 仅支持 DX11，并且在多窗口钓鱼或 Alt-Tab 钓鱼模式下会被强制使用。":
    "If something doesn't work with default library you can choose another one. Mind that keysender works only with dx11 and will be force for Multiple Fishing or Alt-Tab Fishing modes.",
  "脚本会忽略所有预检查，包括通知错误。":
    "The bot will ignore all the preliminary checks including notification errors.",
  "拾取后拾取窗口消失所需的时间。如果你使用的特殊插件完全关闭了拾取窗口，可以将此值设为 0，让脚本运行更快。":
    "How much does it take for the loot window to disappear after looting. If you use some special addons which turn off loot window completely, you can set this value to 0 to make the bot work faster.",
  "脚本在重新抛竿前等待浮漂抖动的最长时间。":
    "Maximum time the bot will wait for the bobber to jerk before casting again.",
  "脚本达到最长检查时间后的操作。":
    "What the bot should do if it reaches the maximum checking time.",
  "水花特效的白色强度：夜间应较低，白天应较高。":
    "Whitness of the splash effect: should be smaller at night and higher during the day.",
  "脚本每隔设定时间检查一次浮漂是否有动作。可结合“浮漂灵敏度”使用，以找到最佳灵敏度。":
    "Every given value the bot checks the bobber for any movements. Use this option in addition to Bobber Sensitivity to find an optimal sensitivity.",
  "脚本开始寻找钓鱼区域中的浮漂前等待的时间。该值与出现动画和抛竿动画有关。":
    "How long the bot will wait before starting to look for the bobber in the fishing zone. This value is related to appearing and casting animations.",
  "脚本在钓鱼区域中寻找浮漂的方向。正向表示从左到右、从上到下；反向表示从左到右、从下到上；居中表示从钓鱼区域正中心向边缘搜索。":
    "The direction how the bot will look for the bobber in the fishing zone. Normal means from left to right and from top to bottom, Reverse means from left to right and from bottom to top, Center means from the very center of the Fishing Zone to its borders.",
  帮助: "Help",
  缓存: "Cache",
  调试: "Debug",
  使用说明: "Read Me",
  视频教程: "Video",
  报告问题: "Report issue",
  捐赠: "Donate",
  打开缓存目录: "Open Cache",
  清除缓存: "Clear Cache",
  启用调试: "Debugging On",
  打开调试目录: "Open Debugging Folder",
  "按键录制中...": "Press a key...",
  点击绑定按键: "Click to bind",
  红羽: "Red Feather",
  蓝羽: "Blue Feather",
  自动颜色: "Auto Color",
  自动强度: "Auto Intensity",
  自动灵敏度: "Auto Sensitivity",
  自动接管: "Auto Pilot",
  已由自动算法接管: "Managed by Auto Mode",
  清空日志: "Clear logs",
  切换主题: "Toggle theme",
  深色模式: "Dark mode",
  浅色模式: "Light mode",
  "收起面板（迷你模式）": "Compact mode",
  展开完整面板: "Expand panel",
  按停止键可随时中止: "Press Stop Key anytime",
  框选钓鱼区域: "Set Fishing Zone",
  高级参数: "Advanced",
  识别引擎: "Detection Engine",
  按键与模式: "Controls & Game",
  常规与输入: "General & Input",
  过滤与窗口: "Filter & Window",
  鱼饵与计时: "Lures & Timer",
  拟人化防封: "Anti-Pattern",
  引擎与关键: "Engine & Critical",
  "搜索设置项...": "Search settings...",
  未找到匹配的设置项: "No matching settings",
  当前配置版本: "Active Profile",
  已恢复默认参数: "Restored to defaults",
  正在保存并应用配置: "Saving configuration...",
  识别敏感度参数: "Threshold & Sensitivity",
  点击确认: "Confirm",
  "按任意键完成绑定，Esc 取消": "Press any key to bind, Esc to cancel",
  自动钓鱼控制台: "AutoFish Console",
};

export const getLang = () =>
  localStorage.getItem("language") === "en" ? "en" : "zh";

export const getThemeMode = () =>
  localStorage.getItem("af-theme") === "light" ? "light" : "dark";

export const setThemeMode = (mode) => {
  localStorage.setItem("af-theme", mode);
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-theme", mode);
  }
};

export const formatKeyLabel = (key) => {
  if (!key) return "-";
  const map = {
    delete: "DEL",
    space: "SPACE",
    escape: "ESC",
    enter: "ENTER",
    backspace: "BKSP",
    tab: "TAB",
    arrowup: "↑",
    arrowdown: "↓",
    arrowleft: "←",
    arrowright: "→",
  };
  const lower = String(key).toLowerCase();
  return map[lower] || String(key).toUpperCase();
};

export const t = (text) => {
  if (typeof text !== "string") return text;
  if (getLang() !== "en") return text;
  if (messages[text]) return messages[text];
  const m = text.match(/^(水面为|请避开)(.+?)(元素！|$)/);
  if (m) {
    const colors = { 红色: "red", 蓝色: "blue" };
    return m[1] === "水面为"
      ? `Water is ${colors[m[2]] || m[2]}`
      : `Avoid elements with ${colors[m[2]] || m[2]} color!`;
  }
  return text;
};

export const GAME_NAMES = {
  Retail: "正式服",
  "Cata Classic": "大灾变怀旧服",
  Classic: "经典怀旧服",
  Leg: "Legion",
  MoP: "熊猫人之谜",
  Cata: "大灾变",
  "LK Private": "巫妖王之怒私服",
  TBC: "燃烧的远征",
  Vanilla: "原版",
  "Vanilla (splash)": "原版（水花）",
};

export const percents = (value, total) =>
  Math.ceil((value / (total || 1)) * 100 * 100) / 100;

export const send = (channel, payload) => ipcRenderer.send(channel, payload);
export const invoke = (channel, payload) =>
  ipcRenderer.invoke(channel, payload);
export const on = (channel, cb) => {
  const handler = (_event, data) => cb(data);
  ipcRenderer.on(channel, handler);
  return () => ipcRenderer.removeListener(channel, handler);
};
