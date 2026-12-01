import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Button,
  ConfigProvider,
  Input,
  Select,
  Slider,
  Space,
  Switch,
  Tag,
  Tooltip,
  Typography,
} from "antd";
import {
  DownOutlined,
  EnvironmentOutlined,
  LockOutlined,
  PlayCircleFilled,
  QuestionCircleOutlined,
  SettingOutlined,
  StopFilled,
  UpOutlined,
} from "@ant-design/icons";
import "antd/dist/antd.css";
import "./styles.css";
import { GAME_NAMES, getLang, invoke, on, send, t } from "./shared.js";

const { Text } = Typography;

const GAMES = [
  "Retail",
  "Cata Classic",
  "Classic",
  "Leg",
  "MoP",
  "Cata",
  "LK Private",
  "TBC",
  "Vanilla",
  "Vanilla (splash)",
];

const Field = ({ label, hint, children, extra }) => (
  <div className="af-field">
    <div className="af-field-label">
      <span>{label}</span>
      {hint ? (
        <Tooltip title={hint} placement="topLeft">
          <QuestionCircleOutlined className="af-hint" />
        </Tooltip>
      ) : null}
    </div>
    <div className="af-field-control">
      {children}
      {extra}
    </div>
  </div>
);

const RangeField = ({ label, hint, value, disabled, onChange, min = 0, max = 100, step = 1, suffix }) => (
  <Field label={label} hint={hint}>
    <div className="af-range">
      <Slider
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={onChange}
        className="af-range-slider"
      />
      <Input
        type="number"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange && onChange(Number(e.target.value) || 0)}
        className="af-number"
      />
      {suffix ? <Text type="secondary">{suffix}</Text> : null}
    </div>
  </Field>
);

const PairField = ({ label, hint, value, disabled, onChange, suffix }) => (
  <Field label={label} hint={hint}>
    <Space size={4} className="af-pair">
      <Text type="secondary">{t("从")}</Text>
      <Input
        type="number"
        value={value.from}
        disabled={disabled}
        onChange={(e) => onChange({ ...value, from: Number(e.target.value) || 0 })}
        className="af-number"
      />
      <Text type="secondary">{t("到")}</Text>
      <Input
        type="number"
        value={value.to}
        disabled={disabled}
        onChange={(e) => onChange({ ...value, to: Number(e.target.value) || 0 })}
        className="af-number"
      />
      {suffix ? <Text type="secondary">{suffix}</Text> : null}
    </Space>
  </Field>
);

