const elt = require('./utils/elt.js')
const wrapInLabel = require('./utils/wrapInLabel.js')
const { t } = require('./i18n.js')

const renderColorSwitch = ({ bobberColor, checkLogic, autoColor, soundDetection }) => {
	const checkLogicTypes = ['default', 'pixelmatch']

	const checkLogicNames = { default: t(`默认`), pixelmatch: t(`像素比对`) }
	const modeSelect = elt(
		`select`,
		{ name: 'checkLogic', title: t(`检测浮漂动画的替代模式。`), className: `checkLogicSelect` },
		...checkLogicTypes.map(logic =>
			elt('option', { selected: checkLogic == logic, value: logic }, checkLogicNames[logic]),
		),
	)

	const bobberColorSwitch = elt(
		`radio`,
		{
			className: `bobberColorSwitch`,
			name: `bobberColor`,
			title: t(`在蓝色和红色羽毛之间切换。`),
			value: bobberColor,
			style: `background-image: linear-gradient(to right, ${
				bobberColor == `red`
					? `rgba(100, 0, 0, .8), rgba(255, 0, 0, .8)`
					: `rgba(0, 90, 200, .8), rgba(0, 0, 100, .8)`
			}); ${soundDetection ? `display: none` : ``}`,
		},
		elt(`div`, {
			className: `switch_thumb ${
				bobberColor == `red` ? `switch_thumb_left` : `switch_thumb_right`
			}`,
		}),
	)
	return elt(`div`, null, modeSelect, bobberColorSwitch)
}

const renderBobberSensitivity = ({ game, bobberSensitivity, autoSens }) => {
	let min = 1
	let max = 10

	if (game == `Retail` || game == `Vanilla (splash)`) {
		min = 1
		max = 30
	}

	if (game == `Vanilla (splash)`) {
		autoSens = false
	}

	if (bobberSensitivity > max) bobberSensitivity = max
	if (bobberSensitivity < min) bobberSensitivity = min

	let bobberSensitivityWin = elt(`input`, {
		type: `number`,
		name: `bobberSensitivity`,
		value: bobberSensitivity[game],
		disabled: autoSens,
	})

	return elt(
		`div`,
		{ className: `sensitivityContainer` },
		elt('input', {
			type: `range`,
			min,
			max,
			value: bobberSensitivity[game],
			disabled: autoSens,
			className: `${autoSens ? `threshold_disabled` : ``}`,
			oninput: function () {
				bobberSensitivityWin.value = this.value
			},
			name: `bobberSensitivity`,
		}),
		bobberSensitivityWin,
	)
}

const renderThreshold = ({ threshold, bobberColor, autoTh, game }) => {
	if (threshold < 1) threshold = 1
	else if (threshold > 250) threshold = 250

	if (game == `Vanilla (splash)`) autoTh = false

	const range = elt(`input`, {
		type: `range`,
		min: 1,
		max: 250,
		value: threshold,
		name: `threshold`,
		disabled: autoTh,
		className: `${autoTh ? `threshold_disabled` : ``}`,
	})
	const number = elt(`input`, {
		type: `number`,
		className: `threshold_number_input`,
		value: threshold,
		disabled: autoTh,
		name: `threshold`,
	})

	const bobberContainer = elt(`div`, null, number)
	const rangeContainer = elt(`div`, { className: `rangeContainer` }, range, bobberContainer)

	if (bobberColor == `blue`) {
		document.styleSheets[0].rules[80].style.backgroundImage =
			'linear-gradient(to right, rgb(0, 0, 100), rgb(0, 90, 200))'
	} else {
		document.styleSheets[0].rules[80].style.backgroundImage =
			'linear-gradient(to right, rgb(100, 0, 0), rgb(250, 0, 0))'
	}

	return elt(`div`, { className: `thresholdRange` }, rangeContainer) // autoThSwitch
}

const renderGameNames = ({ game }) => {
	const gameNames = {
		Retail: t(`正式服`),
		'Cata Classic': t(`大灾变怀旧服`),
		Classic: t(`经典怀旧服`),
		Leg: `Legion`,
		MoP: t(`熊猫人之谜`),
		Cata: t(`大灾变`),
		'LK Private': t(`巫妖王之怒私服`),
		TBC: t(`燃烧的远征`),
		Vanilla: t(`原版`),
		'Vanilla (splash)': t(`原版（水花）`),
	}

	const gamesOfficial = [`Retail`, `Cata Classic`, `Classic`]

	const gamesPrivate = ['Leg', 'MoP', 'Cata', 'LK Private', 'TBC', 'Vanilla', 'Vanilla (splash)']

	return elt(
		'select',
		{ name: 'game', className: 'option game-option' },
		elt(
			`optgroup`,
			{ label: t(`官方服务器`) },
			...gamesOfficial.map(name =>
				elt('option', { value: name, selected: name == game }, gameNames[name]),
			),
		),
		elt(
			`optgroup`,
			{ label: t(`私服`) },
			...gamesPrivate.map(name =>
				elt('option', { value: name, selected: name == game }, gameNames[name]),
			),
		),
	)
}

