import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Button,
  ConfigProvider,
  InputNumber,
  Select,
  Slider,
  Switch,
  Tooltip,
} from "antd";
import {
  AimOutlined,
  BulbOutlined,
  ClearOutlined,
  ControlOutlined,
  DownOutlined,
  GlobalOutlined,
  PauseCircleFilled,
  PlayCircleFilled,
  QuestionCircleOutlined,
  RadarChartOutlined,
  SettingOutlined,
  ThunderboltOutlined,
  UpOutlined,
} from "@ant-design/icons";
import "antd/dist/antd.css";
import "./styles.css";
import {
  GAME_NAMES,
  formatKeyLabel,
  getLang,
  getThemeMode,
  invoke,
  on,
  send,
  setThemeMode,
  t,
} from "./shared.js";

const keySupport = require("../../utils/keySupport.js");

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

// 格式化秒表时间 mm:ss
const formatElapsed = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

// 拆分日志行中的时间戳与正文，提升日志可读性
const parseLogLine = (text) => {
  if (typeof text !== "string") return { time: "", body: String(text || "") };
  const match = text.match(/^(\[\d{1,2}:\d{1,2}:\d{1,2}\])\s*(.*)$/);
  if (!match) return { time: "", body: text };
  return { time: match[1], body: match[2] };
};

// 将底层日志颜色名映射到主题友好的语义类名
const getLogToneClass = (type) => {
  if (type === "green") return "is-ok";
  if (type === "orange") return "is-warn";
  if (type === "red") return "is-err";
  return "is-info";
};

// 自定义声呐浮漂 SVG 图标
const SonarLogo = ({ running }) => (
  <div className={`af-sonar-badge ${running ? "is-running" : ""}`}>
    <svg
      viewBox="0 0 28 28"
      width="22"
      height="22"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="14"
        cy="14"
        r="11"
        stroke="currentColor"
        strokeOpacity="0.24"
        strokeWidth="1.5"
      />
      <circle
        cx="14"
        cy="14"
        r="6.5"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.4"
      />
      <path
        d="M14 5.5V9M14 19V22.5M5.5 14H9M19 14H22.5"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="14" cy="14" r="3" fill="currentColor" />
    </svg>
  </div>
);

// 机械键帽式按键绑定组件
const KeycapRecorder = ({
  label,
  hint,
  value,
  active,
  disabled,
  extra,
  onStartListen,
  onStopListen,
}) => (
  <div
    className={`af-key-card ${disabled ? "is-disabled" : ""} ${
      active ? "is-recording" : ""
    }`}
  >
    <div className="af-key-card-head">
      <span className="af-key-card-label">
        <span>{label}</span>
        {hint ? (
          <Tooltip title={hint} placement="top">
            <QuestionCircleOutlined className="af-hint" />
          </Tooltip>
        ) : null}
      </span>
      {extra}
    </div>
    <button
      type="button"
      disabled={disabled}
      className={`af-keycap ${active ? "is-listening" : ""}`}
      title={disabled ? undefined : t("点击绑定按键")}
      onClick={() => {
        if (!disabled) onStartListen();
      }}
      onBlur={() => {
        if (active) onStopListen();
      }}
    >
      <span className="af-keycap-face">
        {active ? t("按键录制中...") : formatKeyLabel(value)}
      </span>
    </button>
  </div>
);

// 滑块与数字联动行组件
const MetricSliderRow = ({
  label,
  hint,
  value,
  min,
  max,
  disabled,
  isAuto,
  onChange,
}) => (
  <div className={`af-metric-row ${disabled ? "is-auto-locked" : ""}`}>
    <div className="af-metric-head">
      <div className="af-metric-label">
        <span>{label}</span>
        {hint ? (
          <Tooltip title={hint} placement="topLeft">
            <QuestionCircleOutlined className="af-hint" />
          </Tooltip>
        ) : null}
      </div>
      <div className="af-metric-meta">
        {isAuto ? <span className="af-auto-pill">{t("自动")}</span> : null}
        <InputNumber
          min={min}
          max={max}
          value={value}
          disabled={disabled}
          controls={false}
          size="small"
          className="af-metric-number"
          onChange={(val) => onChange(Number(val) || min)}
        />
      </div>
    </div>
    <Slider
      min={min}
      max={max}
      value={value}
      disabled={disabled}
      tooltip={{ open: false }}
      className="af-metric-slider"
      onChange={onChange}
    />
  </div>
);

