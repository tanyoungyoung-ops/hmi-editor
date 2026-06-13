# HMI Editor Handoff

更新时间：2026-06-13

## 当前项目

- 项目路径：`/Users/tan/Documents/虚拟镜像制作/blocksuite-app`
- 本地入口：`http://127.0.0.1:8788/`
- 当前常用文档：`http://127.0.0.1:8788/?doc=61140fea-ccea-4be0-935a-409fab10bfa2`
- 当前阶段：先在本机迭代编辑器体验，需要多人在线或部署验证时再推 GitHub。

## 启动方式

普通终端：

```bash
npm run start
```

如果当前 shell 找不到 `npm`，可使用 Codex 本地运行时里的 Node 配合项目依赖：

```bash
PATH=/Users/tan/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH ./node_modules/.bin/tsc --noEmit
PATH=/Users/tan/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH ./node_modules/.bin/vite build
```

## 最近验证

- `tsc --noEmit`：通过。
- `vite build`：通过，有 Vite 大 chunk 提醒，但不阻塞。
- 浏览器验证：
  - 按 `T` 后进入文本工具状态，画布鼠标为 crosshair。
  - 按 `ESC` 后退出文本工具状态。
  - 点击画布空白会创建文本并进入输入状态。
  - 新文本默认 `自动宽度`，右侧属性面板有 `自动宽度 / 自动高度 / 固定宽高` 三种模式。

## 已完成的重点功能

- 左侧 Pages / Frames 列表，支持新增、重命名、右键删除 Page。
- 中间画布支持缩放、平移、Frame、新增组件、选择、拖动、缩放。
- Frame 默认白底，去掉投影和背景网格；未选中对象时右侧可调画布背景色。
- 右侧属性面板支持 Frame、组件、Canvas 的基础属性。
- 组件库浮窗支持 `组件库 / 我的组件` tab。
- 内置组件接入机制已建立：
  - `BUILTIN_COMPONENTS.md`
  - `src/builtin-components/registry.ts`
  - `src/builtin-components/segmented-control/`
- 分段选择器：
  - 编辑模式屏蔽组件内部点击。
  - 预览模式恢复点击、滑块、ripple 交互。
  - 支持给每个选项配置点击跳转 Page / Frame。
- HTML 组件：
  - 支持前端粘贴完整 HTML 新增为团队组件。
  - iframe 背景透明，拖动和缩放时屏蔽频闪。
  - 支持边和四角缩放。
- 文本工具：
  - 快捷键 `T` 进入文本工具。
  - 文本工具下鼠标为 crosshair。
  - `ESC` 可退出文本工具。
  - 点击空白创建文本并进入编辑。
  - 默认字体 `PingFang SC`。
  - 右侧属性包含字体、字号、字重、颜色、对齐、行高、字距、文本框尺寸模式。
  - 文本框尺寸模式：`自动宽度`、`自动高度`、`固定宽高`，默认 `自动宽度`。

## 当前注意事项

- 不要随意删除 `node_modules`、`dist` 或 `data/collab-db.json`，除非明确要重装依赖或重置协作文档。
- 尽量不要重启 `8788` 服务，除非页面确实卡住或服务不可用。
- 当前多人协作仍是原型级：
  - 账号、权限、存储、安全策略还需要工程化。
  - 协作同步偏文档快照级，后续需要更细粒度的对象级同步。
- 当前工作树还包含较大的 `src/main.ts` 迭代，后续最好分阶段继续拆小功能。

## 建议下一步

1. 继续完善文本工具，参考 Figma：
   - 单击创建自动宽度文本。
   - 拖拽创建固定宽高文本框。
   - 双击进入文字编辑。
   - 编辑时选择文字后右侧属性只作用于选中文本范围，后续可作为高级阶段。
2. 完善组件交互原型：
   - 普通 HTML 组件的预览点击事件。
   - 更多控件类型的内置化流程。
3. 保存体系继续工程化：
   - 文档列表首页。
   - 文档复制、重命名、删除。
   - 权限和团队成员管理。
4. 多人协作工程化：
   - 密码哈希。
   - 只读权限。
   - 操作冲突处理。
   - 后端持久化从 JSON 升级到数据库。
