const { ipcRenderer, shell } = require("electron");
const elt = require("../../ui/utils/elt.js");
const wrapInLabel = require("../../ui/utils/wrapInLabel.js");
const keySupport = require("./../../utils/keySupport.js");
const { t } = require("../../ui/i18n.js");

const convertValue = (node) => {
  let value = node.value;
  if (node.type == "checkbox") {
    value = node.checked;
  }

  if (node.type == "number" || node.type == "range") {
    value = Number(node.value) || 0;
  }

  return value;
};

const renderHideWin = ({hideWin}) => elt(`input`, {type: `checkbox`, checked: hideWin, name: `hideWin`});
const renderCheckConfirm = ({checkConfirm, whitelist}) => elt('input', {type: `checkbox`, disabled: whitelist, checked: checkConfirm, name: `checkConfirm`});

const renderLuresOmitInitial = ({luresOmitInitial, lures}) => elt('input', {type: 'checkbox', name: "luresOmitInitial", disabled: !lures, checked: luresOmitInitial})
const renderConfirmLures = ({confirmLures = false, lures}) => elt(`input`, {type: `checkbox`, disabled: !lures, checked: confirmLures, name: `confirmLures`});
const renderStartByFishingKey = ({startByFishingKey}) => {
  if(startByFishingKey) {
    ipcRenderer.send('reg-start-by-fishing-key');
  } else {
    ipcRenderer.send('unreg-start-by-fishing-key');
  }
  return elt('input', {type: 'checkbox', onchange() {
    if(!startByFishingKey) {
      ipcRenderer.send('start-by-fishing-key-warn')
    }
  }, checked: startByFishingKey, name: "startByFishingKey"});
}


const renderHighlightPercent = ({highlightPercent}) => {
  const winRange = elt(`input`, {type: `number`, value: highlightPercent, name: "highlightPercent"})
  const range = elt('input', {type: `range`, max: 100, value: highlightPercent, oninput: function() {winRange.value = this.value}, name: "highlightPercent"});
  return elt(`div`, null, range, winRange);
};

const renderMissOnPurposeRandomDelay = ({missOnPurposeRandomDelay, missOnPurpose}) => {
  return elt(`div`, {"data-collection": `missOnPurposeRandomDelay`}, elt(`span`, {className: `option_text`}, t(`从：`)),
     elt('input', {type: `number`, name: `from`, value: missOnPurposeRandomDelay.from, disabled: !missOnPurpose}), elt(`span`, {className: `option_text`}, t(`到：`)),
     elt('input', {type: `number`, name: `to`, value: missOnPurposeRandomDelay.to, disabled: !missOnPurpose}));
};

const renderLikeHumanFineTune = ({likeHumanFineTune}) => {
  let dom = elt("input", {
    type: "checkbox",
    className: "option",
    checked: likeHumanFineTune,
    name: "likeHumanFineTune",
  });
  return dom;
}

const renderDelay = ({delay}) => {
  return elt(`div`, {"data-collection": `delay`}, elt(`span`, {className: `option_text`}, t(`从：`)),
     elt('input', {type: `number`, name: `from`, value: delay.from}), elt(`span`, {className: `option_text`}, t(`到：`)),
     elt('input', {type: `number`, name: `to`, value: delay.to}));
};

const renderDynamicThreshold = ({dynamicThreshold, dynamicThresholdValue}) => {
  let checkbox = elt(`input`, {type: `checkbox`, name: `dynamicThreshold`, checked: dynamicThreshold});
  let input = elt(`input`, {type: `number`, name: `dynamicThresholdValue`, disabled: !dynamicThreshold, value: dynamicThresholdValue});
  return elt(`div`, null, checkbox, input);
};


const renderLogOutFor = ({logOutFor, logOut}) => {
  return elt(`div`, {"data-collection": `logOutFor`}, elt(`span`, {className: `option_text`}, t(`从：`)),
     elt('input', {type: `number`, name: `from`, value: logOutFor.from, disabled: !logOut}), elt(`span`, {className: `option_text`}, t(`到：`)),
     elt('input', {type: `number`, name: `to`, value: logOutFor.to, disabled: !logOut}));
};

const renderLogOutAfter = ({logOutAfter, logOut}) => {
  return elt(`div`, {"data-collection": `logOutAfter`}, elt(`span`, {className: `option_text`}, t(`从：`)),
     elt('input', {type: `number`, name: `from`, value: logOutAfter.from, disabled: !logOut}), elt(`span`, {className: `option_text`}, t(`到：`)),
     elt('input', {type: `number`, name: `to`, value: logOutAfter.to, disabled: !logOut}));
};


const renderCloseLootDelay = ({closeLootDelay}) => {
  return elt('input', {type: `number`, name: `closeLootDelay`, value: closeLootDelay});
};

const renderCloseLoot = ({ closeLoot, whitelist }) => {
  return elt(`select`, {className: `closeLoot`, disabled: !whitelist, value: closeLoot, name: `closeLoot`},
    elt(`option`, {selected: closeLoot == `mouse`, value: `mouse`}, t(`鼠标`)),
    elt(`option`, {selected: closeLoot == `esc`, value: `esc`}, `Esc`),
    elt(`option`, {selected: closeLoot == `mouse+esc`, value: `mouse+esc`}, t(`随机：鼠标 + Esc`)),
  );
};

const renderShiftClick = ({shiftClick}) => {
  let dom = elt("input", {
    type: "checkbox",
    className: "option",
    checked: shiftClick,
    name: "shiftClick",
  });
  return dom;
};


const renderCastDelay = ({castDelay}) => {
  return elt('input', {type: `number`, name: `castDelay`, value: castDelay})
};

const renderLogOut = ({logOut}) => {
  return elt('input', {type: `checkbox`, name: `logOut`, checked: logOut})
};

const renderLogOutEvery = ({logOutEvery, logOut}) => {
  return elt(`div`, {"data-collection": `logOutEvery`}, elt(`span`, {className: `option_text`}, t(`从：`)),
     elt('input', {type: `number`, name: `from`, value: logOutEvery.from, disabled: !logOut}), elt(`span`, {className: `option_text`}, t(`到：`)),
     elt('input', {type: `number`, name: `to`, value: logOutEvery.to, disabled: !logOut}));
};

const renderMaxAttempts = ({ maxAttempts }) => {
  return elt('input', {type: 'number', name:"maxAttempts", value: maxAttempts})
};

const renderAfterHookDelay = ({sleepAfterHook, afterHookDelay}) => {
  return elt(`div`, {"data-collection": `afterHookDelay`}, elt(`span`, {className: `option_text`}, t(`从：`)),
  elt('input', {type: `number`, name: `from`, value: afterHookDelay.from, disabled: !sleepAfterHook}), elt(`span`, {className: `option_text`}, t(`到：`)),
  elt('input', {type: `number`, name: `to`, value: afterHookDelay.to, disabled: !sleepAfterHook})
  );
};

