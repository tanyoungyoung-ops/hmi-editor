# 内置组件制作与接入流程

这个目录机制用于把稳定控件固化到编辑器里。内置组件会默认出现在右侧组件库，不依赖用户手动导入，也不会被普通用户误删。

## 设计师给 Codex 的资料

每次新增一个内置组件，给我这些信息即可：

```text
HTML 文件路径：/Users/tan/Downloads/控件-按钮.html
组件名称：主按钮
默认尺寸：160 x 56
分类：基础控件
备注：需要保留点击态动画
```

如果你只给 HTML 文件，我会先按组件实际尺寸测量；如果测量不稳定，再按你补充的默认尺寸接入。

## HTML 控件要求

组件最外层必须能适应编辑器容器尺寸：

```css
.my-control {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
}
```

推荐结构：

```html
<div class="my-control">
  ...
</div>

<style>
  .my-control {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
  }
</style>

<script>
  // 控件自己的点击、切换、动画逻辑
</script>
```

避免在控件 HTML 里写全局污染样式，例如：

```css
* {
  margin: 0 !important;
}
```

如果确实需要重置样式，请限定到组件根节点下面：

```css
.my-control * {
  box-sizing: border-box;
}
```

## 工程目录规范

每个内置组件放在独立目录：

```text
src/builtin-components/
  segmented-control/
    component.html
    manifest.json
  button/
    component.html
    manifest.json
```

`component.html` 保存组件的完整 HTML/CSS/JS。

`manifest.json` 描述组件如何出现在组件库：

```json
{
  "id": "button",
  "name": "主按钮",
  "category": "基础控件",
  "kind": "htmlComponent",
  "width": 160,
  "height": 56,
  "badge": "内置",
  "description": "车机 HMI 常用按钮"
}
```

字段说明：

- `id`：组件唯一标识，英文小写，使用短横线。
- `name`：组件库显示名称。
- `category`：组件分类，例如基础控件、选择控件、输入控件、弹窗。
- `kind`：普通 HTML 控件用 `htmlComponent`；需要专属属性面板的高级控件再单独扩展。
- `width` / `height`：插入画布时的默认尺寸。
- `badge`：组件库右上角标签，通常是 `内置`。
- `description`：给工程维护看的说明。

## 当前已接入的内置组件

- `segmented-control`：分段选择器，路径 `src/builtin-components/segmented-control/`
- `status-pill`：状态标签，路径 `src/builtin-components/status-pill/`
- `setting-row`：设置开关行，路径 `src/builtin-components/setting-row/`
- `primary-button`：主按钮，路径 `src/builtin-components/primary-button/`
- `system-status-bar`：状态栏，路径 `src/builtin-components/system-status-bar/`
- `system-bottom-dock`：底部 Dock，路径 `src/builtin-components/system-bottom-dock/`
- `global-modal`：全局弹窗，路径 `src/builtin-components/global-modal/`
- `overlay-quick-panel`：快捷控制面板，路径 `src/builtin-components/overlay-quick-panel/`

## 后续扩展规则

第一阶段先把组件作为 `htmlComponent` 内置进组件库，保证可插入、可拖动、可缩放、可预览交互。

当某个控件需要专属属性面板，例如开关状态、滑杆数值、弹窗显示状态，再升级为专属 `kind`，由 Codex 补渲染函数和属性面板配置。
