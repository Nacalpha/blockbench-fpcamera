/**
 * 第一人称摄像机视角 / First Person Camera View
 * A Blockbench plugin that adds a one-click first person camera angle.
 *
 * Copyright (c) 2026 NacalAlpha
 * Licensed under the Apache License, Version 2.0
 *
 * Feature:
 * - Adds "First person view" to the camera angle submenu of the preview panel
 *   (Preview menu > Angle).
 * - Places the camera at the vanilla player eye position (1.62001 blocks above the
 *   ground) looking straight ahead, with the in-game vertical FOV (70).
 * - Crops the viewport to the configured game window aspect ratio and shows the
 *   crop frame (this uses the native "aspect_ratio" angle preset support that
 *   Blockbench added in 5.1).
 *
 * The first person camera preset itself is a plain camera preset, it does not move
 * the model. It is meant to inspect models the way the game camera sees them
 * (e.g. Bedrock attachables, items in hand, entity heads).
 *
 * Inspired by the first person preview of Dofes' "bedrock_attachable" plugin.
 */

(function () {
	'use strict';

	const PLUGIN_ID = 'first_person_camera';
	const PRESET_ID = 'first_person_camera';
	const STORAGE_KEY = 'first_person_camera_framing';

	// Player eye height in Blockbench units: 1.62001 blocks * 16 units per block.
	const EYE_HEIGHT = 1.62001 * 16;
	// Vanilla camera position.
	const CAMERA_POSITION = [0, EYE_HEIGHT, 0];
	// Look straight ahead, two blocks in front of the eye.
	const CAMERA_TARGET = [0, EYE_HEIGHT, 32];
	// Vanilla vertical field of view of the game camera.
	const GAME_FOV = 70;

	const MIN_RATIO = 0.2;
	const MAX_RATIO = 6;
	const DEFAULT_SIZE = [1920, 1080];
	const RATIO_PRESETS = {
		'16_9': [16, 9],
		'16_10': [16, 10],
		'21_9': [21, 9],
		'4_3': [4, 3]
	};

	// MARK: Translations
	// Registered through Language.addTranslations() and resolved by tl(), so every
	// label follows the Blockbench interface language.
	const ABOUT_EN = [
		'Adds a first person camera angle to the preview panel.',
		'',
		'## Usage',
		'- Open the preview panel menu (⋮) → Angle → **First person view**.',
		'- The camera jumps to the vanilla player eye position (1.62001 blocks) with the in-game FOV (70).',
		'- The viewport is cropped to the game window aspect ratio and framed with a crop border.',
		'- The last entry of the angle submenu sets the game window size (1920 × 1080 by default).',
		'- Pick any other angle preset to leave the cropped view; `Game framing: off` keeps the camera but hides the crop frame.',
		'',
		'## Notes',
		'- This is only a camera preset: it does not move the model. Use it to inspect how a model looks from the in-game camera.',
		'- Requires Blockbench 5.1+ (native `aspect_ratio` angle presets).',
		'',
		'## Credits',
		'- Inspired by the first person preview of Dofes\' "bedrock_attachable" plugin.'
	].join('\n');
	const ABOUT_ZH = [
		'为预览面板添加一个一人称视角的相机角度。',
		'',
		'## 使用',
		'- 打开预览面板菜单（⋮）→ 角度 → **一人称位置**。',
		'- 相机移动到原版玩家视线高度（1.62001 格），并使用游戏内垂直视野（70°）。',
		'- 预览画面按游戏窗口宽高比裁切，并显示裁切框。',
		'- 角度子菜单的最后一项用于设置游戏窗口尺寸（默认 1920 × 1080）。',
		'- 选择其他角度即可退出裁切视图；选择「游戏画幅：关闭」会保留相机位置但隐藏裁切框。',
		'',
		'## 说明',
		'- 本插件只改变相机，不移动模型；用于检查模型在游戏相机视角下的样子。',
		'- 需要 Blockbench 5.1 及以上版本（原生 `aspect_ratio` 角度预设）。',
		'',
		'## 致谢',
		'- 灵感来自 Dofes 的「附着物预览（bedrock_attachable）」插件的一人称预览功能。'
	].join('\n');

	const STRINGS = {
		en: {
			'first_person_camera.title': 'First Person Camera View',
			'first_person_camera.description': 'One-click first person view: places the camera at the player eye position and crops the viewport to the game window aspect ratio.',
			'first_person_camera.preset': 'First person view',
			'first_person_camera.framing.menu': 'Game framing: %0 × %1 (%2)',
			'first_person_camera.framing.menu.off': 'Game framing: off',
			'first_person_camera.framing.desc': 'Configure the crop frame of the first person view',
			'first_person_camera.action.framing': 'Game framing…',
			'first_person_camera.menu.title': 'First person',
			'first_person_camera.dialog.title': 'First person view: game framing',
			'first_person_camera.dialog.info': 'The crop frame simulates the game window: the first person view is cropped to this aspect ratio.',
			'first_person_camera.dialog.enabled': 'Show crop frame',
			'first_person_camera.dialog.ratio': 'Common ratios',
			'first_person_camera.dialog.custom': 'Custom',
			'first_person_camera.dialog.width': 'Width',
			'first_person_camera.dialog.height': 'Height',
			'first_person_camera.message.invalid': 'Invalid framing size',
			'first_person_camera.message.applied': 'Framing set to %0 × %1 (%2)',
			'first_person_camera.message.disabled': 'Crop frame disabled',
			'first_person_camera.about': ABOUT_EN
		},
		zh: {
			'first_person_camera.title': '第一人称摄像机视角',
			'first_person_camera.description': '一键把相机定位到一人称视线原点，并按游戏窗口画幅裁切预览',
			'first_person_camera.preset': '一人称位置',
			'first_person_camera.framing.menu': '游戏画幅：%0 × %1（%2）',
			'first_person_camera.framing.menu.off': '游戏画幅：关闭',
			'first_person_camera.framing.desc': '设置一人称视角的裁切框',
			'first_person_camera.action.framing': '游戏画幅设置…',
			'first_person_camera.menu.title': '第一人称',
			'first_person_camera.dialog.title': '一人称视角：游戏画幅',
			'first_person_camera.dialog.info': '裁切框用于模拟游戏窗口画幅：一人称视角会按该宽高比裁切预览画面。',
			'first_person_camera.dialog.enabled': '显示裁切框',
			'first_person_camera.dialog.ratio': '常用比例',
			'first_person_camera.dialog.custom': '自定义',
			'first_person_camera.dialog.width': '宽',
			'first_person_camera.dialog.height': '高',
			'first_person_camera.message.invalid': '画幅数值不合理',
			'first_person_camera.message.applied': '裁切框已设为 %0 × %1（%2）',
			'first_person_camera.message.disabled': '裁切框已关闭',
			'first_person_camera.about': ABOUT_ZH
		},
		zh_tw: {
			'first_person_camera.title': '第一人稱攝影機視角',
			'first_person_camera.description': '一鍵把相機定位到一人稱視線原點，並依遊戲視窗畫幅裁切預覽',
			'first_person_camera.preset': '一人稱位置',
			'first_person_camera.framing.menu': '遊戲畫幅：%0 × %1（%2）',
			'first_person_camera.framing.menu.off': '遊戲畫幅：關閉',
			'first_person_camera.framing.desc': '設定一人稱視角的裁切框',
			'first_person_camera.action.framing': '遊戲畫幅設定…',
			'first_person_camera.menu.title': '第一人稱',
			'first_person_camera.dialog.title': '一人稱視角：遊戲畫幅',
			'first_person_camera.dialog.info': '裁切框用於模擬遊戲視窗畫幅：一人稱視角會依該寬高比裁切預覽畫面。',
			'first_person_camera.dialog.enabled': '顯示裁切框',
			'first_person_camera.dialog.ratio': '常用比例',
			'first_person_camera.dialog.custom': '自訂',
			'first_person_camera.dialog.width': '寬',
			'first_person_camera.dialog.height': '高',
			'first_person_camera.message.invalid': '畫幅數值不合理',
			'first_person_camera.message.applied': '裁切框已設為 %0 × %1（%2）',
			'first_person_camera.message.disabled': '裁切框已關閉',
			'first_person_camera.about': ABOUT_EN
		}
	};

	function registerTranslations() {
		if (typeof Language == 'undefined' || !Language) return;
		let languages = Object.keys(STRINGS);
		if (typeof Language.addTranslations == 'function') {
			languages.forEach(language => Language.addTranslations(language, STRINGS[language]));
			return;
		}
		// Fallback for versions without Language.addTranslations().
		Language.data = Language.data || {};
		for (let key in STRINGS.en) {
			if (!(key in Language.data)) Language.data[key] = STRINGS.en[key];
		}
		let current = STRINGS[Language.code];
		if (current) {
			for (let key in current) Language.data[key] = current[key];
		}
	}

	function tr(key, variables) {
		if (typeof tl != 'function') return key;
		return tl(key, variables);
	}

	// MARK: Framing state
	let framing = loadFraming();
	// Previews that currently use the first person preset.
	const active_previews = new Set();
	let framing_dialog = null;
	let fallback_menu = null;
	let fallback_action = null;
	let original_load_angle_preset = null;
	let angle_menu_item = null;
	let original_angle_menu_children = null;

	function isUsableRatio(ratio) {
		return typeof ratio == 'number' && isFinite(ratio) && ratio > MIN_RATIO && ratio < MAX_RATIO;
	}
	function loadFraming() {
		try {
			let raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
			if (raw && raw.size instanceof Array && raw.size.length >= 2) {
				let w = Number(raw.size[0]);
				let h = Number(raw.size[1]);
				if (w > 0 && h > 0 && isUsableRatio(w / h)) {
					return {
						enabled: raw.enabled !== false,
						size: [w, h]
					};
				}
			}
		} catch (err) {
			// Ignore broken storage, fall back to the default framing.
		}
		return {
			enabled: true,
			size: DEFAULT_SIZE.slice()
		};
	}
	function saveFraming() {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(framing));
		} catch (err) {
			// Storage may be unavailable (private mode); the session value still works.
		}
	}
	function aspectValue() {
		let ratio = framing.size[0] / framing.size[1];
		return isUsableRatio(ratio) ? ratio : 16 / 9;
	}
	function presetAspect() {
		return framing.enabled ? aspectValue() : undefined;
	}
	function greatestCommonDivisor(a, b) {
		while (b) {
			let t = b;
			b = a % b;
			a = t;
		}
		return a;
	}
	function ratioText(w, h) {
		let ratio = w / h;
		for (let key in RATIO_PRESETS) {
			let [pw, ph] = RATIO_PRESETS[key];
			if (Math.abs(ratio - pw / ph) < 0.0001) return `${pw}:${ph}`;
		}
		let gcd = greatestCommonDivisor(w, h) || 1;
		let rw = w / gcd;
		let rh = h / gcd;
		return rw <= 64 && rh <= 64 ? `${rw}:${rh}` : ratio.toFixed(3);
	}
	function ratioKeyFor(size) {
		for (let key in RATIO_PRESETS) {
			let [w, h] = RATIO_PRESETS[key];
			if (Math.abs(size[0] / size[1] - w / h) < 0.0001) return key;
		}
		return 'custom';
	}

	// MARK: Camera preset
	const preset = {
		id: PRESET_ID,
		// A translation key: the preview menu passes preset names through tl().
		name: 'first_person_camera.preset',
		condition: () => true,
		position: CAMERA_POSITION.slice(),
		target: CAMERA_TARGET.slice(),
		projection: 'perspective',
		fov: GAME_FOV,
		aspect_ratio: presetAspect(),
		// Built-in presets must not expose the "edit/delete saved preset" submenu.
		default: true
	};

	// MARK: Camera / viewport integration
	function patchLoadAnglePreset() {
		if (typeof Preview == 'undefined' || !Preview.prototype || typeof Preview.prototype.loadAnglePreset != 'function') {
			return false;
		}
		if (Preview.prototype.loadAnglePreset.__first_person_camera_patch) return true;

		let original = Preview.prototype.loadAnglePreset;
		original_load_angle_preset = original;

		let patched = function (angle_preset) {
			let entering = !!(angle_preset && angle_preset.id === PRESET_ID);
			if (entering) {
				// Keep the stored framing in sync even if it was changed without a reload.
				angle_preset.aspect_ratio = presetAspect();
			}
			let was_active = active_previews.has(this);
			let result = original.apply(this, arguments);
			try {
				if (entering) {
					active_previews.add(this);
					if (this.aspect_ratio !== angle_preset.aspect_ratio) {
						this.aspect_ratio = angle_preset.aspect_ratio;
						this.resize();
					}
				} else if (was_active) {
					active_previews.delete(this);
					// Saved presets may use projection "unset", in which case Blockbench
					// skips resize() and would keep the crop frame around. Force it.
					this.aspect_ratio = angle_preset ? angle_preset.aspect_ratio : undefined;
					this.resize();
				}
			} catch (err) {
				console.error(`[${PLUGIN_ID}] Failed to apply the first person framing`, err);
			}
			return result;
		};
		patched.__first_person_camera_patch = true;
		Preview.prototype.loadAnglePreset = patched;
		return true;
	}

	function applyFraming() {
		preset.aspect_ratio = presetAspect();
		if (typeof Preview == 'undefined' || !Preview.all) return;
		for (let preview of Array.from(active_previews)) {
			if (!preview || !preview.canvas || !Preview.all.includes(preview)) {
				active_previews.delete(preview);
				continue;
			}
			try {
				preview.aspect_ratio = preset.aspect_ratio;
				preview.resize();
			} catch (err) {
				console.error(`[${PLUGIN_ID}] Failed to resize the preview`, err);
			}
		}
	}

	// MARK: Preview panel menu entry
	function buildFramingMenuItem() {
		let name;
		if (framing.enabled) {
			let [w, h] = framing.size;
			name = tr('first_person_camera.framing.menu', [w, h, ratioText(w, h)]);
		} else {
			name = tr('first_person_camera.framing.menu.off');
		}
		return {
			icon: 'aspect_ratio',
			name: name,
			description: tr('first_person_camera.framing.desc'),
			click() {
				openFramingDialog();
			}
		};
	}

	function patchAngleMenu() {
		if (typeof Preview == 'undefined' || !Preview.prototype) return false;
		let menu = Preview.prototype.menu;
		let structure = menu && menu.structure;
		if (!(structure instanceof Array)) return false;
		let item = structure.find(entry => entry && entry.id === 'angle');
		if (!item || typeof item.children != 'function') return false;
		if (item.children.__first_person_camera_patch) return true;

		let original = item.children;
		angle_menu_item = item;
		original_angle_menu_children = original;

		let patched = function (preview) {
			let children = original.call(this, preview);
			if (!(children instanceof Array)) return children;
			let entries = children.slice();
			if (entries.length && entries[entries.length - 1] !== '_') {
				entries.push('_');
			}
			entries.push(buildFramingMenuItem());
			return entries;
		};
		patched.__first_person_camera_patch = true;
		item.children = patched;
		return true;
	}

	function setupFallbackMenu() {
		// Only used if the preview menu could not be extended (future Blockbench versions).
		if (fallback_menu || typeof BarMenu == 'undefined') return;
		let action = new Action(`${PLUGIN_ID}_framing`, {
			name: 'first_person_camera.action.framing',
			description: 'first_person_camera.framing.desc',
			icon: 'aspect_ratio',
			category: 'view',
			click() {
				openFramingDialog();
			}
		});
		fallback_action = action;
		fallback_menu = new BarMenu(PLUGIN_ID, [action], {
			name: 'first_person_camera.menu.title',
			icon: 'videocam'
		});
		if (typeof MenuBar != 'undefined' && MenuBar.update) MenuBar.update();
	}

	// MARK: Framing dialog
	function openFramingDialog() {
		if (framing_dialog) {
			framing_dialog.hide();
			framing_dialog = null;
		}
		framing_dialog = new Dialog({
			id: `${PLUGIN_ID}_framing`,
			title: 'first_person_camera.dialog.title',
			width: 520,
			form: {
				info: {
					type: 'info',
					text: tr('first_person_camera.dialog.info')
				},
				enabled: {
					type: 'checkbox',
					label: 'first_person_camera.dialog.enabled',
					value: framing.enabled
				},
				preset: {
					type: 'inline_select',
					label: 'first_person_camera.dialog.ratio',
					value: ratioKeyFor(framing.size),
					options: {
						custom: 'first_person_camera.dialog.custom',
						'16_9': '16:9',
						'16_10': '16:10',
						'21_9': '21:9',
						'4_3': '4:3'
					}
				},
				width: {
					type: 'number',
					label: 'first_person_camera.dialog.width',
					value: framing.size[0],
					step: 1,
					min: 1
				},
				height: {
					type: 'number',
					label: 'first_person_camera.dialog.height',
					value: framing.size[1],
					step: 1,
					min: 1
				}
			},
			onFormChange(result) {
				let ratio_preset = RATIO_PRESETS[result.preset];
				if (!ratio_preset) return;
				let [w, h] = ratio_preset;
				let current = Number(result.width) / Number(result.height);
				if (!(Math.abs(current - w / h) < 0.0001)) {
					this.setFormValues({
						width: w * 120,
						height: h * 120
					}, false);
				}
			},
			onConfirm(result) {
				let w = Math.round(Number(result.width));
				let h = Math.round(Number(result.height));
				let ratio = w / h;
				if (!(w > 0 && h > 0 && isUsableRatio(ratio))) {
					Blockbench.showQuickMessage(tr('first_person_camera.message.invalid'), 2500);
					return;
				}
				framing.enabled = result.enabled !== false;
				framing.size = [w, h];
				saveFraming();
				applyFraming();
				Blockbench.showQuickMessage(framing.enabled
					? tr('first_person_camera.message.applied', [w, h, ratioText(w, h)])
					: tr('first_person_camera.message.disabled'),
					2500
				);
			}
		});
		framing_dialog.show();
	}

	// MARK: Plugin
	// Translations must be registered before Plugin.register() is called, because the
	// plugin metadata (title, description, about) is read once during registration.
	registerTranslations();

	Plugin.register(PLUGIN_ID, {
		title: tr('first_person_camera.title'),
		description: tr('first_person_camera.description'),
		author: 'NacalAlpha',
		icon: 'icon.png',
		about: tr('first_person_camera.about'),
		tags: ['Minecraft', 'Utility'],
		version: '1.0.0',
		min_version: '5.1.0',
		variant: 'both',
		creation_date: '2026-12-11',
		onload() {
			framing = loadFraming();
			preset.aspect_ratio = presetAspect();
			if (typeof DefaultCameraPresets != 'undefined') {
				// Remove leftovers of a previous instance (e.g. after a manual re-load).
				for (let index = DefaultCameraPresets.length - 1; index >= 0; index--) {
					let entry = DefaultCameraPresets[index];
					if (entry && entry.id === PRESET_ID) DefaultCameraPresets.splice(index, 1);
				}
				DefaultCameraPresets.push(preset);
			}
			patchLoadAnglePreset();
			if (!patchAngleMenu()) {
				setupFallbackMenu();
			}
		},
		onunload() {
			if (original_load_angle_preset && typeof Preview != 'undefined' && Preview.prototype) {
				Preview.prototype.loadAnglePreset = original_load_angle_preset;
				original_load_angle_preset = null;
			}
			if (angle_menu_item && original_angle_menu_children) {
				angle_menu_item.children = original_angle_menu_children;
				angle_menu_item = null;
				original_angle_menu_children = null;
			}
			if (typeof DefaultCameraPresets != 'undefined') {
				let index = DefaultCameraPresets.indexOf(preset);
				if (index >= 0) DefaultCameraPresets.splice(index, 1);
			}
			for (let preview of active_previews) {
				try {
					preview.aspect_ratio = undefined;
					preview.resize();
				} catch (err) {
					console.error(`[${PLUGIN_ID}] Failed to reset the preview`, err);
				}
			}
			active_previews.clear();
			if (framing_dialog) {
				framing_dialog.hide();
				framing_dialog = null;
			}
			let menu_changed = false;
			if (fallback_menu) {
				fallback_menu.delete();
				fallback_menu = null;
				menu_changed = true;
			}
			if (fallback_action) {
				fallback_action.delete();
				fallback_action = null;
				menu_changed = true;
			}
			if (menu_changed && typeof MenuBar != 'undefined' && MenuBar.update) {
				MenuBar.update();
			}
		}
	});
})();