const renderMaxFishTime = ({maxFishTime}) => {
  return elt(`input`, {type: `number`, name: `maxFishTime`, value: maxFishTime});
};

const renderCheckingDelay = ({checkingDelay}) => {
  return elt(`input`, {type: `number`, name:`checkingDelay`, value: checkingDelay});
};

const renderMouseMoveSpeed = ({mouseMoveSpeed, likeHuman}) => {
  const winRange = elt(`input`, {type: `number`, value: mouseMoveSpeed, name: "mouseMoveSpeed", disabled: !likeHuman})
  const range = elt('input', {type: `range`, min: 0, className: !likeHuman ? `threshold_disabled` : ``, max: 100, value: mouseMoveSpeed, disabled: !likeHuman, oninput: function() {winRange.value = this.value}, name: "mouseMoveSpeed"});
  return elt(`div`, null, range, winRange);
};

const renderMouseCurvature = ({mouseCurvatureStrength, likeHuman}) => {
  const winRange = elt(`input`, {type: `number`, value: mouseCurvatureStrength, disabled: !likeHuman, name: "mouseCurvatureStrength"})
  const range = elt('input', {type: `range`, className: !likeHuman ? `threshold_disabled` : ``, min: 0, max: 150, value: mouseCurvatureStrength, disabled: !likeHuman, oninput: function() {winRange.value = this.value}, name: "mouseCurvatureStrength"});
  return elt(`div`, null, range, winRange);
};

const renderLuresDelay = ({lures, luresDelay}) => {
  return elt(`input`, {type: `number`, disabled: !lures, name: `luresDelay`, value: luresDelay});
};

const renderRandomSleep = ({randomSleep}) => {
  return elt(`input`, {type: `checkbox`, name: `randomSleep`, checked: randomSleep});
};

const renderRandomSleepEvery = ({randomSleepEvery, randomSleep}) => {
  return elt(`div`, {"data-collection": `randomSleepEvery`}, elt(`span`, {className: `option_text`}, t(`从：`)),
  elt('input', {type: `number`, name: `from`, value: randomSleepEvery.from, disabled: !randomSleep}), elt(`span`, {className: `option_text`}, t(`到：`)),
  elt('input', {type: `number`, name: `to`, value: randomSleepEvery.to, disabled: !randomSleep})
  );
};

const renderRandomSleepDelay = ({randomSleepDelay, randomSleep}) => {
  return elt(`div`, {"data-collection": `randomSleepDelay`}, elt(`span`, {className: `option_text`}, t(`从：`)),
  elt('input', {type: `number`, name: `from`, value: randomSleepDelay.from, disabled: !randomSleep}), elt(`span`, {className: `option_text`}, t(`到：`)),
  elt('input', {type: `number`, name: `to`, value: randomSleepDelay.to, disabled: !randomSleep})
  );
};

const renderReaction = ({reaction}) => {
  return elt(`input`, {type: `checkbox`, name:`reaction`, checked: reaction});
};

const renderMissOnPurpose = ({missOnPurpose}) => {
  return elt(`input`, { type: `checkbox`, name:`missOnPurpose`, checked: missOnPurpose });
};

const renderMaxFishTimeAfter = ({ maxFishTimeAfter }) => {
  return elt(`select`, {className: `maxFishTimeAfter`, name: `maxFishTimeAfter`},
    elt(`option`, {selected: maxFishTimeAfter == `stop`, value: `stop`}, t(`停止`)),
    elt(`option`, {selected: maxFishTimeAfter == `recast`, value: `recast`}, t(`重新抛竿`)),
  );
}

const renderMissOnPurposeRandom = ({missOnPurpose, missOnPurposeRandom}) => {

  if(missOnPurposeRandom.from > 100) missOnPurposeRandom.from = 100;
  if(missOnPurposeRandom.to > 100) missOnPurposeRandom.to = 100;
  if(missOnPurposeRandom.from < 0) missOnPurposeRandom.from = 0;
  if(missOnPurposeRandom.to < 0) missOnPurposeRandom.to = 0;

  return elt(`div`, {"data-collection": `missOnPurposeRandom`}, elt(`span`, {className: `option_text`}, t(`从：`)),
     elt('input', {type: `number`, name: `from`, value: missOnPurposeRandom.from, disabled: !missOnPurpose}), elt(`span`, {className: `option_text`}, t(`到：`)),
     elt('input', {type: `number`, name: `to`, value: missOnPurposeRandom.to, disabled: !missOnPurpose}));
}

const renderReactionDelay = ({reaction, reactionDelay}) => {
  return elt(`div`, {"data-collection": `reactionDelay`}, elt(`span`, {className: `option_text`}, t(`从：`)),
  elt('input', {type: `number`, name: `from`, value: reactionDelay.from, disabled: !reaction}), elt(`span`, {className: `option_text`}, t(`到：`)),
  elt('input', {type: `number`, name: `to`, value: reactionDelay.to, disabled: !reaction})
  );
};

const renderSleepAfterHook = ({sleepAfterHook}) => {
  return elt(`input`, {type: `checkbox`, name: `sleepAfterHook`, checked: sleepAfterHook});
};

const renderCustomWindow = ({useCustomWindow, customWindow}) => {
  const select = elt(`select`, {name: `customWindow`, disabled: !useCustomWindow, value: customWindow});
  const renderUseCustomWindow = elt(`input`, {name: `useCustomWindow`, type: `checkbox`, checked: useCustomWindow});

  if(useCustomWindow) {
    ipcRenderer.invoke('get-all-windows')
    .then((windows) => {
      windows.forEach(({title}) => {
        select.append(elt(`option`, { selected: title == customWindow }, title));
      })
    });
  }
  return elt(`div`, null, renderUseCustomWindow, select);

};

const renderSplashColor = ({splashColor}) => {
let min = 100;
let max = 255;
if (splashColor < min) splashColor = min;
if (splashColor > max) splashColor = max;

  let splashColorWin = elt(`input`, {type: `number`, name: `splashColor`, value: splashColor });
  return elt(`div`, null, elt('input', {type: `range`, min, max, value: splashColor, oninput: function() {splashColorWin.value = this.value}, name: `splashColor`}),
   splashColorWin);
};

const renderIgnorePreliminary = ({ignorePreliminary}) => {
  return elt(`input`, {type: `checkbox`, checked: ignorePreliminary, name: `ignorePreliminary`});
}


const renderMammoth = () => {
  return elt('input', {type: `checkbox`, checked: false, disabled: true});
};

const renderMammothKey = () => {
  const key = elt('input', {type: `text`, disabled: true, value: `F4`});
  key.setAttribute(`readonly`, `true`);
  return key;
};

const renderMammothKeyDelay = () => {
  return elt('input', {type: `number`, disabled: true, value: 3000});
};