const renderTimer = ({ timer }) => {
	return elt(
		'input',
		{ type: 'number', min: '0', value: timer, name: 'timer', title: '' },
		t(`(分钟)`),
	)
}

const renderLures = ({ lures }) => {
	return elt('input', {
		type: 'checkbox',
		className: 'option',
		checked: lures,
		name: 'lures',
	})
}
const renderLuresKey = ({ lures, luresKey }) => {
	let key = elt('input', { type: 'text', value: luresKey, disabled: !lures, name: 'luresKey' })
	key.setAttribute(`readonly`, `true`)
	return key
}

const renderStopKey = ({ stopKey }) => {
	let key = elt('input', { type: 'text', value: stopKey, name: 'stopKey' })
	key.setAttribute(`readonly`, `true`)
	return key
}

const renderPoleKey = ({ lures, game, intKey, useInt }) => {
	let key = elt('input', { type: 'text', value: intKey, disabled: !useInt, name: 'intKey' })
	key.setAttribute(`readonly`, `true`)

	const checkbox = elt(`input`, {
		type: `checkbox`,
		disabled: !(game == `Retail` || game == `Classic` || game == `Cata Classic`),
		checked: !(game == `Retail` || game == `Classic` || game == `Cata Classic`) ? false : useInt,
		style: `margin-right: 7px`,
		name: 'useInt',
	})

	const container = elt(`div`, null, checkbox, key)
	return container
}

const renderLuresDelay = ({ lures, luresDelayMin }) => {
	return elt('input', {
		type: 'number',
		value: luresDelayMin,
		disabled: !lures,
		name: 'luresDelayMin',
	})
}
const renderFishingKey = ({ fishingKey }) => {
	let key = elt('input', { type: 'text', value: fishingKey, name: 'fishingKey' })
	key.setAttribute(`readonly`, `true`)
	return key
}

const renderAdvancedSettings = () => {
	return elt('input', {
		type: 'button',
		name: 'advancedSettings',
		value: t('高级设置'),
		className: 'advanced_settings_button',
	})
}

const renderFishingZone = () => {
	return elt('input', {
		type: 'button',
		name: 'fishingZone',
		value: t('钓鱼区域'),
		className: 'advanced_settings_button',
	})
}

const renderChatZone = () => {
	return elt('input', {
		type: 'button',
		disabled: true,
		value: t('聊天区域'),
		className: 'advanced_settings_button_disabled',
	})
}

const renderDetectionZone = () => {
	return elt('input', {
		type: 'button',
		disabled: true,
		value: t('检测区域'),
		className: 'advanced_settings_button_disabled',
	})
}

const renderLanguage = ({ language }) => {
	const current = language == 'en' ? 'en' : 'zh'
	return elt(
		'select',
		{ name: 'language', className: 'option game-option' },
		elt('option', { value: 'zh', selected: current == 'zh' }, current == 'zh' ? `中文` : `Chinese`),
		elt('option', { value: 'en', selected: current == 'en' }, current == 'en' ? `English` : `英文`),
	)
}

const renderMultipleWindows = () => {
	return elt(`div`, {
		className: `premium_lock premium_lock_main`,
		id: `link`,
		url: `https://youtu.be/ih-xoQcByz8`,
	})
}

const renderAfkmode = () => {
	return elt(`div`, {
		className: `premium_lock premium_lock_main`,
		id: `link`,
		url: `https://youtu.be/lQi6fSxMyL0`,
	})
}

