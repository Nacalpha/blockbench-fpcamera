Adds a first person camera angle to the preview panel.

## Usage

- Preview panel menu (⋮) → Angle → **First person view**.
- The camera moves to the configured eye height (default: the native Bedrock attachable preset 27.41) with the configured FOV (70 by default).
- The preview is cropped to the game window aspect ratio and gets a crop border.
- The last entry of the angle submenu, **First person view settings**, has:
  - framing (16:9 / 16:10 / 21:9 / 4:3 / custom),
  - eye height (default: the native Bedrock attachable preset 27.41; 25.92 is the vanilla eye height; or a custom value; the input box shows up when you pick "Custom"),
  - FOV (default 70),
  - horizontal / vertical offset (default 0, model units, 16 = 1 block),
  - whether the crop frame is shown,
  - whether the orange view frustum is drawn in the scene.
- Any other angle preset leaves the cropped view.

## Notes

- Only the camera moves. The model stays where it is.
- Needs Blockbench 5.1+ (native `aspect_ratio` angle presets).
- The view frustum is a gizmo, so Blockbench hides it in screenshots and exports.
- Interface text comes in English, Simplified Chinese and Traditional Chinese.

---

给预览面板加一个一人称视角的相机角度。

## 使用

- 预览面板菜单（⋮）→ 角度 → **一人称位置**。
- 相机移到设置的视线高度（默认是 Blockbench 附着物预设 27.41），FOV 默认 70°，可以改。
- 预览按游戏窗口宽高比裁切，带裁切框。
- 角度子菜单最后一项 **一人称视角设置**：
  - 画幅（16:9 / 16:10 / 21:9 / 4:3 / 自定义）
  - 视线高度（默认 Blockbench 附着物预设 27.41；25.92 是原版视线高度；也可以自定义，选「自定义」才显示输入框）
  - FOV（默认 70）
  - 水平 / 竖直偏移（默认 0，模型单位，16 = 1 格）
  - 显示裁切框
  - 显示视线线框
- 选别的角度就退出裁切视图。

## 说明

- 只动相机，不动模型。
- 需要 Blockbench 5.1+（原生 `aspect_ratio` 角度预设）。
- 视线线框是 gizmo，截图和导出时 Blockbench 会隐藏它。
- 界面文本有英文、简体中文、繁体中文。

## 致谢

- 灵感来自 Dofes 的「附着物预览（bedrock_attachable）」插件的一人称预览。