const renderMammothSellDelay = () => {
  return elt(`div`, null, elt(`span`, {className: `option_text`}, t(`从：`)),
  elt('input', {type: `number`, value: 2000, disabled: true}), elt(`span`, {className: `option_text`}, t(`到：`)),
  elt('input', {type: `number`,  value: 5000, disabled: true})
  );
};

const renderMammothApplyEvery= () => {
  return elt(`div`, null, elt(`span`, {className: `option_text`}, t(`从：`)),
  elt('input', {type: `number`, value: 5, disabled: true}), elt(`span`, {className: `option_text`}, t(`到：`)),
  elt('input', {type: `number`, value: 10, disabled: true})
  );
};

const renderMammothTraderName = () => {
    return elt('input', {type: `text`, disabled: true, value: t(`商人`)});
};

const renderSoundDetection = () => {
    return elt(`input`, {type: `checkbox`, disabled: true, checked: false});
};

const renderSoundDetectionRange = () => {
    let soundDetectionRangeWin = elt(`input`, {type: `number`, value: 800, disabled: true});

    return elt(`div`, null, elt('input', {type: `range`, min: 128, max: 1100, value: 800, disabled: true, className: `threshold_disabled`}),
     soundDetectionRangeWin);
};


const renderTmApiKey = () => {
  return elt('div', null, elt('input', {type: `text`, disabled: true, value: ``, className: `tmApiKey`}), elt('input', {type: `button`, className: "dummy_button", value: t(`连接`)}));
};

const renderDetectWhisper = () => {
  return elt('input', {type: `checkbox`, disabled: true, checked: false});
};

const renderWhisperThreshold = () => {
  let colorWin = elt(`div`, {className: `whisperColorBox`, disabled: true});
  let range = elt('input', {type: `range`, min: 0, max: 255, value: 0, className: `whisperRange`, disabled: true, className: `threshold_disabled`});
  return elt(`div`, null, range, colorWin);
};

const renderQuitAtWhisper = () => {
  return elt(`input`, {type: `checkbox`, checked: false, disabled: true});
}

const renderRngMove = () => {
  return elt(`input`, {type: `checkbox`, disabled: true,  checked: false});
};

const renderRngMoveTimer = () => {
  return elt(`div`, null, elt(`span`, {className: `option_text`}, t(`从：`)),
  elt('input', {type: `number`, className: `rngMoveTimer_from`, value: 2, disabled: true}), elt(`span`, {className: `option_text`}, t(`到：`)),
  elt('input', {type: `number`, value: 5, disabled: true})
  );
}

const renderRngMoveRadiusMax = () => {
  return elt(`div`, null, elt(`span`, {className: `option_text`}, `x:`),
  elt('input', {type: `number`, value: 150, disabled: true}), elt(`span`, {className: `option_text`}, `y:`),
  elt('input', {type: `number`, value: 15, disabled: true})
  );
};

const renderRngMoveRadiusStep = () => {
  return elt(`div`, null, elt(`span`, {className: `option_text`}, `x:`),
  elt('input', {type: `number`, value: 100, disabled: true}), elt(`span`, {className: `option_text`}, `y:`),
  elt('input', {type: `number`, value: 15, disabled: true})
  );
};

const renderRngMoveDirLengthMax = () => {
  return elt(`div`, null,
      elt(`span`, {className: `option_text`}, `w:`), elt(`input`, {disabled: true, type: `number`, step: 1, value: 50}),
      elt(`span`, {className: `option_text`}, `s:`), elt(`input`, {disabled: true, type: `number`, step: 1, value: 50}),
      elt(`span`, {className: `option_text`}, `a:`), elt(`input`, {disabled: true, type: `number`, step: 1, value: 200}),
      elt(`span`, {className: `option_text`}, `d:`), elt(`input`, {disabled: true, type: `number`, step: 1, value: 200})
    );
};

const renderRngMoveDirLength = () => {
  return elt(`div`, null, elt(`span`, {className: `option_text`}, t(`从：`)),
  elt('input', {type: `number`, className: `rngMoveTimer_from`, value: 100, disabled: true}), elt(`span`, {className: `option_text`}, t(`到：`)),
  elt('input', {type: `number`, value: 100, disabled: true})
  );
};

const renderRngMoveBalanceTime = () => {
  return elt(`input`, {disabled: true, type: `number`, value: 5});
};

const renderArduino = () => {
    return elt(`input`, {type: `checkbox`, disabled: true, checked: false});
};

const renderArduinoPort = () => {
    let select = elt(`select`, {disabled: true}, elt(`option`, null, 'COM1'));
    return elt(`div`, null, select, elt(`input`, {type: `button`, className: "dummy_button",  value: t(`连接`)}));
};

const renderArduinoRate = () => {
  return elt(`select`, {disabled: true, className: `arduino_rate`}, ...[9600, 14400, 19200, 38400, 57600, 115200].map((rate) => elt(`option`, null, `${rate}`)))
}


const renderLikeHuman = ({likeHuman}) => {
  return elt("input", {
    type: "checkbox",
    className: "option",
    checked: likeHuman,
    name: "likeHuman",
  });
};


const renderFindBobberDirection = ({findBobberDirection, game}) => {
  const directionNames = {normal: t(`正向`), reverse: t(`反向`), center: t(`居中`)};
  return elt(`select`, {name: `findBobberDirection`, disabled: game == `Vanilla (splash)`}, ...([`normal`, `reverse`, `center`].map(dir => elt(`option`, {value: dir, selected: findBobberDirection == dir}, directionNames[dir]))))
};

const renderAfterTimer = ({afterTimer, timer}) => {
  let options = [
    `Stop`,
    `HS`,
    `Quit`,
    `HS + Quit`
  ]
  const afterTimerNames = {Stop: t(`停止`), HS: t(`炉石`), Quit: t(`退出游戏`), "HS + Quit": t(`炉石 + 退出游戏`)};
  return elt('select', {value: afterTimer, name: "afterTimer", disabled: !timer}, ...options.map(option => elt(`option`, {value: option, selected: option == afterTimer}, afterTimerNames[option])));
};

const renderHsKey = ({hsKey, afterTimer}) => {
  const key = elt('input', {type: `text`, name: `hsKey`, disabled: afterTimer != `HS` && afterTimer != `HS + Quit`, value: hsKey});
  key.setAttribute(`readonly`, `true`);
  return key;
};

const renderHsKeyDelay = ({hsKeyDelay, afterTimer}) => {
  return elt(`input`, {type: `number`, value: hsKeyDelay, disabled: afterTimer != `HS` && afterTimer != `HS + Quit`, name: `hsKeyDelay`})
}

const renderShutDown = ({timerShutDown, afterTimer}) => {
  return elt(`input`, {type: `checkbox`, checked: timerShutDown, disabled: afterTimer != `Quit` && afterTimer != `HS + Quit`, name: `timerShutDown`});
};

const renderTimer = ({timer}) => elt('input', {type: 'checkbox', checked: timer, name: "timer"});