const renderSettings = config => {
	return elt(
		'section',
		{ className: 'settings' },
		elt(
			'div',
			{ className: 'settings_section' },
			wrapInLabel('', renderGameNames(config), t(`选择你希望脚本运行的游戏版本。`)),
			wrapInLabel(
				t('钓鱼键： '),
				renderFishingKey(config),
				t(`设置与游戏中钓鱼相同的按键。如果你使用 /castFishing 命令，也应为钓鱼设置一个按键。`),
			),
			wrapInLabel(
				t('交互键： '),
				renderPoleKey(config),
				t(`仅适用于正式服（Retail）。使用交互键代替鼠标来收杆。`),
			),
			wrapInLabel(t('停止键： '), renderStopKey(config), t(`设置用于停止脚本的按键。`)),
			wrapInLabel(t('语言：'), renderLanguage(config), ''),
			// wrapInLabel(
			// 	t('Alt-Tab 钓鱼： '),
			// 	elt(`div`, { className: `premium_option` }, renderAfkmode()),
			// 	t(
			// 		`仅支持 DirectX 11。脚本会在抛竿后自动 Alt+Tab（返回之前的窗口），并在需要收杆时自动聚焦游戏窗口。如果在 Alt-Tab 钓鱼期间频繁使用鼠标，白名单功能可能不稳定。`,
			// 	),
			// 	'premium_label',
			// ),
			// wrapInLabel(
			// 	t('多窗口钓鱼： '),
			// 	elt(`div`, { className: `premium_option` }, renderMultipleWindows()),
			// 	t(
			// 		`仅支持 DirectX 11。如果你想使用多个窗口，请勾选此项。你需要启动每个窗口并正确配置，确保每个窗口都处于 DirectX 11 模式。此选项使用不同的库来分析屏幕；如果默认方式因某种原因无法使用，即使只有一个窗口也可以尝试勾选。`,
			// 	),
			// 	'premium_label',
			// ),
		),
		elt(
			'div',
			{ className: 'settings_section' },
			wrapInLabel('', renderFishingZone(config)),
			wrapInLabel('', renderChatZone(config)),
			wrapInLabel('', renderDetectionZone(config)),
			wrapInLabel('', renderAdvancedSettings(config)),
		),

		elt('p', { className: 'settings_header' }, '🎣'),

		elt(
			'div',
			{ className: 'settings_section threshold_settings' },
			elt('input', {
				type: `button`,
				disabled:
					!config.autoTh || config.game == `Vanilla (splash)` || config.checkLogic == `pixelmatch`,
				name: `autoColor`,
				checked: config.autoTh && config.autoColor,
				className: `auto_button autoColor ${
					config.autoColor &&
					config.autoTh &&
					config.game != `Vanilla (splash)` &&
					config.checkLogic != `pixelmatch`
						? `auto_button_on`
						: ``
				}`,
				value: t(`自动`),
			}),
			elt('input', {
				type: `button`,
				disabled: config.game == `Vanilla (splash)`,
				name: `autoTh`,
				checked: config.autoTh && config.game != `Vanilla (splash)`,
				className: `auto_button autoTh ${
					config.autoTh && config.game != `Vanilla (splash)` ? `auto_button_on` : ``
				}`,
				value: t(`自动`),
			}),
			elt('input', {
				type: `button`,
				disabled: config.game == `Vanilla (splash)`,
				name: `autoSens`,
				checked: config.autoSens && config.game != `Vanilla (splash)`,
				className: `auto_button autoSens ${
					config.autoSens && config.game != `Vanilla (splash)` ? `auto_button_on` : ``
				}`,
				value: t(`自动`),
			}),

			wrapInLabel(
				t('模式： '),
				renderColorSwitch(config),
				t(
					`脚本会在钓鱼区域内搜索的颜色（当前为${
						config.bobberColor == `red` ? `红色` : `蓝色`
					}）。如果水面和环境偏蓝，请选择红色；如果偏红，请选择蓝色。`,
				),
				'thLabel',
			),
			wrapInLabel(
				t(`强度： `),
				renderThreshold(config),
				t(
					`如果脚本找不到浮漂（例如夜间、恶劣天气），请降低此值。如果希望脚本忽略更多${
						config.bobberColor == `red` ? `红色` : `蓝色`
					}，请提高此值。`,
				),
				'thLabel',
			),
			wrapInLabel(
				t('灵敏度： '),
				renderBobberSensitivity(config),
				t(
					config.game == `Vanilla (splash)`
						? `用于检查水花动画的区域大小。如果脚本对“下沉”动画没有反应，请提高此值。在自动模式下：脚本会在每次抛竿时自动调整灵敏度。`
						: `脚本对浮漂任何动作（抖动、下沉）的敏感程度。如果脚本点击过早，请降低此值（不要与“故意漏鱼”混淆）。如果点击过晚或完全没点，请提高此值。`,
				),
				'thLabel',
			),
		),
	)
}

module.exports = renderSettings
