const elt = require("../../ui/utils/elt.js");
const { t } = require("../../ui/i18n.js");
const { ipcRenderer } = require("electron");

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

ipcRenderer.invoke("fishingZone-bobberColor").then((color) => {
  const hud = elt(
    "div",
    { className: "zone-hud" },
    elt(
      "p",
      { className: "zone-title" },
      t(`水面为${color == "red" ? "蓝色" : "红色"}`)
    ),
    elt(
      "p",
      { className: "zone-subtitle" },
      t(`请避开${color == "red" ? "红色" : "蓝色"}元素！`)
    )
  );
  document.body.prepend(hud);
});

buttonOk.addEventListener("click", () => {
  ipcRenderer.send("fishingZone-ok");
});

buttonCancel.addEventListener("click", () => {
  ipcRenderer.send("fishingZone-cancel");
});

document.body.append(actions);