const App = () => {
  const [config, setConfig] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState([]);
  const [listeningKey, setListeningKey] = useState(null);
  const configRef = useRef(config);
  const runningRef = useRef(running);
  const logEndRef = useRef(null);
  const lastRunningRef = useRef(false);

  configRef.current = config;
  runningRef.current = running;

  useEffect(() => {
    invoke("get-settings").then(setConfig);
    send("onload");
    const offs = [
      on("log-data", (data) =>
        setLogs((prev) => [...prev.slice(-99), data])
      ),
      on("set-game", (game) =>
        setConfig((prev) => (prev ? { ...prev, game } : prev))
      ),
      on("stop-bot", () => {
        if (!lastRunningRef.current) return;
        lastRunningRef.current = false;
        setRunning(false);
      }),
    ];
    return () => offs.forEach((off) => off());
  }, []);

  useEffect(() => {
    if (logEndRef.current) logEndRef.current.scrollTop = logEndRef.current.scrollHeight;
  }, [logs]);

  const patch = (partial) => {
    setConfig((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...partial };
      send("save-settings", next);
      return next;
    });
  };

  const patchSensitivity = (value) => {
    setConfig((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        bobberSensitivity: { ...prev.bobberSensitivity, [prev.game]: value },
      };
      send("save-settings", next);
      return next;
    });
  };

  const toggle = () => {
    const next = !runningRef.current;
    setRunning(next);
    lastRunningRef.current = next;
    send(next ? "start-bot" : "stop-bot");
  };

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    send("resize-win", next ? { width: 341, height: 395 } : { width: 341, height: 678 });
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (!listeningKey) return;
      event.preventDefault();
      const key = event.key === " " ? "space" : event.key;
      const normalized = key[0] ? key[0].toLowerCase() + key.slice(1) : key;
      const supported = require("../../utils/keySupport.js").isSupported(normalized);
      if (supported) {
        patch({ [listeningKey]: normalized });
      } else {
        send("unsupported-key");
      }
      setListeningKey(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [listeningKey, config]);

  if (!config) return null;

  const game = config.game;
  const isSplash = game === "Vanilla (splash)";
  const retailLike = ["Retail", "Classic", "Cata Classic"].includes(game);
  const sensitivity = config.bobberSensitivity[game];
  const sensMax = game === "Retail" || isSplash ? 30 : 10;
  const effectiveAutoTh = isSplash ? false : config.autoTh;
  const effectiveAutoSens = isSplash ? false : config.autoSens;
  const bobberColorName = config.bobberColor === "red" ? "红色" : "蓝色";

  const versionFooter = (
    <div className="af-footer">
      <Text type="secondary">ver. 2.8.3 Public | </Text>
      <a onClick={() => send("open-link-donate")}>AutoFish Premium</a>
      <img src="img/premium.png" className="af-premium-icon" alt="" />
    </div>
  );

  const keyInput = (name) => (
    <Input
      readOnly
      value={config[name]}
      className={`af-key ${listeningKey === name ? "af-key-active" : ""}`}
      onClick={() => setListeningKey(name)}
      onFocus={() => setListeningKey(name)}
    />
  );

  return (
    <div className="af-app">
      <div className="af-logo" />

      <div className="af-toolbar">
        <Button
          type="text"
          size="small"
          icon={<SettingOutlined />}
          className="af-toolbar-btn"
        >
          {t("设置")}
        </Button>
        <Button
          type="text"
          size="small"
          icon={collapsed ? <DownOutlined /> : <UpOutlined />}
          className="af-toolbar-btn"
          onClick={toggleCollapsed}
        />
      </div>

      {!collapsed && (
        <>
          <div className="af-card af-grid-2">
            <Field label={t("游戏版本")} hint={t("选择你希望脚本运行的游戏版本。")}>
              <Select
                value={game}
                onChange={(value) => {
                  patch({ game: value });
                  if (value === "LK Private") send("ascension-warn");
                  if (value === "Vanilla (splash)") send("splash-warn");
                }}
                className="af-select-wide"
                popupClassName="af-dropdown"
              >
                <Select.OptGroup label={t("官方服务器")}>
                  {GAMES.slice(0, 3).map((name) => (
                    <Select.Option key={name} value={name}>
                      {t(GAME_NAMES[name])}
                    </Select.Option>
                  ))}
                </Select.OptGroup>
                <Select.OptGroup label={t("私服")}>
                  {GAMES.slice(3).map((name) => (
                    <Select.Option key={name} value={name}>
                      {t(GAME_NAMES[name])}
                    </Select.Option>
                  ))}
                </Select.OptGroup>
              </Select>
            </Field>

            <Field label={t("语言：")}>
              <Select
                value={getLang()}
                className="af-select-wide"
                onChange={(value) => {
                  localStorage.setItem("language", value);
                  patch({ language: value });
                  window.location.reload();
                }}
                options={[
                  { value: "zh", label: "中文" },
                  { value: "en", label: "English" },
                ]}
              />
            </Field>

            <Field
              label={t("钓鱼键：")}
              hint={t("设置与游戏中钓鱼相同的按键。如果你使用 /castFishing 命令，也应为钓鱼设置一个按键。")}
            >
              {keyInput("fishingKey")}
            </Field>

            <Field
              label={t("交互键：")}
              hint={t("仅适用于正式服（Retail）。使用交互键代替鼠标来收杆。")}
            >
              <Space size={6}>
                <Switch
                  size="small"
                  checked={retailLike ? config.useInt : false}
                  disabled={!retailLike}
                  onChange={(checked) => patch({ useInt: checked })}
                />
                <Input
                  readOnly
                  disabled={!retailLike || !config.useInt}
                  value={config.intKey}
                  className={`af-key ${listeningKey === "intKey" ? "af-key-active" : ""}`}
                  onClick={() => setListeningKey("intKey")}
                  onFocus={() => setListeningKey("intKey")}
                />
              </Space>
            </Field>

            <Field label={t("停止键：")} hint={t("设置用于停止脚本的按键。")}>
              {keyInput("stopKey")}
            </Field>

          </div>

          <div className="af-card af-actions-card">
            <div className="af-action-grid">
              <Button
                size="small"
                icon={<EnvironmentOutlined />}
                onClick={() => send("start-bot", "relZone")}
                className="af-zone-btn"
              >
                {t("钓鱼区域")}
              </Button>
              <Button size="small" disabled icon={<EnvironmentOutlined />} className="af-zone-btn">
                {t("聊天区域")}
                <LockOutlined className="af-lock" />
              </Button>
              <Button size="small" disabled icon={<EnvironmentOutlined />} className="af-zone-btn">
                {t("检测区域")}
                <LockOutlined className="af-lock" />
              </Button>
              <Tooltip title={t("高级设置")}>
                <Button
                  size="small"
                  icon={<SettingOutlined />}
                  onClick={() => send("advanced-settings")}
                  className="af-zone-btn"
                >
                  {t("高级")}
                </Button>
              </Tooltip>
            </div>
            <div className="af-premium-row">
              <div className="af-premium-item">
                <div className="af-premium-text">
                  <Text strong>{t("Alt-Tab 钓鱼")}</Text>
                  <Tag color="orange">Premium</Tag>
                </div>
              </div>
              <div className="af-premium-item">
                <div className="af-premium-text">
                  <Text strong>{t("多窗口钓鱼")}</Text>
                  <Tag color="orange">Premium</Tag>
                </div>
              </div>
            </div>
          </div>

          <div className="af-card af-threshold-card">
            <div className="af-grid-2 af-threshold-head">
              <Field label={t("模式：")}>
                <Select
                  value={config.checkLogic}
                  className="af-select-wide"
                  onChange={(value) => patch({ checkLogic: value })}
                  options={[
                    { value: "default", label: t("默认") },
                    { value: "pixelmatch", label: t("像素比对") },
                  ]}
                />
              </Field>
              <Field label={t("浮漂颜色")}>
                <div
                  className={`af-color-switch ${config.bobberColor}`}
                  onClick={() => patch({ bobberColor: config.bobberColor === "red" ? "blue" : "red" })}
                  title={t("在蓝色和红色羽毛之间切换。")}
                >
                  <span className={`af-color-thumb ${config.bobberColor === "red" ? "left" : "right"}`} />
                </div>
              </Field>
            </div>

            <div className="af-threshold-body">
              <RangeField
                label={t("强度：")}
                min={1}
                max={250}
                value={config.threshold}
                disabled={effectiveAutoTh}
                onChange={(value) => patch({ threshold: Math.min(250, Math.max(1, value)) })}
                hint={t(
                  `如果脚本找不到浮漂（例如夜间、恶劣天气），请降低此值。如果希望脚本忽略更多${bobberColorName}，请提高此值。`
                )}
              />
              <RangeField
                label={t("灵敏度：")}
                min={1}
                max={sensMax}
                value={sensitivity}
                disabled={effectiveAutoSens}
                onChange={patchSensitivity}
                hint={t(
                  isSplash
                    ? "用于检查水花动画的区域大小。如果脚本对“下沉”动画没有反应，请提高此值。在自动模式下：脚本会在每次抛竿时自动调整灵敏度。"
                    : "脚本对浮漂任何动作（抖动、下沉）的敏感程度。如果脚本点击过早，请降低此值（不要与“故意漏鱼”混淆）。如果点击过晚或完全没点，请提高此值。"
                )}
              />
            </div>

            <div className="af-auto-row">
              <div className="af-auto-group">
                <Text type="secondary">{t("自动")}</Text>
                <Button
                  size="small"
                  disabled={!effectiveAutoTh || isSplash || config.checkLogic === "pixelmatch"}
                  type={
                    config.autoColor && effectiveAutoTh && config.checkLogic !== "pixelmatch"
                      ? "primary"
                      : "default"
                  }
                  className={config.autoColor ? "af-auto-on" : ""}
                  onClick={() => patch({ autoColor: !config.autoColor })}
                >
                  {t("颜色")}
                </Button>
                <Button
                  size="small"
                  disabled={isSplash}
                  type={effectiveAutoTh ? "primary" : "default"}
                  className={effectiveAutoTh ? "af-auto-on" : ""}
                  onClick={() => patch({ autoTh: !config.autoTh })}
                >
                  {t("强度")}
                </Button>
                <Button
                  size="small"
                  disabled={isSplash}
                  type={effectiveAutoSens ? "primary" : "default"}
                  className={effectiveAutoSens ? "af-auto-on" : ""}
                  onClick={() => patch({ autoSens: !config.autoSens })}
                >
                  {t("灵敏度")}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}

      <div className={`af-card af-log-card ${collapsed ? "collapsed" : ""}`}>
        <div className="af-log-head">
          <Text strong>运行日志</Text>
          <Text type="secondary">{logs.length ? `${logs.length} 条` : "等待启动"}</Text>
        </div>
        <div className="af-log" ref={logEndRef}>
          {logs.length === 0 ? (
            <Text type="secondary">启动脚本后，运行状态会显示在这里。</Text>
          ) : (
            logs.map((row, index) => (
              <div key={index} className="af-log-row" style={{ color: row.type }}>
                {row.text}
              </div>
            ))
          )}
        </div>
      </div>

      <Button
        type={running ? "primary" : "default"}
        danger={running}
        size="large"
        block
        className={`af-start ${running ? "running" : ""}`}
        icon={running ? <StopFilled /> : <PlayCircleFilled />}
        onClick={toggle}
      >
        {running ? "停止" : "开始"}
      </Button>

      {versionFooter}
    </div>
  );
};

createRoot(document.body).render(
  <ConfigProvider
    autoInsertSpaceInButton={false}
    theme={{
      token: {
        colorPrimary: "#2f6feb",
        borderRadius: 8,
        fontSize: 12,
      },
    }}
  >
    <App />
  </ConfigProvider>
);
