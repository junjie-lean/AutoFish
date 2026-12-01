const elt = require("../../ui/utils/elt.js");
const { t } = require("../../ui/i18n.js");
const { ipcRenderer } = require('electron');
const buttonOk = elt(`div`, {className: `buttonOk`},  t(`保存`));
const buttonCancel = elt(`div`, {className: `buttonCancel`}, t(`取消`));
/*
const buttonCheck = elt(`div`, {className: `buttonCheck`}, `Check`);
*/
ipcRenderer.invoke(`fishingZone-bobberColor`)
.then((color) => {
  document.body.append(elt('p', {style: `font-size: 6vw; margin-bottom: 0; `}, t(`水面为${color == `red` ? `蓝色` : `红色`}`)));
  document.body.append(elt('p', {style: `font-size: 6vw`}, t(`请避开${color == `red` ? `红色` : `蓝色`}元素！`)));
});


buttonOk.addEventListener(`click`, () => {
  ipcRenderer.send(`fishingZone-ok`);
});

buttonCancel.addEventListener(`click`, () => {
  ipcRenderer.send(`fishingZone-cancel`);
});
/*
buttonCheck.addEventListener(`click`, async () => {
  let result = await ipcRenderer.invoke(`fishingZone-check`);
  document.body.style.backgroundColor = result;
  setTimeout(() => {
    document.body.style.backgroundColor = `white`;
  }, 1000);
})
*/

document.body.append(buttonOk);
document.body.append(buttonCancel);
/*
document.body.append(buttonCheck);
*/
