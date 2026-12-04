/* Electron modules*/
const {
  app,
  BrowserWindow,
  ipcMain,
  Menu,
  dialog,
  shell,
  powerSaveBlocker,
  globalShortcut,
  screen,
  crashReporter,
} = require("electron");
const path = require("path");

const { readFileSync, writeFileSync, writeFile } = require("fs");
const createAdvSettings = require(`./wins/advsettings/main.js`);
const createFishingZone = require(`./wins/fishingzone/main.js`);

const getJson = (jsonPath) => {
  return JSON.parse(readFileSync(path.join(__dirname, jsonPath), "utf8"));
};
/* Electron modules end */

/* Bot modules */
const generateName = require("./utils/generateName.js");
const { createLog } = require("./utils/logger.js");
const { findGameWindows, getAllWindows } = require("./game/createGame.js");
const createBots = require("./bot/createBots.js");
const getBitmapAsync = require("./utils/getBitmap.js");
const { t, setLanguage } = require("./ui/i18n.js");
/* Bot modules end */

const fishQuotes = getJson(`./utils/fishingQuotes.json`);

/* Squirrel */
const handleSquirrelEvent = require(`./utils/handleSquirrel.js`);
if (require("electron-squirrel-startup")) return app.quit();
if (handleSquirrelEvent(app)) {
  // squirrel event handled and app will exit in 1000ms, so don't do anything else
  return;
}
/* Squirrel end */

app.setPath("sessionData", path.resolve(app.getAppPath(), `cache`)); // Set cache folder in the app folder

const showChoiceWarning = (win, warning, title, ...buttons) => {
  return (result = dialog.showMessageBoxSync(win, {
    type: "warning",
    title: `${title}`,
    message: warning,
    buttons: buttons,
    defaultId: 0,
    cancelId: 1,
  }));
};

const showWarning = (win, warning) => {
  return dialog.showMessageBoxSync(win, {
    type: "warning",
    title: t(`警告`),
    message: warning,
    buttons: [t(`确定`)],
  });
};

const random = (from, to) => {
  return from + Math.random() * (to - from);
};

const setFishingZone = async (
  { workwindow },
  relZone,
  type,
  config,
  settings
) => {
  workwindow.setForeground();
  while (!workwindow.isForeground()) {
    workwindow.setForeground();
  }
  const screenSize = workwindow.getView();
  const scale = screen.getPrimaryDisplay().scaleFactor || 1;

  const pos = {
    x: (screenSize.x + relZone.x * screenSize.width) / scale,
    y: (screenSize.y + relZone.y * screenSize.height) / scale,
    width: (relZone.width * screenSize.width) / scale,
    height: (relZone.height * screenSize.height) / scale,
  };

  const result = await createFishingZone({
    pos,
    screenSize,
    type,
    config,
    settings,
    scale,
  });
  if (!result) return;

  const convertedResult = {
    x: (result.x * scale - screenSize.x) / screenSize.width,
    y: (result.y * scale - screenSize.y) / screenSize.height,
    width: (result.width * scale) / screenSize.width,
    height: (result.height * scale) / screenSize.height,
  };

  return convertedResult;
};

