const elt = require("../../ui/utils/elt.js");
const { t } = require("../../ui/i18n.js");
const { ipcRenderer } = require('electron');
const buttonOk = elt(`div`, {className: `buttonOk`},  t(`保存`));
const buttonCancel = elt(`div`, {className: `buttonCancel`}, t(`取消`));

buttonOk.addEventListener(`click`, () => {
  ipcRenderer.send(`fishingZone-ok`);
});

buttonCancel.addEventListener(`click`, () => {
  ipcRenderer.send(`fishingZone-cancel`);
});

document.body.append(buttonOk);
document.body.append(buttonCancel);
