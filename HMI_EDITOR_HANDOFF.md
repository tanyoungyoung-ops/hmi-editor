# HMI Editor Handoff

更新时间：2026-06-15

## 2026-06-15 当前压缩摘要

继续做 HMI 编辑器主线，本地路径仍是 `/Users/tan/Documents/虚拟镜像制作/blocksuite-app`，常用文档是 `http://127.0.0.1:8788/?doc=61140fea-ccea-4be0-935a-409fab10bfa2`。当前主线仍主要改 `src/main.ts`；`src/builtin-components/`、`BUILTIN_COMPONENTS.md`、`src/builtin-components/registry.ts` 和多个 builtin 目录是另一条内置组件线的 dirty / untracked 工作，不要误删、回滚或混改。

最近完成的主线能力：

- 每个 App Content Page 独立记忆画布视图：新增 `pageViewStates`，保存每页 `canvasScale / canvasPanX / canvasPanY`；切换 Page 时先记住当前页，再恢复目标页，和 Figma 一样不同 Page 的视图互不影响；视图状态不进入撤销历史，但会随文档保存 / 加载。
- 左侧 System Shell / Overlay 资源支持二级展开：状态栏、底部 Dock、快捷控制面板的箭头可从 `›` 切换到 `⌄`，展开对应 Shell / Overlay Frame 内部元素列表；点击箭头只展开/收起，点击资源行仍进入编辑视图；点击二级元素会进入对应资源编辑视图并选中内部元素。
- 左侧目录视觉继续收敛：System Shell / Overlay 行尾备注已改成进入箭头；选中态保持唯一；新增 hover 状态；左侧内容 padding 改为左右 `10px`；资源 / Page 行视觉宽度 `218px`、高度 `24px`、圆角 `4px`，选中态和悬浮态都去掉描边。
- Frame 画板名称不随画布缩放改变视觉字号：标题 computed font-size 为 `11px`，通过 `--canvas-label-scale = 1 / canvasScale` 抵消画布缩放，标题到画板顶部的距离也保持屏幕像素级稳定。
- 前序能力仍保留：预览缩放 / 滚轮 / 触控板交互、选择闪烁修复、App Content Frame 默认 `1920 × 1080`、拖拽缩放时 inspector 几何字段实时更新、组件 resize 吸附 Frame 边缘、矩形工具、撤销/复制剪切粘贴、Page/Frame 目录排序、编组/解组等。

最近验证：

- `tsc --noEmit`：通过。
- `vite build`：通过；仍只有既有 Vite 大 chunk warning。
- 浏览器烟测：
  - 主页调到 `17%`、设置页调到 `29%` 后来回切换，各自恢复独立缩放和 pan。
  - Page / Overlay 行 computed style 为 `218px / 24px / 4px / 0px border`，左侧 padding 为 `10px`。
  - Frame label 在 `66%` 缩放下 computed font-size 为 `11px`，视觉高度稳定。
  - 快捷控制面板展开后显示内部元素；状态栏和底部 Dock 也可展开；点击快捷控制面板 / 状态栏二级元素后，父项和子项 active，右侧切到 `Selected component`，资源编辑层出现选中态。

当前工作树注意：

- 本轮和最近主线改动集中在 `src/main.ts` 与本 handoff 文件。
- 工作树中仍有另一条内置组件线改动：`BUILTIN_COMPONENTS.md`、`src/builtin-components/registry.ts`、`src/builtin-components/global-modal/`、`src/builtin-components/overlay-quick-panel/`、`src/builtin-components/primary-button/`、`src/builtin-components/setting-row/`、`src/builtin-components/status-pill/`、`src/builtin-components/system-bottom-dock/`、`src/builtin-components/system-status-bar/`。

建议下一步：

