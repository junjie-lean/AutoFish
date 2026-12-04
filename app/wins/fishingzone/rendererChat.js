const elt = require("../../ui/utils/elt.js");
const { t } = require("../../ui/i18n.js");
const { ipcRenderer } = require("electron");

const titleEl = document.getElementById("chat-zone-title");
if (titleEl) {
  titleEl.textContent = t("聊天区域");
}

const buttonOk = elt(
  "button",
  { className: "zone-btn buttonOk", type: "button" },
  t("保存")
);
const buttonCancel = elt(
  "button",
  { className: "zone-btn buttonCancel", type: "button" },
  t("取消")
);
const actions = elt(
  "div",
  { className: "zone-actions" },
  buttonCancel,
  buttonOk
);

buttonOk.addEventListener("click", () => {
  ipcRenderer.send("fishingZone-ok");
});

buttonCancel.addEventListener("click", () => {
  ipcRenderer.send("fishingZone-cancel");
});

document.body.append(actions);
