import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Button,
  Card,
  Col,
  ConfigProvider,
  Divider,
  Input,
  InputNumber,
  message,
  Row,
  Select,
  Slider,
  Space,
  Switch,
  Tabs,
  Tag,
  Tooltip,
  Typography,
} from "antd";
import { QuestionCircleOutlined } from "@ant-design/icons";
import "antd/dist/antd.css";
import "./styles.css";
import { invoke, on, send, t } from "./shared.js";

const { Text, Title } = Typography;
const keySupport = require("../../utils/keySupport.js");

const LANGUAGE_OPTIONS = [
  ["eng", "英语"],
  ["spa", "西班牙语"],
  ["spa_old", "西班牙语（旧）"],
  ["por", "葡萄牙语"],
  ["fra", "法语"],
  ["deu", "德语"],
  ["ita", "意大利语"],
  ["chi_sim", "简体中文"],
  ["chi_tra", "繁体中文"],
  ["kor", "韩语"],
  ["rus", "俄语"],
];

const CLOSE_LOOT_OPTIONS = [
  ["mouse", "鼠标"],
  ["esc", "Esc"],
  ["mouse+esc", "随机：鼠标 + Esc"],
];

const AFTER_TIMER_OPTIONS = [
  ["Stop", "停止"],
  ["HS", "炉石"],
  ["Quit", "退出游戏"],
  ["HS + Quit", "炉石 + 退出游戏"],
];

const DIRECTION_OPTIONS = [
  ["normal", "正向"],
  ["reverse", "反向"],
  ["center", "居中"],
];

const Item = ({ label, hint, children, span = 1 }) => (
  <div className={`adv-item ${span > 1 ? "adv-item-wide" : ""}`}>
    <div className="adv-item-label">
      <span>{label}</span>
      {hint ? (
        <Tooltip title={hint} placement="topLeft">
          <QuestionCircleOutlined className="adv-hint" />
        </Tooltip>
      ) : null}
    </div>
    <div className="adv-item-control">{children}</div>
  </div>
);

const Group = ({ title, icon, children, extra }) => (
  <section className="adv-group">
    <div className="adv-group-head">
      <span className="adv-group-icon">{icon}</span>
      <Title level={5} className="adv-group-title">
        {title}
      </Title>
      {extra}
    </div>
    <div className="adv-grid">{children}</div>
  </section>
);

const SliderInput = ({ value, min = 0, max = 100, step = 1, disabled, onChange }) => (
  <div className="adv-slider">
    <Slider
      min={min}
      max={max}
      step={step}
      value={value}
      disabled={disabled}
      onChange={onChange}
    />
    <InputNumber
      min={min}
      max={max}
      step={step}
      value={value}
      disabled={disabled}
      onChange={(next) => onChange(Number(next) || 0)}
      className="adv-number"
      controls={false}
    />
  </div>
);

const Pair = ({ value, disabled, onChange, suffix }) => (
  <div className="adv-pair">
    <Text type="secondary">{t("从")}</Text>
    <InputNumber
      value={value.from}
      disabled={disabled}
      controls={false}
      onChange={(next) => onChange({ ...value, from: Number(next) || 0 })}
      className="adv-number"
    />
    <Text type="secondary">{t("到")}</Text>
    <InputNumber
      value={value.to}
      disabled={disabled}
      controls={false}
      onChange={(next) => onChange({ ...value, to: Number(next) || 0 })}
      className="adv-number"
    />
    {suffix ? <Text type="secondary">{suffix}</Text> : null}
  </div>
);

const KeyInput = ({ value, disabled, onChange, name, activeKey, setActiveKey }) => {
  const ref = useRef(null);
  const handleKeyDown = (event) => {
    if (disabled) return;
    event.preventDefault();
    const key = event.key === " " ? "space" : event.key;
    const normalized = key[0] ? key[0].toLowerCase() + key.slice(1) : key;
    if (keySupport.isSupported(normalized)) {
      onChange(normalized);
    } else {
      send("unsupported-key-win");
    }
    setActiveKey(null);
    ref.current && ref.current.blur();
  };
  return (
    <Input
      ref={ref}
      readOnly
      disabled={disabled}
      value={value}
      className={`adv-key ${activeKey === name ? "active" : ""}`}
      onFocus={() => !disabled && setActiveKey(name)}
      onBlur={() => setActiveKey(null)}
      onKeyDown={activeKey === name ? handleKeyDown : undefined}
    />
  );
};