- 继续做 Shell / Overlay HTML 模板内部 `data-shell-item`、`data-quick-action`、`data-interaction-target` 的子节点级选择和交互绑定。
- 把快捷控制面板从“Overlay Frame 可编辑容器”继续补成完整控制中心：内部快捷项可选择、可绑定 `jumpFrame / openOverlay`，动画配置和预览 runtime 完整闭环。
- 做 Frame 级 System Shell 覆盖策略三态：显示、隐藏、透明状态栏；显示、隐藏底部 Dock。
- 后续稳定后再拆分 `src/main.ts`，优先拆 Preview、Inspector、System Shell、Overlay、Popup、Sidebar 模块。

## 当前项目

- 项目路径：`/Users/tan/Documents/虚拟镜像制作/blocksuite-app`
- 本地入口：`http://127.0.0.1:8788/`
- 当前常用文档：`http://127.0.0.1:8788/?doc=61140fea-ccea-4be0-935a-409fab10bfa2`
- 当前阶段：继续本地优先迭代 HMI 编辑器主线；GitHub 推送暂缓，除非需要在线协作或部署验证。
- 主线实现主要在 `src/main.ts`；`src/builtin-components/` 是独立内置组件线，除非接入最小接口，不要混改。

## 启动和验证

```bash
npm run start
```

如果当前 shell 找不到 `npm`，使用 Codex 本地运行时：

```bash
PATH=/Users/tan/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH ./node_modules/.bin/tsc --noEmit
PATH=/Users/tan/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH ./node_modules/.bin/vite build
```

最近验证：

- `tsc --noEmit`：通过。
- `vite build`：通过；仍有 Vite 大 chunk 提示，不阻塞。
- 浏览器验证：当前 doc 可打开；System Shell 状态栏和底部 Dock 可进入编辑态；预览中状态栏和 Dock 都叠加在 App Content Frame 上方。
- 最新浏览器验证：状态栏容器 `dragDown -> quick-controls` 配置可保存 / 刷新保留；预览中下拉状态栏会打开快捷控制面板，短点击不会误触发下拉；Shell 元素级 `click -> openOverlay` 已临时验证并恢复为无动作。

## 已完成的主线能力

### 三层左侧目录

- 左侧目录已升级为：
  - `System Shell`
  - `Overlay`
  - `App Content`
- `App Content` 保留 Pages / Frames / Components。
- `Overlay` 当前接入弹窗库入口。
- `System Shell` 当前接入状态栏、底部 Dock、全局返回、Home、快捷入口等资源行。

### 弹窗库 / Overlay

- 已有数据模型：
  - `PopupModule`
  - `PopupDefinition`
  - `OverlayResource`
- 弹窗库支持：
  - 模块分类。
  - 新增 / 编辑 / 删除弹窗。
  - 弹窗名称、标题、正文、主/次按钮、尺寸、检查状态、备注、`sourceImage`、`crop` 等字段。
- Frame / Page 可设置 `moduleId`。
- 选中 App Content Frame 时，右侧显示“当前模块弹窗”面板，支持搜索并展示名称、标题、按钮、检查状态。
- 分段选择器选项交互支持：
  - 跳转 Frame。
  - 打开弹窗。
- 弹窗预览使用内置 `global-modal`，通过 `builtinComponentDefinitions` 查找，不复制内置 HTML。

### System Shell 可编辑容器

- System Shell 已从普通配置升级为项目级可编辑容器。
- 新增核心数据模型：
  - `HmiShellFrame`
  - `HmiShellRole = 'statusBar' | 'bottomDock'`
  - `systemShell.shellFrames`
- 默认 Shell Frame：
  - 状态栏：`role: 'statusBar'`，默认内置组件 `system-status-bar`
  - 底部 Dock：`role: 'bottomDock'`，默认内置组件 `system-bottom-dock`
- 点击左侧 `System Shell -> 状态栏`：
  - 中间画布进入状态栏 Shell Frame 编辑视图。
  - 右侧 inspector 显示 Shell Frame 属性和 Status Data。
- 点击左侧 `System Shell -> 底部 Dock`：
  - 中间画布进入底部 Dock Shell Frame 编辑视图。
  - 右侧 inspector 显示 Shell Frame 属性。
- Shell Frame 能像 Frame 一样：
  - 选中。
  - 拖拽。
  - 缩放。
  - 编辑名称、尺寸、背景、显示/隐藏、内置模板 id。