const renderTimerTime = ({timerTime, timer}) => {
  return elt(
    "input",
    { type: "number", min: "0", value: timerTime, disabled: !timer, name: "timerTime", title: t("分钟")},
    t(`(分钟)`)
  );
};

const renderLures = ({lures}) => {
  return elt("input", {
    type: "checkbox",
    className: "option",
    checked: lures,
    name: "lures",
  });
};

const renderLuresKey = ({lures, luresKey}) => {
  let key = elt('input', {type: 'text', value: luresKey, disabled: !lures, name: "luresKey"});
  key.setAttribute(`readonly`, `true`);
  return key;
};

const renderLuresApplyDelay = ({lures, luresDelayMin}) => {
  return elt('input', {type: 'number', value: luresDelayMin, disabled: !lures, name: "luresDelayMin"});
};


const renderFilterType = ({whitelist, filterType}) => {
  return elt(`select`, {name: `filterType`, className: `filterType`, disabled: !whitelist},
    elt(`option`, {selected: filterType == `whitelist`, value: "whitelist"}, t(`白名单`)),
    elt(`option`, {selected: filterType == `blacklist`, value: "blacklist"}, t(`黑名单`))
  );
}

const renderFilterAtMouse = ({game, whitelist, atMouse}) => {
  if(game != `Retail` && game != `Vanilla` && game != `Vanilla (splash)`) {
    atMouse = true;
  }
  return elt(`input`, {name: `atMouse`, type:`checkbox`, checked: atMouse, className: `atMouse`, disabled: !whitelist || game != `Retail`});
}

const renderWhitelistLanguage = ({whitelist, whitelistLanguage}) => {
  let languages = [`eng`, `spa`, `spa_old`, `por`, `fra`, `deu`, `ita`, `chi_sim`, `chi_tra`, `kor`, `rus`];
  let properLanguages = {eng: t(`英语`), spa: t("西班牙语"), spa_old: t("西班牙语（旧）"), deu: t("德语"), por: t("葡萄牙语"), fra: t("法语"), ita: t("意大利语"), chi_sim: t("简体中文"), chi_tra: t("繁体中文"), kor: t("韩语"), rus: t("俄语")};
  return elt('select', {name: `whitelistLanguage`, className: `whitelistLanguage` , disabled: !whitelist}, ...languages.map(language => elt(`option`, {selected: whitelistLanguage == language, value: language}, `${properLanguages[language]}`)));
}

const renderWhitelistWords = ({whitelist, whitelistWords}) => {
  return elt('textarea', {name:"whitelistWords", placeholder: t(`红鲑鱼, 鲫鱼, 龙虾虎鱼`), className: "whitelist_input", value: whitelistWords, disabled: !whitelist})
}

const renderWhitelist = ({whitelist}) => {
 return elt('input', {type: 'checkbox', name: "whitelist", onclick: () => { if(!whitelist) {ipcRenderer.send("whitelist-warn")}}, checked: whitelist})
};

const renderSpares = () => {
  return elt('input', {type: 'button', className: "dummy_button spares-addButton" });
}
const renderSparesOmitInitial = () => elt('input', {type: 'checkbox', disabled: true, checked: true})
const renderCatchFishButton = ({catchFishButton}) => elt("select", {name: "catchFishButton"}, ...["right", "left", "middle"].map(button => elt('option', {selected: catchFishButton == button}, {right: t(`右键`), left: t(`左键`), middle: t(`中键`)}[button])))

const renderCheckChanges = ({checkChanges}) => elt('input', {type: 'checkbox', disabled: true, checked: false});
const renderCheckChangesSens = ({checkChanges, checkChangesSens}) => {
  const winRange = elt(`input`, {type: `number`, value: 900, disabled: !checkChanges})
  const range = elt('input', {type: `range`, max: 1000, min: 1, step: 1, value: checkChangesSens, className: `${!checkChanges ? `threshold_disabled` : ``}`, disabled: !checkChanges,  oninput: function() {winRange.value = this.value}});
  return elt(`div`, null, range, winRange);
}
const renderCheckChangesInterval = ({checkChanges, checkChangesInterval}) => elt('input', {type: "number",  value: 1, disabled: !checkChanges});
const renderCheckChangesIntervalAfter = ({checkChanges, checkChangesIntervalAfter}) => elt('input', {type: "number",  value: 3, disabled: !checkChanges});
const renderCheckChangesSendImg = ({checkChanges, checkChangesSendImg}) => elt('input', {type: 'checkbox',  checked: true, disabled: !checkChanges});
const renderCheckChangesDoAfter = ({checkChanges, checkChangesDoAfter}) => elt('select', { disabled: !checkChanges}, ...['nothing', 'stop', 'quit'].map(type => elt('option', {value: type, selected: true}, {nothing: t(`不操作`), stop: t(`停止`), quit: t(`退出`)}[type])))
const renderCheckChangesIgnoreActions = ({checkChanges, checkChangesIgnoreActions}) => elt('input', {type: 'checkbox', disabled: !checkChanges, checked: true});
const renderLibraryType = ({libraryType}) => elt('select', { name: "libraryType" }, ...['nut.js', 'keysender'].map(lib => elt('option', {selected: lib == libraryType}, lib)));


const renderApplyFatigue = ({applyFatigue = false}) => elt('input', {name: "applyFatigue", type: "checkbox", checked: applyFatigue, disabled: true});
const renderApplyFatigueEvery = ({applyFatigue = false, applyFatigueEvery = {from: 1, to: 5}}) => {
  return elt(`div`, null , elt(`span`, {className: `option_text`}, t(`从：`)),
  elt('input', {type: `number`,  value: applyFatigueEvery.from, disabled: true}), elt(`span`, {className: `option_text`}, t(`到：`)),
  elt('input', {type: `number`,  value: applyFatigueEvery.to, disabled: true})
  );
};
const renderApplyFatigueRate = ({applyFatigue = false, applyFatigueRate = 0.5}) => {
  const winRange = elt(`input`, {type: `number`, disabled: true, value: applyFatigueRate, name: "applyFatigueRate"})
  const range = elt('input', {type: `range`, step: 0.1, max: 10, disabled: true,  className: applyFatigue ? `` : `threshold_disabled`, value: applyFatigueRate, oninput: function() {winRange.value = this.value}, name: "applyFatigueRate"});
  return elt(`div`, null, range, winRange);
}

const renderLibraryTypeInput = ({libraryTypeInput}) => {
  const libs = ['nut.js', 'keysender'];
  return elt('select', {name: 'libraryTypeInput'}, ...libs.map(lib => elt('option', {value: lib, selected: lib == libraryTypeInput}, lib)))
};

