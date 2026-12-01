const { t } = require("../ui/i18n.js");

const runBot = async ({ bot, log, state, stats }, onError, wins) => {
  const {
    dynamicThreshold,
    logOut,
    preliminaryChecks,
    findAllBobberColors,
    randomSleep,
    applyLures,
    castFishing,
    findBobber,
    highlightBobber,
    checkBobber,
    hookBobber,
    doAfterTimer,
    checkConfirm
  } = bot;

  const sleep = (time) => {
    return new Promise((resolve) => {
      setTimeout(resolve, time);
    });
  };

  const random = (from, to) => {
    return from + Math.random() * (to - from);
  };

  let failedCast = false;
  let attempts = 0;
  do {
    if (state.status == "initial") {
      log.send(t(`正在执行预检查...`));
      await preliminaryChecks(log);
      log.ok(t(`一切正常！`));
      if(randomSleep.on) {
        randomSleep.timer.start();
      }

      if(logOut.on) {
        logOut.timer.start();
      }

      if(doAfterTimer.on) {
        doAfterTimer.timer.start();
      }
    }

    if(doAfterTimer.on && state.status == "working" && doAfterTimer.timer.isElapsed()) {
     await doAfterTimer(onError, wins);
    }

    if(logOut.on && logOut.timer.isElapsed()) {
      log.send(t(`正在登出...`))
      await logOut(state);
      if(state.status == 'stop') {
        return;
      }
      log.send(t(`已重新登录！`));
      logOut.timer.update();
    }

    if (randomSleep.on && randomSleep.timer.isElapsed()) {
      log.send(t(`休息中...`));
      await randomSleep();
      if(state.status == 'stop') {
        return;
      }
      randomSleep.timer.update();
    }

    if (applyLures.on && applyLures.timer.isElapsed()) {
      log.send(t(`正在使用鱼饵...`));
      await applyLures();
      applyLures.timer.update();
    }

    findBobber.memory = await findAllBobberColors();


    if(failedCast) {
      let randomFailed = random(500, 5000);
      log.warn(t(`休息 ${Math.floor(randomFailed)} 毫秒。`))
      await sleep(randomFailed);
    }
    log.send(t(`正在抛竿...`));
    await castFishing(state);

    log.send(t(`正在寻找浮漂...`));
    let bobber = await findBobber(log);

    if(bobber) {
      bobber = await highlightBobber(bobber, log);
    }

    if (bobber) {
      failedCast = false;
      log.ok(t(`找到浮漂！`));
      attempts = 0;
    } else {
      failedCast = true;
      stats.confused++;
      log.err(t(`找不到浮漂，重新抛竿。`));
      if (++attempts == findBobber.maxAttempts) {
        if(dynamicThreshold.on && !dynamicThreshold.limit()) {
          dynamicThreshold();
          attempts = 0;
        } else {
          throw new Error(t(`已尝试 ${findBobber.maxAttempts} 次仍未找到浮漂：请降低红色“阈值”或更换钓鱼位置。`));
        }
      }
      continue;
    }

    log.send(t(`正在检查收杆时机...`));
    if ((bobber = await checkBobber(bobber, state))) {
      let isHooked = await hookBobber(bobber);

      if(bobber.missedIntentionally) {
        stats.misspurpose++;
        log.warn(t(`已故意漏掉这条鱼！`));
        continue;
      }

      if (isHooked) {
        stats.caught++;
        log.ok(t(`已钓到${typeof isHooked == `boolean` ? `鱼！` : isHooked}`));

        await checkConfirm();

        continue;
      }
    }

    if (state.status == "working") {
      stats.miss++;
      log.warn(t(`漏掉了鱼！`));
    }
  } while (state.status == "working");
};

module.exports = runBot;