- Shell 内部组件复用 `HmiComponentInstance`：
  - 可选中。
  - 可拖拽。
  - 可缩放。
  - 可编辑 HTML / 文本属性。
  - 可从组件库插入内置 HTML、自定义 HTML、文本、分段控件。
- Shell 内部组件支持 `interaction`：
  - `jumpFrame`
  - `openOverlay`
- Shell 内部组件 inspector 已有 `Shell Interaction` 面板。
- Shell Frame 支持容器级交互：
  - `HmiShellContainerTrigger = 'swipeDown' | 'dragDown'`
  - `HmiShellContainerInteraction`
  - 当前状态栏默认：启用 `dragDown -> openOverlay quick-controls`，阈值 `48`。
- 状态栏容器交互和内部元素点击交互可同时存在：
  - 容器级：从状态栏区域下拉 / 拖动超过阈值后打开 Overlay。
  - 元素级：点击 Shell 内部组件可打开 Overlay 或跳转 Frame。
  - 预览里拖动触发后会抑制 click，避免下拉和点击互相抢事件。
- 当前边界：Shell 元素级绑定已经到 `HmiComponentInstance` 级；模板 HTML 内部 `data-shell-item` / `data-interaction-target` 子节点级选择和绑定还没有完成。

### 预览合成

- App Content 是底层页面内容。
- System Shell 通过 `renderPreviewSystemShell(frame)` 叠加到当前 Frame 上方。
- 预览 DOM 中包含：
  - `.preview-shell-layer`
  - `.preview-shell-frame`
  - `.preview-shell-component`
  - `.preview-overlay-layer`
- 状态栏和底部 Dock 均作为 Shell Frame 覆盖层出现。
- Overlay / 弹窗层仍在更高层，关闭后留在当前 Frame。
- 预览新增 Overlay 模板渲染：
  - `renderPreviewOverlayLayer`
  - `renderPreviewOverlayTemplateBank`
  - `renderPreviewOverlayTemplate`
- 当前已内置一个快捷控制面板占位 Overlay：`quick-controls`，用于验证状态栏下拉打开控制中心。
- App Content Frame inspector 已有覆盖开关：
  - 状态栏：显示 / 隐藏
  - 底部 Dock：显示 / 隐藏
- 后续可继续扩展为：
  - 透明状态栏。
  - 按 Frame 控制 Dock / Shell 其他资源。

## 内置组件线当前状态

内置组件线已更新但不是主线本轮直接维护范围。当前工作树中可见这些已修改或未跟踪项：

- `BUILTIN_COMPONENTS.md`
- `src/builtin-components/registry.ts`
- `src/builtin-components/system-status-bar/`
- `src/builtin-components/system-bottom-dock/`
- `src/builtin-components/global-modal/`
- `src/builtin-components/overlay-quick-panel/`
- `src/builtin-components/primary-button/`
- `src/builtin-components/setting-row/`
- `src/builtin-components/status-pill/`

主线接入约定：

- 查找内置组件时优先使用 `builtinComponentDefinitions`。
- 不把状态栏 / Dock 当成普通 App Content htmlComponent 固定插入。
- 内置组件只是 Shell Frame 的默认模板，用户后续可以在 Shell Frame 内自由编辑。

## 最近浏览器验收记录

- 左侧层级列表顺序已修正：列表最上方对象对应画布最上层对象；拖拽列表排序后画布层级同步。
- 左侧目录行高已压缩：System Shell、Overlay、Frame / Layer 行视觉高度为 `24px`。
- 选中态已修正：普通点击会切换为单选；多选需要使用修饰键。
- 编组 / 解组已接入快捷键：
  - `Command+G`：编组。
  - `Command+Shift+G`：取消编组。