const renderLogOutMacro = ({logOut, logOutUseMacro, logOutMacroKey}) => {
  const checkbox = elt('input', {type: 'checkbox', checked: logOutUseMacro, name: `logOutUseMacro`, disabled: !logOut });
  const key = elt('input', {type: `text`, disabled: !logOut || !logOutUseMacro, name: `logOutMacroKey`, value: logOutMacroKey});
  key.setAttribute(`readonly`, `true`);
  return elt('div', null, checkbox, key);
}

const renderSettings = (config) => {
  return elt('section', {className: `settings settings_advSettings`},
    elt(`p`, {className: `settings_header advanced_settings_header`}, `🛠️`), elt(`span`, {className: `advanced_settings_header_text`}, t(`常规`)),
  elt('div', {className: "settings_section"},
  wrapInLabel(t(`用钓鱼键启动脚本`), renderStartByFishingKey(config), t(`在游戏中按下你为脚本设置的钓鱼键即可启动脚本，无需 Alt+Tab 手动启动。你仍需通过停止键或手动停止（仅移开不会像游戏中那样自动停止）。警告！你为钓鱼键设置的按键将在本机被屏蔽，按下它会启动脚本。请在所有设置配置完成后再开启此功能。`)),
  wrapInLabel(
    t("模拟人类移动： "),
    renderLikeHuman(config),
    t(`脚本会以类似人类的方式移动鼠标：速度随机，并带有轻微的随机偏移。否则鼠标会瞬间移动，如果你使用很多窗口，这可能更合适。`)
  ),
  wrapInLabel(t(`模拟人类精度： `), renderLikeHumanFineTune(config), t(`脚本移动到浮漂后会对鼠标位置进行“微调”，模仿人类到达鼠标移动目标位置的方式。`)),
  wrapInLabel(
    t("使用 Shift + 点击： "),
    renderShiftClick(config),
    t(`使用 Shift + 点击代替自动拾取。如果你不想在游戏中开启自动拾取，请勾选此项。游戏中的“拾取键”应设置为 Shift。`)
  ),
  wrapInLabel(t(`自动确认灵魂绑定物品： `), renderCheckConfirm(config), t(`脚本会在每次钓到鱼后检查确认窗口，并自动确认灵魂绑定物品（即使在自动拾取模式下）。`)),
wrapInLabel(t(`尝试次数上限： `), renderMaxAttempts(config), t(`脚本在停止前允许多少次找不到浮漂。`)),
  wrapInLabel(t(`动态阈值： `), renderDynamicThreshold(config), t(`仅用于手动模式。达到尝试次数上限后，脚本会按设定值动态调整阈值。`)),
  wrapInLabel(t(`收杆鼠标按键： `), renderCatchFishButton(config), t(`选择脚本收杆时要点击的鼠标按键。`)),
  ),

  elt(`p`, {className: `settings_header advanced_settings_header`}, `🖱️`), elt(`span`, {className: `advanced_settings_header_text`}, t(`鼠标与键盘`)),
  elt('div', {className: "settings_section"},
  wrapInLabel(t(`随机鼠标速度： `), renderMouseMoveSpeed(config), t(`脚本会在设定范围内随机生成速度。值越高，光标移动越快。仅在开启“模拟人类移动”时生效。`)),
  wrapInLabel(t(`随机鼠标曲率： `), renderMouseCurvature(config), t(`脚本会在设定范围内随机生成数值。值越高，移动偏移越明显。仅在开启“模拟人类移动”时生效。`)),
  wrapInLabel(t(`高亮浮漂概率（%）： `), renderHighlightPercent(config), t(`脚本在检查浮漂前高亮它的频率（如果高亮后游戏中的浮漂会变得更亮或颜色更鲜艳，而你不在意随机性，可将此值设为 100%）。`)),
  wrapInLabel(t(`输入库： `), renderLibraryTypeInput(config), t(`模拟键盘和鼠标操作的不同方式。`)),
  wrapInLabel(t(`鼠标/键盘随机延迟（毫秒）： `), renderDelay(config), t(`脚本会在设定范围内随机生成数值。每次使用鼠标或键盘时都会生成，表示按下/释放鼠标或键盘点击之间的延迟。`)),
  ),

  elt("p", {className: 'settings_header advanced_settings_header'}, "🔎"),  elt(`span`, {className: `advanced_settings_header_text`}, t(`过滤`)),
  elt(
    "div",
    { className: "settings_section" },
    wrapInLabel(t("启用过滤： "),
      renderWhitelist(config),
      t(`脚本只会拾取白名单中的物品。使用前请关闭游戏中的自动拾取，并将界面缩放设为默认。物品名称必须与游戏内完全一致，用逗号分隔。`)
    ),
    wrapInLabel(t("模式： "), renderFilterType(config), t(`过滤模式决定是拾取列表中的物品还是忽略它们。`)),
    wrapInLabel(t("语言： "), renderWhitelistLanguage(config), t(`如果你第一次使用列表中的某种语言，请等待脚本下载对应语言的 Tesseract 数据。`)),
    wrapInLabel(t(`关闭拾取窗口方式： `), renderCloseLoot(config), t(`过滤拾取物品时，脚本会使用鼠标、Esc 或随机选择其中一种来关闭拾取窗口。`)),
    wrapInLabel(t("拾取窗口在鼠标位置： "), renderFilterAtMouse(config), t(`“拾取窗口在鼠标位置”用于告知脚本应检查鼠标处的拾取窗口，还是屏幕左侧的默认拾取窗口。`)),
    wrapInLabel("", renderWhitelistWords(config))
  ),

  elt(`p`, {className: `settings_header`}, `🖥️`), elt(`span`, {className: `advanced_settings_header_text`}, t(`窗口`)),
  elt('div', {className: "settings_section"},
  wrapInLabel(t(`自定义窗口： `), renderCustomWindow(config), t(`如果你的游戏窗口名称不是“World of Warcraft”，可以从电脑上所有已打开的窗口中选择一个自定义窗口。`)),
  wrapInLabel(t(`启动后隐藏脚本窗口： `), renderHideWin(config), t(`脚本窗口将被隐藏，你只能通过停止键来停止它。`)),
  ),

  elt(`p`, {className: `settings_header`}, `🎣`), elt(`span`, {className: `advanced_settings_header_text`}, t(`鱼饵`)), elt(`a`, {href: `#`, style: `margin-left: 3px`, onclick: () => {shell.openExternal("https://github.com/jsbots/AutoFish#applying-lures-pushpin")}}, t(`(指南)`)),
elt('div', {className: "settings_section"},
wrapInLabel(
      t("使用鱼饵： "),
      renderLures(config),
      t(`如果希望使用鱼饵，请勾选此项。如果你的游戏需要手动上鱼饵，请为此创建宏，并将该宏绑定到“鱼饵键”。`)
    ),
wrapInLabel(
  t("鱼饵键： "),
  renderLuresKey(config),
  t(`设置与游戏中使用鱼饵相同的按键。`)
),
wrapInLabel(
  t("鱼饵重复使用时间（分钟）： "),
  renderLuresApplyDelay(config),
  t(`鱼饵的持续生效时间（分钟）。`)
),
wrapInLabel(t(`上鱼饵延迟（毫秒）：`), renderLuresDelay(config), t(`脚本使用鱼饵所需的时间。`)),
wrapInLabel(t(`跳过首次上饵`), renderLuresOmitInitial(config), t(`开始时不上鱼饵，等待计时器结束。`)),
wrapInLabel(t(`自动确认鱼饵：`), renderConfirmLures(config), t(`如果你希望脚本在鱼饵过期前提前重新上饵，某些游戏可能需要确认操作。开启后，脚本会在这种情况下自动确认。你也可以使用宏实现同样效果，那样就无需开启此选项。`)),
),
elt(`p`, {className: `settings_header`}, `⏲️`), elt(`span`, {className: `advanced_settings_header_text`}, t(`计时器`)),
elt('div', {className: "settings_section"},
wrapInLabel(t("启用计时器： "), renderTimer(config),t(`脚本会按设定的时间运行，时间到后执行指定操作。`)),
wrapInLabel(t("时间（分钟）： "), renderTimerTime(config),t(`脚本将运行指定的分钟数。`)),
wrapInLabel(t("计时结束后： "), renderAfterTimer(config),t(`计时器结束后的操作（也可在主窗口中设置）。`)),
wrapInLabel(t("炉石键： "), renderHsKey(config), t(`设置为你的炉石按键。`)),
wrapInLabel(t("炉石延迟（秒）： "), renderHsKeyDelay(config), t(`使用炉石所需的时间。`)),
wrapInLabel(t("退出后关机： "), renderShutDown(config), t(`脚本会按下左 Windows 键并打开命令行，然后输入 shutdown -s -t 10 命令，在 10 秒后关闭电脑。`)),
),


elt(`p`, {className: `settings_header`}, `🎯`), elt(`span`, {className: `advanced_settings_header_text`}, t(`故意漏鱼`)),
elt('div', {className: "settings_section"},
  wrapInLabel(t(`故意漏鱼： `), renderMissOnPurpose(config), t(`脚本会故意漏掉鱼，以模拟人为失误。该值是每次抛竿时漏掉的概率百分比（不是整场会话的百分比，实际结果可能差异很大）。`)),
  wrapInLabel(t(`随机故意漏鱼概率（每次抛竿，%）：`), renderMissOnPurposeRandom(config), t(`脚本会在设定范围内随机生成数值。每次钓鱼会话都会重新生成，因此下次启动脚本时，该值会始终不同（在设定范围内随机生成）。`)),
  wrapInLabel(t(`故意漏鱼延迟（秒）： `), renderMissOnPurposeRandomDelay(config), t(`脚本故意漏鱼前的随机延迟。脚本会在设定范围内随机生成数值，每次钓鱼会话都会重新生成，因此下次启动脚本时该值会始终不同（在设定范围内随机生成）。`))
  ),
  elt(`p`, {className: `settings_header`}, `🚪`),elt(`span`, {className: `advanced_settings_header_text`}, t(`登录/登出`)),
  elt('div', {className: "settings_section"},
  wrapInLabel(t(`登出/重新登录：`), renderLogOut(config), t(`脚本会在指定时间后从游戏登出，等待几分钟后重新登录游戏。`)),
  wrapInLabel(t(`随机登出间隔（分钟）：`), renderLogOutEvery(config), t(`脚本会在设定范围内随机生成数值。每次登出时都会重新生成，因此下次登出时该值会始终不同（随机生成）。`)),
  wrapInLabel(t(`随机登出时长（秒）：`), renderLogOutFor(config), t(`脚本应保持登出状态的时间。脚本会在设定范围内随机生成数值，每次登出时都会重新生成，因此下次登出时该值会始终不同（随机生成）。`)),
  wrapInLabel(t(`登出后等待（秒）：`), renderLogOutAfter(config), t(`脚本重新开始钓鱼前应等待的时间。脚本会在设定范围内随机生成数值，每次登出时都会重新生成，因此下次登出时该值会始终不同（随机生成）。`)),
  wrapInLabel(t(`使用宏： `), renderLogOutMacro(config), t(`使用你在游戏中的宏，而不是由脚本输入 /logout 命令。`)),
  ),
  elt(`p`, {className: `settings_header`}, `💤`), elt(`span`, {className: `advanced_settings_header_text`}, t(`随机休息`)),
  elt('div', {className: "settings_section"},
  wrapInLabel(t(`随机休息：`), renderRandomSleep(config), t(`脚本会不时随机休息一段时间。`)),
  wrapInLabel(t(`随机休息间隔（分钟）：`), renderRandomSleepEvery(config), t(`脚本会在设定范围内随机生成数值。每次休息时都会重新生成，因此下次休息时该值会始终不同（随机生成）。`)),
  wrapInLabel(t(`随机休息时长（秒）：`), renderRandomSleepDelay(config), t(`脚本会在设定范围内随机生成数值。每次休息时都会重新生成，因此下次休息时该值会始终不同（随机生成）。`))
  ),
  elt(`p`, {className: `settings_header`}, `💤`), elt(`span`, {className: `advanced_settings_header_text`}, t(`反应时间`)),
elt('div', {className: "settings_section"},
  wrapInLabel(t(`随机反应：`), renderReaction(config), t(`在每次操作前随机化反应时间。`)),
  wrapInLabel(t(`随机反应延迟（毫秒）：`), renderReactionDelay(config), t(`脚本会在设定范围内随机生成数值。每次需要移动/按下/点击时都会重新生成，因此下次使用鼠标或键盘时反应时间会始终不同（随机生成）。`))),
  elt(`p`, {className: `settings_header`}, `💤`), elt(`span`, {className: `advanced_settings_header_text`}, t(`钓后休息`)),
  elt('div', {className: "settings_section"},
  wrapInLabel(t(`钓后休息：`), renderSleepAfterHook(config), t(`脚本在钓到鱼后会随机休息一段时间。`)),
  wrapInLabel(t(`钓后随机延迟（毫秒）： `), renderAfterHookDelay(config), t(`脚本会在设定范围内随机生成数值。每次钓到鱼时都会重新生成。`)),
  ),

  elt(`p`, {className: `settings_header settings_header_premium`}, `🥱`), elt(`span`, {className: `advanced_settings_header_text`}, t(`疲劳`)),
  elt('div', {className: "settings_section settings_premium"},
  wrapInLabel(t(`启用疲劳：`), renderApplyFatigue(config), t(`脚本会按设定比例降低所有延迟值，以模拟疲劳状态。`)),
  wrapInLabel(t(`疲劳间隔（分钟）：`), renderApplyFatigueEvery(config), t(`脚本会在设定区间内随机施加疲劳。`)),
  wrapInLabel(t(`疲劳比例（%）：`), renderApplyFatigueRate(config), t(`疲劳比例值会使所有延迟值按等比增长。`)),
  ),


elt(`p`, {className: `settings_header settings_header_premium`}, `🧙`),elt(`span`, {className: `advanced_settings_header_text`}, t(`附加操作`)),
elt(`div`, {className: `settings_section settings_premium`},
    wrapInLabel(t(`跳过首次执行`), renderSparesOmitInitial(config), t(`开始时不要执行附加操作，等待计时器结束。`)),
  renderSpares(config)
),

elt(`p`, {className: `settings_header settings_header_premium`}, `📲`),  elt(`span`, {className: `advanced_settings_header_text`}, t(`远程控制`)), elt(`span`, {className: `premium_lock`, id:`link`, url: `https://youtu.be/aKulvFK6ubg`}),
elt(`div`, {className: `settings_section settings_premium`},
  wrapInLabel(t(`Telegram 令牌：`), renderTmApiKey(config), t(`填写由 t.me/BotFather 创建的 Telegram 令牌，然后点击“连接”。`)),
  wrapInLabel(t(`检测密语：`), renderDetectWhisper(config), t(`脚本会分析聊天区域中的密语紫色阈值，如果检测到匹配颜色，会通过令牌连接的 Telegram 机器人通知你。`)),
  wrapInLabel(t(`收到密语时停止并退出：`), renderQuitAtWhisper(config), t(`收到密语时，脚本会停止并退出。`)),
  wrapInLabel(t(`密语阈值：`), renderWhisperThreshold(config), t(`脚本识别为密语的紫色强度。`)),
),

elt(`p`, {className: `settings_header settings_header_premium`}, `🏃`), elt(`span`, {className: `advanced_settings_header_text`}, t(`动作检测`)), elt(`span`, {className: `premium_lock`, id:`link`, url: `https://youtu.be/0FCvm75yl5U`}),
elt(`div`, {className: `settings_section settings_premium`},
wrapInLabel('启用动作检测： ', renderCheckChanges(config), t(`脚本会检测检测区域内的变化。如果检测区域内发生移动，脚本会通过 Telegram 通知你。`)),
wrapInLabel('将事件截图发送到 Telegram：', renderCheckChangesSendImg(config), t(`脚本会发送触发事件的具体截图。`)),
wrapInLabel('忽略我的操作：', renderCheckChangesIgnoreActions(config), t(`脚本会尝试忽略你操作的时间：抛竿、收杆、转动镜头、登出等。`)),
wrapInLabel('检测间隔（秒）： ', renderCheckChangesInterval(config), t(`脚本会按设定的间隔检查动作。`)),
wrapInLabel('事件后忽略时间（秒）： ', renderCheckChangesIntervalAfter(config), t(`某个事件发生后，忽略后续事件的时间长度。`)),
wrapInLabel('事件发生后： ', renderCheckChangesDoAfter(config), t(`事件发生后要执行的操作。`)),
wrapInLabel('灵敏度： ', renderCheckChangesSens(config), t(`典型动作检测的灵敏度数值。`)),
),

  elt(`p`, {className: `settings_header settings_header_premium`}, `🔊`), elt(`span`, {className: `advanced_settings_header_text`}, t(`声音检测`)), elt(`span`, {className: `premium_lock`, id:`link`, url: `https://youtu.be/ZggOy8tA32A`}),
  elt('div', {className: "settings_section settings_premium"},
  wrapInLabel(t(`声音检测： `), renderSoundDetection(config), t(`收杆时，脚本会检查声音变化而不是像素变化。`)),
  wrapInLabel(t(`声音检测范围： `), renderSoundDetectionRange(config), t(`浮漂抖动产生的声音强度。`)),
  ),

    elt(`p`, {className: `settings_header settings_header_premium`}, `🎮`), elt(`span`, {className: `advanced_settings_header_text`}, t(`Arduino 控制`)), elt(`span`, {className: `premium_lock`, id:`link`, url:`https://youtu.be/yE-qARS73oo`}),
      elt('div', {className: "settings_section settings_premium"},
      wrapInLabel(t(`使用 Arduino 开发板： `), renderArduino(config), t(`使用 Arduino 开发板可以 100% 以硬件方式模拟设备：对操作系统和游戏来说，它看起来就像真实的键盘或鼠标。请查看 AutoFish 使用 Arduino 开发板的指南（帮助 -> Arduino 指南）。`)),
      wrapInLabel(t(`COM 端口： `), renderArduinoPort(config), t(`选择已连接到电脑的 Arduino 开发板 COM 端口，然后点击“连接”按钮。`)),
      wrapInLabel(t(`比特率： `), renderArduinoRate(config), t(`如果你不清楚自己在做什么，请不要修改此值。该值应与指南中提供的 Arduino Sketch 保持一致（可在 Sketch 顶部找到）`))
      ),

  elt(`p`, {className: `settings_header settings_header_premium`}, `🐘`), elt(`span`, {className: `advanced_settings_header_text`}, t(`坐骑售卖`)), elt(`span`, {className: `premium_lock`, id:`link`, url:`https://youtu.be/zY2LqAPszdg`}),
  elt('div', {className: "settings_section settings_premium"},
  wrapInLabel(t(`使用坐骑售卖： `), renderMammoth(config), t(`你可以在钓鱼期间召唤载有商人的猛犸象，然后使用任意售卖插件将所有杂物卖给其中一位商人。`)),
  wrapInLabel(t(`坐骑键： `), renderMammothKey(config), t(`用于召唤猛犸象坐骑的按键。`)),
  wrapInLabel(t(`坐骑键延迟（毫秒）： `), renderMammothKeyDelay(config), t(`召唤猛犸象坐骑后脚本等待的时间。`)),
  wrapInLabel(t(`坐骑售卖延迟（毫秒）： `), renderMammothSellDelay(config), t(`将所有杂物卖给商人所需的时间。脚本会在设定范围内随机生成数值，每次与商人交互时都会重新生成，因此下次与商人交互时该值会始终不同（随机生成）。`)),
  wrapInLabel(t(`坐骑召唤间隔（分钟）： `), renderMammothApplyEvery(config), t(`召唤猛犸象坐骑的随机间隔。脚本会召唤猛犸象，然后在设定范围内生成新的随机值。`)),
  wrapInLabel(t(`商人名称： `), renderMammothTraderName(config), t(`脚本会使用 /target 商人名称 命令选中你的一位商人。请确认你要用于交易的商人名称并填写在此处。脚本会使用交互键与商人交互，你可以在主设置中设置该按键。`)),
  ),
  elt(`p`, {className: `settings_header settings_header_premium`}, `🤖`),elt(`span`, {className: `advanced_settings_header_text`}, t(`随机移动`)), elt(`span`, {className: `premium_lock`, id:`link`, url:`https://youtu.be/o1hU3fNn4uk`}),
  elt('div', {className: "settings_section settings_premium"},
  wrapInLabel(t(`使用随机移动`), renderRngMove(config), t(`脚本会在给定的 x、y 半径内移动镜头和角色，并在 w、a、s、d 按键的按下/释放延迟范围内随机。`)),
  wrapInLabel(t(`镜头移动范围（像素）：`), renderRngMoveRadiusMax(config), t(`脚本随机移动镜头的最大半径。`)),
  wrapInLabel(t(`镜头移动步长（像素）：`), renderRngMoveRadiusStep(config), t(`脚本移动镜头的步长。脚本会在 -值 到 +值 之间随机选择，并按该值移动镜头。`)),
  wrapInLabel(t(`按键移动最大值：`), renderRngMoveDirLengthMax(config), t(`脚本按下 w、s、a、d 键的最长延迟。`)),
  wrapInLabel(t(`位置校正间隔（分钟）：`), renderRngMoveBalanceTime(config), t(`脚本将位置和镜头方向恢复为默认值的频率。`)),
  wrapInLabel(t(`按键移动步长：`), renderRngMoveDirLength(config), t(`脚本按下 w、s、a、d 键的步长延迟。`)),
  wrapInLabel(t(`随机镜头间隔（分钟）： `), renderRngMoveTimer(config), t(`脚本使用随机镜头视角和角色位置的频率。`)),
  ),

  elt(`p`, {className: `settings_header settings_header_critical`}, `⚠️`), elt(`span`, {className: `advanced_settings_header_text`}, t(`关键设置`)),
  elt('div', {className: "settings_section settings_critical"},
  wrapInLabel(t(`视觉库： `), renderLibraryType(config), t(`如果默认库无法正常工作，可以改用另一个。注意 keysender 仅支持 DX11，并且在多窗口钓鱼或 Alt-Tab 钓鱼模式下会被强制使用。`)),
  wrapInLabel(t(`忽略预检查：`), renderIgnorePreliminary(config), t(`脚本会忽略所有预检查，包括通知错误。`)),
  wrapInLabel(t(`拾取窗口关闭延迟（毫秒）：`), renderCloseLootDelay(config), t(`拾取后拾取窗口消失所需的时间。如果你使用的特殊插件完全关闭了拾取窗口，可以将此值设为 0，让脚本运行更快。`)),
  wrapInLabel(t(`最长检查时间（秒）：`), renderMaxFishTime(config), t(`脚本在重新抛竿前等待浮漂抖动的最长时间。`)),
  wrapInLabel(t(`超过最长检查时间后：`), renderMaxFishTimeAfter(config), t(`脚本达到最长检查时间后的操作。`)),
  config.game == `Vanilla (splash)` ? wrapInLabel(t(`水花颜色： `), renderSplashColor(config), t(`水花特效的白色强度：夜间应较低，白天应较高。`)) : ``,
  wrapInLabel(t(`浮漂检查间隔（毫秒）：`), renderCheckingDelay(config), t(`脚本每隔设定时间检查一次浮漂是否有动作。可结合“浮漂灵敏度”使用，以找到最佳灵敏度。`)),
  wrapInLabel(t(`抛竿动画延迟（毫秒）：`), renderCastDelay(config), t(`脚本开始寻找钓鱼区域中的浮漂前等待的时间。该值与出现动画和抛竿动画有关。`)),
  wrapInLabel(t(`寻找浮漂方向：`), renderFindBobberDirection(config), t(`脚本在钓鱼区域中寻找浮漂的方向。正向表示从左到右、从上到下；反向表示从左到右、从下到上；居中表示从钓鱼区域正中心向边缘搜索。`)),
),
)
}