let win;
const createWindow = async () => {
  win = new BrowserWindow({
    title: generateName(Math.floor(random(5, 15))),
    width: 396,
    height: 716,
    minWidth: 350,
    minHeight: 260,
    show: false,
    resizable: true,
    webPreferences: {
      spellcheck: false,
      contextIsolation: false,
      nodeIntegration: true,
    },
    icon: "./app/img/icon.png",
  });

  win.loadFile("./app/index.html");

  win.on("closed", () => {
    if (process.platform === "darwin") {
      return false;
    }
    powerSaveBlocker.stop(powerBlocker);
    app.quit();
  });

  let log;
  win.once("ready-to-show", async () => {
    //win.openDevTools({mode: `detach`});
    win.show();
    await new Promise(function (resolve, reject) {
      setTimeout(resolve, 350);
    });
    const settings = getJson("./config/settings.json");
    if (settings.initial) {
      if (
        showChoiceWarning(
          win,
          t(`本项目仅用于教育目的，旨在探索仅使用 Web 开发技术构建可用游戏脚本的可行性。本软件不应在私人“沙盒”之外的现实应用、游戏和服务器中使用。

使用本软件产生的任何后果由你自行承担。请务必了解，本软件并非以任何方式设计为“不可检测”，也从未以此为目的。因此，无法对脚本的功能或结果作出任何保证。

特此免费授予任何获得本软件及相关文档文件（“软件”）副本的人不受限制地处理本软件的权利，包括但不限于使用、复制、修改、合并、发布、分发、再许可和/或销售本软件副本的权利，并允许向其提供本软件的人这样做，但须符合以下条件：

上述版权声明和本许可声明应包含在本软件的所有副本或主要部分中。

本软件按“原样”提供，不提供任何明示或暗示的保证，包括但不限于适销性、特定用途适用性和非侵权性的保证。在任何情况下，作者或版权持有人均不对任何索赔、损害或其他责任负责，无论是在合同诉讼、侵权行为还是其他方面，均因本软件或本软件的使用或其他交易而产生或与之相关。

按下“接受”即表示你同意以上全部内容。`),
          `MIT 许可证 | 版权所有 (c) 2023 jsbots`,
          t(`接受`),
          t(`拒绝`)
        )
      ) {
        app.quit();
      } else {
        settings.initial = false;
      }

      let games = [
        `Retail`,
        `Cata Classic`,
        `Classic`,
        "Leg",
        "MoP",
        "Cata",
        "LK Private",
        "TBC",
        "Vanilla",
      ];
      const gameNames = {
        Retail: t(`正式服`),
        "Cata Classic": t(`大灾变怀旧服`),
        Classic: t(`经典怀旧服`),
        Leg: `Legion`,
        MoP: t(`熊猫人之谜`),
        Cata: t(`大灾变`),
        "LK Private": t(`巫妖王之怒私服`),
        TBC: t(`燃烧的远征`),
        Vanilla: t(`原版`),
      };
      let initialGameChoice = showChoiceWarning(
        win,
        t(`AutoFish 的快捷方式已创建在你的桌面上！\n\n请选择你的游戏：`),
        t(`初始配置`),
        ...games.map((game) => gameNames[game])
      );
      win.webContents.send("set-game", games[initialGameChoice]);
      settings.game = games[initialGameChoice];

      writeFile(
        path.join(__dirname, `./config/settings.json`),
        JSON.stringify(settings),
        () => {}
      );
    }
  });

  ipcMain.on(`onload`, () => {
    let { version } = getJson("../package.json");
    win.webContents.send("set-version", version);
    log = createLog((data) => {
      win.webContents.send("log-data", data);
    });
    log.msg(fishQuotes[Math.floor(Math.random() * fishQuotes.length)]);

    const config = getJson("./config/bot.json");
    const settings = getJson("./config/settings.json");

    if (config.patch[settings.game].startByFishingKey) {
      globalShortcut.register(settings.fishingKey, () => {
        win.webContents.send("start-by-fishing-key");
      });
    }

    if (screen.getAllDisplays().length > 1) {
      log.warn("检测到多个显示器：请将游戏和脚本都放在主显示器上使用。");
    }
  });

  ipcMain.on("start-bot", async (event, type) => {
    const config = getJson("./config/bot.json");
    const settings = getJson("./config/settings.json");

    log.send(t(`正在查找游戏窗口...`));

    const useCustomWindow = config.patch[settings.game].useCustomWindow;
    if (useCustomWindow) {
      const customWindow = config.patch[settings.game].customWindow;
      const name = getAllWindows().find(({ title }) => title == customWindow);
      if (!name) {
        log.err(t(`无法访问该窗口`));
        win.webContents.send("stop-bot");
        return;
      }
      const { title, className } = name;
      config.game.names.push(title);
      config.game.classNames.push(className);
    }

    const games = findGameWindows(config.game);

    if (!games) {
      log.err(t(`找不到任何游戏窗口！请前往高级设置手动选择游戏窗口。`));
      win.webContents.send("stop-bot");
      return;
    } else {
      log.ok(t(`找到 ${games.length} 个游戏窗口！`));
    }

    if (type != `relZone` && settings.initialZone) {
      await new Promise(function (resolve, reject) {
        setTimeout(resolve, 50);
      });
      if (
        !showChoiceWarning(
          win,
          t(`这是你第一次启动。要先设置钓鱼区域吗？（推荐）`),
          t(`钓鱼区域`),
          t(`是`),
          t(`否`)
        )
      ) {
        type = `relZone`;
        win.webContents.send("stop-bot");
      }
    }

    if (settings.initialZone) {
      settings.initialZone = false;
      writeFileSync(
        path.join(__dirname, "./config/settings.json"),
        JSON.stringify(settings)
      );
    }

    if (type == `relZone` || type == `chatZone`) {
      log.send(t(`正在设置${type == `relZone` ? `钓鱼` : `聊天`}区域...`));
      let data = await setFishingZone(
        games[0],
        config.patch[settings.game][type],
        type,
        config.patch[settings.game],
        settings
      );
      if (data) {
        config.patch[settings.game][type] = data;
        writeFileSync(
          path.join(__dirname, "./config/bot.json"),
          JSON.stringify(config)
        );
        log.ok(t(`${type == `relZone` ? `钓鱼` : `聊天`}区域设置成功！`));
      } else {
        log.send(t(`已取消。`));
      }

      win.focus();
      return;
    }

    if (config.patch[settings.game].startByFishingKey) {
      globalShortcut.unregister(settings.fishingKey);
    }

    const { startBots, stopBots } = await createBots(
      games,
      settings,
      config,
      log
    );

    const stopAppAndBots = () => {
      games.forEach(({ mouse, keyboard }) => {
        mouse.humanMoveTo.cancelCurrent();
        keyboard.sendKeys.cancelCurrent();
        keyboard.printText.cancelCurrent();
      });

      stopBots();

      if (config.patch[settings.game].hideWin) {
        win.show();
      }

      shell.beep();

      if (!win.isFocused()) {
        win.flashFrame(true);
        win.once("focus", () => win.flashFrame(false));
      }

      globalShortcut.unregister(settings.stopKey);

      if (config.patch[settings.game].startByFishingKey) {
        globalShortcut.register(settings.fishingKey, () => {
          win.webContents.send("start-by-fishing-key");
        });
      }

      win.webContents.send("stop-bot");
    };

    ipcMain.on("stop-bot", stopAppAndBots);
    globalShortcut.register(settings.stopKey, stopAppAndBots);

    win.blur();
    if (config.patch[settings.game].hideWin) {
      setTimeout(() => {
        win.hide();
      }, 500 + Math.random() * 1500);
    }
    startBots(stopAppAndBots);
  });

  ipcMain.on("open-link", (event, link) => shell.openExternal(link));

  ipcMain.on("reg-start-by-fishing-key", () => {
    const config = getJson("./config/bot.json");
    const settings = getJson("./config/settings.json");

    globalShortcut.register(settings.fishingKey, () => {
      win.webContents.send("start-by-fishing-key");
    });
  });

  ipcMain.on("unreg-start-by-fishing-key", () => {
    const config = getJson("./config/bot.json");
    const settings = getJson("./config/settings.json");
    globalShortcut.unregister(settings.fishingKey);
  });

  ipcMain.on("dx11-warn", () => {
    showWarning(
      win,
      t(
        `如果你不清楚自己在做什么，请不要使用此功能。这是一种替代的像素识别逻辑，需要游戏开启 DirectX 11。`
      )
    );
  });

  ipcMain.on("splash-warn", () => {
    showWarning(
      win,
      t(
        `脚本将尝试检测水花动画，而不是浮漂动画。如果可能，请通过安装修改纹理或调整游戏设置来提高水的画质。\n\n如果检测不到水花，可以提高“灵敏度”和“水花颜色”的值（水花颜色可在高级设置中找到）。`
      )
    );
  });

  ipcMain.on("open-link-donate", () =>
    shell.openExternal("https://www.buymeacoffee.com/jsbots/e/96734")
  );

  ipcMain.on("save-settings", (event, settings) => {
    setLanguage(settings.language);
    writeFileSync(
      path.join(__dirname, "./config/settings.json"),
      JSON.stringify(settings)
    );
  });

  ipcMain.on("unsupported-key", () => {
    showWarning(win, t(`AutoFish 不支持你按下的按键。`));
  });

  ipcMain.on(`resize-win`, (event, size) => {
    win.setSize(size.width, size.height);
  });

  ipcMain.on("ascension-warn", () => {
    return showWarning(
      win,
      t(
        `如果你在 Ascension 等自定义服务器上游戏，别忘了以管理员身份运行脚本，否则将无法工作。`
      )
    );
  });

  let settWin;
  ipcMain.on("advanced-settings", () => {
    if (!settWin || settWin.isDestroyed()) {
      settWin = createAdvSettings(__dirname);
    } else {
      settWin.focus();
    }
  });

  ipcMain.handle("get-bitmap", getBitmapAsync);
  ipcMain.handle("get-all-windows", getAllWindows);
  ipcMain.handle("get-settings", () => getJson("./config/settings.json"));
};