- 左侧 `System Shell -> 状态栏` 可点击。
- 状态栏编辑态中：
  - 有 Shell Frame。
  - 默认内部组件来自 `system-status-bar`。
  - 根节点可见 `data-shell-role="status-bar"`。
  - 状态数据可编辑：时间、网络、电量、主题、模块/模式文案。
  - Shell Frame inspector 有容器级交互配置：启用、触发方式、目标 Overlay、触发阈值。
  - 默认容器交互为 `dragDown -> quick-controls`，阈值 `48`。
- 左侧 `System Shell -> 底部 Dock` 可点击。
- Dock 编辑态中：
  - 有 Shell Frame。
  - 默认内部组件来自 `system-bottom-dock`。
  - 根节点可见 `data-shell-role="bottom-dock"`。
- 临时把 Dock 高度改为 `82`，刷新后仍保留；随后恢复为 `78`。
- 点中 Dock 内部模板组件后：
  - 右侧显示普通组件属性。
  - 有 HTML 源码编辑。
  - 有 Shell Interaction 面板。
- 临时把状态栏内部模板组件设为 `click -> openOverlay quick-controls`，预览短点击能打开快捷控制面板；验证后已恢复为 `none`。
- 打开预览后：
  - 活动预览屏幕有 `.preview-shell-layer`。
  - 同时有状态栏和 Dock 两个 `.preview-shell-frame`。
  - 状态栏内有 `data-shell-role="status-bar"`。
  - Dock 内有 `data-shell-role="bottom-dock"`。
  - Overlay / 弹窗层仍存在。
  - 从状态栏区域向下拖动超过阈值会打开 `quick-controls`。
  - 短点击状态栏不会误打开 Overlay。
- 选中 App Content Frame 后：
  - 右侧有状态栏开关。
  - 右侧有底部 Dock 开关。

## 当前工作树

当前主线改动集中在：

- `src/main.ts`

同时存在内置组件线的修改 / 未跟踪文件，属于另一条任务线，不要误删或回滚。

## 重要注意事项

- 不要随意删除 `node_modules`、`dist` 或 `data/collab-db.json`，除非明确要重装依赖或重置协作文档。
- 尽量不要重启 `8788` 服务，除非页面确实卡住或服务不可用。
- 继续保持主线和内置组件线分离：
  - 主线负责编辑器数据模型、Shell/Overlay/App Content 管理、预览合成。
  - 内置组件线负责 `src/builtin-components/` 模板和注册。
- 当前 `src/main.ts` 已明显变大，后续功能稳定后建议拆模块，但不要在正在实现功能时做大重构。

## 建议下一步

1. 完善 Shell 模板内部元素级交互：
   - 对 HTML 模板内部 `data-interaction-target` 进行子元素级识别和绑定。
   - 支持时间、网络、电量、车辆状态、蓝牙、定位等子元素分别绑定 `openOverlay` 或 `jumpFrame`。
   - 目前 Shell 组件级 interaction 已可用，但还不是模板内部 item 级。
2. 把 Overlay Resource 编辑器补齐：
   - `quick-controls`、Toast、通知、快捷控制面板都应能像 Shell Frame 一样成为可编辑 Overlay 容器。
   - 支持 Overlay 内容拖拽、缩放、子组件编辑和交互绑定。
3. 完善 Shell Frame 预览定位：
   - 状态栏支持 top / transparent。
   - Dock 支持 bottom / left / right / hidden。
   - Frame 级覆盖从 boolean 扩展成 show / hide / transparent。
4. 加强 Shell 编辑体验：
   - 左侧 System Shell 节点下展示 Shell 内部组件子层级。
   - 支持重命名 Shell 内组件。
   - 支持 Shell Frame 重置为内置模板但保留尺寸。
5. 继续 App Content 到 Overlay 的交互闭环：
   - 热区/按钮选择弹窗时继续默认按当前 Frame `moduleId` 过滤。
   - Shell / Dock / Frame 内组件的 `openOverlay` 行为统一走同一套预览 runtime。
6. 工程化：
   - 把 `src/main.ts` 中 Popup、System Shell、Preview、Inspector 拆成模块。
   - 给 `normalizeSavedDocument`、`renderPreviewSystemShell`、Shell Frame migration 补单元测试。
