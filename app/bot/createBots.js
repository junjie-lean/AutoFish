const runBot = require("./runBot.js");
const createBot = require("./createBot.js");

const { convertMs } = require('../utils/time.js');
const Stats = require('./stats.js');

const { createIdLog } = require("../utils/logger.js");
const EventLine = require("../utils/eventLine.js");
const { setWorker } = require("../utils/textReader.js");
const { t } = require("../ui/i18n.js");

const createWinSwitch = require("../game/winSwitch.js");
let properLanguages = {eng: t(`英语`), spa: t(`西班牙语`), spa_old: t(`西班牙语（旧）`), deu: t(`德语`), por: t(`葡萄牙语`), fra: t(`法语`), ita: t(`意大利语`), chi_sim: t(`简体中文`), chi_tra: t(`繁体中文`), kor: t(`韩语`), rus: t(`俄语`)};

const createBots = async (games, settings, config, log) => {
  const winSwitch = createWinSwitch(new EventLine());

  if(config.patch[settings.game].whitelist) {
    log.send(t(`正在下载${properLanguages[config.patch[settings.game].whitelistLanguage]}语言数据，可能需要一些时间...`));
    await setWorker(config.patch[settings.game].whitelistLanguage);
  }

  games = [games[0]];

  const bots = games.map((game, i) => {
    let state = { status: "initial", startTime: Date.now() };
    return {
      bot: createBot(game, {config: config.patch[settings.game], settings}, winSwitch, state),
      log: createIdLog(log, ++i),
      state,
      stats: new Stats()
  }
  });

  return {
    startBots(onError) {
      log.send(t("正在启动脚本..."))

      bots.forEach((bot) => {
        runBot(bot, onError, bots)
        .then(() => {
            log.setState(true);
            bot.stats.show().forEach((stat) => bot.log.ok(stat));
            bot.log.ok(t(`已用时间：${convertMs(Date.now() - bot.state.startTime)}`));
        })
        .catch((error) => {
            if(bot.state.status == `stop`) {
              return;
            } else {
              bot.state.status = "stop";
            }

            if (bots.every(({state}) => state.status == "stop")) {
              onError();
            }
            log.setState(true);
            if(process.env.NODE_ENV == `dev`) {
              bot.log.err(`${error.message, error.stack}`);
            } else {
              bot.log.err(`${error.message}`);
            }


            bot.stats.show().forEach((stat) => bot.log.ok(stat));
              bot.log.ok(t(`已用时间：${convertMs(Date.now() - bot.state.startTime)}`));
        });
      })
    },
    stopBots() {
      log.send('正在停止脚本...')
      log.setState(false);
      bots.forEach(({state}) => state.status = "stop");
    },
  };
};

module.exports = createBots;