let powerBlocker = powerSaveBlocker.start("prevent-display-sleep");
app.whenReady().then(() => {
  setLanguage(getJson("./config/settings.json").language);
  const menu = Menu.buildFromTemplate([
    {
      label: t(`帮助`),
      submenu: [
        { label: t(`AutoFish 版本 2.8.3 公开版`) },
        { type: "separator" },
        {
          label: "📘 使用说明",
          click: () =>
            shell.openExternal(
              "https://github.com/jsbots/AutoFish#guide-blue_book"
            ),
        },
        {
          label: "视频教程",
          click: () => shell.openExternal("https://youtu.be/A3W8UuVIZTo"),
        },
        { type: "separator" },
        {
          label: "报告问题",
          click: () =>
            shell.openExternal("https://github.com/jsbots/AutoFish/issues"),
        },
        { type: "separator" },
        {
          label: "Discord 服务器",
          click: () => shell.openExternal("https://discord.gg/4sHFUtZ8tC"),
        },
        {
          label: "捐赠",
          click: () =>
            shell.openExternal("https://www.buymeacoffee.com/jsbots"),
        },
        { type: "separator" },
        { role: "quit" },
      ],
    },
    {
      label: t(`缓存`),
      submenu: [
        {
          label: "打开缓存目录",
          click: () => {
            shell.openExternal(win.webContents.session.storagePath);
          },
        },
        {
          label: "清除缓存",
          click: () => {
            win.webContents.session.clearStorageData();
            showWarning(win, t(`缓存已清除。可能需要重新加载应用。`));
          },
        },
        { type: "separator" },
      ],
    },
    {
      label: t(`调试`),
      submenu: [
        {
          label: "启用调试",
          type: `checkbox`,
          checked: false,
          click: () => {
            if (process.env.NODE_ENV != `dev`) {
              process.env.NODE_ENV = `dev`;
            } else {
              process.env.NODE_ENV = `prod`;
            }
          },
        },
        {
          label: "打开调试目录",
          click: () => {
            shell.openExternal(`${__dirname}/debug`);
          },
        },
        { role: "toggleDevTools" },
        { type: "separator" },
      ],
    },
  ]);

  Menu.setApplicationMenu(menu);
  createWindow();
});

crashReporter.start({ uploadToServer: false });