const AdvSettings = () => {
  const [config, setConfig] = useState(null);
  const [windows, setWindows] = useState([]);
  const [activeKey, setActiveKey] = useState(null);
  const configRef = useRef(null);
  configRef.current = config;

  useEffect(() => {
    invoke("get-game-config").then(setConfig);
  }, []);

  const update = (key, value) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const updatePair = (key, value) => update(key, value);

  useEffect(() => {
    if (config && config.useCustomWindow) {
      invoke("get-all-windows").then((list) => setWindows(list || []));
    }
  }, [config && config.useCustomWindow]);

  const save = () => {
    send("advanced-click", { ...configRef.current });
  };

  const close = () => send("advanced-click");

  const reset = async () => {
    const defaults = await invoke("advanced-defaults");
    setConfig(defaults);
  };

  const tabs = useMemo(() => {
    if (!config) return [];
    const general = (
      <Group title={t("常规")} icon="🛠️">
        <Item label={t("用钓鱼键启动脚本")} hint={t("在游戏中按下你为脚本设置的钓鱼键即可启动脚本，无需 Alt+Tab 手动启动。你仍需通过停止键或手动停止（仅移开不会像游戏中那样自动停止）。警告！你为钓鱼键设置的按键将在本机被屏蔽，按下它会启动脚本。请在所有设置配置完成后再开启此功能。")}>
          <Switch
            checked={config.startByFishingKey}
            onChange={(checked) => {
              update("startByFishingKey", checked);
              send(checked ? "reg-start-by-fishing-key" : "unreg-start-by-fishing-key");
              if (checked) send("start-by-fishing-key-warn");
            }}
          />
        </Item>
        <Item label={t("模拟人类移动")} hint={t("脚本会以类似人类的方式移动鼠标：速度随机，并带有轻微的随机偏移。否则鼠标会瞬间移动，如果你使用很多窗口，这可能更合适。")}>
          <Switch checked={config.likeHuman} onChange={(v) => update("likeHuman", v)} />
        </Item>
        <Item label={t("模拟人类精度")} hint={t("脚本移动到浮漂后会对鼠标位置进行“微调”，模仿人类到达鼠标移动目标位置的方式。")}>
          <Switch checked={config.likeHumanFineTune} onChange={(v) => update("likeHumanFineTune", v)} />
        </Item>
        <Item label={t("使用 Shift + 点击")} hint={t("使用 Shift + 点击代替自动拾取。如果你不想在游戏中开启自动拾取，请勾选此项。游戏中的“拾取键”应设置为 Shift。")}>
          <Switch checked={config.shiftClick} onChange={(v) => update("shiftClick", v)} />
        </Item>
        <Item label={t("自动确认灵魂绑定物品")} hint={t("脚本会在每次钓到鱼后检查确认窗口，并自动确认灵魂绑定物品（即使在自动拾取模式下）。")}>
          <Switch
            checked={config.checkConfirm}
            disabled={config.whitelist}
            onChange={(v) => update("checkConfirm", v)}
          />
        </Item>
        <Item label={t("尝试次数上限")} hint={t("脚本在停止前允许多少次找不到浮漂。")}>
          <InputNumber
            value={config.maxAttempts}
            controls={false}
            onChange={(v) => update("maxAttempts", Number(v) || 0)}
            className="adv-number"
          />
        </Item>
        <Item label={t("动态阈值")} hint={t("仅用于手动模式。达到尝试次数上限后，脚本会按设定值动态调整阈值。")}>
          <Space>
            <Switch checked={config.dynamicThreshold} onChange={(v) => update("dynamicThreshold", v)} />
            <InputNumber
              value={config.dynamicThresholdValue}
              disabled={!config.dynamicThreshold}
              controls={false}
              onChange={(v) => update("dynamicThresholdValue", Number(v) || 0)}
              className="adv-number"
            />
          </Space>
        </Item>
        <Item label={t("收杆鼠标按键")} hint={t("选择脚本收杆时要点击的鼠标按键。")}>
          <Select
            value={config.catchFishButton}
            className="adv-select"
            onChange={(v) => update("catchFishButton", v)}
            options={[
              { value: "right", label: t("右键") },
              { value: "left", label: t("左键") },
              { value: "middle", label: t("中键") },
            ]}
          />
        </Item>
      </Group>
    );

    const input = (
      <Group title={t("鼠标与键盘")} icon="🖱️">
        <Item label={t("随机鼠标速度")} hint={t("脚本会在设定范围内随机生成速度。值越高，光标移动越快。仅在开启“模拟人类移动”时生效。")}>
          <SliderInput value={config.mouseMoveSpeed} disabled={!config.likeHuman} onChange={(v) => update("mouseMoveSpeed", v)} />
        </Item>
        <Item label={t("随机鼠标曲率")} hint={t("脚本会在设定范围内随机生成数值。值越高，移动偏移越明显。仅在开启“模拟人类移动”时生效。")}>
          <SliderInput value={config.mouseCurvatureStrength} max={150} disabled={!config.likeHuman} onChange={(v) => update("mouseCurvatureStrength", v)} />
        </Item>
        <Item label={t("高亮浮漂概率（%）")} hint={t("脚本在检查浮漂前高亮它的频率（如果高亮后游戏中的浮漂会变得更亮或颜色更鲜艳，而你不在意随机性，可将此值设为 100%）。")}>
          <SliderInput value={config.highlightPercent} onChange={(v) => update("highlightPercent", v)} />
        </Item>
        <Item label={t("输入库")} hint={t("模拟键盘和鼠标操作的不同方式。")}>
          <Select
            value={config.libraryTypeInput}
            className="adv-select"
            onChange={(v) => update("libraryTypeInput", v)}
            options={[
              { value: "nut.js", label: "nut.js" },
              { value: "keysender", label: "keysender" },
            ]}
          />
        </Item>
        <Item label={t("鼠标/键盘随机延迟（毫秒）")} hint={t("脚本会在设定范围内随机生成数值。每次使用鼠标或键盘时都会生成，表示按下/释放鼠标或键盘点击之间的延迟。")}>
          <Pair value={config.delay} onChange={(v) => updatePair("delay", v)} />
        </Item>
      </Group>
    );

    const filter = (
      <Group title={t("过滤")} icon="🔎">
        <Item label={t("启用过滤")} hint={t("脚本只会拾取白名单中的物品。使用前请关闭游戏中的自动拾取，并将界面缩放设为默认。物品名称必须与游戏内完全一致，用逗号分隔。")}>
          <Switch
            checked={config.whitelist}
            onChange={(checked) => {
              update("whitelist", checked);
              if (checked) send("whitelist-warn");
            }}
          />
        </Item>
        <Item label={t("模式")} hint={t("过滤模式决定是拾取列表中的物品还是忽略它们。")}>
          <Select
            value={config.filterType}
            disabled={!config.whitelist}
            className="adv-select"
            onChange={(v) => update("filterType", v)}
            options={[
              { value: "whitelist", label: t("白名单") },
              { value: "blacklist", label: t("黑名单") },
            ]}
          />
        </Item>
        <Item label={t("语言")} hint={t("如果你第一次使用列表中的某种语言，请等待脚本下载对应语言的 Tesseract 数据。")}>
          <Select
            value={config.whitelistLanguage}
            disabled={!config.whitelist}
            className="adv-select"
            onChange={(v) => update("whitelistLanguage", v)}
            options={LANGUAGE_OPTIONS.map(([value, label]) => ({ value, label: t(label) }))}
          />
        </Item>
        <Item label={t("关闭拾取窗口方式")} hint={t("过滤拾取物品时，脚本会使用鼠标、Esc 或随机选择其中一种来关闭拾取窗口。")}>
          <Select
            value={config.closeLoot}
            disabled={!config.whitelist}
            className="adv-select"
            onChange={(v) => update("closeLoot", v)}
            options={CLOSE_LOOT_OPTIONS.map(([value, label]) => ({ value, label: t(label) }))}
          />
        </Item>
        <Item label={t("拾取窗口在鼠标位置")} hint={t("“拾取窗口在鼠标位置”用于告知脚本应检查鼠标处的拾取窗口，还是屏幕左侧的默认拾取窗口。")}>
          <Switch
            checked={config.atMouse}
            disabled={!config.whitelist || config.game !== "Retail"}
            onChange={(v) => update("atMouse", v)}
          />
        </Item>
        <Item label="" span={2}>
          <Input.TextArea
            value={config.whitelistWords}
            placeholder={t("红鲑鱼, 鲫鱼, 龙虾虎鱼")}
            disabled={!config.whitelist}
            autoSize={{ minRows: 2, maxRows: 4 }}
            onChange={(e) => update("whitelistWords", e.target.value)}
          />
        </Item>
      </Group>
    );

    const windowTab = (
      <Group title={t("窗口")} icon="🖥️">
        <Item label={t("自定义窗口")} hint={t("如果你的游戏窗口名称不是“World of Warcraft”，可以从电脑上所有已打开的窗口中选择一个自定义窗口。")}>
          <Space>
            <Switch checked={config.useCustomWindow} onChange={(v) => update("useCustomWindow", v)} />
            <Select
              value={config.customWindow || undefined}
              disabled={!config.useCustomWindow}
              className="adv-select"
              placeholder="选择窗口"
              onChange={(v) => update("customWindow", v)}
              options={windows.map(({ title }) => ({ value: title, label: title }))}
            />
          </Space>
        </Item>
        <Item label={t("启动后隐藏脚本窗口")} hint={t("脚本窗口将被隐藏，你只能通过停止键来停止它。")}>
          <Switch checked={config.hideWin} onChange={(v) => update("hideWin", v)} />
        </Item>
      </Group>
    );

    const lures = (
      <Group title={t("鱼饵")} icon="🎣">
        <Item label={t("使用鱼饵")} hint={t("如果希望使用鱼饵，请勾选此项。如果你的游戏需要手动上鱼饵，请为此创建宏，并将该宏绑定到“鱼饵键”。")}>
          <Switch
            checked={config.lures}
            onChange={(checked) => {
              update("lures", checked);
              if (checked) send("lures-warn");
            }}
          />
        </Item>
        <Item label={t("鱼饵键")} hint={t("设置与游戏中使用鱼饵相同的按键。")}>
          <KeyInput
            name="luresKey"
            value={config.luresKey}
            disabled={!config.lures}
            activeKey={activeKey}
            setActiveKey={setActiveKey}
            onChange={(v) => update("luresKey", v)}
          />
        </Item>
        <Item label={t("鱼饵重复使用时间（分钟）")} hint={t("鱼饵的持续生效时间（分钟）。")}>
          <InputNumber
            value={config.luresDelayMin}
            disabled={!config.lures}
            controls={false}
            className="adv-number"
            onChange={(v) => update("luresDelayMin", Number(v) || 0)}
          />
        </Item>
        <Item label={t("上鱼饵延迟（毫秒）")} hint={t("脚本使用鱼饵所需的时间。")}>
          <InputNumber
            value={config.luresDelay}
            disabled={!config.lures}
            controls={false}
            className="adv-number"
            onChange={(v) => update("luresDelay", Number(v) || 0)}
          />
        </Item>
        <Item label={t("跳过首次上饵")} hint={t("开始时不上鱼饵，等待计时器结束。")}>
          <Switch
            checked={config.luresOmitInitial}
            disabled={!config.lures}
            onChange={(v) => update("luresOmitInitial", v)}
          />
        </Item>
        <Item label={t("自动确认鱼饵")} hint={t("如果你希望脚本在鱼饵过期前提前重新上饵，某些游戏可能需要确认操作。开启后，脚本会在这种情况下自动确认。你也可以使用宏实现同样效果，那样就无需开启此选项。")}>
          <Switch
            checked={config.confirmLures}
            disabled={!config.lures}
            onChange={(v) => update("confirmLures", v)}
          />
        </Item>
      </Group>
    );

    const timer = (
      <Group title={t("计时器")} icon="⏲️">
        <Item label={t("启用计时器")} hint={t("脚本会按设定的时间运行，时间到后执行指定操作。")}>
          <Switch checked={config.timer} onChange={(v) => update("timer", v)} />
        </Item>
        <Item label={t("时间（分钟）")} hint={t("脚本将运行指定的分钟数。")}>
          <InputNumber
            min={0}
            value={config.timerTime}
            disabled={!config.timer}
            controls={false}
            className="adv-number"
            onChange={(v) => update("timerTime", Number(v) || 0)}
          />
        </Item>
        <Item label={t("计时结束后")} hint={t("计时器结束后的操作（也可在主窗口中设置）。")}>
          <Select
            value={config.afterTimer}
            disabled={!config.timer}
            className="adv-select"
            onChange={(v) => update("afterTimer", v)}
            options={AFTER_TIMER_OPTIONS.map(([value, label]) => ({ value, label: t(label) }))}
          />
        </Item>
        <Item label={t("炉石键")} hint={t("设置为你的炉石按键。")}>
          <KeyInput
            name="hsKey"
            value={config.hsKey}
            disabled={!["HS", "HS + Quit"].includes(config.afterTimer)}
            activeKey={activeKey}
            setActiveKey={setActiveKey}
            onChange={(v) => update("hsKey", v)}
          />
        </Item>
        <Item label={t("炉石延迟（秒）")} hint={t("使用炉石所需的时间。")}>
          <InputNumber
            value={config.hsKeyDelay}
            disabled={!["HS", "HS + Quit"].includes(config.afterTimer)}
            controls={false}
            className="adv-number"
            onChange={(v) => update("hsKeyDelay", Number(v) || 0)}
          />
        </Item>
        <Item label={t("退出后关机")} hint={t("脚本会按下左 Windows 键并打开命令行，然后输入 shutdown -s -t 10 命令，在 10 秒后关闭电脑。")}>
          <Switch
            checked={config.timerShutDown}
            disabled={!["Quit", "HS + Quit"].includes(config.afterTimer)}
            onChange={(v) => update("timerShutDown", v)}
          />
        </Item>
      </Group>
    );

    const miss = (
      <Group title={t("故意漏鱼")} icon="🎯">
        <Item label={t("故意漏鱼")} hint={t("脚本会故意漏掉鱼，以模拟人为失误。该值是每次抛竿时漏掉的概率百分比（不是整场会话的百分比，实际结果可能差异很大）。")}>
          <Switch checked={config.missOnPurpose} onChange={(v) => update("missOnPurpose", v)} />
        </Item>
        <Item label={t("随机故意漏鱼概率（每次抛竿，%）")} hint={t("脚本会在设定范围内随机生成数值。每次钓鱼会话都会重新生成，因此下次启动脚本时，该值会始终不同（在设定范围内随机生成）。")}>
          <Pair
            value={config.missOnPurposeRandom}
            disabled={!config.missOnPurpose}
            onChange={(v) =>
              update("missOnPurposeRandom", {
                from: Math.min(100, Math.max(0, v.from)),
                to: Math.min(100, Math.max(0, v.to)),
              })
            }
          />
        </Item>
        <Item label={t("故意漏鱼延迟（秒）")} hint={t("脚本故意漏鱼前的随机延迟。脚本会在设定范围内随机生成数值，每次钓鱼会话都会重新生成，因此下次启动脚本时该值会始终不同（在设定范围内随机生成）。")}>
          <Pair
            value={config.missOnPurposeRandomDelay}
            disabled={!config.missOnPurpose}
            onChange={(v) => update("missOnPurposeRandomDelay", v)}
          />
        </Item>
      </Group>
    );

    const logout = (
      <Group title={t("登录/登出")} icon="🚪">
        <Item label={t("登出/重新登录")} hint={t("脚本会在指定时间后从游戏登出，等待几分钟后重新登录游戏。")}>
          <Switch checked={config.logOut} onChange={(v) => update("logOut", v)} />
        </Item>
        <Item label={t("随机登出间隔（分钟）")} hint={t("脚本会在设定范围内随机生成数值。每次登出时都会重新生成，因此下次登出时该值会始终不同（随机生成）。")}>
          <Pair value={config.logOutEvery} disabled={!config.logOut} onChange={(v) => update("logOutEvery", v)} />
        </Item>
        <Item label={t("随机登出时长（秒）")} hint={t("脚本应保持登出状态的时间。脚本会在设定范围内随机生成数值，每次登出时都会重新生成，因此下次登出时该值会始终不同（随机生成）。")}>
          <Pair value={config.logOutFor} disabled={!config.logOut} onChange={(v) => update("logOutFor", v)} />
        </Item>
        <Item label={t("登出后等待（秒）")} hint={t("脚本重新开始钓鱼前应等待的时间。脚本会在设定范围内随机生成数值，每次登出时都会重新生成，因此下次登出时该值会始终不同（随机生成）。")}>
          <Pair value={config.logOutAfter} disabled={!config.logOut} onChange={(v) => update("logOutAfter", v)} />
        </Item>
        <Item label={t("使用宏")} hint={t("使用你在游戏中的宏，而不是由脚本输入 /logout 命令。")}>
          <Space>
            <Switch
              checked={config.logOutUseMacro}
              disabled={!config.logOut}
              onChange={(v) => update("logOutUseMacro", v)}
            />
            <KeyInput
              name="logOutMacroKey"
              value={config.logOutMacroKey}
              disabled={!config.logOut || !config.logOutUseMacro}
              activeKey={activeKey}
              setActiveKey={setActiveKey}
              onChange={(v) => update("logOutMacroKey", v)}
            />
          </Space>
        </Item>
      </Group>
    );

    const rest = (
      <>
        <Group title={t("随机休息")} icon="💤">
          <Item label={t("随机休息")} hint={t("脚本会不时随机休息一段时间。")}>
            <Switch checked={config.randomSleep} onChange={(v) => update("randomSleep", v)} />
          </Item>
          <Item label={t("随机休息间隔（分钟）")} hint={t("脚本会在设定范围内随机生成数值。每次休息时都会重新生成，因此下次休息时该值会始终不同（随机生成）。")}>
            <Pair value={config.randomSleepEvery} disabled={!config.randomSleep} onChange={(v) => update("randomSleepEvery", v)} />
          </Item>
          <Item label={t("随机休息时长（秒）")} hint={t("脚本会在设定范围内随机生成数值。每次休息时都会重新生成，因此下次休息时该值会始终不同（随机生成）。")}>
            <Pair value={config.randomSleepDelay} disabled={!config.randomSleep} onChange={(v) => update("randomSleepDelay", v)} />
          </Item>
        </Group>
        <Group title={t("反应时间")} icon="⚡">
          <Item label={t("随机反应")} hint={t("在每次操作前随机化反应时间。")}>
            <Switch checked={config.reaction} onChange={(v) => update("reaction", v)} />
          </Item>
          <Item label={t("随机反应延迟（毫秒）")} hint={t("脚本会在设定范围内随机生成数值。每次需要移动/按下/点击时都会重新生成，因此下次使用鼠标或键盘时反应时间会始终不同（随机生成）。")}>
            <Pair value={config.reactionDelay} disabled={!config.reaction} onChange={(v) => update("reactionDelay", v)} />
          </Item>
        </Group>
        <Group title={t("钓后休息")} icon="🌙">
          <Item label={t("钓后休息")} hint={t("脚本在钓到鱼后会随机休息一段时间。")}>
            <Switch checked={config.sleepAfterHook} onChange={(v) => update("sleepAfterHook", v)} />
          </Item>
          <Item label={t("钓后随机延迟（毫秒）")} hint={t("脚本会在设定范围内随机生成数值。每次钓到鱼时都会重新生成。")}>
            <Pair value={config.afterHookDelay} disabled={!config.sleepAfterHook} onChange={(v) => update("afterHookDelay", v)} />
          </Item>
        </Group>
      </>
    );

    const critical = (
      <Group title={t("关键设置")} icon="⚠️">
        <Item label={t("视觉库")} hint={t("如果默认库无法正常工作，可以改用另一个。注意 keysender 仅支持 DX11，并且在多窗口钓鱼或 Alt-Tab 钓鱼模式下会被强制使用。")}>
          <Select
            value={config.libraryType}
            className="adv-select"
            onChange={(v) => update("libraryType", v)}
            options={[
              { value: "nut.js", label: "nut.js" },
              { value: "keysender", label: "keysender" },
            ]}
          />
        </Item>
        <Item label={t("忽略预检查")} hint={t("脚本会忽略所有预检查，包括通知错误。")}>
          <Switch checked={config.ignorePreliminary} onChange={(v) => update("ignorePreliminary", v)} />
        </Item>
        <Item label={t("拾取窗口关闭延迟（毫秒）")} hint={t("拾取后拾取窗口消失所需的时间。如果你使用的特殊插件完全关闭了拾取窗口，可以将此值设为 0，让脚本运行更快。")}>
          <InputNumber
            value={config.closeLootDelay}
            controls={false}
            className="adv-number"
            onChange={(v) => update("closeLootDelay", Number(v) || 0)}
          />
        </Item>
        <Item label={t("最长检查时间（秒）")} hint={t("脚本在重新抛竿前等待浮漂抖动的最长时间。")}>
          <InputNumber
            value={config.maxFishTime}
            controls={false}
            className="adv-number"
            onChange={(v) => update("maxFishTime", Number(v) || 0)}
          />
        </Item>
        <Item label={t("超过最长检查时间后")} hint={t("脚本达到最长检查时间后的操作。")}>
          <Select
            value={config.maxFishTimeAfter}
            className="adv-select"
            onChange={(v) => update("maxFishTimeAfter", v)}
            options={[
              { value: "stop", label: t("停止") },
              { value: "recast", label: t("重新抛竿") },
            ]}
          />
        </Item>
        {config.game === "Vanilla (splash)" ? (
          <Item label={t("水花颜色")} hint={t("水花特效的白色强度：夜间应较低，白天应较高。")}>
            <SliderInput
              value={config.splashColor}
              min={100}
              max={255}
              onChange={(v) => update("splashColor", v)}
            />
          </Item>
        ) : null}
        <Item label={t("浮漂检查间隔（毫秒）")} hint={t("脚本每隔设定时间检查一次浮漂是否有动作。可结合“浮漂灵敏度”使用，以找到最佳灵敏度。")}>
          <InputNumber
            value={config.checkingDelay}
            controls={false}
            className="adv-number"
            onChange={(v) => update("checkingDelay", Number(v) || 0)}
          />
        </Item>
        <Item label={t("抛竿动画延迟（毫秒）")} hint={t("脚本开始寻找钓鱼区域中的浮漂前等待的时间。该值与出现动画和抛竿动画有关。")}>
          <InputNumber
            value={config.castDelay}
            controls={false}
            className="adv-number"
            onChange={(v) => update("castDelay", Number(v) || 0)}
          />
        </Item>
        <Item label={t("寻找浮漂方向")} hint={t("脚本在钓鱼区域中寻找浮漂的方向。正向表示从左到右、从上到下；反向表示从左到右、从下到上；居中表示从钓鱼区域正中心向边缘搜索。")}>
          <Select
            value={config.findBobberDirection}
            disabled={config.game === "Vanilla (splash)"}
            className="adv-select"
            onChange={(v) => update("findBobberDirection", v)}
            options={DIRECTION_OPTIONS.map(([value, label]) => ({ value, label: t(label) }))}
          />
        </Item>
      </Group>
    );

    return [
      {
        key: "general",
        label: t("常规"),
        children: (
          <>
            {general}
            {input}
            {filter}
            {windowTab}
          </>
        ),
      },
      {
        key: "fishing",
        label: t("钓鱼行为"),
        children: (
          <>
            {lures}
            {timer}
            {miss}
            {rest}
          </>
        ),
      },
      {
        key: "advanced",
        label: t("高级 / 关键"),
        children: (
          <>
            {logout}
            {critical}
          </>
        ),
      },
    ];
  }, [config, windows, activeKey]);

  if (!config) return null;

  return (
    <div className="adv-app">
      <header className="adv-header">
        <div className="adv-heading">
          <span className="adv-eyebrow">{t("AutoFish")}</span>
          <Title level={4} className="adv-title">
            {t("高级设置")}
          </Title>
          <Text type="secondary">{t("调整脚本的详细运行参数。")}</Text>
        </div>
        <span className="adv-badge">{t("精细控制")}</span>
      </header>
        <Tabs
          items={tabs.map((tab) => ({ ...tab, label: t(tab.label) }))}
          className="adv-tabs"
        />
      <div className="adv-footer">
        <Button onClick={reset}>{t("默认值")}</Button>
        <Button onClick={close}>{t("取消")}</Button>
        <Button type="primary" onClick={save}>
          {t("确定")}
        </Button>
      </div>
    </div>
  );
};

createRoot(document.body).render(
  <ConfigProvider
    autoInsertSpaceInButton={false}
    theme={{
      token: {
        colorPrimary: "#1f6f68",
        colorInfo: "#1f6f68",
        colorSuccess: "#3fae8f",
        colorWarning: "#d99a3e",
        colorError: "#b4472f",
        borderRadius: 8,
        fontSize: 12,
      },
    }}
  >
    <AdvSettings />
  </ConfigProvider>
);
