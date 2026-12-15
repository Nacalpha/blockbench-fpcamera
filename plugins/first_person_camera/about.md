Adds a first person camera angle to the preview panel.

## Usage

- Open the preview panel menu (⋮) → Angle → **First person view**.
- The camera jumps to the configured player eye height (vanilla 1.62001 blocks) with the configured FOV (70 by default).
- The viewport is cropped to the game window aspect ratio and framed with a crop border.
- Use **First person view settings** (last entry of the angle submenu) to change:
  - framing (16:9 / 16:10 / 21:9 / 4:3 / custom),
  - eye height (vanilla 25.92 or the native Bedrock attachable preset 27.41, or a custom value; the input appears when the preset is "Custom"),
  - FOV (custom value, default 70),
  - horizontal / vertical camera offset (default 0, in model units, 16 = 1 block),
  - whether the crop frame is shown,
  - whether the orange first person view frustum is drawn in the scene.
- Pick any other angle preset to leave the cropped view.

## Notes

- This is only a camera preset: it does not move the model. Use it to inspect how a model looks from the in-game camera.
- Requires Blockbench 5.1+ (native `aspect_ratio` angle presets).
- The view frustum is a gizmo, so Blockbench hides it in screenshots and exports.
- Interface texts are available in English, Simplified Chinese and Traditional Chinese.

---

为预览面板添加一个一人称视角的相机角度。

## 使用

- 打开预览面板菜单（⋮）→ 角度 → **一人称位置**。
- 相机移动到设置的视线高度（原版 1.62001 格），并使用设置的垂直视野（默认 70°）。
- 预览画面按游戏窗口宽高比裁切，并显示裁切框。
- 角度子菜单最后一项「一人称视角设置」可以调整：
  - 画幅（16:9 / 16:10 / 21:9 / 4:3 / 自定义），
  - 视线高度（原版 25.92 或 Blockbench 原生附着物预设 27.41，也可以自定义；选「自定义」时才显示输入框），
  - FOV（自定义，默认 70），
  - 水平 / 竖直偏移（默认 0，模型单位，16 = 1 格），
  - 是否显示裁切框，
  - 是否在场景中画出橙色的一人称视野线框。
- 选择其他角度即可退出裁切视图。

## 说明

- 本插件只改变相机，不移动模型；用于检查模型在游戏相机视角下的样子。
- 需要 Blockbench 5.1 及以上版本（原生 `aspect_ratio` 角度预设）。
- 视线线框属于 gizmo，Blockbench 在截图与导出时会自动隐藏。
- 界面文本支持英文、简体中文、繁体中文。

## 致谢

- 灵感来自 Dofes 的「附着物预览（bedrock_attachable）」插件的一人称预览功能。
