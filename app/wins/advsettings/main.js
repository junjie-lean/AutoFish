const { BrowserWindow, ipcMain, dialog } = require("electron");
const { readFileSync, writeFileSync } = require("fs");
const path = require("path");
const { t } = require("../../ui/i18n.js");

const getJson = (path) => JSON.parse(readFileSync(path), "utf8");

const showWarning = (win, warning, title) => {
  return (result = dialog.showMessageBoxSync(win, {
    type: "warning",
    title: `警告！`,
    message: warning,
    buttons: [`确定`],
  }));
};

const createAdvSettings = (appPath) => {
  let win = new BrowserWindow({
    title: t("高级设置"),
    width: 740,
    height: 640,
    minWidth: 620,
    minHeight: 500,
    show: false,
    resizable: true,
    webPreferences: {
      contextIsolation: false,
      nodeIntegration: true,
    },
    icon: "./app/img/icon.png",
  });

  win.loadFile(path.join(__dirname, `index.html`));
  win.removeMenu();
  win.on("closed", () => {
    ipcMain.removeAllListeners(`advanced-click`);
    ipcMain.removeAllListeners(`unsupported-key-win`);
    ipcMain.removeAllListeners(`lures-warn`);
    ipcMain.removeAllListeners(`whitelist-warn`);
    ipcMain.removeAllListeners(`start-by-fishing-key-warn`);
    ipcMain.removeHandler(`advanced-defaults`);
    ipcMain.removeHandler(`get-game-config`);
  });

  win.once("ready-to-show", () => {
    //win.openDevTools({mode: `detach`});
    win.show();
  });

  ipcMain.on("advanced-click", (event, newConfig) => {
    if (newConfig) {
      const settings = getJson(path.join(appPath, "./config/settings.json"));
      const config = getJson(path.join(appPath, "./config/bot.json"));
      config.patch[settings.game] = newConfig;
      writeFileSync(
        path.join(appPath, "./config/bot.json"),
        JSON.stringify(config)
      );
    }
    win.close();
  });

  ipcMain.on("unsupported-key-win", () => {
    showWarning(win, `AutoFish 不支持你按下的按键。`);
  });

  ipcMain.on("lures-warn", () => {
    showWarning(
      win,
      `别忘了按照指南创建宏，并将其绑定到你为“鱼饵键”设置的同一个按键。`
    );
  });

  ipcMain.on("start-by-fishing-key-warn", () => {
    showWarning(
      win,
      `你为“钓鱼键”设置的按键将在本机被屏蔽，按下它会启动脚本，即使你不在游戏中！\n\n请在所有设置配置完成后再开启此功能，并在做任何修改前先关闭它。`
    );
  });

  ipcMain.on("whitelist-warn", () => {
    showWarning(
      win,
      `请在游戏中关闭自动拾取（AutoLoot）。\n\n请关闭游戏中的界面插件和界面缩放。\n\n请开启“在鼠标位置打开拾取窗口”（正式服、原版、原版水花可选，如果开启请在本区域勾选对应选项）。\n\n建议使用标准分辨率，例如 1366x768、1920x1080 和 3840x2160。`
    );
  });

  ipcMain.handle("advanced-defaults", () => {
    const settings = getJson(path.join(appPath, "./config/settings.json"));
    const defaults = getJson(path.join(appPath, "./config/defaults.json"));
    return defaults.patch[settings.game];
  });

  ipcMain.handle("get-game-config", () => {
    const settings = getJson(path.join(appPath, "./config/settings.json"));
    const config = getJson(path.join(appPath, "./config/bot.json"));
    return config.patch[settings.game];
  });

  return win;
};

module.exports = createAdvSettings;
