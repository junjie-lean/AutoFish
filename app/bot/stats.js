const { t } = require("../ui/i18n.js");

const getPercent = (value, total) => {
  return Math.ceil((value / (total || 1)) * 100 * 100) / 100;
};

class Stats {
  constructor() {
    this.caught = 0;
    this.miss = 0;
    this.confused = 0;
    this.misspurpose = 0;
  }

  get total() {
    return this.caught + this.miss + this.misspurpose;
  }

  show() {
    return [
      `${t("总计")}${this.total}`,
      `${t("已钓到")}${this.caught} (${getPercent(this.caught, this.total)}%)`,
      `${t("漏掉")}${this.miss} (${getPercent(this.miss, this.total)}%)`,
      `${t("故意漏掉")}${this.misspurpose} (${getPercent(this.misspurpose, this.total)}%)`,
      `${t("无法识别")}${this.confused} (${getPercent(this.confused, this.total)}%)`
    ];
  }
}

module.exports = Stats;
