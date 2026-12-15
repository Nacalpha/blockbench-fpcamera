/**
 * 第一人称摄像机视角 / First Person Camera View
 * A Blockbench plugin that adds a one-click first person camera angle.
 *
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 NacalAlpha
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * This file is an independent implementation; see the NOTICE file for
 * third-party credits. No source code from other projects is included.
 *
 * Feature:
 * - Adds "First person view" to the camera angle submenu of the preview panel
 *   (Preview menu > Angle).
 * - Places the camera at the configured player eye height (vanilla: 1.62001 blocks)
 *   looking straight ahead, with the configured vertical FOV (vanilla: 70).
 * - Crops the viewport to the configured game window aspect ratio and shows the
 *   crop frame (this uses the native "aspect_ratio" angle preset support that
 *   Blockbench added in 5.1).
 * - Optionally draws an orange view frustum at the eye point, so the first person
 *   camera position and the cropped screen range are visible from any angle
 *   (same idea as the eye marker of the bedrock_attachable plugin).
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

	// Vanilla player eye height in Blockbench units (1.62001 blocks * 16 units).
	const VANILLA_EYE_HEIGHT = 25.92;
	// The camera height that Blockbench's native Bedrock attachable preset uses
	// (js/formats/bedrock/attachable_preview.js, "attachable_first" preset).
	const ATTACHABLE_EYE_HEIGHT = 27.41;
	// Vanilla vertical field of view of the game camera.
	const VANILLA_FOV = 70;
	// Distance of the view frustum rectangle from the eye, in model units.
	const FRUSTUM_DISTANCE = 12;

	const MIN_RATIO = 0.2;
	const MAX_RATIO = 6;
	const MIN_FOV = 10;
	const MAX_FOV = 170;
	const MIN_EYE_HEIGHT = 0.1;
	const MAX_EYE_HEIGHT = 512;
	const MIN_OFFSET = -512;
	const MAX_OFFSET = 512;
	const DEFAULT_SIZE = [1920, 1080];
	const RATIO_PRESETS = {
		'16_9': [16, 9],
		'16_10': [16, 10],
		'21_9': [21, 9],
		'4_3': [4, 3]
	};
	const EYE_HEIGHT_PRESETS = {
		attachable: ATTACHABLE_EYE_HEIGHT,
		vanilla: VANILLA_EYE_HEIGHT
	};

	// MARK: Translations
	// Registered through Language.addTranslations() and resolved by tl(), so every
	// label follows the Blockbench interface language.
	const ABOUT_EN = [
		'Adds a first person camera angle to the preview panel.',
		'',
		'## Usage',
		'- Preview panel menu (⋮) → Angle → **First person view**.',
		'- The camera moves to the configured eye height (default: the native attachable preset 27.41) with the configured FOV (70 by default).',
		'- The preview is cropped to the game window aspect ratio and gets a crop border.',
		'- The last entry of the angle submenu, **First person view settings**, has the framing, eye height (default: native attachable preset 27.41; vanilla 25.92 is also available), FOV, horizontal / vertical offset, crop frame and orange view frustum.',
		'- Any other angle preset leaves the cropped view.',
		'',
		'## Notes',
		'- Only the camera moves. The model stays where it is.',
		'- Needs Blockbench 5.1+ (native `aspect_ratio` angle presets).',
		'',
		'## Credits',
		'- Inspired by the first person preview in Dofes\' "bedrock_attachable" plugin.'
	].join('\n');
	const ABOUT_ZH = [
		'给预览面板加一个一人称视角的相机角度。',
		'',
		'## 使用',
		'- 预览面板菜单（⋮）→ 角度 → **一人称位置**。',
		'- 相机移到设置的视线高度（默认是 Blockbench 附着物预设 27.41），FOV 默认 70°，可以改。',
		'- 预览按游戏窗口宽高比裁切，带裁切框。',
		'- 角度子菜单最后一项 **一人称视角设置**：画幅、视线高度（默认 Blockbench 附着物预设 27.41，也有原版 25.92）、FOV、水平 / 竖直偏移、裁切框、橙色视线线框都在这里。',
		'- 选别的角度就退出裁切视图。',
		'',
		'## 说明',
		'- 只动相机，不动模型，用来看模型在游戏相机里的样子。',
		'- 需要 Blockbench 5.1+（原生 `aspect_ratio` 角度预设）。',
		'',
		'## 致谢',
		'- 灵感来自 Dofes 的「附着物预览（bedrock_attachable）」插件的一人称预览。'
	].join('\n');

	const STRINGS = {
		en: {
			'first_person_camera.title': 'First Person Camera View',
			'first_person_camera.description': 'Moves the preview camera to the player eye position and crops the preview to the game window aspect ratio.',
			'first_person_camera.preset': 'First person view',
			'first_person_camera.settings.action': 'First person view settings',
			'first_person_camera.settings.summary': 'Framing %0 × %1 (%2) · Eye height %3 · FOV %4',
			'first_person_camera.settings.offset_summary': ' · Offset %0 / %1',
			'first_person_camera.settings.desc': 'Framing, eye height, FOV and view frustum of the first person view',
			'first_person_camera.menu.title': 'First person',
			'first_person_camera.dialog.title': 'First person view settings',
			'first_person_camera.dialog.info': 'The crop frame mimics the game window: the preview is cropped to this aspect ratio. "Show view frustum" draws the orange view volume in the scene. Eye height and offsets use model units (16 = 1 block).',
			'first_person_camera.dialog.eye_preset': 'Eye height presets',
			'first_person_camera.dialog.eye_height': 'Eye height',
			'first_person_camera.dialog.eye.vanilla': 'Eye height (25.92)',
			'first_person_camera.dialog.eye.attachable': 'Attachable preset (27.41)',
			'first_person_camera.dialog.eye.custom': 'Custom',
			'first_person_camera.dialog.fov': 'FOV (default 70)',
			'first_person_camera.dialog.offset': 'Horizontal / vertical offset',
			'first_person_camera.dialog.enabled': 'Show crop frame',
			'first_person_camera.dialog.ratio': 'Crop ratio',
			'first_person_camera.dialog.custom': 'Custom',
			'first_person_camera.dialog.size': 'Width × Height',
			'first_person_camera.dialog.wireframe': 'Show view frustum',
			'first_person_camera.message.invalid': 'Invalid settings',
			'first_person_camera.message.applied': 'Framing %0 × %1 (%2), eye height %3, FOV %4',
			'first_person_camera.message.crop_disabled': 'Crop frame disabled',
			'first_person_camera.about': ABOUT_EN
		},
		zh: {
			'first_person_camera.title': '第一人称摄像机视角',
			'first_person_camera.description': '把预览相机移到一人称视线原点，按游戏窗口画幅裁切预览',
			'first_person_camera.preset': '一人称位置',
			'first_person_camera.settings.action': '一人称视角设置',
			'first_person_camera.settings.summary': '画幅 %0 × %1（%2）· 视线高度 %3 · FOV %4',
			'first_person_camera.settings.offset_summary': ' · 偏移 %0 / %1',
			'first_person_camera.settings.desc': '设置一人称视角的画幅、视线高度、FOV 与视线线框',
			'first_person_camera.menu.title': '第一人称',
			'first_person_camera.dialog.title': '一人称视角设置',
			'first_person_camera.dialog.info': '裁切框模拟游戏窗口：按这里的宽高比裁切一人称视角的预览画面。勾选「显示视线线框」后，场景里会画出橙色的视野范围。视线高度和偏移的单位是模型单位，16 = 1 格。',
			'first_person_camera.dialog.eye_preset': '视线高度预设',
			'first_person_camera.dialog.eye_height': '视线高度',
			'first_person_camera.dialog.eye.vanilla': '视线高度（25.92）',
			'first_person_camera.dialog.eye.attachable': '附着物预设（27.41）',
			'first_person_camera.dialog.eye.custom': '自定义',
			'first_person_camera.dialog.fov': 'FOV（默认 70）',
			'first_person_camera.dialog.offset': '水平 / 竖直偏移',
			'first_person_camera.dialog.enabled': '显示裁切框',
			'first_person_camera.dialog.ratio': '裁切比例',
			'first_person_camera.dialog.custom': '自定义',
			'first_person_camera.dialog.size': '宽 × 高',
			'first_person_camera.dialog.wireframe': '显示视线线框',
			'first_person_camera.message.invalid': '设置数值不合理',
			'first_person_camera.message.applied': '画幅 %0 × %1（%2），视线高度 %3，FOV %4',
			'first_person_camera.message.crop_disabled': '裁切框已关闭',
			'first_person_camera.about': ABOUT_ZH
		},
		zh_tw: {
			'first_person_camera.title': '第一人稱攝影機視角',
			'first_person_camera.description': '把預覽相機移到一人稱視線原點，並依遊戲視窗畫幅裁切預覽',
			'first_person_camera.preset': '一人稱位置',
			'first_person_camera.settings.action': '一人稱視角設定',
			'first_person_camera.settings.summary': '畫幅 %0 × %1（%2）· 視線高度 %3 · FOV %4',
			'first_person_camera.settings.offset_summary': ' · 偏移 %0 / %1',
			'first_person_camera.settings.desc': '設定一人稱視角的畫幅、視線高度、FOV 與視線線框',
			'first_person_camera.menu.title': '第一人稱',
			'first_person_camera.dialog.title': '一人稱視角設定',
			'first_person_camera.dialog.info': '裁切框模擬遊戲視窗：依這裡的寬高比裁切一人稱視角的預覽畫面。勾選「顯示視線線框」後，場景裡會畫出橙色的視野範圍。視線高度與偏移的單位是模型單位，16 = 1 格。',
			'first_person_camera.dialog.eye_preset': '視線高度預設',
			'first_person_camera.dialog.eye_height': '視線高度',
			'first_person_camera.dialog.eye.vanilla': '視線高度（25.92）',
			'first_person_camera.dialog.eye.attachable': '附著物預設（27.41）',
			'first_person_camera.dialog.eye.custom': '自訂',
			'first_person_camera.dialog.fov': 'FOV（預設 70）',
			'first_person_camera.dialog.offset': '水平 / 垂直偏移',
			'first_person_camera.dialog.enabled': '顯示裁切框',
			'first_person_camera.dialog.ratio': '裁切比例',
			'first_person_camera.dialog.custom': '自訂',
			'first_person_camera.dialog.size': '寬 × 高',
			'first_person_camera.dialog.wireframe': '顯示視線線框',
			'first_person_camera.message.invalid': '設定數值不合理',
			'first_person_camera.message.applied': '畫幅 %0 × %1（%2），視線高度 %3，FOV %4',
			'first_person_camera.message.crop_disabled': '裁切框已關閉',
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

	// MARK: Settings state
	let framing = loadSettings();
	// Previews that currently use the first person preset.
	const active_previews = new Set();
	let view_marker = null;
	let settings_dialog = null;
	let fallback_menu = null;
	let fallback_action = null;
	let original_load_angle_preset = null;
	let angle_menu_item = null;
	let original_angle_menu_children = null;
	let event_listeners = [];

	function isUsableRatio(ratio) {
		return typeof ratio == 'number' && isFinite(ratio) && ratio > MIN_RATIO && ratio < MAX_RATIO;
	}
	function isUsableFov(fov) {
		return typeof fov == 'number' && isFinite(fov) && fov >= MIN_FOV && fov <= MAX_FOV;
	}
	function isUsableEyeHeight(height) {
		return typeof height == 'number' && isFinite(height) && height > MIN_EYE_HEIGHT && height <= MAX_EYE_HEIGHT;
	}
	function isUsableOffset(offset) {
		return typeof offset == 'number' && isFinite(offset) && offset >= MIN_OFFSET && offset <= MAX_OFFSET;
	}
	function roundTo(value, decimals) {
		let factor = Math.pow(10, decimals);
		return Math.round(value * factor) / factor;
	}
	function formatNumber(value) {
		return String(roundTo(value, 2));
	}
	function loadSettings() {
		let settings = {
			enabled: true,
			size: DEFAULT_SIZE.slice(),
			eye_height: ATTACHABLE_EYE_HEIGHT,
			fov: VANILLA_FOV,
			offset_h: 0,
			offset_v: 0,
			wireframe: false
		};
		try {
			let raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
			if (raw && typeof raw == 'object') {
				if (raw.size instanceof Array && raw.size.length >= 2) {
					let w = Number(raw.size[0]);
					let h = Number(raw.size[1]);
					if (w > 0 && h > 0 && isUsableRatio(w / h)) settings.size = [w, h];
				}
				if (raw.enabled === false) settings.enabled = false;
				if (isUsableEyeHeight(Number(raw.eye_height))) settings.eye_height = Number(raw.eye_height);
				if (isUsableFov(Number(raw.fov))) settings.fov = Number(raw.fov);
				if (isUsableOffset(Number(raw.offset_h))) settings.offset_h = Number(raw.offset_h);
				if (isUsableOffset(Number(raw.offset_v))) settings.offset_v = Number(raw.offset_v);
				if (raw.wireframe === true) settings.wireframe = true;
			}
		} catch (err) {
			// Ignore broken storage, keep the defaults.
		}
		return settings;
	}
	function saveSettings() {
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
	function eyePresetKeyFor(height) {
		for (let key in EYE_HEIGHT_PRESETS) {
			if (Math.abs(height - EYE_HEIGHT_PRESETS[key]) < 0.005) return key;
		}
		return 'custom';
	}

	// MARK: Camera preset
	// World position of the eye. The horizontal / vertical offsets shift the camera
	// in the X / Y direction while the view direction stays +Z.
	function cameraEye() {
		return [framing.offset_h, framing.eye_height + framing.offset_v, 0];
	}
	function cameraTarget() {
		let eye = cameraEye();
		return [eye[0], eye[1], 32];
	}

	const preset = {
		id: PRESET_ID,
		// A translation key: the preview menu passes preset names through tl().
		name: 'first_person_camera.preset',
		condition: () => true,
		position: cameraEye(),
		target: cameraTarget(),
		projection: 'perspective',
		fov: framing.fov,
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
				// Keep the live preset in sync even if the settings changed without a reload.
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

	function applySettings() {
		preset.position = cameraEye();
		preset.target = cameraTarget();
		preset.fov = framing.fov;
		preset.aspect_ratio = presetAspect();
		refreshViewMarker();
		if (typeof Preview == 'undefined' || !Preview.all) return;
		for (let preview of Array.from(active_previews)) {
			if (!preview || !preview.canvas || !Preview.all.includes(preview)) {
				active_previews.delete(preview);
				continue;
			}
			try {
				// Re-apply the preset so eye height, FOV and the crop update live.
				preview.loadAnglePreset(preset);
			} catch (err) {
				console.error(`[${PLUGIN_ID}] Failed to update the first person view`, err);
			}
		}
	}

	// MARK: View frustum marker
	function shouldShowMarker() {
		if (!framing.wireframe) return false;
		if (typeof Modes != 'undefined' && Modes.display) return false;
		return typeof Project != 'undefined' && !!Project;
	}
	function updateMarkerVisibility() {
		if (!view_marker) return;
		if (!view_marker.parent && typeof Canvas != 'undefined' && Canvas.scene) {
			Canvas.scene.add(view_marker);
		}
		view_marker.visible = shouldShowMarker();
	}
	function disposeViewMarker() {
		if (!view_marker) return;
		if (view_marker.parent) view_marker.parent.remove(view_marker);
		if (typeof Canvas != 'undefined' && Canvas.gizmos instanceof Array) {
			let index = Canvas.gizmos.indexOf(view_marker);
			if (index >= 0) Canvas.gizmos.splice(index, 1);
		}
		if (view_marker.geometry) view_marker.geometry.dispose();
		if (view_marker.material) view_marker.material.dispose();
		view_marker = null;
	}
	function refreshViewMarker() {
		if (!framing.wireframe) {
			disposeViewMarker();
			return;
		}
		if (typeof THREE == 'undefined' || typeof Canvas == 'undefined' || !Canvas.scene) return;
		disposeViewMarker();

		let eye = cameraEye();
		let aspect = aspectValue();
		let half_height = Math.tan(Math.PI / 180 * framing.fov / 2) * FRUSTUM_DISTANCE;
		let half_width = half_height * aspect;
		let corners = [
			[eye[0] - half_width, eye[1] + half_height, eye[2] + FRUSTUM_DISTANCE],
			[eye[0] + half_width, eye[1] + half_height, eye[2] + FRUSTUM_DISTANCE],
			[eye[0] + half_width, eye[1] - half_height, eye[2] + FRUSTUM_DISTANCE],
			[eye[0] - half_width, eye[1] - half_height, eye[2] + FRUSTUM_DISTANCE]
		];
		let positions = [];
		function line(a, b) {
			positions.push(a[0], a[1], a[2], b[0], b[1], b[2]);
		}
		for (let corner of corners) line(eye, corner);
		for (let i = 0; i < 4; i++) line(corners[i], corners[(i + 1) % 4]);
		// Small cross at the eye, so the camera position can be seen from any angle.
		let cross = 1.5;
		line([eye[0] - cross, eye[1], eye[2]], [eye[0] + cross, eye[1], eye[2]]);
		line([eye[0], eye[1] - cross, eye[2]], [eye[0], eye[1] + cross, eye[2]]);
		// Same cross at the center of the far rectangle. In the first person view it
		// lands in the middle of the frame.
		let center = [eye[0], eye[1], eye[2] + FRUSTUM_DISTANCE];
		line([center[0] - cross, center[1], center[2]], [center[0] + cross, center[1], center[2]]);
		line([center[0], center[1] - cross, center[2]], [center[0], center[1] + cross, center[2]]);

		let geometry = new THREE.BufferGeometry();
		geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
		let material = new THREE.LineBasicMaterial({
			color: 0xff9933,
			transparent: true,
			opacity: 0.85,
			depthWrite: false
		});
		let marker = new THREE.LineSegments(geometry, material);
		marker.name = 'first_person_camera_frustum';
		marker.no_export = true;
		marker.renderOrder = 40;
		Canvas.scene.add(marker);
		if (Canvas.gizmos instanceof Array) Canvas.gizmos.push(marker);
		view_marker = marker;
		updateMarkerVisibility();
	}

	// MARK: Preview panel menu entry
	function buildSettingsMenuItem() {
		let description = tr('first_person_camera.settings.summary', [
			framing.size[0],
			framing.size[1],
			ratioText(framing.size[0], framing.size[1]),
			formatNumber(framing.eye_height),
			formatNumber(framing.fov)
		]);
		if (framing.offset_h || framing.offset_v) {
			description += tr('first_person_camera.settings.offset_summary', [
				formatNumber(framing.offset_h),
				formatNumber(framing.offset_v)
			]);
		}
		return {
			icon: 'tune',
			name: tr('first_person_camera.settings.action'),
			description: description,
			click() {
				openSettingsDialog();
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
			entries.push(buildSettingsMenuItem());
			return entries;
		};
		patched.__first_person_camera_patch = true;
		item.children = patched;
		return true;
	}

	function setupFallbackMenu() {
		// Only used if the preview menu could not be extended (future Blockbench versions).
		if (fallback_menu || typeof BarMenu == 'undefined') return;
		let action = new Action(`${PLUGIN_ID}_settings`, {
			name: 'first_person_camera.settings.action',
			description: 'first_person_camera.settings.desc',
			icon: 'tune',
			category: 'view',
			click() {
				openSettingsDialog();
			}
		});
		fallback_action = action;
		fallback_menu = new BarMenu(PLUGIN_ID, [action], {
			name: 'first_person_camera.menu.title',
			icon: 'videocam'
		});
		if (typeof MenuBar != 'undefined' && MenuBar.update) MenuBar.update();
	}

	// MARK: Settings dialog
	function openSettingsDialog() {
		if (settings_dialog) {
			settings_dialog.hide();
			settings_dialog = null;
		}
		let last_eye_preset = eyePresetKeyFor(framing.eye_height);

		settings_dialog = new Dialog({
			id: `${PLUGIN_ID}_settings`,
			title: 'first_person_camera.dialog.title',
			width: 640,
			form: {
				info: {
					type: 'info',
					text: tr('first_person_camera.dialog.info')
				},
				eye_preset: {
					type: 'inline_select',
					label: 'first_person_camera.dialog.eye_preset',
					value: last_eye_preset,
					options: {
						attachable: 'first_person_camera.dialog.eye.attachable',
						vanilla: 'first_person_camera.dialog.eye.vanilla',
						custom: 'first_person_camera.dialog.eye.custom'
					}
				},
				eye_height: {
					type: 'number',
					label: 'first_person_camera.dialog.eye_height',
					value: roundTo(framing.eye_height, 2),
					step: 0.01,
					min: MIN_EYE_HEIGHT,
					max: MAX_EYE_HEIGHT,
					condition: result => result.eye_preset == 'custom'
				},
				fov: {
					type: 'number',
					label: 'first_person_camera.dialog.fov',
					value: framing.fov,
					step: 1,
					min: MIN_FOV,
					max: MAX_FOV
				},
				offset: {
					type: 'vector',
					label: 'first_person_camera.dialog.offset',
					dimensions: 2,
					value: [roundTo(framing.offset_h, 2), roundTo(framing.offset_v, 2)],
					step: 0.01,
					min: MIN_OFFSET,
					max: MAX_OFFSET
				},
				preset: {
					type: 'inline_select',
					label: 'first_person_camera.dialog.ratio',
					value: ratioKeyFor(framing.size),
					options: {
						'16_9': '16:9',
						'16_10': '16:10',
						'21_9': '21:9',
						'4_3': '4:3',
						custom: 'first_person_camera.dialog.custom'
					}
				},
				size: {
					type: 'vector',
					label: 'first_person_camera.dialog.size',
					dimensions: 2,
					value: framing.size.slice(),
					step: 1,
					min: 1,
					condition: result => result.preset == 'custom'
				},
				enabled: {
					type: 'checkbox',
					label: 'first_person_camera.dialog.enabled',
					value: framing.enabled
				},
				wireframe: {
					type: 'checkbox',
					label: 'first_person_camera.dialog.wireframe',
					value: framing.wireframe
				}
			},
			onFormChange(result) {
				// Eye height presets fill the (hidden) number field.
				if (result.eye_preset !== last_eye_preset) {
					last_eye_preset = result.eye_preset;
					let target = EYE_HEIGHT_PRESETS[last_eye_preset];
					if (target != null) {
						this.setFormValues({ eye_height: target }, false);
					}
				}

				// Common ratio presets fill the (hidden) width/height fields.
				let ratio_preset = RATIO_PRESETS[result.preset];
				if (!ratio_preset) return;
				let [w, h] = ratio_preset;
				let size = result.size || [0, 0];
				let current = Number(size[0]) / Number(size[1]);
				if (!(Math.abs(current - w / h) < 0.0001)) {
					this.setFormValues({ size: [w * 120, h * 120] }, false);
				}
			},
			onConfirm(result) {
				let size = result.size || [0, 0];
				let w = Math.round(Number(size[0]));
				let h = Math.round(Number(size[1]));
				let ratio = w / h;
				let eye_height = Number(result.eye_height);
				let fov = Number(result.fov);
				let offset = result.offset || [0, 0];
				let offset_h = Number(offset[0]);
				let offset_v = Number(offset[1]);
				if (!(w > 0 && h > 0 && isUsableRatio(ratio))) {
					Blockbench.showQuickMessage(tr('first_person_camera.message.invalid'), 2500);
					return;
				}
				if (!isUsableEyeHeight(eye_height)) {
					Blockbench.showQuickMessage(tr('first_person_camera.message.invalid'), 2500);
					return;
				}
				if (!isUsableFov(fov)) {
					Blockbench.showQuickMessage(tr('first_person_camera.message.invalid'), 2500);
					return;
				}
				if (!isUsableOffset(offset_h) || !isUsableOffset(offset_v)) {
					Blockbench.showQuickMessage(tr('first_person_camera.message.invalid'), 2500);
					return;
				}
				framing.enabled = result.enabled !== false;
				framing.size = [w, h];
				framing.eye_height = roundTo(eye_height, 2);
				framing.fov = roundTo(fov, 2);
				framing.offset_h = roundTo(offset_h, 2);
				framing.offset_v = roundTo(offset_v, 2);
				framing.wireframe = result.wireframe === true;
				saveSettings();
				applySettings();
				Blockbench.showQuickMessage(framing.enabled
					? tr('first_person_camera.message.applied', [w, h, ratioText(w, h), formatNumber(framing.eye_height), formatNumber(framing.fov)])
					: tr('first_person_camera.message.crop_disabled'),
					2500
				);
			}
		});
		settings_dialog.show();
		// Blockbench underestimates the width of CJK labels when it measures the label
		// column, which makes Chinese labels wrap. Give a narrow column a little room.
		if (settings_dialog.form && settings_dialog.form.node) {
			let label_width = parseFloat(settings_dialog.form.node.style.getPropertyValue('--max_label_width')) || 0;
			if (label_width > 0 && label_width < 140) {
				settings_dialog.form.node.style.setProperty('--max_label_width', '140px');
			}
		}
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
		version: '1.1.0',
		min_version: '5.1.0',
		variant: 'both',
		creation_date: '2026-12-11',
		onload() {
			framing = loadSettings();
			preset.position = cameraEye();
			preset.target = cameraTarget();
			preset.fov = framing.fov;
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
			refreshViewMarker();
			if (typeof Blockbench != 'undefined' && Blockbench.on) {
				event_listeners.push(
					Blockbench.on('select_project close_project select_mode', updateMarkerVisibility)
				);
			}
		},
		onunload() {
			for (let listener of event_listeners) {
				try {
					listener.delete();
				} catch (err) {
					console.error(err);
				}
			}
			event_listeners = [];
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
			disposeViewMarker();
			for (let preview of active_previews) {
				try {
					preview.aspect_ratio = undefined;
					preview.resize();
				} catch (err) {
					console.error(`[${PLUGIN_ID}] Failed to reset the preview`, err);
				}
			}
			active_previews.clear();
			if (settings_dialog) {
				settings_dialog.hide();
				settings_dialog = null;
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