const runApp = async () => {
  let config = await ipcRenderer.invoke("get-game-config");
  const settings = elt(`form`, {className: `advSettings_settings`}, renderSettings(config));
  const buttons = elt(`div`, {className: `buttons`},
     elt('input', {type: `button`, name: `ok`, value: t(`确定`)}),
     elt('input', {type: `button`, name: `cancel`, value: t(`取消`)}),
     elt('input', {type: `button`, name: `defaults`, value: t(`默认值`)}))

  buttons.addEventListener(`click`, async (event) => {
    if(event.target.name == 'ok') {
      gatherConfig();
      ipcRenderer.send('advanced-click', config);
    }

    if(event.target.name == 'cancel') {
      ipcRenderer.send('advanced-click');
    }

    if(event.target.name == 'defaults') {
      let defaultConfig = await ipcRenderer.invoke('advanced-defaults');
      settings.innerHTML = ``;
      config = defaultConfig;
      settings.append(renderSettings(config));
    }
  });

  const keyAssigning = (event) => {
    if(event.key == ` `) {
      event.target.value = `space`;
    } else {
      let firstChar = event.key[0].toLowerCase();
      let resultKey = firstChar + event.key.slice(1);
      if(keySupport.isSupported(resultKey)) {
        event.target.value = resultKey;
      } else {
        ipcRenderer.send(`unsupported-key-win`);
      }
    }
    gatherConfig();
    document.removeEventListener(`keydown`, keyAssigning);
    event.target.blur();
    event.preventDefault();
  }

  settings.addEventListener('click', (event) => {
    if(event.target.name == 'lures' && event.target.checked) {
      ipcRenderer.send(`lures-warn`);
    }
  })

  settings.addEventListener('mousedown', (event) => {
    if(event.target.id == `link`) {
      ipcRenderer.send(`open-link`, event.target.url);
    }

    if((event.target.name == `hsKey` || event.target.name == 'luresKey' || event.target.name == `logOutMacroKey`) && !event.target.disabled) {
      event.target.style.backgroundColor = `rgb(255, 219, 197)`;
      const activeKeyAnimation = (alter) => () => {
        if(alter) {
          event.target.style.backgroundColor = `rgb(255, 219, 197)`;
        } else {
          event.target.style.backgroundColor = `white`;
        }
        alter = !alter;
      }
      const flashKeyAnimation = setInterval(activeKeyAnimation(false), 300);
      event.target.addEventListener(`blur`, function bluring(event) {
        clearInterval(flashKeyAnimation)
        event.target.style.backgroundColor = `white`;
        event.target.removeEventListener(`blur`, bluring);
        event.target.removeEventListener(`keydown`, keyAssigning);
      });

      event.target.addEventListener(`keydown`, keyAssigning);
    }
  });

  const advancedSettings = elt('div', {className: `advSettings`},
  settings,
  buttons);
  document.body.append(advancedSettings);

  const gatherConfig = () => {
    [...settings.elements].forEach(option => {
      if(!option.name) return;

      let value = convertValue(option);
      let collection = option.parentNode["data-collection"];
      if(collection) {
        config[collection][option.name] = value;
      } else {
        config[option.name] = value;
      }
    });
  };

  settings.addEventListener('change', () => {
    gatherConfig();
    settings.innerHTML = ``;
    settings.append(renderSettings(config));
  });
};

runApp();