const App = () => {
  const [config, setConfig] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState([]);
  const [listeningKey, setListeningKey] = useState(null);
  const [version, setVersion] = useState("2.8.3");
  const [elapsedSec, setElapsedSec] = useState(0);
  const [themeMode, setTheme] = useState(() => {
    const initial = getThemeMode();
    setThemeMode(initial);
    return initial;
  });

  const configRef = useRef(config);
  const runningRef = useRef(running);
  const logEndRef = useRef(null);
  const lastRunningRef = useRef(false);

  configRef.current = config;
  runningRef.current = running;

  // 初始化设置读取与主进程事件订阅
  useEffect(() => {
    invoke("get-settings").then(setConfig);
    send("onload");
    const offs = [
      on("log-data", (data) => setLogs((prev) => [...prev.slice(-149), data])),
      on("set-game", (game) =>
        setConfig((prev) => (prev ? { ...prev, game } : prev))
      ),
      on("set-version", (ver) => {
        if (ver) setVersion(ver);
      }),
      on("start-by-fishing-key", () => {
        if (runningRef.current) return;
        setRunning(true);
        lastRunningRef.current = true;
        send("start-bot");
      }),
      on("stop-bot", () => {
        if (!lastRunningRef.current) return;
        lastRunningRef.current = false;
        setRunning(false);
      }),
    ];
    return () => offs.forEach((off) => off());
  }, []);

  // 多窗口主题同步监听
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === "af-theme") {
        const next = getThemeMode();
        setTheme(next);
        setThemeMode(next);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // 运行时秒表计时器（仅前端展示）
  useEffect(() => {
    if (!running) {
      setElapsedSec(0);
      return;
    }
    const startedAt = Date.now();
    const timer = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  // 日志自动滚动到底部
  useEffect(() => {
    if (logEndRef.current)
      logEndRef.current.scrollTop = logEndRef.current.scrollHeight;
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

  const toggleRun = () => {
    const next = !runningRef.current;
    setRunning(next);
    lastRunningRef.current = next;
    send(next ? "start-bot" : "stop-bot");
  };

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    send(
      "resize-win",
      next ? { width: 396, height: 268 } : { width: 396, height: 716 }
    );
  };

  const toggleTheme = () => {
    const next = themeMode === "dark" ? "light" : "dark";
    setTheme(next);
    setThemeMode(next);
  };

  const toggleLang = () => {
    const next = getLang() === "en" ? "zh" : "en";
    localStorage.setItem("language", next);
    patch({ language: next });
    window.location.reload();
  };

  // 全局按键捕获逻辑
  useEffect(() => {
    const onKeyDown = (event) => {
      if (!listeningKey) return;
      event.preventDefault();
      const key = event.key === " " ? "space" : event.key;
      const normalized = key[0] ? key[0].toLowerCase() + key.slice(1) : key;
      const supported = keySupport.isSupported(normalized);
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
  const effectiveAutoColor =
    config.autoColor &&
    effectiveAutoTh &&
    !isSplash &&
    config.checkLogic !== "pixelmatch";
  const bobberColorName = config.bobberColor === "red" ? "红色" : "蓝色";
  const currentLang = getLang();

  return (
    <ConfigProvider
      autoInsertSpaceInButton={false}
      theme={{
        token: {
          colorPrimary: "#14b8a6",
          colorInfo: "#14b8a6",
          colorSuccess: "#10b981",
          colorWarning: "#f59e0b",
          colorError: "#ef4444",
          borderRadius: 10,
          fontSize: 12,
        },
      }}
    >
      <div className={`af-shell ${collapsed ? "is-collapsed" : ""}`}>
        {/* 顶部状态与工具栏 */}
        <header className="af-masthead">
          <div className="af-brand">
            <SonarLogo running={running} />
            <div className="af-brand-meta">
              <div className="af-brand-title-row">
                <span className="af-brand-name">AutoFish</span>
                <span className="af-version-tag">v{version}</span>
              </div>
              <span className={`af-status-pill ${running ? "is-running" : ""}`}>
                <i className="af-status-dot" />
                <span>{running ? t("运行中") : t("待机")}</span>
                {running ? (
                  <span className="af-status-timer">
                    {formatElapsed(elapsedSec)}
                  </span>
                ) : null}
              </span>
            </div>
          </div>

          <div className="af-toolbar">
            <Tooltip
              title={
                t("语言：") +
                (currentLang === "zh" ? "中文 → English" : "English → 中文")
              }
            >
              <button
                type="button"
                className="af-icon-btn af-lang-btn"
                onClick={toggleLang}
              >
                <GlobalOutlined />
                <span>{currentLang === "zh" ? "中" : "EN"}</span>
              </button>
            </Tooltip>
            <Tooltip
              title={themeMode === "dark" ? t("浅色模式") : t("深色模式")}
            >
              <button
                type="button"
                className="af-icon-btn"
                onClick={toggleTheme}
              >
                <BulbOutlined />
              </button>
            </Tooltip>
            <Tooltip title={t("高级设置")}>
              <button
                type="button"
                className="af-icon-btn"
                onClick={() => send("advanced-settings")}
              >
                <SettingOutlined />
              </button>
            </Tooltip>
            <Tooltip
              title={collapsed ? t("展开完整面板") : t("收起面板（迷你模式）")}
            >
              <button
                type="button"
                className="af-icon-btn"
                onClick={toggleCollapsed}
              >
                {collapsed ? <DownOutlined /> : <UpOutlined />}
              </button>
            </Tooltip>
          </div>
        </header>

        {!collapsed && (
          <div className="af-panels">
            {/* 基础游戏版本与按键绑定卡片 */}
            <section className="af-panel">
              <div className="af-panel-head">
                <span className="af-panel-title">{t("按键与模式")}</span>
                <Tooltip title={t("选择你希望脚本运行的游戏版本。")}>
                  <span className="af-panel-sub">
                    {t("游戏版本")}
                    <QuestionCircleOutlined className="af-hint" />
                  </span>
                </Tooltip>
              </div>

              <Select
                value={game}
                onChange={(value) => {
                  patch({ game: value });
                  if (value === "LK Private") send("ascension-warn");
                  if (value === "Vanilla (splash)") send("splash-warn");
                }}
                className="af-game-select"
                popupClassName="af-dropdown"
              >
                <Select.OptGroup label={t("官方服务器")}>
                  {GAMES.slice(0, 3).map((name) => (
                    <Select.Option key={name} value={name}>
                      {t(GAME_NAMES[name])}
                    </Select.Option>
                  ))}
                </Select.OptGroup>
              </Select>

              <div className="af-key-grid">
                <KeycapRecorder
                  label={t("钓鱼键：").replace(/[:：]$/, "")}
                  hint={t(
                    "设置与游戏中钓鱼相同的按键。如果你使用 /castFishing 命令，也应为钓鱼设置一个按键。"
                  )}
                  value={config.fishingKey}
                  active={listeningKey === "fishingKey"}
                  onStartListen={() => setListeningKey("fishingKey")}
                  onStopListen={() => setListeningKey(null)}
                />
                <KeycapRecorder
                  label={t("停止键：").replace(/[:：]$/, "")}
                  hint={t("设置用于停止脚本的按键。")}
                  value={config.stopKey}
                  active={listeningKey === "stopKey"}
                  onStartListen={() => setListeningKey("stopKey")}
                  onStopListen={() => setListeningKey(null)}
                />
                <KeycapRecorder
                  label={t("交互键：").replace(/[:：]$/, "")}
                  hint={t(
                    "仅适用于正式服（Retail）。使用交互键代替鼠标来收杆。"
                  )}
                  value={config.intKey}
                  active={listeningKey === "intKey"}
                  disabled={!retailLike || !config.useInt}
                  onStartListen={() => setListeningKey("intKey")}
                  onStopListen={() => setListeningKey(null)}
                  extra={
                    <Switch
                      size="small"
                      checked={retailLike ? config.useInt : false}
                      disabled={!retailLike}
                      onChange={(checked) => patch({ useInt: checked })}
                    />
                  }
                />
              </div>
            </section>

            {/* 快捷区域设置与高级设置入口 */}
            <div className="af-quick-actions">
              <button
                type="button"
                className="af-quick-btn af-quick-primary"
                onClick={() => send("start-bot", "relZone")}
              >
                <AimOutlined />
                <span>{t("框选钓鱼区域")}</span>
              </button>
              <button
                type="button"
                className="af-quick-btn"
                onClick={() => send("advanced-settings")}
              >
                <ControlOutlined />
                <span>{t("高级设置")}</span>
              </button>
            </div>

            {/* 视觉识别引擎与阈值控制卡片 */}
            <section className="af-panel">
              <div className="af-panel-head">
                <span className="af-panel-title">
                  <RadarChartOutlined />
                  <span>{t("识别引擎")}</span>
                </span>
                <div className="af-logic-segment" role="group">
                  {[
                    { value: "default", label: t("默认") },
                    { value: "pixelmatch", label: t("像素比对") },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`af-seg-btn ${
                        config.checkLogic === opt.value ? "is-active" : ""
                      }`}
                      onClick={() => patch({ checkLogic: opt.value })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 浮漂羽毛颜色分段控制 */}
              <div className="af-feather-row">
                <span className="af-feather-label">{t("浮漂颜色")}</span>
                <div
                  className="af-feather-switch"
                  title={t("在蓝色和红色羽毛之间切换。")}
                >
                  <button
                    type="button"
                    className={`af-feather-opt is-red ${
                      config.bobberColor === "red" ? "is-active" : ""
                    }`}
                    onClick={() => patch({ bobberColor: "red" })}
                  >
                    <i />
                    <span>{t("红羽")}</span>
                  </button>
                  <button
                    type="button"
                    className={`af-feather-opt is-blue ${
                      config.bobberColor === "blue" ? "is-active" : ""
                    }`}
                    onClick={() => patch({ bobberColor: "blue" })}
                  >
                    <i />
                    <span>{t("蓝羽")}</span>
                  </button>
                </div>
              </div>

              {/* 强度与灵敏度滑块 */}
              <div className="af-metrics-stack">
                <MetricSliderRow
                  label={t("强度：").replace(/[:：]$/, "")}
                  min={1}
                  max={250}
                  value={config.threshold}
                  disabled={effectiveAutoTh}
                  isAuto={effectiveAutoTh}
                  onChange={(value) =>
                    patch({ threshold: Math.min(250, Math.max(1, value)) })
                  }
                  hint={t(
                    `如果脚本找不到浮漂（例如夜间、恶劣天气），请降低此值。如果希望脚本忽略更多${bobberColorName}，请提高此值。`
                  )}
                />
                <MetricSliderRow
                  label={t("灵敏度：").replace(/[:：]$/, "")}
                  min={1}
                  max={sensMax}
                  value={sensitivity}
                  disabled={effectiveAutoSens}
                  isAuto={effectiveAutoSens}
                  onChange={patchSensitivity}
                  hint={t(
                    isSplash
                      ? "用于检查水花动画的区域大小。如果脚本对“下沉”动画没有反应，请提高此值。在自动模式下：脚本会在每次抛竿时自动调整灵敏度。"
                      : "脚本对浮漂任何动作（抖动、下沉）的敏感程度。如果脚本点击过早，请降低此值（不要与“故意漏鱼”混淆）。如果点击过晚或完全没点，请提高此值。"
                  )}
                />
              </div>

              {/* 自动接管控制条 */}
              <div className="af-autopilot-bar">
                <span className="af-autopilot-label">
                  <ThunderboltOutlined />
                  <span>{t("自动接管")}</span>
                </span>
                <div className="af-autopilot-chips">
                  <button
                    type="button"
                    disabled={
                      !effectiveAutoTh ||
                      isSplash ||
                      config.checkLogic === "pixelmatch"
                    }
                    className={`af-chip ${effectiveAutoColor ? "is-on" : ""}`}
                    onClick={() => patch({ autoColor: !config.autoColor })}
                  >
                    <i />
                    <span>{t("颜色")}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSplash}
                    className={`af-chip ${effectiveAutoTh ? "is-on" : ""}`}
                    onClick={() => patch({ autoTh: !config.autoTh })}
                  >
                    <i />
                    <span>{t("强度")}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSplash}
                    className={`af-chip ${effectiveAutoSens ? "is-on" : ""}`}
                    onClick={() => patch({ autoSens: !config.autoSens })}
                  >
                    <i />
                    <span>{t("灵敏度")}</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* 实时日志控制台 */}
        <section
          className={`af-console-card ${collapsed ? "is-collapsed" : ""}`}
        >
          <div className="af-console-head">
            <div className="af-console-title">
              <span className="af-console-dot" />
              <span>{t("运行日志")}</span>
            </div>
            <div className="af-console-actions">
              <span className="af-console-count">
                {logs.length ? `${logs.length} ${t("条")}` : t("等待启动")}
              </span>
              {logs.length > 0 ? (
                <Tooltip title={t("清空日志")}>
                  <button
                    type="button"
                    className="af-clear-btn"
                    onClick={() => setLogs([])}
                  >
                    <ClearOutlined />
                  </button>
                </Tooltip>
              ) : null}
            </div>
          </div>
          <div className="af-console-body" ref={logEndRef}>
            {logs.length === 0 ? (
              <div className="af-console-empty">
                {t("启动脚本后，运行状态会显示在这里。")}
              </div>
            ) : (
              logs.map((row, index) => {
                const { time, body } = parseLogLine(row.text);
                return (
                  <div
                    key={index}
                    className={`af-log-line ${getLogToneClass(row.type)}`}
                  >
                    {time ? <span className="af-log-time">{time}</span> : null}
                    <span className="af-log-text">{body}</span>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* 主控 CTA 按钮 */}
        <Button
          type="primary"
          size="large"
          block
          className={`af-hero-cta ${running ? "is-running" : ""}`}
          icon={running ? <PauseCircleFilled /> : <PlayCircleFilled />}
          onClick={toggleRun}
        >
          <span className="af-hero-cta-text">
            {running ? t("停止运行") : t("开始")}
          </span>
          <span className="af-hero-cta-kbd">
            {formatKeyLabel(config.stopKey)}
          </span>
        </Button>
      </div>
    </ConfigProvider>
  );
};

createRoot(document.body).render(<App />);
