import { AffineSchemas } from '@blocksuite/blocks'
import { effects } from '@blocksuite/presets/effects'
import type { AffineEditorContainer } from '@blocksuite/presets'
import { DocCollection, Schema } from '@blocksuite/store'
import { HocuspocusProvider } from '@hocuspocus/provider'
import * as Y from 'yjs'
import { builtinComponentDefinitions, type BuiltinComponentDefinition } from './builtin-components/registry'

effects()

type HmiComponentType = 'segmentedControl' | 'htmlComponent' | 'text' | 'rectangle'

type HmiShellContainerTrigger = 'swipeDown' | 'dragDown'

type HmiShellContainerInteraction = {
  trigger: HmiShellContainerTrigger
  action: 'openOverlay'
  overlayId: string
  enabled: boolean
  threshold: number
}

type HmiBaseComponentInstance = {
  id: string
  type: HmiComponentType
  name: string
  frameId: string | null
  x: number
  y: number
  width: number
  height: number
  groupId?: string
  groupName?: string
  interaction?: HmiPrototypeInteraction | null
}

type HmiPrototypeTrigger = 'click'
type HmiPrototypeInteractionAction = 'jumpFrame' | 'openPopup' | 'openOverlay'

type HmiPrototypeJumpFrameInteraction = {
  trigger: HmiPrototypeTrigger
  action: 'jumpFrame'
  pageId: string
  frameId: string
}

type HmiPrototypeOpenPopupInteraction = {
  trigger: HmiPrototypeTrigger
  action: 'openPopup'
  popupId: string
}

type HmiPrototypeOpenOverlayInteraction = {
  trigger: HmiPrototypeTrigger
  action: 'openOverlay'
  overlayId: string
}

type HmiPrototypeInteraction =
  | HmiPrototypeJumpFrameInteraction
  | HmiPrototypeOpenPopupInteraction
  | HmiPrototypeOpenOverlayInteraction

type HmiSegmentedOptionInteraction = HmiPrototypeInteraction | null

type HmiSegmentedComponentInstance = HmiBaseComponentInstance & {
  type: 'segmentedControl'
  selectedIndex: number
  options: string[]
  optionInteractions?: HmiSegmentedOptionInteraction[]
}

type HmiHtmlComponentInstance = HmiBaseComponentInstance & {
  type: 'htmlComponent'
  componentDefId: string
  html: string
}

type HmiTextAlign = 'left' | 'center' | 'right'
type HmiTextResizeMode = 'autoWidth' | 'autoHeight' | 'fixed'

type HmiTextComponentInstance = HmiBaseComponentInstance & {
  type: 'text'
  text: string
  fontFamily: string
  fontSize: number
  fontWeight: number
  color: string
  textAlign: HmiTextAlign
  lineHeight: number
  letterSpacing: number
  textResizeMode: HmiTextResizeMode
}

type HmiRectangleComponentInstance = HmiBaseComponentInstance & {
  type: 'rectangle'
  fillColor: string
  stroke: string
  strokeWidth: number
  cornerRadius: number
  opacity: number
}

type HmiComponentInstance =
  | HmiSegmentedComponentInstance
  | HmiHtmlComponentInstance
  | HmiTextComponentInstance
  | HmiRectangleComponentInstance

type HmiFrameInstance = {
  id: string
  name: string
  moduleId?: string
  showStatusBar?: boolean
  showBottomDock?: boolean
  x: number
  y: number
  width: number
  height: number
  fill: string
}

type HmiPageInstance = {
  id: string
  name: string
  moduleId?: string
  frames: HmiFrameInstance[]
  components: HmiComponentInstance[]
}

type HmiCanvasViewState = {
  canvasScale: number
  canvasPanX: number
  canvasPanY: number
}

type HmiPageViewStates = Record<string, HmiCanvasViewState>

type HmiShellRole = 'statusBar' | 'bottomDock'

type HmiShellFrame = {
  id: string
  name: string
  role: HmiShellRole
  x: number
  y: number
  width: number
  height: number
  fill: string
  components: HmiComponentInstance[]
  enabled: boolean
  builtinComponentId: string
  containerInteraction?: HmiShellContainerInteraction | null
}

type HmiOverlayOpenAnimation = 'fade' | 'follow-drag'

type HmiOverlayFrame = {
  id: string
  name: string
  resourceId: string
  x: number
  y: number
  width: number
  height: number
  fill: string
  cornerRadius: number
  components: HmiComponentInstance[]
  enabled: boolean
  builtinComponentId: string
  openAnimation: HmiOverlayOpenAnimation
  maskColor: string
  backdropBlur: string
  animationDuration: number
}

type HmiEditableFrame = HmiFrameInstance | HmiShellFrame | HmiOverlayFrame
type HmiResourceFrame = HmiShellFrame | HmiOverlayFrame

type HmiCanvasObject = HmiComponentInstance | HmiEditableFrame

type SelectionTarget = {
  kind: 'frame' | 'component'
  id: string
} | null

type ResizeEdge = 'top' | 'right' | 'bottom' | 'left' | 'top-left' | 'top-right' | 'bottom-right' | 'bottom-left'

type HtmlComponentDefinition = {
  id: string
  name: string
  html: string
  width: number
  height: number
  createdAt?: string
  updatedAt?: string
}

type HtmlComponentLibraryPackage = {
  version: 1
  exportedAt: string
  components: HtmlComponentDefinition[]
}

type LibraryTab = 'builtins' | 'custom'
type HmiEditorTool = 'select' | 'text' | 'rectangle'

type PopupReviewStatus = 'draft' | 'todo' | 'checked'

type PopupModule = {
  id: string
  name: string
  order: number
}

type PopupCrop = {
  x: number
  y: number
  width: number
  height: number
}

type PopupDefinition = {
  id: string
  moduleId: string
  name: string
  type: string
  title: string
  content: string
  primaryButton: string
  secondaryButton: string
  width: number
  height: number
  sourceImage: string
  crop: PopupCrop | null
  reviewStatus: PopupReviewStatus
  note: string
}

type SystemShellItemKind = 'statusBar' | 'dock' | 'globalBack' | 'globalHome' | 'shortcut' | 'custom'
type SystemShellVisibility = 'always' | 'perFrame' | 'hidden'

type SystemShellItem = {
  id: string
  name: string
  kind: SystemShellItemKind
  order: number
  enabled: boolean
  visibility: SystemShellVisibility
  note: string
}

type HmiStatusBarTheme = 'dark' | 'light'

type HmiStatusBarConfig = {
  enabled: boolean
  builtinComponentId: string
  html: string
  width: number
  height: number
  theme: HmiStatusBarTheme
  time: string
  modeText: string
  network: string
  battery: number
}

type HmiSystemShellConfig = {
  statusBar: HmiStatusBarConfig
  shellFrames: HmiShellFrame[]
}

type OverlayResourceKind = 'popupLibrary' | 'toast' | 'notification' | 'quickControls' | 'custom'

type OverlayResource = {
  id: string
  name: string
  kind: OverlayResourceKind
  order: number
  enabled: boolean
  note: string
}

type HmiSavedDocument = {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  activePageId: string
  pages: HmiPageInstance[]
  pageViewStates: HmiPageViewStates
  canvasScale: number
  canvasPanX: number
  canvasPanY: number
  canvasBackground: string
  nextComponentIndex: number
  nextFrameIndex: number
  nextPageIndex: number
  popupModules: PopupModule[]
  popupDefinitions: PopupDefinition[]
  systemShellItems: SystemShellItem[]
  systemShell: HmiSystemShellConfig
  overlayResources: OverlayResource[]
  overlayFrames: HmiOverlayFrame[]
}

type HmiEditorClipboard = {
  surface: HmiEditorSurface
  frames: HmiFrameInstance[]
  components: HmiComponentInstance[]
}

type HmiEditorSurface = 'appContent' | 'systemShell' | 'overlay'

type SidebarReorderKind = 'page' | 'frame' | 'component'

type SidebarReorderState = {
  kind: SidebarReorderKind
  id: string
} | null

type CollaborationUser = {
  id: string
  name: string
  username: string
  role: 'admin' | 'editor' | 'viewer'
  color: string
  disabled?: boolean
}

type CollaborationSession = {
  token: string
  user: CollaborationUser
}

type CollaborationCursor = {
  x: number
  y: number
}

type CollaborationPresence = {
  clientId: number
  user: CollaborationUser
  cursor: CollaborationCursor | null
  editing: string
  updatedAt: number
}

const app = document.getElementById('app')

if (!app) {
  throw new Error('App root not found')
}

const appRoot = app

const devServerPorts = new Set(['5173', '8080'])
const isViteDevServer = devServerPorts.has(window.location.port)
const localServiceOrigin = `${window.location.protocol}//${window.location.hostname}:8788`
const currentServiceOrigin = isViteDevServer ? localServiceOrigin : window.location.origin
const currentWsOrigin = `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${
  isViteDevServer ? `${window.location.hostname}:8788` : window.location.host
}`
const API_BASE = `${currentServiceOrigin}/api`
const WS_BASE = currentWsOrigin
let pages: HmiPageInstance[] = [createDefaultPage()]
let activePageId = pages[0].id
let frameInstances: HmiFrameInstance[] = pages[0].frames
let componentInstances: HmiComponentInstance[] = pages[0].components
let pageViewStates: HmiPageViewStates = {}
const HTML_COMPONENT_LIBRARY_STORAGE_KEY = 'hmi-builder.html-components.v1'
const DOCUMENT_STORAGE_KEY = 'hmi-builder.documents.v1'
const COLLAB_SESSION_STORAGE_KEY = 'hmi-builder.collab-session.v1'
const PREVIEW_DOCUMENT_STORAGE_PREFIX = 'hmi-builder.preview.'
const LOCAL_COLLAB_ORIGIN = 'hmi-local-save'
const DEFAULT_FRAME_FILL = '#ffffff'
const LEGACY_DEFAULT_FRAME_FILL = '#111821'
const DEFAULT_APP_FRAME_WIDTH = 1920
const DEFAULT_APP_FRAME_HEIGHT = 1080
const CANVAS_MIN_ZOOM = 0.08
const CANVAS_MAX_ZOOM = 4
const CANVAS_ZOOM_STEP = 1.15
const CANVAS_WHEEL_ZOOM_SENSITIVITY = 0.0015
const DEFAULT_CANVAS_VIEW_STATE: HmiCanvasViewState = {
  canvasScale: 1,
  canvasPanX: 0,
  canvasPanY: 0,
}
const DEFAULT_TEXT_FONT_FAMILY = 'PingFang SC'
const DEFAULT_TEXT_COLOR = '#111827'
const MIN_TEXT_BOX_WIDTH = 40
const MIN_TEXT_BOX_HEIGHT = 32
const TEXT_CREATION_DRAG_THRESHOLD = 6
const DEFAULT_RECTANGLE_SIZE = 100
const MIN_RECTANGLE_SIZE = 1
const RECTANGLE_CREATION_DRAG_THRESHOLD = 3
const DEFAULT_RECTANGLE_FILL = '#d9e8ff'
const DEFAULT_RECTANGLE_STROKE = 'transparent'
const EDIT_HISTORY_LIMIT = 100
const EDIT_HISTORY_COALESCE_MS = 1200
const PASTE_OFFSET_STEP = 28
const DEFAULT_SHELL_DRAG_THRESHOLD = 48
const SYSTEM_STATUS_BAR_COMPONENT_ID = 'system-status-bar'
const SYSTEM_BOTTOM_DOCK_COMPONENT_ID = 'system-bottom-dock'
const GLOBAL_MODAL_COMPONENT_ID = 'global-modal'
const OVERLAY_QUICK_PANEL_COMPONENT_ID = 'overlay-quick-panel'
const LEGACY_QUICK_CONTROLS_OVERLAY_ID = 'quick-controls'
const DEFAULT_POPUP_MODULES: PopupModule[] = [
  { id: 'vehicle-settings', name: '车辆设置', order: 10 },
  { id: 'home', name: '主页', order: 20 },
  { id: 'media', name: '多媒体', order: 30 },
  { id: 'climate', name: '空调', order: 40 },
  { id: 'navigation', name: '导航', order: 50 },
  { id: 'system', name: '系统', order: 60 },
]
const DEFAULT_SYSTEM_SHELL_ITEMS: SystemShellItem[] = [
  { id: 'status-bar', name: '状态栏', kind: 'statusBar', order: 10, enabled: true, visibility: 'always', note: '' },
  { id: 'bottom-dock', name: '底部 Dock', kind: 'dock', order: 20, enabled: true, visibility: 'always', note: '' },
  { id: 'global-back', name: '全局返回', kind: 'globalBack', order: 30, enabled: true, visibility: 'perFrame', note: '' },
  { id: 'global-home', name: 'Home 入口', kind: 'globalHome', order: 40, enabled: true, visibility: 'perFrame', note: '' },
  { id: 'global-shortcuts', name: '全局快捷入口', kind: 'shortcut', order: 50, enabled: true, visibility: 'perFrame', note: '' },
]
const DEFAULT_OVERLAY_RESOURCES: OverlayResource[] = [
  { id: 'popup-library', name: '弹窗库', kind: 'popupLibrary', order: 10, enabled: true, note: '' },
  { id: 'toast-layer', name: 'Toast', kind: 'toast', order: 20, enabled: true, note: '' },
  { id: 'notification-center', name: '通知', kind: 'notification', order: 30, enabled: true, note: '' },
  { id: OVERLAY_QUICK_PANEL_COMPONENT_ID, name: '快捷控制面板', kind: 'quickControls', order: 40, enabled: true, note: '' },
]
let activeLibraryTab: LibraryTab = 'builtins'
const DEFAULT_CANVAS_BACKGROUND = '#eef1f6'
const htmlComponentDefinitions: HtmlComponentDefinition[] = loadHtmlComponentDefinitions()
let savedDocuments: HmiSavedDocument[] = loadSavedDocuments()
let activeDocumentId: string | null = null
let collaborationSession: CollaborationSession | null = loadStoredCollaborationSession()
let collaborationProvider: HocuspocusProvider | null = null
let collaborationDoc: Y.Doc | null = null
let collaborationSnapshot: Y.Map<unknown> | null = null
let collaborationStatus = '本地'
let collaborationUsers: CollaborationUser[] = []
let collaborationPresences: CollaborationPresence[] = []
let teamUsers: CollaborationUser[] = []
let isApplyingRemoteDocument = false
let selectionTarget: SelectionTarget = null
let activeEditorTool: HmiEditorTool = 'select'
let editingTextComponentId: string | null = null
let nextComponentIndex = 1
let nextFrameIndex = 1
let nextHtmlComponentIndex = htmlComponentDefinitions.length + 1
let nextPageIndex = 2
let canvasScale = 1
let canvasPanX = 0
let canvasPanY = 0
let canvasBackground = DEFAULT_CANVAS_BACKGROUND
let popupModules: PopupModule[] = clonePopupModules(DEFAULT_POPUP_MODULES)
let popupDefinitions: PopupDefinition[] = []
let activePopupModuleFilter = 'all'
let popupLibrarySearchQuery = ''
let currentFramePopupQuery = ''
let editingPopupDefinitionId: string | null = null
let systemShellItems: SystemShellItem[] = cloneSystemShellItems(DEFAULT_SYSTEM_SHELL_ITEMS)
let systemShell: HmiSystemShellConfig = normalizeSystemShellConfig(undefined)
let overlayResources: OverlayResource[] = cloneOverlayResources(DEFAULT_OVERLAY_RESOURCES)
let overlayFrames: HmiOverlayFrame[] = normalizeOverlayFrames(undefined, overlayResources)
let prototypePopupFilterScope: 'current' | 'all' = 'current'
let prototypePopupSearchQuery = ''
let isSpacePressed = false
let activeDropFrameId: string | null = null
let activeEditorSurface: HmiEditorSurface = 'appContent'
let activeSystemShellItemId: string | null = null
let activeOverlayResourceId: string | null = null
let expandedSystemShellItemIds = new Set<string>()
let expandedOverlayResourceIds = new Set<string>()
let selectedTargetKeys = new Set<string>()
let documentSaveTimer: number | null = null
let layerClickTimer: number | null = null
let pageContextMenuPageId: string | null = null
let prototypeInteractionTarget: { componentId: string; optionIndex: number } | null = null
let undoStack: HmiSavedDocument[] = []
let redoStack: HmiSavedDocument[] = []
let isRestoringHistory = false
let historyCoalesceState: { key: string; updatedAt: number } | null = null
let editorClipboard: HmiEditorClipboard | null = null
let clipboardPasteCount = 0
let sidebarReorderState: SidebarReorderState = null
let activeColorPopoverCleanup: (() => void) | null = null

const segmentIconPaths = [
  'M160 512h704c0-212.052-171.948-384-384-384S160 299.948 160 512z m640 64H160c0 212.052 171.948 384 384 384s384-171.948 384-384h-64z',
  'M128 384h768v256H128V384z m64 64v128h640V448H192z m96 128V448h448v128H288z',
  'M512 96l118.72 240.54 265.44 38.58-192.08 187.25 45.34 264.36L512 701.9 274.58 826.73l45.34-264.36L127.84 375.12l265.44-38.58L512 96z',
  'M192 192h640v640H192V192z m96 96v448h448V288H288z',
  'M512 128a384 384 0 1 1 0 768 384 384 0 0 1 0-768z m0 96a288 288 0 1 0 0 576 288 288 0 0 0 0-576z',
  'M160 256h704v96H160v-96z m0 208h704v96H160v-96z m0 208h704v96H160v-96z',
]

const styles = `
  :root {
    color-scheme: dark;
    --bg: #1f2026;
    --panel: #25262b;
    --panel-soft: #2d2f35;
    --panel-elevated: #33353c;
    --border: rgba(255, 255, 255, 0.08);
    --border-strong: rgba(255, 255, 255, 0.14);
    --text: #f3f4f8;
    --text-secondary: #a8adba;
    --text-muted: #777d8b;
    --accent: #0d99ff;
    --accent-strong: #0877d6;
    --canvas-bg: #eef1f6;
    --canvas-label-scale: 1;
    font-family: Inter, "PingFang SC", "SF Pro Display", sans-serif;
  }

  * {
    box-sizing: border-box;
  }

  html,
  body {
    width: 100%;
    min-height: 100%;
    margin: 0;
    overflow: hidden;
    background: var(--bg);
    color: var(--text);
  }

  button,
  input,
  textarea,
  select {
    font: inherit;
  }

  button {
    border: 0;
    cursor: pointer;
  }

  #app {
    min-height: 100vh;
  }

  .workspace-home {
    height: 100vh;
    overflow: auto;
    padding: 44px;
    background:
      radial-gradient(circle at top left, rgba(13, 153, 255, 0.16), transparent 32%),
      var(--bg);
  }

  .home-topbar {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 24px;
    max-width: 1160px;
    margin: 0 auto 30px;
  }

  .home-title {
    margin: 0 0 8px;
    font-size: 30px;
    line-height: 1.15;
  }

  .home-subtitle {
    max-width: 620px;
    margin: 0;
    color: var(--text-secondary);
    font-size: 14px;
    line-height: 1.7;
  }

  .home-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: none;
  }

  .home-actions .primary-button,
  .home-actions .secondary-button {
    width: auto;
    min-width: 118px;
    padding: 0 16px;
  }

  .home-team-panel {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    max-width: 1160px;
    margin: 0 auto 18px;
    padding: 14px 16px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--border);
  }

  .home-team-copy {
    margin: 0;
    color: var(--text-secondary);
    font-size: 12px;
    line-height: 1.55;
  }

  .team-member-strip {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    min-width: 0;
    flex-wrap: wrap;
  }

  .team-member-chip,
  .team-user-row {
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
  }

  .team-member-chip {
    min-height: 32px;
    max-width: 180px;
    padding: 0 10px 0 6px;
    border-radius: 999px;
    background: var(--panel);
    border: 1px solid var(--border);
    color: var(--text);
    font-size: 12px;
    font-weight: 700;
  }

  .team-member-chip.is-disabled,
  .team-user-row.is-disabled {
    opacity: 0.48;
  }

  .team-avatar {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: 999px;
    color: #fff;
    font-size: 11px;
    font-weight: 900;
    flex: none;
  }

  .team-name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .team-user-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 16px;
  }

  .team-user-row {
    min-height: 42px;
    padding: 9px 10px;
    border-radius: 12px;
    background: var(--panel-soft);
    border: 1px solid var(--border);
  }

  .team-user-row {
    align-items: flex-start;
  }

  .team-user-main {
    flex: 1;
    min-width: 0;
  }

  .team-user-name {
    margin: 0 0 3px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 13px;
    font-weight: 800;
  }

  .team-user-meta {
    margin: 0;
    color: var(--text-muted);
    font-size: 11px;
  }

  .team-user-controls {
    display: grid;
    grid-template-columns: minmax(92px, 1fr) minmax(92px, 1fr) auto;
    align-items: end;
    gap: 8px;
    width: 100%;
    margin-top: 9px;
  }

  .team-user-controls .field {
    gap: 5px;
  }

  .team-user-controls .field-input,
  .team-user-controls .field-select {
    height: 32px;
    font-size: 12px;
  }

  .team-toggle-button {
    min-width: 58px;
    height: 32px;
    padding: 0 9px;
    border-radius: 9px;
    background: var(--panel-elevated);
    border: 1px solid var(--border);
    color: var(--text);
    font-size: 12px;
    font-weight: 800;
  }

  .team-toggle-button.is-danger {
    color: #ffb5b5;
    background: rgba(255, 90, 90, 0.12);
    border-color: rgba(255, 90, 90, 0.2);
  }

  .home-doc-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 16px;
    max-width: 1160px;
    margin: 0 auto;
  }

  .document-card {
    min-height: 172px;
    padding: 16px;
    border-radius: 14px;
    background: var(--panel);
    border: 1px solid var(--border);
    color: var(--text);
    text-align: left;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.18);
  }

  .document-card:hover {
    border-color: rgba(13, 153, 255, 0.38);
    background: #292b31;
  }

  .document-thumb {
    height: 80px;
    margin-bottom: 14px;
    border-radius: 10px;
    background:
      linear-gradient(rgba(47, 71, 112, 0.16) 1px, transparent 1px),
      linear-gradient(90deg, rgba(47, 71, 112, 0.16) 1px, transparent 1px),
      #eef1f6;
    background-size: 16px 16px, 16px 16px, auto;
    border: 1px solid rgba(255, 255, 255, 0.08);
    overflow: hidden;
    position: relative;
  }

  .document-thumb-frame {
    position: absolute;
    border-radius: 3px;
    background: #111821;
    box-shadow: 0 10px 26px rgba(17, 24, 33, 0.22);
  }

  .document-card-name {
    margin: 0 0 8px;
    font-size: 15px;
    font-weight: 800;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .document-card-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 10px;
    margin-bottom: 10px;
    color: var(--text-secondary);
    font-size: 12px;
  }

  .document-card-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    color: var(--text-muted);
    font-size: 12px;
  }

  .document-delete {
    width: 26px;
    height: 26px;
    border-radius: 8px;
    color: var(--text-secondary);
    background: transparent;
  }

  .document-delete:hover {
    color: #ff9a9a;
    background: rgba(255, 90, 90, 0.12);
  }

  .home-empty {
    max-width: 1160px;
    margin: 0 auto;
    padding: 34px;
    border: 1px dashed var(--border-strong);
    border-radius: 18px;
    color: var(--text-secondary);
    text-align: center;
    line-height: 1.7;
  }

  .login-shell {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 32px;
    background:
      radial-gradient(circle at 20% 10%, rgba(13, 153, 255, 0.16), transparent 32%),
      var(--bg);
  }

  .login-card {
    width: min(420px, 100%);
    padding: 22px;
    border-radius: 18px;
    background: var(--panel);
    border: 1px solid var(--border-strong);
    box-shadow: 0 28px 90px rgba(0, 0, 0, 0.34);
  }

  .login-title {
    margin: 0 0 8px;
    font-size: 24px;
  }

  .login-copy {
    margin: 0 0 18px;
    color: var(--text-secondary);
    font-size: 13px;
    line-height: 1.7;
  }

  .login-error {
    display: none;
    padding: 10px 12px;
    border-radius: 10px;
    background: rgba(255, 90, 90, 0.12);
    color: #ffb5b5;
    font-size: 12px;
    line-height: 1.5;
  }

  .login-error.is-visible {
    display: block;
  }

  .editor-shell {
    display: grid;
    grid-template-columns: 240px minmax(640px, 1fr) 240px;
    min-height: 100vh;
    background: var(--bg);
  }

  .panel {
    min-width: 0;
    background: var(--panel);
    border-right: 1px solid var(--border);
  }

  .panel-right {
    border-right: 0;
    border-left: 1px solid var(--border);
  }

  .panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 58px;
    padding: 0 16px;
    border-bottom: 1px solid var(--border);
  }

  .document-nav {
    display: flex;
    align-items: center;
    min-width: 0;
    gap: 8px;
  }

  .collab-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 30px;
    padding: 0 9px;
    border-radius: 9px;
    background: var(--panel-elevated);
    border: 1px solid var(--border);
    color: var(--text-secondary);
    font-size: 11px;
    font-weight: 800;
  }

  .collab-dot {
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: #777d8b;
  }

  .collab-pill.is-online .collab-dot {
    background: #54d49c;
    box-shadow: 0 0 0 4px rgba(84, 212, 156, 0.12);
  }

  .collab-pill.is-read-only {
    color: #ffd58a;
  }

  .collab-pill.is-read-only .collab-dot {
    background: #f6b84b;
    box-shadow: 0 0 0 4px rgba(246, 184, 75, 0.14);
  }

  .panel-title {
    margin: 0;
    font-size: 14px;
    font-weight: 700;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 42px;
    height: 30px;
    padding: 0 10px;
    border-radius: 9px;
    background: var(--panel-elevated);
    border: 1px solid var(--border);
    color: var(--text);
    font-size: 12px;
    font-weight: 700;
  }

  .left-content,
  .right-content {
    height: calc(100vh - 58px);
    overflow: auto;
    padding: 16px;
  }

  .right-content {
    font-size: 11px;
  }

  .left-content {
    font-size: 11px;
    padding-left: 10px;
    padding-right: 10px;
  }

  .section-card {
    padding-bottom: 18px;
    margin-bottom: 18px;
    border-bottom: 1px solid var(--border);
  }

  .left-content .section-card {
    width: 218px;
    max-width: 100%;
  }

  .left-content .app-content-section {
    min-height: 400px;
  }

  .section-card:last-child {
    margin-bottom: 0;
    border-bottom: 0;
  }

  .section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }

  .section-title {
    color: var(--text-secondary);
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .left-content .section-title {
    font-size: 11px;
    font-weight: 600;
  }

  .right-content .section-title,
  .right-content .field-label,
  .right-content .hint,
  .right-content .property-empty,
  .right-content .primary-button,
  .right-content .secondary-button,
  .right-content .danger-button {
    font-size: 11px;
  }

  .icon-button {
    width: 26px;
    height: 26px;
    border-radius: 8px;
    background: transparent;
    border: 1px solid transparent;
    color: var(--text-secondary);
    font-size: 18px;
    line-height: 1;
  }

  .icon-button:hover {
    background: var(--panel-elevated);
    color: var(--text);
  }

  .page-item,
  .layer-item {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 38px;
    padding: 0 12px;
    border-radius: 4px;
    background: transparent;
    border: 0;
    color: var(--text);
    text-align: left;
    cursor: default;
    user-select: none;
    transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
  }

  .left-content .page-item,
  .left-content .layer-item {
    font-size: 11px;
  }

  .left-content .layer-list .layer-item,
  .left-content .page-item {
    height: 24px;
    min-height: 24px;
    border-radius: 4px;
  }

  .page-item:focus-visible,
  .layer-item:focus-visible {
    outline: 1px solid var(--accent);
    outline-offset: 2px;
  }

  .page-item:hover:not(.is-active),
  .layer-item:hover:not(.is-active) {
    background: rgba(255, 255, 255, 0.075);
    color: var(--text);
  }

  .page-item.is-active,
  .layer-item.is-active {
    background: rgba(13, 153, 255, 0.22);
    color: #ffffff;
    box-shadow: none;
  }

  .page-item.is-active:hover,
  .layer-item.is-active:hover {
    background: rgba(13, 153, 255, 0.3);
  }

  .page-item[draggable="true"],
  .layer-item[draggable="true"] {
    cursor: grab;
  }

  .page-item.is-dragging,
  .layer-item.is-dragging {
    opacity: 0.42;
  }

  .page-item.is-drop-before,
  .layer-item.is-drop-before,
  .page-item.is-drop-after,
  .layer-item.is-drop-after {
    position: relative;
  }

  .page-item.is-drop-before::before,
  .layer-item.is-drop-before::before,
  .page-item.is-drop-after::after,
  .layer-item.is-drop-after::after {
    content: '';
    position: absolute;
    left: 8px;
    right: 8px;
    height: 2px;
    border-radius: 999px;
    background: var(--accent);
    box-shadow: 0 0 0 1px rgba(13, 153, 255, 0.18);
  }

  .page-item.is-drop-before::before,
  .layer-item.is-drop-before::before {
    top: -1px;
  }

  .page-item.is-drop-after::after,
  .layer-item.is-drop-after::after {
    bottom: -1px;
  }

  .page-caret,
  .layer-icon {
    color: var(--text-secondary);
    font-size: 11px;
    flex: none;
  }

  .page-name,
  .layer-name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .layer-section-label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 12px 0 6px;
    color: var(--text-muted);
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .layer-section-label:first-child {
    margin-top: 0;
  }

  .layer-section-label .icon-button {
    width: 22px;
    height: 22px;
    font-size: 15px;
  }

  .resource-enter-arrow {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: flex-end;
    width: 18px;
    height: 18px;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--text-muted);
    font-size: 18px;
    font-weight: 700;
    line-height: 1;
    cursor: default;
    transition: color 0.16s ease, transform 0.16s ease;
  }

  .layer-item:hover .resource-enter-arrow,
  .layer-item.is-active .resource-enter-arrow {
    color: var(--text);
    transform: translateX(1px);
  }

  .resource-enter-arrow.is-expanded,
  .layer-item:hover .resource-enter-arrow.is-expanded,
  .layer-item.is-active .resource-enter-arrow.is-expanded {
    transform: translateY(1px);
  }

  .layer-item.is-muted {
    color: var(--text-secondary);
  }

  .layer-rename-input {
    flex: 1;
    min-width: 0;
    height: 28px;
    padding: 0 8px;
    border: 1px solid var(--accent);
    border-radius: 6px;
    outline: none;
    background: rgba(255, 255, 255, 0.08);
    color: var(--text);
    font: inherit;
  }

  .page-context-menu {
    position: fixed;
    z-index: 60;
    min-width: 150px;
    padding: 6px;
    border-radius: 10px;
    background: rgba(37, 38, 44, 0.98);
    border: 1px solid rgba(255, 255, 255, 0.12);
    box-shadow: 0 18px 44px rgba(0, 0, 0, 0.32);
  }

  .page-context-menu button {
    width: 100%;
    min-height: 34px;
    padding: 0 10px;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: #ff7c7c;
    font-size: 13px;
    font-weight: 700;
    text-align: left;
  }

  .page-context-menu button:hover:not(:disabled) {
    background: rgba(255, 92, 92, 0.12);
  }

  .page-context-menu button:disabled {
    color: var(--text-muted);
    cursor: not-allowed;
  }

  .layer-list {
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  .layer-item.is-child {
    min-height: 32px;
    padding-left: 30px;
    color: var(--text-secondary);
  }

  .layer-item.is-grandchild {
    min-height: 30px;
    padding-left: 46px;
    color: var(--text-muted);
  }

  .layer-item.is-group {
    color: var(--text);
    font-weight: 700;
  }

  .layer-item.is-layer-target {
    background: rgba(13, 153, 255, 0.1);
  }

  .empty-layer {
    padding: 4px 12px;
    color: var(--text-muted);
    font-size: 13px;
    line-height: 1.6;
  }

  .canvas-panel {
    position: relative;
    min-width: 0;
    overflow: hidden;
    background: var(--canvas-bg);
  }

  .canvas-viewport {
    position: relative;
    width: 100%;
    height: 100vh;
    overflow: hidden;
    cursor: default;
  }

  .canvas-viewport.is-panning {
    cursor: grabbing;
  }

  body.is-text-tool .canvas-viewport,
  body.is-rectangle-tool .canvas-viewport {
    cursor: crosshair;
  }

  body.is-text-tool .hmi-frame,
  body.is-text-tool .hmi-component-frame,
  body.is-rectangle-tool .hmi-frame,
  body.is-rectangle-tool .hmi-component-frame {
    cursor: crosshair;
  }

  .read-only-banner {
    margin-bottom: 14px;
    padding: 10px 12px;
    border-radius: 12px;
    background: rgba(246, 184, 75, 0.1);
    border: 1px solid rgba(246, 184, 75, 0.22);
    color: #ffd58a;
    font-size: 12px;
    line-height: 1.55;
  }

  .history-controls {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .history-status {
    min-width: 48px;
    color: var(--text-muted);
    font-size: 11px;
    text-align: center;
  }

  .button-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }

  .button-grid .secondary-button {
    min-height: 32px;
    padding: 0 8px;
  }

  .blocksuite-host {
    position: absolute;
    inset: 0;
    background: transparent;
    pointer-events: none;
  }

  affine-editor-container {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
  }

  .hmi-workspace {
    position: absolute;
    inset: 0;
    z-index: 5;
    pointer-events: none;
    transform-origin: 0 0;
    transform: translate(var(--canvas-pan-x, 0px), var(--canvas-pan-y, 0px)) scale(var(--canvas-scale, 1));
  }

  .hmi-frame-layer,
  .hmi-object-layer,
  .system-shell-editor-layer {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .hmi-frame-layer {
    z-index: 1;
  }

  .hmi-object-layer {
    z-index: 2;
  }

  .system-shell-editor-layer {
    z-index: 4;
    display: block;
  }

  .system-shell-editor-layer[hidden] {
    display: none;
  }

  .hmi-shell-frame,
  .hmi-overlay-frame {
    box-shadow: 0 28px 80px rgba(28, 40, 58, 0.2);
  }

  .hmi-overlay-frame {
    overflow: hidden;
  }

  .hmi-shell-frame-label {
    position: absolute;
    left: 0;
    top: -24px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: #253048;
    font-size: 12px;
    font-weight: 800;
    line-height: 18px;
    white-space: nowrap;
    pointer-events: auto;
  }

  .hmi-shell-role-badge {
    min-height: 18px;
    padding: 0 6px;
    border-radius: 999px;
    background: rgba(13, 153, 255, 0.12);
    color: #0a6fb8;
    font-size: 10px;
  }

  .hmi-shell-frame .hmi-component-frame {
    position: absolute;
  }

  .hmi-shell-empty {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    color: rgba(37, 48, 72, 0.48);
    font-size: 12px;
    font-weight: 700;
    pointer-events: none;
  }

  .shell-inline-html {
    width: 100%;
    height: 100%;
    overflow: hidden;
  }

  .shell-inline-html > [data-shell-role] {
    width: 100%;
    height: 100%;
  }

  .system-shell-editor-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
    color: #3b4352;
    font-size: 12px;
    font-weight: 800;
  }

  .system-shell-editor-badge {
    display: inline-flex;
    align-items: center;
    min-height: 24px;
    padding: 0 8px;
    border-radius: 999px;
    background: rgba(13, 153, 255, 0.12);
    color: #0a6fb8;
    font-size: 11px;
  }

  .system-shell-resource-frame {
    width: 100%;
    height: var(--shell-resource-height, 44px);
    overflow: hidden;
    border-radius: 12px;
    border: 1px solid rgba(30, 36, 52, 0.16);
    background: rgba(255, 255, 255, 0.72);
    box-shadow: 0 28px 80px rgba(28, 40, 58, 0.2);
  }

  .system-shell-resource-frame > [data-shell-role="status-bar"] {
    width: 100%;
    height: 100%;
  }

  .system-shell-editor-note {
    margin: 12px 0 0;
    color: #657082;
    font-size: 12px;
    line-height: 1.5;
  }

  .hmi-frame {
    position: absolute;
    pointer-events: auto;
    cursor: default;
    user-select: none;
    touch-action: none;
    border: 1px solid rgba(30, 36, 52, 0.14);
    background: #111821;
    border-radius: 2px;
  }

  .hmi-frame-label {
    position: absolute;
    left: 0;
    top: calc(-24px * var(--canvas-label-scale, 1));
    color: #253048;
    font-size: 11px;
    font-weight: 700;
    line-height: 16px;
    white-space: nowrap;
    pointer-events: auto;
    cursor: move;
    transform: scale(var(--canvas-label-scale, 1));
    transform-origin: left bottom;
  }

  .hmi-component-frame {
    position: absolute;
    pointer-events: auto;
    cursor: move;
    user-select: none;
    touch-action: none;
  }

  .hmi-component-frame .hmi-segmented-root {
    pointer-events: none;
  }

  .hmi-component-frame .hmi-segment-item {
    cursor: move;
  }

  .hmi-component-frame.is-text-editing {
    cursor: text;
  }

  .hmi-text-root {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: flex-start;
    overflow: hidden;
    word-break: break-word;
    user-select: none;
    pointer-events: none;
  }

  .hmi-text-root.is-auto-width {
    white-space: pre;
  }

  .hmi-text-root.is-auto-height,
  .hmi-text-root.is-fixed {
    white-space: pre-wrap;
  }

  .hmi-component-frame.is-text-editing .hmi-text-root {
    user-select: text;
    pointer-events: auto;
  }

  .hmi-text-content {
    width: 100%;
    min-width: 0;
    min-height: 1em;
    outline: none;
    cursor: inherit;
  }

  .hmi-text-content:empty::before {
    content: attr(data-placeholder);
    color: rgba(17, 24, 39, 0.34);
  }

  .hmi-rectangle-root {
    width: 100%;
    height: 100%;
    display: block;
    pointer-events: none;
    box-sizing: border-box;
  }

  .hmi-frame.is-selected,
  .hmi-component-frame.is-selected {
    outline: 2px solid var(--accent);
    outline-offset: 0;
  }

  .hmi-frame.is-drop-target {
    outline: 2px solid #40c4ff;
    outline-offset: 4px;
    box-shadow: 0 0 0 8px rgba(13, 153, 255, 0.12);
  }

  .selection-marquee {
    position: absolute;
    z-index: 12;
    border: 1px solid var(--accent);
    background: rgba(13, 153, 255, 0.12);
    pointer-events: none;
    display: none;
  }

  .snap-guide {
    position: absolute;
    z-index: 13;
    pointer-events: none;
    display: none;
    background: #ff3b8d;
  }

  .snap-guide.is-vertical {
    top: 0;
    width: 1px;
    height: 100%;
  }

  .snap-guide.is-horizontal {
    left: 0;
    width: 100%;
    height: 1px;
  }

  .drag-metrics {
    position: absolute;
    z-index: 14;
    display: none;
    pointer-events: none;
    padding: 5px 8px;
    border-radius: 8px;
    background: rgba(30, 32, 38, 0.92);
    color: #fff;
    font-size: 12px;
    font-weight: 700;
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.22);
  }

  .collaboration-layer {
    position: absolute;
    inset: 0;
    z-index: 16;
    pointer-events: none;
  }

  .remote-cursor {
    position: absolute;
    left: 0;
    top: 0;
    transform: translate(-2px, -2px);
    pointer-events: none;
  }

  .remote-cursor-pointer {
    width: 0;
    height: 0;
    border-left: 9px solid currentColor;
    border-top: 9px solid currentColor;
    border-right: 9px solid transparent;
    border-bottom: 9px solid transparent;
    filter: drop-shadow(0 5px 12px rgba(0, 0, 0, 0.22));
  }

  .remote-cursor-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    max-width: 180px;
    margin: 4px 0 0 12px;
    padding: 5px 8px 5px 5px;
    border-radius: 999px;
    background: rgba(31, 32, 38, 0.92);
    color: #fff;
    font-size: 11px;
    font-weight: 800;
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.2);
    white-space: nowrap;
  }

  .presence-dock {
    position: absolute;
    left: 16px;
    bottom: 16px;
    z-index: 17;
    display: flex;
    flex-direction: column;
    gap: 8px;
    pointer-events: none;
  }

  .presence-card {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    max-width: 320px;
    padding: 7px 10px 7px 7px;
    border-radius: 999px;
    background: rgba(37, 38, 44, 0.92);
    border: 1px solid rgba(255, 255, 255, 0.08);
    color: var(--text);
    font-size: 12px;
    box-shadow: 0 14px 34px rgba(0, 0, 0, 0.18);
  }

  .presence-card strong,
  .presence-card span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .resize-edge {
    position: absolute;
    z-index: 20;
    display: none;
    background: rgba(13, 153, 255, 0);
  }

  .hmi-frame.is-selected .resize-edge,
  .hmi-component-frame.is-selected .resize-edge {
    display: block;
  }

  .resize-edge[data-edge="top"] {
    top: -5px;
    left: 0;
    width: 100%;
    height: 10px;
    cursor: ns-resize;
  }

  .resize-edge[data-edge="right"] {
    top: 0;
    right: -5px;
    width: 10px;
    height: 100%;
    cursor: ew-resize;
  }

  .resize-edge[data-edge="bottom"] {
    bottom: -5px;
    left: 0;
    width: 100%;
    height: 10px;
    cursor: ns-resize;
  }

  .resize-edge[data-edge="left"] {
    top: 0;
    left: -5px;
    width: 10px;
    height: 100%;
    cursor: ew-resize;
  }

  .resize-edge[data-edge="top-left"],
  .resize-edge[data-edge="top-right"],
  .resize-edge[data-edge="bottom-right"],
  .resize-edge[data-edge="bottom-left"] {
    width: 12px;
    height: 12px;
  }

  .resize-edge[data-edge="top-left"] {
    top: -6px;
    left: -6px;
    cursor: nwse-resize;
  }

  .resize-edge[data-edge="top-right"] {
    top: -6px;
    right: -6px;
    cursor: nesw-resize;
  }

  .resize-edge[data-edge="bottom-right"] {
    right: -6px;
    bottom: -6px;
    cursor: nwse-resize;
  }

  .resize-edge[data-edge="bottom-left"] {
    left: -6px;
    bottom: -6px;
    cursor: nesw-resize;
  }

  .hmi-segmented-root {
    width: 100%;
    height: 100%;
    user-select: none;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .hmi-segmented-control {
    width: 100%;
    height: 100%;
    display: flex;
    background: #E9EAEE;
    border-radius: 10px;
    overflow: hidden;
    padding: 2px;
    position: relative;
  }

  .hmi-slider-bg {
    position: absolute;
    top: 2px;
    left: 2px;
    bottom: 2px;
    background: #355DFF;
    border-radius: 10px;
    transition: transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
    z-index: 0;
    will-change: transform;
  }

  .hmi-segment-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-width: 0;
    position: relative;
    z-index: 1;
    border-radius: 10px;
    background: transparent;
    color: #000;
    cursor: pointer;
    overflow: hidden;
    transition: color 0.2s ease;
  }

  .hmi-icon-wrapper {
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
  }

  .hmi-icon-wrapper svg {
    width: 100%;
    height: 100%;
  }

  .hmi-icon-wrapper svg * {
    fill: #000;
    transition: fill 0.2s ease;
  }

  .hmi-item-text {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-family: AlibabaPuHui, "PingFang SC", sans-serif;
    font-size: 14px;
    font-weight: 400;
    line-height: 1.1;
  }

  .hmi-ripple {
    position: absolute;
    border-radius: 50%;
    transform: scale(0);
    pointer-events: none;
    animation: hmi-ripple 0.6s linear;
    background: rgba(255, 255, 255, 0.3);
  }

  @keyframes hmi-ripple {
    to {
      transform: scale(4);
      opacity: 0;
    }
  }

  .zoom-dock {
    position: absolute;
    top: 20px;
    left: 50%;
    z-index: 8;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    height: 48px;
    padding: 0 12px;
    border-radius: 15px;
    background: rgba(37, 38, 44, 0.9);
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.18);
    transform: translateX(-50%);
  }

  .zoom-button {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: var(--panel-soft);
    color: var(--text);
    font-size: 20px;
  }

  .zoom-value {
    min-width: 58px;
    text-align: center;
    font-size: 14px;
    font-weight: 800;
  }

  .floating-library {
    position: absolute;
    top: 84px;
    right: 20px;
    z-index: 9;
    width: 244px;
    padding: 14px;
    border-radius: 18px;
    background: rgba(37, 38, 44, 0.94);
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: 0 24px 56px rgba(0, 0, 0, 0.24);
  }

  body.is-resource-frame-editor .floating-library,
  body.is-system-shell-editor .floating-library {
    top: 84px;
  }

  .library-scroll {
    max-height: calc(100vh - 128px);
    overflow: auto;
    padding-right: 2px;
  }

  .floating-library h3 {
    margin: 0 0 6px;
    font-size: 14px;
  }

  .library-title-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .floating-library p {
    margin: 0 0 12px;
    color: var(--text-secondary);
    font-size: 12px;
    line-height: 1.5;
  }

  .library-tabs {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 4px;
    padding: 3px;
    margin: 10px 0 12px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.06);
  }

  .library-tab {
    min-height: 28px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--text-secondary);
    font-size: 11px;
    font-weight: 800;
  }

  .library-tab.is-active {
    background: var(--accent);
    color: #fff;
  }

  .library-toolbar {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 12px;
  }

  .library-toolbar .secondary-button {
    min-height: 32px;
    font-size: 11px;
  }

  .library-toolbar .secondary-button.is-wide {
    grid-column: 1 / -1;
  }

  .library-section-title {
    margin: 14px 0 8px;
    color: var(--text-secondary);
    font-size: 11px;
    font-weight: 900;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .library-empty {
    padding: 12px;
    margin-bottom: 12px;
    border-radius: 12px;
    border: 1px dashed rgba(255, 255, 255, 0.1);
    color: var(--text-secondary);
    font-size: 12px;
    line-height: 1.5;
  }

  .library-card {
    padding: 12px;
    margin-bottom: 12px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.06);
  }

  .library-card:last-child {
    margin-bottom: 0;
  }

  .library-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }

  .library-name {
    font-size: 13px;
    font-weight: 800;
  }

  .library-meta {
    margin-top: 4px;
    color: var(--text-secondary);
    font-size: 11px;
    line-height: 1.35;
  }

  .status-dot {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 22px;
    padding: 0 8px;
    border-radius: 999px;
    background: rgba(24, 160, 107, 0.18);
    color: #54d49c;
    font-size: 11px;
    font-weight: 800;
  }

  .status-dot.is-muted {
    background: rgba(168, 173, 186, 0.16);
    color: var(--text-secondary);
  }

  .status-dot.is-warning {
    background: rgba(246, 184, 75, 0.14);
    color: #ffd58a;
  }

  .library-preview {
    height: 64px;
    padding: 8px;
    margin-bottom: 12px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.05);
    overflow: hidden;
  }

  .library-card-actions {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 8px;
  }

  .library-card-actions .icon-button {
    width: 38px;
    height: 38px;
  }

  .hidden-file-input {
    display: none;
  }

  .html-component-shell {
    width: 100%;
    height: 100%;
    overflow: hidden;
  }

  .html-component-frame {
    width: 100%;
    height: 100%;
    display: block;
    border: 0;
    background: transparent;
    pointer-events: none;
  }

  .library-component-preview,
  .html-component-preview {
    width: 100%;
    height: 100%;
    overflow: hidden;
    transform-origin: 0 0;
  }

  .html-paste-box {
    min-height: 130px;
    font-family: "SFMono-Regular", Consolas, monospace;
    font-size: 11px;
  }

  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 30;
    display: none;
    place-items: center;
    padding: 24px;
    background: rgba(7, 9, 14, 0.58);
    backdrop-filter: blur(8px);
  }

  .modal-backdrop.is-open {
    display: grid;
  }

  .dialog {
    width: min(520px, 100%);
    max-height: min(720px, calc(100vh - 48px));
    overflow: auto;
    padding: 18px;
    border-radius: 18px;
    background: var(--panel);
    border: 1px solid var(--border-strong);
    box-shadow: 0 28px 80px rgba(0, 0, 0, 0.4);
  }

  .dialog.is-wide {
    width: min(1040px, 100%);
  }

  .dialog-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 16px;
  }

  .dialog-title {
    margin: 0;
    font-size: 16px;
    font-weight: 800;
  }

  .primary-button,
  .secondary-button,
  .danger-button {
    width: 100%;
    min-height: 38px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 800;
  }

  .primary-button {
    background: var(--accent);
    color: #fff;
  }

  .secondary-button {
    background: var(--panel-elevated);
    border: 1px solid var(--border);
    color: var(--text);
  }

  .danger-button {
    background: rgba(255, 90, 90, 0.14);
    border: 1px solid rgba(255, 90, 90, 0.24);
    color: #ff9a9a;
  }

  .property-empty {
    min-height: 190px;
    display: grid;
    place-items: center;
    padding: 26px 14px;
    border: 1px dashed var(--border-strong);
    border-radius: 16px;
    color: var(--text-secondary);
    text-align: center;
    line-height: 1.6;
  }

  .stack {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .field-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .field-label {
    color: var(--text-secondary);
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .field-input,
  .field-textarea,
  .field-select {
    width: 100%;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--panel-elevated);
    color: var(--text);
    padding: 0 10px;
  }

  .field-input,
  .field-select {
    height: 36px;
  }

  .field-textarea {
    min-height: 106px;
    padding-top: 10px;
    padding-bottom: 10px;
    resize: vertical;
    line-height: 1.45;
  }

  .color-field-source {
    display: none;
  }

  .color-field-shell {
    display: grid;
    grid-template-columns: 1fr 72px;
    min-height: 36px;
    overflow: hidden;
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--panel-elevated);
  }

  .color-field-main {
    display: grid;
    grid-template-columns: 26px minmax(0, 1fr);
    align-items: center;
    gap: 8px;
    min-width: 0;
    padding: 0 8px;
    border: 0;
    border-right: 1px solid var(--border);
    background: transparent;
    color: var(--text);
    text-align: left;
  }

  .color-field-main:focus-visible,
  .color-field-opacity:focus-visible,
  .color-popover button:focus-visible,
  .color-popover input:focus-visible {
    outline: 2px solid rgba(13, 153, 255, 0.72);
    outline-offset: 2px;
  }

  .color-field-swatch,
  .color-popover-swatch,
  .color-library-swatch {
    background:
      linear-gradient(45deg, rgba(255, 255, 255, 0.9) 25%, transparent 25%),
      linear-gradient(-45deg, rgba(255, 255, 255, 0.9) 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, rgba(255, 255, 255, 0.9) 75%),
      linear-gradient(-45deg, transparent 75%, rgba(255, 255, 255, 0.9) 75%),
      #9aa0ab;
    background-position: 0 0, 0 6px, 6px -6px, -6px 0;
    background-size: 12px 12px;
  }

  .color-field-swatch {
    width: 18px;
    height: 18px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 5px;
  }

  .color-field-swatch-fill,
  .color-popover-swatch-fill,
  .color-library-swatch-fill {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
  }

  .color-field-value {
    min-width: 0;
    overflow: hidden;
    font-size: 13px;
    font-weight: 700;
    line-height: 1;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .color-field-opacity {
    width: 100%;
    border: 0;
    background: transparent;
    color: var(--text);
    padding: 0 8px;
    text-align: right;
  }

  .color-popover {
    position: fixed;
    z-index: 80;
    width: min(420px, calc(100vw - 24px));
    max-height: calc(100vh - 24px);
    overflow: auto;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 18px;
    background: rgba(37, 38, 44, 0.98);
    box-shadow: 0 24px 70px rgba(0, 0, 0, 0.42);
    color: var(--text);
  }

  .color-popover-head,
  .color-popover-modebar,
  .color-popover-library-head {
    display: flex;
    align-items: center;
  }

  .color-popover-head {
    justify-content: space-between;
    gap: 12px;
    padding: 12px;
    border-bottom: 1px solid var(--border-strong);
  }

  .color-popover-tabs {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .color-popover-tab {
    min-height: 36px;
    border: 0;
    border-radius: 9px;
    background: transparent;
    color: var(--text-secondary);
    padding: 0 12px;
    font-size: 17px;
    font-weight: 800;
  }

  .color-popover-tab.is-active {
    background: rgba(255, 255, 255, 0.08);
    color: var(--text);
  }

  .color-popover-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .color-popover-icon-button {
    width: 34px;
    height: 34px;
    border: 0;
    border-radius: 9px;
    background: transparent;
    color: var(--text);
    font-size: 24px;
    line-height: 1;
  }

  .color-popover-modebar {
    justify-content: space-between;
    gap: 10px;
    padding: 10px 14px;
    border-bottom: 1px solid var(--border);
  }

  .color-mode-icons,
  .color-mode-options {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .color-mode-icon {
    width: 28px;
    height: 28px;
    border: 0;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.06);
    color: var(--text-secondary);
    font-size: 14px;
    font-weight: 800;
  }

  .color-mode-icon.is-active {
    color: var(--text);
    background: rgba(255, 255, 255, 0.1);
  }

  .color-popover-body {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 18px 14px 14px;
  }

  .color-sv-plane {
    position: relative;
    width: 100%;
    aspect-ratio: 1.42;
    overflow: hidden;
    border-radius: 8px;
    background:
      linear-gradient(to top, #000, transparent),
      linear-gradient(to right, #fff, hsl(var(--picker-hue, 0) 100% 50%));
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.14);
    cursor: crosshair;
  }

  .color-sv-handle {
    position: absolute;
    width: 18px;
    height: 18px;
    border: 3px solid #ffffff;
    border-radius: 50%;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.42);
    transform: translate(-50%, -50%);
    pointer-events: none;
  }

  .color-slider-row {
    display: grid;
    grid-template-columns: 28px minmax(0, 1fr);
    align-items: center;
    gap: 10px;
  }

  .color-eyedropper {
    width: 28px;
    height: 28px;
    display: grid;
    place-items: center;
    color: var(--text);
    font-size: 18px;
  }

  .color-sliders {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .color-range {
    width: 100%;
    height: 18px;
    margin: 0;
    appearance: none;
    border-radius: 999px;
    background: transparent;
  }

  .color-range::-webkit-slider-runnable-track {
    height: 18px;
    border-radius: 999px;
    background: inherit;
  }

  .color-range::-webkit-slider-thumb {
    width: 22px;
    height: 22px;
    margin-top: -2px;
    appearance: none;
    border: 3px solid #ffffff;
    border-radius: 50%;
    background: transparent;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.44);
  }

  .color-hue-range {
    background: linear-gradient(90deg, #ff2d2d, #ffd400, #00db5a, #00d7ff, #2d50ff, #ff38d1, #ff2d2d);
  }

  .color-alpha-range {
    background:
      linear-gradient(90deg, var(--alpha-from), var(--alpha-to)),
      linear-gradient(45deg, rgba(255, 255, 255, 0.8) 25%, transparent 25%),
      linear-gradient(-45deg, rgba(255, 255, 255, 0.8) 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, rgba(255, 255, 255, 0.8) 75%),
      linear-gradient(-45deg, transparent 75%, rgba(255, 255, 255, 0.8) 75%),
      #8e929c;
    background-position: 0 0, 0 0, 0 9px, 9px -9px, -9px 0;
    background-size: auto, 18px 18px, 18px 18px, 18px 18px, 18px 18px;
  }

  .color-popover-inputs {
    display: grid;
    grid-template-columns: 108px minmax(0, 1fr) 108px;
    gap: 10px;
  }

  .color-popover-select,
  .color-popover-input {
    height: 38px;
    min-width: 0;
    border: 1px solid var(--border);
    border-radius: 9px;
    background: var(--panel-elevated);
    color: var(--text);
    padding: 0 10px;
    font-size: 14px;
  }

  .color-popover-input.with-suffix {
    padding-right: 30px;
  }

  .color-opacity-wrap {
    position: relative;
    min-width: 0;
  }

  .color-opacity-wrap::after {
    content: "%";
    position: absolute;
    right: 10px;
    top: 50%;
    color: var(--text-secondary);
    transform: translateY(-50%);
    pointer-events: none;
  }

  .color-popover-library {
    padding-top: 10px;
    border-top: 1px solid var(--border);
  }

  .color-popover-library-head {
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 10px;
  }

  .color-library-title {
    color: var(--text);
    font-size: 13px;
    font-weight: 800;
  }

  .color-library-grid {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    gap: 8px;
  }

  .color-library-swatch {
    width: 28px;
    height: 28px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 7px;
  }

  .popup-manager-grid {
    display: grid;
    grid-template-columns: minmax(180px, 0.8fr) minmax(280px, 1.2fr) minmax(320px, 1.4fr);
    gap: 14px;
    align-items: start;
  }

  .popup-manager-column {
    min-width: 0;
  }

  .popup-module-list,
  .popup-list,
  .current-popup-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .popup-module-chip,
  .popup-row {
    width: 100%;
    border-radius: 12px;
    border: 1px solid var(--border);
    background: rgba(255, 255, 255, 0.03);
    color: var(--text);
    text-align: left;
  }

  .popup-module-chip {
    min-height: 34px;
    padding: 0 10px;
    font-size: 12px;
    font-weight: 800;
  }

  .popup-module-chip.is-active,
  .popup-row.is-active {
    border-color: rgba(13, 153, 255, 0.62);
    background: rgba(13, 153, 255, 0.18);
  }

  .popup-row {
    padding: 10px;
  }

  .popup-row-title {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 6px;
  }

  .popup-row-name {
    min-width: 0;
    font-size: 12px;
    font-weight: 800;
    line-height: 1.35;
  }

  .popup-row-meta {
    color: var(--text-secondary);
    font-size: 11px;
    line-height: 1.45;
  }

  .popup-row-buttons {
    margin-top: 8px;
    color: var(--text-muted);
    font-size: 11px;
    line-height: 1.45;
  }

  .current-popup-list {
    margin-top: 8px;
  }

  .current-popup-empty {
    min-height: 64px;
    display: grid;
    place-items: center;
    padding: 12px;
    border: 1px dashed var(--border-strong);
    border-radius: 12px;
    color: var(--text-secondary);
    text-align: center;
    line-height: 1.5;
  }

  .option-editor-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .option-editor-row {
    display: grid;
    grid-template-columns: 1fr 32px;
    gap: 8px;
    align-items: end;
  }

  .option-interaction-button {
    width: 32px;
    height: 36px;
    border-radius: 10px;
    background: var(--panel-elevated);
    border: 1px solid var(--border);
    color: var(--text);
    font-size: 18px;
    font-weight: 700;
  }

  .option-interaction-button.has-interaction {
    background: rgba(13, 153, 255, 0.22);
    border-color: rgba(13, 153, 255, 0.55);
    color: #8ed0ff;
  }

  .hint {
    margin: 0;
    color: var(--text-muted);
    font-size: 12px;
    line-height: 1.55;
  }
`

const editorShellMarkup = `
  <style>${styles}</style>
  <div class="editor-shell">
    <aside class="panel">
      <div class="panel-header">
        <div class="document-nav">
          <button class="icon-button" id="backToWorkspaceButton" type="button" aria-label="返回工作台">‹</button>
          <p class="panel-title" id="editorDocumentName">Layers</p>
        </div>
        <span class="pill" id="itemCount">0 items</span>
      </div>
      <div class="left-content">
        <section class="section-card">
          <div class="section-head">
            <div class="section-title">System Shell</div>
          </div>
          <div class="layer-list" id="systemShellRows"></div>
        </section>

        <section class="section-card">
          <div class="section-head">
            <div class="section-title">Overlay</div>
          </div>
          <div class="layer-list" id="overlayRows"></div>
        </section>

        <section class="section-card app-content-section">
          <div class="section-head">
            <div class="section-title">App Content</div>
          </div>
          <div class="layer-section-label">
            <span>Pages</span>
            <button class="icon-button" id="addPageButton" type="button" aria-label="新增页面">+</button>
          </div>
          <div class="page-list" id="pageRows"></div>
          <div class="layer-section-label">
            <span>Frames</span>
            <button class="icon-button" id="addFrameInlineButton" type="button" aria-label="新建 Frame">+</button>
          </div>
          <div class="layer-list" id="layerRows">
            <div class="empty-layer">空画板，等待放置组件</div>
          </div>
        </section>
      </div>
    </aside>

    <main class="canvas-panel">
      <div class="zoom-dock" aria-label="缩放控制">
        <button class="zoom-button" id="zoomOutButton" type="button" aria-label="缩小">−</button>
        <div class="zoom-value" id="zoomValue">100%</div>
        <button class="zoom-button" id="zoomInButton" type="button" aria-label="放大">+</button>
      </div>

      <div class="floating-library">
        <div class="library-scroll">
          <div class="library-tabs" role="tablist" aria-label="组件库分类">
            <button class="library-tab" data-library-tab="builtins" type="button" role="tab">组件库</button>
            <button class="library-tab" data-library-tab="custom" type="button" role="tab">我的组件</button>
          </div>
          <input class="hidden-file-input" id="componentLibraryImportInput" type="file" accept="application/json,.json" />
          <div id="componentLibraryList"></div>
        </div>
      </div>

      <div class="canvas-viewport" id="canvasViewport">
        <div class="blocksuite-host" id="blocksuiteHost"></div>
        <div class="hmi-workspace" id="hmiWorkspace">
          <div class="hmi-frame-layer" id="hmiFrameLayer"></div>
          <div class="hmi-object-layer" id="hmiObjectLayer"></div>
          <div class="system-shell-editor-layer" id="systemShellEditorLayer" hidden></div>
        </div>
        <div class="snap-guide is-vertical" id="snapGuideX"></div>
        <div class="snap-guide is-horizontal" id="snapGuideY"></div>
        <div class="drag-metrics" id="dragMetrics"></div>
        <div class="selection-marquee" id="selectionMarquee"></div>
        <div class="collaboration-layer" id="collaborationLayer"></div>
        <div class="presence-dock" id="presenceDock"></div>
      </div>
    </main>

    <aside class="panel panel-right">
      <div class="panel-header">
        <p class="panel-title">Design</p>
        <div class="document-nav">
          <span class="collab-pill" id="collabStatus"><span class="collab-dot"></span><span>本地</span></span>
          <div class="history-controls" aria-label="历史操作">
            <button class="pill" id="undoButton" type="button">撤销</button>
            <button class="pill" id="redoButton" type="button">重做</button>
            <span class="history-status" id="historyStatus">0 / 0</span>
          </div>
          <button class="pill" id="openPopupLibraryButton" type="button">Popups</button>
          <button class="pill" id="previewButton" type="button">预览</button>
        </div>
      </div>
      <div class="right-content" id="inspectorContent">
        <div class="property-empty">请选择一个元素，然后在右侧属性区编辑它。</div>
      </div>
    </aside>

    <div class="modal-backdrop" id="htmlComponentDialog" aria-hidden="true">
      <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="htmlComponentDialogTitle">
        <div class="dialog-head">
          <h2 class="dialog-title" id="htmlComponentDialogTitle">添加 HTML 组件</h2>
          <button class="icon-button" id="closeHtmlComponentDialog" type="button" aria-label="关闭">×</button>
        </div>
        <div class="stack">
          <label class="field">
            <span class="field-label">组件名称</span>
            <input class="field-input" id="htmlComponentName" placeholder="例如：空调温度滑杆" />
          </label>
          <label class="field">
            <span class="field-label">HTML 代码</span>
            <textarea class="field-textarea html-paste-box" id="htmlComponentCode" placeholder="<div class=&quot;my-control&quot;>...</div>&#10;<style>...</style>"></textarea>
          </label>
          <div class="field-row">
            <label class="field">
              <span class="field-label">备用宽度</span>
              <input class="field-input" id="htmlComponentWidth" type="number" min="40" value="320" />
            </label>
            <label class="field">
              <span class="field-label">备用高度</span>
              <input class="field-input" id="htmlComponentHeight" type="number" min="32" value="120" />
            </label>
          </div>
          <p class="hint">保存时会优先读取 HTML 控件的真实渲染尺寸；备用宽高只在无法测量时使用。</p>
          <button class="primary-button" id="addHtmlComponentButton" type="button">保存为组件</button>
        </div>
      </div>
    </div>

    <div class="modal-backdrop" id="popupLibraryDialog" aria-hidden="true">
      <div class="dialog is-wide" role="dialog" aria-modal="true" aria-labelledby="popupLibraryDialogTitle">
        <div class="dialog-head">
          <h2 class="dialog-title" id="popupLibraryDialogTitle">弹窗库 / Popups</h2>
          <button class="icon-button" id="closePopupLibraryDialog" type="button" aria-label="关闭">×</button>
        </div>
        <div id="popupLibraryDialogBody"></div>
      </div>
    </div>

    <div class="modal-backdrop" id="prototypeInteractionDialog" aria-hidden="true">
      <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="prototypeInteractionDialogTitle">
        <div class="dialog-head">
          <h2 class="dialog-title" id="prototypeInteractionDialogTitle">设置选项交互</h2>
          <button class="icon-button" id="closePrototypeInteractionDialog" type="button" aria-label="关闭">×</button>
        </div>
        <div class="stack">
          <label class="field">
            <span class="field-label">选择交互方式</span>
            <select class="field-select" id="prototypeInteractionTrigger">
              <option value="click">点击</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">目标类型</span>
            <select class="field-select" id="prototypeInteractionAction">
              <option value="jumpFrame">跳转 Frame</option>
              <option value="openPopup">打开弹窗</option>
            </select>
          </label>
          <div class="field-row" id="prototypeJumpTargetGroup">
            <label class="field">
              <span class="field-label">选择跳转页面</span>
              <select class="field-select" id="prototypeInteractionPage"></select>
            </label>
            <label class="field">
              <span class="field-label">选择 Frame</span>
              <select class="field-select" id="prototypeInteractionFrame"></select>
            </label>
          </div>
          <div class="stack" id="prototypePopupTargetGroup" hidden>
            <div class="field-row">
              <label class="field">
                <span class="field-label">弹窗范围</span>
                <select class="field-select" id="prototypePopupFilterScope">
                  <option value="current">当前 Frame 模块</option>
                  <option value="all">全部弹窗</option>
                </select>
              </label>
              <label class="field">
                <span class="field-label">搜索弹窗</span>
                <input class="field-input" id="prototypePopupSearch" placeholder="名称、标题、按钮" />
              </label>
            </div>
            <label class="field">
              <span class="field-label">选择弹窗</span>
              <select class="field-select" id="prototypeInteractionPopup"></select>
            </label>
            <p class="hint" id="prototypePopupFilterHint"></p>
          </div>
          <p class="hint" id="prototypeInteractionHint">预览模式下点击该选项时，会跳转到所选页面中的指定 Frame。</p>
          <button class="primary-button" id="savePrototypeInteractionButton" type="button">保存交互</button>
          <button class="secondary-button" id="clearPrototypeInteractionButton" type="button">清除该选项交互</button>
        </div>
      </div>
    </div>
  </div>
`

function createEditorDoc() {
  const schema = new Schema().register(AffineSchemas)
  const collection = new DocCollection({ schema })
  collection.start()

  const doc = collection.createDoc({ id: 'hmi-page-1' })
  if (!doc) throw new Error('BlockSuite document could not be created')

  const initializeDoc = () => {
    const rootId = doc.addBlock('affine:page', {
      title: new doc.Text('车辆设置 HMI Prototype'),
    })

    doc.addBlock('affine:surface', {}, rootId)
  }

  if (typeof doc.load === 'function') {
    doc.load(initializeDoc)
  } else {
    initializeDoc()
  }

  collection.setDocMeta(doc.id, {
    title: '车辆设置 HMI Prototype',
  })

  return { doc }
}

function mountBlockSuiteEditor() {
  const host = document.getElementById('blocksuiteHost')
  if (!host) return

  try {
    const { doc } = createEditorDoc()
    const editor = document.createElement(
      'affine-editor-container'
    ) as AffineEditorContainer

    editor.doc = doc
    editor.mode = 'edgeless'
    editor.autofocus = true

    host.append(editor)
  } catch (error) {
    host.innerHTML = ''
    console.error(error)
  }
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

function normalizeFrameFill(value: unknown) {
  const fill = typeof value === 'string' && value.trim() ? value.trim() : DEFAULT_FRAME_FILL
  return fill.toLowerCase() === LEGACY_DEFAULT_FRAME_FILL ? DEFAULT_FRAME_FILL : fill
}

function normalizeCanvasBackground(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : DEFAULT_CANVAS_BACKGROUND
}

function clonePopupModules(source: PopupModule[]) {
  return source.map((module) => ({ ...module }))
}

function cloneSystemShellItems(source: SystemShellItem[]) {
  return source.map((item) => ({ ...item }))
}

function cloneOverlayResources(source: OverlayResource[]) {
  return source.map((item) => ({ ...item }))
}

function cloneOverlayFrames(source: HmiOverlayFrame[]) {
  return JSON.parse(JSON.stringify(source)) as HmiOverlayFrame[]
}

function normalizeSystemShellItemKind(value: unknown): SystemShellItemKind {
  if (
    value === 'dock' ||
    value === 'globalBack' ||
    value === 'globalHome' ||
    value === 'shortcut' ||
    value === 'custom'
  ) {
    return value
  }
  return 'statusBar'
}

function normalizeSystemShellVisibility(value: unknown): SystemShellVisibility {
  if (value === 'perFrame' || value === 'hidden') return value
  return 'always'
}

function normalizeOverlayResourceKind(value: unknown): OverlayResourceKind {
  if (value === 'toast' || value === 'notification' || value === 'quickControls' || value === 'custom') {
    return value
  }
  return 'popupLibrary'
}

function normalizeOverlayOpenAnimation(value: unknown): HmiOverlayOpenAnimation {
  return value === 'fade' ? 'fade' : 'follow-drag'
}

function normalizeSystemShellItems(value: unknown) {
  const itemMap = new Map<string, SystemShellItem>()

  DEFAULT_SYSTEM_SHELL_ITEMS.forEach((item) => {
    itemMap.set(item.id, { ...item })
  })

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      if (!item || typeof item !== 'object') return
      const candidate = item as Partial<SystemShellItem>
      const id =
        typeof candidate.id === 'string' && candidate.id.trim()
          ? candidate.id.trim()
          : crypto.randomUUID()

      itemMap.set(id, {
        id,
        name:
          typeof candidate.name === 'string' && candidate.name.trim()
            ? candidate.name.trim()
            : `System Shell ${index + 1}`,
        kind: normalizeSystemShellItemKind(candidate.kind),
        order: Number.isFinite(Number(candidate.order)) ? Number(candidate.order) : index * 10 + 10,
        enabled: candidate.enabled !== false,
        visibility: normalizeSystemShellVisibility(candidate.visibility),
        note: typeof candidate.note === 'string' ? candidate.note : '',
      })
    })
  }

  return Array.from(itemMap.values()).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
}

function statusBarBuiltinDefinition() {
  return builtinComponentDefinitions.find((definition) => definition.id === SYSTEM_STATUS_BAR_COMPONENT_ID && definition.kind === 'htmlComponent') ?? null
}

function bottomDockBuiltinDefinition() {
  return builtinComponentDefinitions.find((definition) => definition.id === SYSTEM_BOTTOM_DOCK_COMPONENT_ID && definition.kind === 'htmlComponent') ?? null
}

function shellBuiltinDefinition(role: HmiShellRole) {
  return role === 'bottomDock' ? bottomDockBuiltinDefinition() : statusBarBuiltinDefinition()
}

function shellBuiltinComponentId(role: HmiShellRole) {
  return role === 'bottomDock' ? SYSTEM_BOTTOM_DOCK_COMPONENT_ID : SYSTEM_STATUS_BAR_COMPONENT_ID
}

function shellRoleLabel(role: HmiShellRole) {
  return role === 'bottomDock' ? '底部 Dock' : '状态栏'
}

function normalizeShellRole(value: unknown): HmiShellRole {
  return value === 'bottomDock' ? 'bottomDock' : 'statusBar'
}

function normalizeOverlayResourceId(value: unknown) {
  const id = typeof value === 'string' ? value.trim() : ''
  if (!id || id === LEGACY_QUICK_CONTROLS_OVERLAY_ID) return OVERLAY_QUICK_PANEL_COMPONENT_ID
  return id
}

function quickPanelBuiltinDefinition() {
  return builtinComponentDefinitions.find(
    (definition) => definition.id === OVERLAY_QUICK_PANEL_COMPONENT_ID && definition.kind === 'htmlComponent'
  ) ?? null
}

function overlayAnimationDefaultsFromDefinition() {
  const fallback = {
    openAnimation: 'follow-drag' as HmiOverlayOpenAnimation,
    maskColor: 'rgba(7, 10, 16, 0.48)',
    backdropBlur: '12px',
    animationDuration: 180,
  }
  const definition = quickPanelBuiltinDefinition()
  if (!definition?.html) return fallback

  const template = document.createElement('template')
  template.innerHTML = definition.html
  const source = template.content.querySelector<HTMLElement>('[data-overlay-role="quick-control-panel"]')
  if (!source) return fallback

  return {
    openAnimation: normalizeOverlayOpenAnimation(source.dataset.overlayOpenAnimation),
    maskColor: source.dataset.overlayMaskColor?.trim() || fallback.maskColor,
    backdropBlur: source.dataset.overlayBackdropBlur?.trim() || fallback.backdropBlur,
    animationDuration: Math.min(Math.max(Number(source.dataset.overlayAnimationDuration) || fallback.animationDuration, 60), 1200),
  }
}

function defaultQuickControlsOverlayId() {
  return OVERLAY_QUICK_PANEL_COMPONENT_ID
}

function statusBarGestureDefaults() {
  const fallback = {
    trigger: 'swipeDown' as HmiShellContainerTrigger,
    overlayId: defaultQuickControlsOverlayId(),
    threshold: 36,
    enabled: true,
  }
  const definition = statusBarBuiltinDefinition()
  if (!definition?.html) return fallback

  const template = document.createElement('template')
  template.innerHTML = definition.html
  const source = template.content.querySelector<HTMLElement>('[data-shell-role="status-bar"]')
  if (!source) return fallback

  const gesture = source.dataset.shellGesture
  const action = source.dataset.gestureAction
  const trigger: HmiShellContainerTrigger = gesture === 'swipe-down' ? 'swipeDown' : fallback.trigger
  const threshold = Math.min(Math.max(Number(source.dataset.gestureThreshold) || fallback.threshold, 12), 180)
  const overlayId = normalizeOverlayResourceId(source.dataset.overlayTarget || fallback.overlayId)

  return {
    trigger,
    overlayId,
    threshold,
    enabled: !action || action === 'open-overlay',
  }
}

function normalizeShellContainerTrigger(value: unknown): HmiShellContainerTrigger {
  return value === 'swipeDown' ? 'swipeDown' : 'dragDown'
}

function defaultShellContainerInteraction(role: HmiShellRole): HmiShellContainerInteraction | null {
  if (role !== 'statusBar') return null
  const gestureDefaults = statusBarGestureDefaults()

  return {
    trigger: gestureDefaults.trigger,
    action: 'openOverlay',
    overlayId: gestureDefaults.overlayId,
    enabled: gestureDefaults.enabled,
    threshold: gestureDefaults.threshold,
  }
}

function normalizeShellContainerInteraction(value: unknown, role: HmiShellRole): HmiShellContainerInteraction | null {
  const fallback = defaultShellContainerInteraction(role)
  if (!value || typeof value !== 'object') return fallback

  const candidate = value as Partial<HmiShellContainerInteraction>
  if (candidate.action !== 'openOverlay' && !fallback) return null
  const overlayId =
    typeof candidate.overlayId === 'string' && candidate.overlayId.trim()
      ? normalizeOverlayResourceId(candidate.overlayId)
      : fallback?.overlayId ?? defaultQuickControlsOverlayId()

  return {
    trigger: normalizeShellContainerTrigger(candidate.trigger),
    action: 'openOverlay',
    overlayId,
    enabled: candidate.enabled !== false,
    threshold: Math.min(Math.max(Number(candidate.threshold) || fallback?.threshold || DEFAULT_SHELL_DRAG_THRESHOLD, 12), 180),
  }
}

function defaultShellFrame(role: HmiShellRole, statusConfig = defaultStatusBarConfig()): HmiShellFrame {
  const definition = shellBuiltinDefinition(role)
  const builtinComponentId = shellBuiltinComponentId(role)
  const width = role === 'statusBar' ? statusConfig.width : definition?.width ?? 960
  const height = role === 'statusBar' ? statusConfig.height : definition?.height ?? 78
  const shellId = role === 'statusBar' ? 'shell-status-bar' : 'shell-bottom-dock'
  const componentId = role === 'statusBar' ? 'shell-status-bar-template' : 'shell-bottom-dock-template'
  const html = role === 'statusBar' ? statusConfig.html || definition?.html || '' : definition?.html ?? ''

  return {
    id: shellId,
    name: shellRoleLabel(role),
    role,
    x: 0,
    y: role === 'statusBar' ? 0 : 462,
    width,
    height,
    fill: 'transparent',
    enabled: true,
    builtinComponentId,
    containerInteraction: defaultShellContainerInteraction(role),
    components: [
      {
        id: componentId,
        type: 'htmlComponent',
        name: definition?.name ?? shellRoleLabel(role),
        frameId: shellId,
        componentDefId: `builtin:${builtinComponentId}`,
        html,
        x: 0,
        y: role === 'statusBar' ? 0 : 462,
        width,
        height,
        interaction: null,
      },
    ],
  }
}

function normalizeShellFrame(value: unknown, role: HmiShellRole, statusConfig: HmiStatusBarConfig) {
  const fallback = defaultShellFrame(role, statusConfig)
  if (!value || typeof value !== 'object') return fallback

  const candidate = value as Partial<HmiShellFrame>
  const id = typeof candidate.id === 'string' && candidate.id.trim() ? candidate.id.trim() : fallback.id
  const width = Math.max(Number(candidate.width) || fallback.width, 120)
  const height = Math.max(Number(candidate.height) || fallback.height, 32)
  const shellFrame: HmiShellFrame = {
    id,
    name:
      typeof candidate.name === 'string' && candidate.name.trim()
        ? candidate.name.trim()
        : fallback.name,
    role,
    x: Number(candidate.x) || fallback.x,
    y: Number(candidate.y) || fallback.y,
    width,
    height,
    fill: typeof candidate.fill === 'string' && candidate.fill.trim() ? candidate.fill.trim() : fallback.fill,
    enabled: candidate.enabled !== false,
    builtinComponentId:
      typeof candidate.builtinComponentId === 'string' && candidate.builtinComponentId.trim()
        ? candidate.builtinComponentId.trim()
        : fallback.builtinComponentId,
    containerInteraction: normalizeShellContainerInteraction(candidate.containerInteraction, role),
    components: [],
  }

  const normalizedComponents = Array.isArray(candidate.components)
    ? candidate.components
        .map((component, index) => normalizeComponentInstance(component, index, shellFrame.id))
        .filter((component): component is HmiComponentInstance => !!component)
    : []

  shellFrame.components = normalizedComponents.length > 0 ? normalizedComponents : fallback.components
  shellFrame.components.forEach((component) => {
    if (!component.frameId) component.frameId = shellFrame.id
  })

  return shellFrame
}

function normalizeShellFrames(value: unknown, statusConfig: HmiStatusBarConfig) {
  const source = Array.isArray(value) ? value : []
  const byRole = new Map<HmiShellRole, unknown>()
  source.forEach((item) => {
    if (!item || typeof item !== 'object') return
    const role = normalizeShellRole((item as Partial<HmiShellFrame>).role)
    byRole.set(role, item)
  })

  return [
    normalizeShellFrame(byRole.get('statusBar'), 'statusBar', statusConfig),
    normalizeShellFrame(byRole.get('bottomDock'), 'bottomDock', statusConfig),
  ]
}

function defaultStatusBarConfig(): HmiStatusBarConfig {
  const definition = statusBarBuiltinDefinition()

  return {
    enabled: true,
    builtinComponentId: SYSTEM_STATUS_BAR_COMPONENT_ID,
    html: definition?.html ?? '',
    width: definition?.width ?? 960,
    height: definition?.height ?? 44,
    theme: 'dark',
    time: '10:28',
    modeText: '车辆设置',
    network: '5G',
    battery: 86,
  }
}

function normalizeStatusBarTheme(value: unknown): HmiStatusBarTheme {
  return value === 'light' ? 'light' : 'dark'
}

function normalizeStatusBarConfig(value: unknown): HmiStatusBarConfig {
  const fallback = defaultStatusBarConfig()
  if (!value || typeof value !== 'object') return fallback

  const candidate = value as Partial<HmiStatusBarConfig>
  const html = typeof candidate.html === 'string' && candidate.html.trim() ? candidate.html : fallback.html
  const builtinComponentId =
    typeof candidate.builtinComponentId === 'string' && candidate.builtinComponentId.trim()
      ? candidate.builtinComponentId.trim()
      : fallback.builtinComponentId

  return {
    enabled: candidate.enabled !== false,
    builtinComponentId,
    html,
    width: Math.max(Number(candidate.width) || fallback.width, 240),
    height: Math.min(Math.max(Number(candidate.height) || fallback.height, 24), 160),
    theme: normalizeStatusBarTheme(candidate.theme),
    time: typeof candidate.time === 'string' && candidate.time.trim() ? candidate.time.trim() : fallback.time,
    modeText:
      typeof candidate.modeText === 'string' && candidate.modeText.trim()
        ? candidate.modeText.trim()
        : fallback.modeText,
    network:
      typeof candidate.network === 'string' && candidate.network.trim()
        ? candidate.network.trim()
        : fallback.network,
    battery: Math.min(Math.max(Number(candidate.battery) || fallback.battery, 0), 100),
  }
}

function normalizeSystemShellConfig(value: unknown): HmiSystemShellConfig {
  const candidate = value && typeof value === 'object' ? (value as Partial<HmiSystemShellConfig>) : {}
  const statusBar = normalizeStatusBarConfig(candidate.statusBar)

  return {
    statusBar,
    shellFrames: normalizeShellFrames(candidate.shellFrames, statusBar),
  }
}

function cloneSystemShellConfig(source: HmiSystemShellConfig) {
  return JSON.parse(JSON.stringify(source)) as HmiSystemShellConfig
}

function defaultOverlayFrame(resource: OverlayResource): HmiOverlayFrame | null {
  if (resource.kind !== 'quickControls') return null

  const definition = quickPanelBuiltinDefinition()
  const defaults = overlayAnimationDefaultsFromDefinition()
  const width = definition?.width ?? 960
  const height = definition?.height ?? 540
  const frameId = `overlay-frame-${resource.id}`

  return {
    id: frameId,
    name: resource.name || '快捷控制面板',
    resourceId: resource.id,
    x: 0,
    y: 0,
    width,
    height,
    fill: 'transparent',
    cornerRadius: 0,
    enabled: resource.enabled !== false,
    builtinComponentId: OVERLAY_QUICK_PANEL_COMPONENT_ID,
    openAnimation: defaults.openAnimation,
    maskColor: defaults.maskColor,
    backdropBlur: defaults.backdropBlur,
    animationDuration: defaults.animationDuration,
    components: [
      {
        id: `${frameId}-template`,
        type: 'htmlComponent',
        name: definition?.name ?? resource.name ?? '快捷控制面板',
        frameId,
        componentDefId: `builtin:${OVERLAY_QUICK_PANEL_COMPONENT_ID}`,
        html: definition?.html ?? '',
        x: 0,
        y: 0,
        width,
        height,
        interaction: null,
      },
    ],
  }
}

function normalizeOverlayFrame(value: unknown, resource: OverlayResource) {
  const fallback = defaultOverlayFrame(resource)
  if (!fallback) return null
  if (!value || typeof value !== 'object') return fallback

  const candidate = value as Partial<HmiOverlayFrame>
  const width = Math.max(Number(candidate.width) || fallback.width, 120)
  const height = Math.max(Number(candidate.height) || fallback.height, 120)
  const frameId =
    typeof candidate.id === 'string' && candidate.id.trim()
      ? candidate.id.trim()
      : fallback.id
  const overlayFrame: HmiOverlayFrame = {
    id: frameId,
    name:
      typeof candidate.name === 'string' && candidate.name.trim()
        ? candidate.name.trim()
        : fallback.name,
    resourceId: normalizeOverlayResourceId(candidate.resourceId || resource.id),
    x: Number(candidate.x) || fallback.x,
    y: Number(candidate.y) || fallback.y,
    width,
    height,
    fill: typeof candidate.fill === 'string' && candidate.fill.trim() ? candidate.fill.trim() : fallback.fill,
    cornerRadius: Math.min(Math.max(Number(candidate.cornerRadius) || fallback.cornerRadius, 0), 80),
    enabled: candidate.enabled !== false && resource.enabled !== false,
    builtinComponentId:
      typeof candidate.builtinComponentId === 'string' && candidate.builtinComponentId.trim()
        ? candidate.builtinComponentId.trim()
        : fallback.builtinComponentId,
    openAnimation: normalizeOverlayOpenAnimation(candidate.openAnimation),
    maskColor: typeof candidate.maskColor === 'string' && candidate.maskColor.trim() ? candidate.maskColor.trim() : fallback.maskColor,
    backdropBlur:
      typeof candidate.backdropBlur === 'string' && candidate.backdropBlur.trim()
        ? candidate.backdropBlur.trim()
        : fallback.backdropBlur,
    animationDuration: Math.min(Math.max(Number(candidate.animationDuration) || fallback.animationDuration, 60), 1200),
    components: [],
  }

  const normalizedComponents = Array.isArray(candidate.components)
    ? candidate.components
        .map((component, index) => normalizeComponentInstance(component, index, overlayFrame.id))
        .filter((component): component is HmiComponentInstance => !!component)
    : []

  overlayFrame.components = normalizedComponents.length > 0 ? normalizedComponents : fallback.components
  overlayFrame.components.forEach((component) => {
    if (!component.frameId) component.frameId = overlayFrame.id
  })

  return overlayFrame
}

function normalizeOverlayFrames(value: unknown, resources: OverlayResource[]) {
  const source = Array.isArray(value) ? value : []
  const byResourceId = new Map<string, unknown>()
  source.forEach((item) => {
    if (!item || typeof item !== 'object') return
    const resourceId = normalizeOverlayResourceId((item as Partial<HmiOverlayFrame>).resourceId)
    byResourceId.set(resourceId, item)
  })

  return resources
    .map((resource) => normalizeOverlayFrame(byResourceId.get(resource.id), resource))
    .filter((frame): frame is HmiOverlayFrame => !!frame)
}

function normalizeOverlayResources(value: unknown) {
  const itemMap = new Map<string, OverlayResource>()

  DEFAULT_OVERLAY_RESOURCES.forEach((item) => {
    itemMap.set(item.id, { ...item })
  })

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      if (!item || typeof item !== 'object') return
      const candidate = item as Partial<OverlayResource>
      const id =
        typeof candidate.id === 'string' && candidate.id.trim()
          ? normalizeOverlayResourceId(candidate.id)
          : crypto.randomUUID()

      itemMap.set(id, {
        id,
        name:
          typeof candidate.name === 'string' && candidate.name.trim()
            ? candidate.name.trim()
            : `Overlay ${index + 1}`,
        kind: normalizeOverlayResourceKind(candidate.kind),
        order: Number.isFinite(Number(candidate.order)) ? Number(candidate.order) : index * 10 + 10,
        enabled: candidate.enabled !== false,
        note: typeof candidate.note === 'string' ? candidate.note : '',
      })
    })
  }

  return Array.from(itemMap.values()).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
}

function normalizePopupReviewStatus(value: unknown): PopupReviewStatus {
  if (value === 'todo' || value === 'checked') return value
  return 'draft'
}

function normalizePopupCrop(value: unknown): PopupCrop | null {
  if (!value || typeof value !== 'object') return null
  const candidate = value as Partial<PopupCrop>
  const crop = {
    x: Math.max(Number(candidate.x) || 0, 0),
    y: Math.max(Number(candidate.y) || 0, 0),
    width: Math.max(Number(candidate.width) || 0, 0),
    height: Math.max(Number(candidate.height) || 0, 0),
  }

  return crop.width > 0 && crop.height > 0 ? crop : null
}

function normalizePopupModules(value: unknown) {
  const moduleMap = new Map<string, PopupModule>()

  DEFAULT_POPUP_MODULES.forEach((module) => {
    moduleMap.set(module.id, { ...module })
  })

  if (Array.isArray(value)) {
    value.forEach((module, index) => {
      if (!module || typeof module !== 'object') return
      const candidate = module as Partial<PopupModule>
      const id =
        typeof candidate.id === 'string' && candidate.id.trim()
          ? candidate.id.trim()
          : crypto.randomUUID()
      const name =
        typeof candidate.name === 'string' && candidate.name.trim()
          ? candidate.name.trim()
          : `模块 ${index + 1}`
      const order = Number.isFinite(Number(candidate.order))
        ? Number(candidate.order)
        : DEFAULT_POPUP_MODULES.length * 10 + index * 10

      moduleMap.set(id, { id, name, order })
    })
  }

  return Array.from(moduleMap.values()).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
}

function normalizePopupDefinitions(value: unknown, modules: PopupModule[]) {
  if (!Array.isArray(value)) return []
  const moduleIds = new Set(modules.map((module) => module.id))
  const fallbackModuleId = modules[0]?.id ?? ''

  return value.map((popup, index) => {
    const candidate = popup && typeof popup === 'object' ? (popup as Partial<PopupDefinition>) : {}
    const moduleId =
      typeof candidate.moduleId === 'string' && moduleIds.has(candidate.moduleId)
        ? candidate.moduleId
        : fallbackModuleId

    return {
      id: typeof candidate.id === 'string' && candidate.id ? candidate.id : crypto.randomUUID(),
      moduleId,
      name:
        typeof candidate.name === 'string' && candidate.name.trim()
          ? candidate.name.trim()
          : `弹窗 ${index + 1}`,
      type:
        typeof candidate.type === 'string' && candidate.type.trim()
          ? candidate.type.trim()
          : 'system',
      title: typeof candidate.title === 'string' ? candidate.title : '',
      content: typeof candidate.content === 'string' ? candidate.content : '',
      primaryButton: typeof candidate.primaryButton === 'string' ? candidate.primaryButton : '',
      secondaryButton: typeof candidate.secondaryButton === 'string' ? candidate.secondaryButton : '',
      width: Math.max(Number(candidate.width) || 360, 120),
      height: Math.max(Number(candidate.height) || 220, 96),
      sourceImage: typeof candidate.sourceImage === 'string' ? candidate.sourceImage : '',
      crop: normalizePopupCrop(candidate.crop),
      reviewStatus: normalizePopupReviewStatus(candidate.reviewStatus),
      note: typeof candidate.note === 'string' ? candidate.note : '',
    } satisfies PopupDefinition
  })
}

function createDefaultPage(name = 'Page 1'): HmiPageInstance {
  return {
    id: crypto.randomUUID(),
    name,
    frames: [],
    components: [],
  }
}

function normalizePrototypeInteraction(value: unknown): HmiSegmentedOptionInteraction {
  if (!value || typeof value !== 'object') return null

  const candidate = value as {
    trigger?: unknown
    action?: unknown
    pageId?: unknown
    frameId?: unknown
    popupId?: unknown
    overlayId?: unknown
  }
  if (candidate.trigger !== 'click') {
    return null
  }

  if (candidate.action === 'openOverlay') {
    if (typeof candidate.overlayId !== 'string' || !candidate.overlayId) return null

    return {
      trigger: 'click',
      action: 'openOverlay',
      overlayId: normalizeOverlayResourceId(candidate.overlayId),
    }
  }

  if (candidate.action === 'openPopup') {
    if (typeof candidate.popupId !== 'string' || !candidate.popupId) return null

    return {
      trigger: 'click',
      action: 'openPopup',
      popupId: candidate.popupId,
    }
  }

  if (typeof candidate.pageId !== 'string' || typeof candidate.frameId !== 'string' || !candidate.pageId || !candidate.frameId) {
    return null
  }

  return {
    trigger: 'click',
    action: 'jumpFrame',
    pageId: candidate.pageId,
    frameId: candidate.frameId,
  }
}

function normalizeSegmentedInteractions(instance: HmiSegmentedComponentInstance) {
  const interactions = Array.isArray(instance.optionInteractions) ? instance.optionInteractions : []
  instance.optionInteractions = instance.options.map((_, index) =>
    normalizePrototypeInteraction(interactions[index])
  )
  return instance.optionInteractions
}

function normalizeTextAlign(value: unknown): HmiTextAlign {
  return value === 'center' || value === 'right' ? value : 'left'
}

function normalizeTextResizeMode(value: unknown): HmiTextResizeMode {
  if (value === 'autoHeight' || value === 'fixed') return value
  return 'autoWidth'
}

function textResizeModeClass(mode: HmiTextResizeMode) {
  if (mode === 'autoHeight') return 'is-auto-height'
  if (mode === 'fixed') return 'is-fixed'
  return 'is-auto-width'
}

function measureTextComponent(instance: HmiTextComponentInstance) {
  if (!document.body) {
    return { width: instance.width, height: instance.height }
  }

  const probe = document.createElement('div')
  probe.textContent = instance.text || '文本'
  probe.style.position = 'fixed'
  probe.style.left = '-10000px'
  probe.style.top = '-10000px'
  probe.style.visibility = 'hidden'
  probe.style.pointerEvents = 'none'
  probe.style.boxSizing = 'border-box'
  probe.style.fontFamily = `${instance.fontFamily || DEFAULT_TEXT_FONT_FAMILY}, PingFang SC, sans-serif`
  probe.style.fontSize = `${instance.fontSize}px`
  probe.style.fontWeight = String(instance.fontWeight)
  probe.style.lineHeight = String(instance.lineHeight)
  probe.style.letterSpacing = `${instance.letterSpacing}px`
  probe.style.wordBreak = 'break-word'
  probe.style.whiteSpace = instance.textResizeMode === 'autoWidth' ? 'pre' : 'pre-wrap'
  if (instance.textResizeMode !== 'autoWidth') probe.style.width = `${Math.max(instance.width, 24)}px`

  document.body.append(probe)
  const width = Math.ceil(probe.scrollWidth || probe.getBoundingClientRect().width)
  const height = Math.ceil(probe.scrollHeight || probe.getBoundingClientRect().height)
  probe.remove()

  return {
    width: Math.max(width, 12),
    height: Math.max(height, Math.ceil(instance.fontSize * instance.lineHeight)),
  }
}

function applyTextAutoSize(instance: HmiTextComponentInstance) {
  if (instance.textResizeMode === 'fixed') return

  const measured = measureTextComponent(instance)
  if (instance.textResizeMode === 'autoWidth') {
    instance.width = measured.width
    instance.height = measured.height
    return
  }

  instance.height = measured.height
}

function normalizeTextComponent(instance: HmiTextComponentInstance) {
  instance.text = typeof instance.text === 'string' ? instance.text : '双击编辑文本'
  instance.fontFamily =
    typeof instance.fontFamily === 'string' && instance.fontFamily.trim()
      ? instance.fontFamily.trim()
      : DEFAULT_TEXT_FONT_FAMILY
  instance.fontSize = Math.min(Math.max(Number(instance.fontSize) || 24, 8), 160)
  instance.fontWeight = Math.min(Math.max(Number(instance.fontWeight) || 400, 100), 900)
  instance.color =
    typeof instance.color === 'string' && instance.color.trim()
      ? instance.color.trim()
      : DEFAULT_TEXT_COLOR
  instance.textAlign = normalizeTextAlign(instance.textAlign)
  instance.lineHeight = Math.min(Math.max(Number(instance.lineHeight) || 1.35, 0.8), 3)
  instance.letterSpacing = Math.min(Math.max(Number(instance.letterSpacing) || 0, -20), 80)
  instance.textResizeMode = normalizeTextResizeMode(instance.textResizeMode)
  applyTextAutoSize(instance)
  return instance
}

function normalizeRectangleComponent(instance: HmiRectangleComponentInstance) {
  instance.fillColor =
    typeof instance.fillColor === 'string' && instance.fillColor.trim()
      ? instance.fillColor.trim()
      : DEFAULT_RECTANGLE_FILL
  instance.stroke =
    typeof instance.stroke === 'string' && instance.stroke.trim()
      ? instance.stroke.trim()
      : DEFAULT_RECTANGLE_STROKE
  instance.strokeWidth = Math.min(Math.max(Number(instance.strokeWidth) || 0, 0), 80)
  instance.cornerRadius = Math.min(Math.max(Number(instance.cornerRadius) || 0, 0), 999)
  const opacity = Number(instance.opacity)
  instance.opacity = Number.isFinite(opacity) ? Math.min(Math.max(opacity, 0), 1) : 1
  return instance
}

function normalizeComponentInstance(
  value: unknown,
  index: number,
  fallbackFrameId: string | null = null
): HmiComponentInstance | null {
  if (!value || typeof value !== 'object') return null

  const candidate = value as Partial<HmiComponentInstance>
  const isRectangleCandidate = candidate.type === 'rectangle'
  const base = {
    id: typeof candidate.id === 'string' && candidate.id ? candidate.id : crypto.randomUUID(),
    name:
      typeof candidate.name === 'string' && candidate.name.trim()
        ? candidate.name.trim()
        : `组件 ${index + 1}`,
    frameId:
      typeof candidate.frameId === 'string'
        ? candidate.frameId
        : fallbackFrameId,
    x: Number(candidate.x) || 0,
    y: Number(candidate.y) || 0,
    width: Math.max(
      Number(candidate.width) || (isRectangleCandidate ? DEFAULT_RECTANGLE_SIZE : 120),
      isRectangleCandidate ? MIN_RECTANGLE_SIZE : 40
    ),
    height: Math.max(
      Number(candidate.height) || (isRectangleCandidate ? DEFAULT_RECTANGLE_SIZE : 44),
      isRectangleCandidate ? MIN_RECTANGLE_SIZE : 32
    ),
    groupId:
      typeof candidate.groupId === 'string' && candidate.groupId.trim()
        ? candidate.groupId.trim()
        : undefined,
    groupName:
      typeof candidate.groupName === 'string' && candidate.groupName.trim()
        ? candidate.groupName.trim()
        : undefined,
    interaction: normalizePrototypeInteraction(candidate.interaction),
  }

  if (candidate.type === 'segmentedControl' && Array.isArray(candidate.options)) {
    const instance: HmiSegmentedComponentInstance = {
      ...base,
      type: 'segmentedControl',
      name: base.name === `组件 ${index + 1}` ? `分段选择器 ${index + 1}` : base.name,
      selectedIndex: Math.min(Math.max(Number(candidate.selectedIndex) || 0, 0), candidate.options.length - 1),
      options: candidate.options.map((option) => String(option || '') || '选项').slice(0, 8),
      optionInteractions: Array.isArray(candidate.optionInteractions)
        ? candidate.optionInteractions.map(normalizePrototypeInteraction)
        : [],
    }
    normalizeSegmentedInteractions(instance)
    return instance
  }

  if (candidate.type === 'text') {
    return normalizeTextComponent({
      ...base,
      type: 'text',
      name: base.name === `组件 ${index + 1}` ? `文本 ${index + 1}` : base.name,
      text: typeof candidate.text === 'string' ? candidate.text : '文本',
      fontFamily:
        typeof candidate.fontFamily === 'string' && candidate.fontFamily.trim()
          ? candidate.fontFamily.trim()
          : DEFAULT_TEXT_FONT_FAMILY,
      fontSize: Number(candidate.fontSize) || 24,
      fontWeight: Number(candidate.fontWeight) || 400,
      color:
        typeof candidate.color === 'string' && candidate.color.trim()
          ? candidate.color.trim()
          : DEFAULT_TEXT_COLOR,
      textAlign: normalizeTextAlign(candidate.textAlign),
      lineHeight: Number(candidate.lineHeight) || 1.35,
      letterSpacing: Number(candidate.letterSpacing) || 0,
      textResizeMode: normalizeTextResizeMode(candidate.textResizeMode),
    })
  }

  if (candidate.type === 'rectangle') {
    const rectangleCandidate = candidate as Partial<HmiRectangleComponentInstance> & { fill?: string }
    return normalizeRectangleComponent({
      ...base,
      type: 'rectangle',
      name: base.name === `组件 ${index + 1}` ? `矩形 ${index + 1}` : base.name,
      fillColor:
        typeof rectangleCandidate.fillColor === 'string' && rectangleCandidate.fillColor.trim()
          ? rectangleCandidate.fillColor.trim()
          : typeof rectangleCandidate.fill === 'string' && rectangleCandidate.fill.trim()
            ? rectangleCandidate.fill.trim()
            : DEFAULT_RECTANGLE_FILL,
      stroke:
        typeof rectangleCandidate.stroke === 'string' && rectangleCandidate.stroke.trim()
          ? rectangleCandidate.stroke.trim()
          : DEFAULT_RECTANGLE_STROKE,
      strokeWidth: Number(rectangleCandidate.strokeWidth) || 0,
      cornerRadius: Number(rectangleCandidate.cornerRadius) || 0,
      opacity: typeof rectangleCandidate.opacity === 'number' ? rectangleCandidate.opacity : 1,
    })
  }

  if (candidate.type === 'htmlComponent') {
    return {
      ...base,
      type: 'htmlComponent',
      name: base.name === `组件 ${index + 1}` ? `HTML 组件 ${index + 1}` : base.name,
      componentDefId:
        typeof candidate.componentDefId === 'string' && candidate.componentDefId
          ? candidate.componentDefId
          : crypto.randomUUID(),
      html: typeof candidate.html === 'string' ? candidate.html : '',
    }
  }

  return null
}

function cleanPagePrototypeInteractions(pageId: string) {
  pages.forEach((page) => {
    page.components.forEach((component) => {
      if (component.type !== 'segmentedControl' || !Array.isArray(component.optionInteractions)) return

      component.optionInteractions = component.optionInteractions.map((interaction) =>
        interaction?.action === 'jumpFrame' && interaction.pageId === pageId ? null : interaction
      )
    })
  })
}

function cleanPopupPrototypeInteractions(popupId: string) {
  pages.forEach((page) => {
    page.components.forEach((component) => {
      if (component.type !== 'segmentedControl' || !Array.isArray(component.optionInteractions)) return

      component.optionInteractions = component.optionInteractions.map((interaction) =>
        interaction?.action === 'openPopup' && interaction.popupId === popupId ? null : interaction
      )
    })
  })
}

function isValidPrototypeInteraction(interaction: HmiSegmentedOptionInteraction) {
  if (!interaction) return false
  if (interaction.action === 'openOverlay') {
    const overlayId = normalizeOverlayResourceId(interaction.overlayId)
    return overlayResources.some((resource) => resource.id === overlayId && resource.enabled)
  }
  if (interaction.action === 'openPopup') {
    return popupDefinitions.some((popup) => popup.id === interaction.popupId)
  }
  const page = pages.find((item) => item.id === interaction.pageId)
  return !!page?.frames.some((frame) => frame.id === interaction.frameId)
}

function prototypeInteractionAttributes(interaction: HmiPrototypeInteraction | null | undefined) {
  const normalized = normalizePrototypeInteraction(interaction)
  if (!isValidPrototypeInteraction(normalized) || !normalized) return ''

  let attrs = ` data-prototype-trigger="${normalized.trigger}" data-prototype-action="${normalized.action}"`
  if (normalized.action === 'jumpFrame') {
    attrs += ` data-jump-page-id="${escapeHtml(normalized.pageId)}" data-jump-frame-id="${escapeHtml(normalized.frameId)}"`
  } else if (normalized.action === 'openPopup') {
    attrs += ` data-open-popup-id="${escapeHtml(normalized.popupId)}"`
  } else {
    attrs += ` data-open-overlay-id="${escapeHtml(normalized.overlayId)}"`
  }
  return attrs
}

function applyStatusBarGestureAttributes(source: HTMLElement | null, interaction: HmiShellContainerInteraction | null | undefined) {
  if (!source) return

  const normalized = normalizeShellContainerInteraction(interaction, 'statusBar')
  if (!normalized?.enabled || normalized.action !== 'openOverlay') return

  const overlayId = normalizeOverlayResourceId(normalized.overlayId)
  source.setAttribute('data-shell-gesture', normalized.trigger === 'swipeDown' ? 'swipe-down' : 'drag-down')
  source.setAttribute('data-gesture-action', 'open-overlay')
  source.setAttribute('data-overlay-target', overlayId)
  source.setAttribute('data-gesture-threshold', String(Math.round(normalized.threshold)))
}

function shellContainerInteractionAttributes(shellFrame: HmiShellFrame) {
  const interaction = normalizeShellContainerInteraction(shellFrame.containerInteraction, shellFrame.role)
  if (!interaction?.enabled || interaction.action !== 'openOverlay') return ''
  const overlayId = normalizeOverlayResourceId(interaction.overlayId)
  if (!overlayResources.some((resource) => resource.id === overlayId && resource.enabled)) return ''
  const shellGesture = interaction.trigger === 'swipeDown' ? 'swipe-down' : 'drag-down'

  return [
    `data-shell-container-trigger="${interaction.trigger}"`,
    'data-shell-container-action="openOverlay"',
    `data-open-overlay-id="${escapeHtml(overlayId)}"`,
    `data-shell-drag-threshold="${Math.round(interaction.threshold)}"`,
    `data-shell-gesture="${shellGesture}"`,
    'data-gesture-action="open-overlay"',
    `data-overlay-target="${escapeHtml(overlayId)}"`,
    `data-gesture-threshold="${Math.round(interaction.threshold)}"`,
  ].join(' ')
}

function createBlankDocument(name = `HMI Layers ${savedDocuments.length + 1}`): HmiSavedDocument {
  const page = createDefaultPage()
  const now = new Date().toISOString()

  return {
    id: crypto.randomUUID(),
    name,
    createdAt: now,
    updatedAt: now,
    activePageId: page.id,
    pages: [page],
    pageViewStates: {
      [page.id]: { ...DEFAULT_CANVAS_VIEW_STATE },
    },
    canvasScale: 1,
    canvasPanX: 0,
    canvasPanY: 0,
    canvasBackground: DEFAULT_CANVAS_BACKGROUND,
    nextComponentIndex: 1,
    nextFrameIndex: 1,
    nextPageIndex: 2,
    popupModules: clonePopupModules(DEFAULT_POPUP_MODULES),
    popupDefinitions: [],
    systemShellItems: cloneSystemShellItems(DEFAULT_SYSTEM_SHELL_ITEMS),
    systemShell: normalizeSystemShellConfig(undefined),
    overlayResources: cloneOverlayResources(DEFAULT_OVERLAY_RESOURCES),
    overlayFrames: normalizeOverlayFrames(undefined, DEFAULT_OVERLAY_RESOURCES),
  }
}

function clonePages(sourcePages: HmiPageInstance[]) {
  return JSON.parse(JSON.stringify(sourcePages)) as HmiPageInstance[]
}

function normalizeCanvasPanValue(value: unknown, fallback = 0) {
  const number = Number(value)
  return Number.isFinite(number) ? Math.round(number) : fallback
}

function normalizeCanvasViewState(
  value: unknown,
  fallback: HmiCanvasViewState | null = null
): HmiCanvasViewState | null {
  if (!value || typeof value !== 'object') return fallback ? { ...fallback } : null

  const candidate = value as Partial<HmiCanvasViewState>
  return {
    canvasScale: clampCanvasScale(Number(candidate.canvasScale) || fallback?.canvasScale || DEFAULT_CANVAS_VIEW_STATE.canvasScale),
    canvasPanX: normalizeCanvasPanValue(candidate.canvasPanX, fallback?.canvasPanX ?? DEFAULT_CANVAS_VIEW_STATE.canvasPanX),
    canvasPanY: normalizeCanvasPanValue(candidate.canvasPanY, fallback?.canvasPanY ?? DEFAULT_CANVAS_VIEW_STATE.canvasPanY),
  }
}

function clonePageViewStates(source: HmiPageViewStates) {
  return JSON.parse(JSON.stringify(source)) as HmiPageViewStates
}

function normalizePageViewStates(
  value: unknown,
  documentPages: HmiPageInstance[],
  activePage: string,
  fallbackActiveView: HmiCanvasViewState
) {
  const source = value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  const nextStates: HmiPageViewStates = {}
  const pageIds = new Set(documentPages.map((page) => page.id))

  pageIds.forEach((pageId) => {
    const state = normalizeCanvasViewState(source[pageId])
    if (state) nextStates[pageId] = state
  })

  if (pageIds.has(activePage) && !nextStates[activePage]) {
    nextStates[activePage] = { ...fallbackActiveView }
  }

  return nextStates
}

function currentCanvasViewState(): HmiCanvasViewState {
  return {
    canvasScale: clampCanvasScale(canvasScale),
    canvasPanX: normalizeCanvasPanValue(canvasPanX),
    canvasPanY: normalizeCanvasPanValue(canvasPanY),
  }
}

function pageViewStatesSnapshot() {
  const nextStates = clonePageViewStates(pageViewStates)
  if (activeEditorSurface === 'appContent' && activePageId) {
    nextStates[activePageId] = currentCanvasViewState()
  }
  return nextStates
}

function rememberActivePageCanvasView() {
  if (activeEditorSurface !== 'appContent' || !activePageId) return
  pageViewStates[activePageId] = currentCanvasViewState()
}

function removePageCanvasViewState(pageId: string) {
  if (!pageViewStates[pageId]) return
  const nextStates = clonePageViewStates(pageViewStates)
  delete nextStates[pageId]
  pageViewStates = nextStates
}

function applyCanvasViewState(state: HmiCanvasViewState) {
  canvasScale = clampCanvasScale(state.canvasScale)
  canvasPanX = normalizeCanvasPanValue(state.canvasPanX)
  canvasPanY = normalizeCanvasPanValue(state.canvasPanY)
  updateCanvasTransform()
}

function restoreCanvasViewForPage(pageId: string) {
  const state = pageViewStates[pageId]
  if (!state) return false
  applyCanvasViewState(state)
  return true
}

function initializeCanvasViewForCurrentPage() {
  const objects = allCanvasObjects()
  if (objects.length > 0) {
    fitViewToObjects(objects)
    return
  }

  applyCanvasViewState(DEFAULT_CANVAS_VIEW_STATE)
}

function restoreOrInitializeCanvasViewForPage(pageId: string) {
  if (!restoreCanvasViewForPage(pageId)) initializeCanvasViewForCurrentPage()
}

function documentItemCounts(document: HmiSavedDocument) {
  const frameCount = document.pages.reduce((total, page) => total + page.frames.length, 0)
  const componentCount = document.pages.reduce((total, page) => total + page.components.length, 0)

  return {
    pageCount: document.pages.length,
    frameCount,
    componentCount,
  }
}

function normalizeSavedDocument(value: unknown, index: number): HmiSavedDocument | null {
  if (!value || typeof value !== 'object') return null

  const candidate = value as Partial<HmiSavedDocument>
  const pagesValue = Array.isArray(candidate.pages) ? candidate.pages : []
  const normalizedPages = pagesValue
    .map((page, pageIndex) => {
      if (!page || typeof page !== 'object') return null
      const pageCandidate = page as Partial<HmiPageInstance>
      const pageModuleId =
        typeof pageCandidate.moduleId === 'string' && pageCandidate.moduleId
          ? pageCandidate.moduleId
          : undefined
      const normalizedPage: HmiPageInstance = {
        id: typeof pageCandidate.id === 'string' && pageCandidate.id ? pageCandidate.id : crypto.randomUUID(),
        name: typeof pageCandidate.name === 'string' && pageCandidate.name ? pageCandidate.name : `Page ${pageIndex + 1}`,
        frames: Array.isArray(pageCandidate.frames)
          ? pageCandidate.frames.map((frame) => {
              const frameCandidate = frame as Partial<HmiFrameInstance>
              const normalizedFrame = {
                ...frameCandidate,
                id: typeof frameCandidate.id === 'string' && frameCandidate.id ? frameCandidate.id : crypto.randomUUID(),
                name:
                  typeof frameCandidate.name === 'string' && frameCandidate.name
                    ? frameCandidate.name
                    : 'Frame',
                x: Number(frameCandidate.x) || 0,
                y: Number(frameCandidate.y) || 0,
                width: Math.max(Number(frameCandidate.width) || DEFAULT_APP_FRAME_WIDTH, 240),
                height: Math.max(Number(frameCandidate.height) || DEFAULT_APP_FRAME_HEIGHT, 160),
                fill: normalizeFrameFill(frameCandidate.fill),
                showStatusBar: frameCandidate.showStatusBar !== false,
                showBottomDock: frameCandidate.showBottomDock !== false,
              } satisfies HmiFrameInstance
              if (typeof frameCandidate.moduleId === 'string' && frameCandidate.moduleId) {
                normalizedFrame.moduleId = frameCandidate.moduleId
              }
              return normalizedFrame
            })
          : [],
        components: Array.isArray(pageCandidate.components)
          ? pageCandidate.components
              .map((component, componentIndex) => normalizeComponentInstance(component, componentIndex))
              .filter((component): component is HmiComponentInstance => !!component)
          : [],
      }

      if (pageModuleId) normalizedPage.moduleId = pageModuleId
      return normalizedPage
    })
    .filter((page): page is HmiPageInstance => !!page)
  const fallbackPage = createDefaultPage()
  const documentPages = normalizedPages.length > 0 ? normalizedPages : [fallbackPage]
  const now = new Date().toISOString()
  const activePage =
    typeof candidate.activePageId === 'string' &&
    documentPages.some((page) => page.id === candidate.activePageId)
      ? candidate.activePageId
      : documentPages[0].id
  const legacyCanvasView =
    normalizeCanvasViewState({
      canvasScale: candidate.canvasScale,
      canvasPanX: candidate.canvasPanX,
      canvasPanY: candidate.canvasPanY,
    }, DEFAULT_CANVAS_VIEW_STATE) ?? DEFAULT_CANVAS_VIEW_STATE
  const normalizedPageViewStates = normalizePageViewStates(
    candidate.pageViewStates,
    documentPages,
    activePage,
    legacyCanvasView
  )
  const activeCanvasView = normalizedPageViewStates[activePage] ?? legacyCanvasView
  const normalizedPopupModules = normalizePopupModules(candidate.popupModules)
  const normalizedPopupDefinitions = normalizePopupDefinitions(
    candidate.popupDefinitions,
    normalizedPopupModules
  )
  const normalizedSystemShellItems = normalizeSystemShellItems(candidate.systemShellItems)
  const normalizedSystemShell = normalizeSystemShellConfig(candidate.systemShell)
  const normalizedOverlayResources = normalizeOverlayResources(candidate.overlayResources)
  const normalizedOverlayFrames = normalizeOverlayFrames(candidate.overlayFrames, normalizedOverlayResources)

  return {
    id: typeof candidate.id === 'string' && candidate.id ? candidate.id : crypto.randomUUID(),
    name: typeof candidate.name === 'string' && candidate.name ? candidate.name : `HMI Layers ${index + 1}`,
    createdAt: typeof candidate.createdAt === 'string' ? candidate.createdAt : now,
    updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : now,
    activePageId: activePage,
    pages: documentPages,
    pageViewStates: normalizedPageViewStates,
    canvasScale: activeCanvasView.canvasScale,
    canvasPanX: activeCanvasView.canvasPanX,
    canvasPanY: activeCanvasView.canvasPanY,
    canvasBackground: normalizeCanvasBackground(candidate.canvasBackground),
    nextComponentIndex: Math.max(Number(candidate.nextComponentIndex) || 1, 1),
    nextFrameIndex: Math.max(Number(candidate.nextFrameIndex) || 1, 1),
    nextPageIndex: Math.max(Number(candidate.nextPageIndex) || documentPages.length + 1, documentPages.length + 1),
    popupModules: normalizedPopupModules,
    popupDefinitions: normalizedPopupDefinitions,
    systemShellItems: normalizedSystemShellItems,
    systemShell: normalizedSystemShell,
    overlayResources: normalizedOverlayResources,
    overlayFrames: normalizedOverlayFrames,
  }
}

function loadSavedDocuments() {
  try {
    const raw = window.localStorage.getItem(DOCUMENT_STORAGE_KEY)
    if (!raw) return []

    const parsed = JSON.parse(raw) as unknown
    const packageCandidate = parsed && typeof parsed === 'object' ? (parsed as { documents?: unknown }) : {}
    const source: unknown[] = Array.isArray(parsed)
      ? parsed
      : Array.isArray(packageCandidate.documents)
        ? packageCandidate.documents
        : []
    return source
      .map((item, index) => normalizeSavedDocument(item, index))
      .filter((document): document is HmiSavedDocument => !!document)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  } catch (error) {
    console.warn('Failed to load HMI documents', error)
    return []
  }
}

function saveDocumentList() {
  if (collaborationSession) return

  const payload = {
    version: 1,
    updatedAt: new Date().toISOString(),
    documents: savedDocuments,
  }

  window.localStorage.setItem(DOCUMENT_STORAGE_KEY, JSON.stringify(payload))
}

function activeDocument() {
  return activeDocumentId ? savedDocuments.find((document) => document.id === activeDocumentId) ?? null : null
}

function cloneDocument(document: HmiSavedDocument) {
  return JSON.parse(JSON.stringify(document)) as HmiSavedDocument
}

function documentPersistSignature(document: HmiSavedDocument) {
  const snapshot = cloneDocument(document)
  snapshot.updatedAt = ''
  return JSON.stringify(snapshot)
}

function documentHistorySignature(document: HmiSavedDocument) {
  const snapshot = cloneDocument(document)
  snapshot.updatedAt = ''
  snapshot.activePageId = ''
  snapshot.pageViewStates = {}
  snapshot.canvasScale = 1
  snapshot.canvasPanX = 0
  snapshot.canvasPanY = 0
  return JSON.stringify(snapshot)
}

function resetHistoryCoalescing() {
  historyCoalesceState = null
}

function clearEditHistory() {
  undoStack = []
  redoStack = []
  resetHistoryCoalescing()
  updateHistoryControls()
}

function recordUndoSnapshot(previousDocument: HmiSavedDocument, nextDocument: HmiSavedDocument, historyGroupKey?: string | null) {
  if (isRestoringHistory) return
  if (documentHistorySignature(previousDocument) === documentHistorySignature(nextDocument)) return

  const now = Date.now()
  const shouldCoalesce =
    !!historyGroupKey &&
    historyCoalesceState?.key === historyGroupKey &&
    now - historyCoalesceState.updatedAt <= EDIT_HISTORY_COALESCE_MS

  if (!shouldCoalesce) {
    undoStack.push(cloneDocument(previousDocument))
    if (undoStack.length > EDIT_HISTORY_LIMIT) undoStack.splice(0, undoStack.length - EDIT_HISTORY_LIMIT)
  }

  historyCoalesceState = historyGroupKey ? { key: historyGroupKey, updatedAt: now } : null
  redoStack = []
}

function persistDocumentSnapshot(snapshot: HmiSavedDocument) {
  const document = activeDocument()
  if (!document) return

  const normalizedSnapshot =
    normalizeSavedDocument(
      {
        ...snapshot,
        updatedAt: new Date().toISOString(),
      },
      savedDocuments.length
    ) ?? snapshot

  Object.assign(document, normalizedSnapshot)
  upsertSavedDocument(document)

  if (collaborationSession && collaborationDoc && collaborationSnapshot) {
    collaborationDoc.transact(() => {
      collaborationSnapshot?.set('snapshot', cloneDocument(normalizedSnapshot))
    }, LOCAL_COLLAB_ORIGIN)
  }

  saveDocumentList()
  updateHistoryControls()
}

function restoreDocumentFromHistory(snapshot: HmiSavedDocument) {
  const document = activeDocument()
  if (!document) return

  const livePageViewStates = normalizePageViewStates(
    pageViewStatesSnapshot(),
    snapshot.pages,
    snapshot.activePageId,
    currentCanvasViewState()
  )
  const liveActiveView = livePageViewStates[snapshot.activePageId] ?? currentCanvasViewState()

  isRestoringHistory = true
  try {
    persistDocumentSnapshot({
      ...snapshot,
      id: document.id,
      name: document.name,
      createdAt: document.createdAt,
      pageViewStates: livePageViewStates,
      canvasScale: liveActiveView.canvasScale,
      canvasPanX: liveActiveView.canvasPanX,
      canvasPanY: liveActiveView.canvasPanY,
    })
    const restored = activeDocument()
    if (!restored) return
    applyDocumentState(restored)
    updateCanvasAppearance()
    updateCanvasTransform()
    renderAll()
  } finally {
    isRestoringHistory = false
    resetHistoryCoalescing()
  }
}

function undoActiveDocument() {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const document = activeDocument()
  if (!document || undoStack.length === 0) return

  if (documentSaveTimer !== null) {
    window.clearTimeout(documentSaveTimer)
    documentSaveTimer = null
  }

  const currentSnapshot = currentDocumentSnapshot(document)
  const previousSnapshot = undoStack.pop()
  if (!previousSnapshot) return

  redoStack.push(cloneDocument(currentSnapshot))
  restoreDocumentFromHistory(previousSnapshot)
}

function redoActiveDocument() {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const document = activeDocument()
  if (!document || redoStack.length === 0) return

  if (documentSaveTimer !== null) {
    window.clearTimeout(documentSaveTimer)
    documentSaveTimer = null
  }

  const currentSnapshot = currentDocumentSnapshot(document)
  const nextSnapshot = redoStack.pop()
  if (!nextSnapshot) return

  undoStack.push(cloneDocument(currentSnapshot))
  if (undoStack.length > EDIT_HISTORY_LIMIT) undoStack.splice(0, undoStack.length - EDIT_HISTORY_LIMIT)
  restoreDocumentFromHistory(nextSnapshot)
}

function updateHistoryControls() {
  const undoButton = document.getElementById('undoButton') as HTMLButtonElement | null
  const redoButton = document.getElementById('redoButton') as HTMLButtonElement | null
  const status = document.getElementById('historyStatus')
  const readOnly = isReadOnlySession()

  if (undoButton) {
    undoButton.disabled = readOnly || undoStack.length === 0
    undoButton.title = undoStack.length > 0 ? `可撤销 ${undoStack.length} 步` : '暂无可撤销操作'
  }
  if (redoButton) {
    redoButton.disabled = readOnly || redoStack.length === 0
    redoButton.title = redoStack.length > 0 ? `可重做 ${redoStack.length} 步` : '暂无可重做操作'
  }
  if (status) status.textContent = `${undoStack.length} / ${redoStack.length}`
}

function historyGroupKeyForField(field: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement) {
  const target = selectionTarget ? targetKey(selectionTarget.kind, selectionTarget.id) : 'canvas'
  const fieldKey =
    field.id ||
    field.name ||
    field.getAttribute('data-segment-option-index') ||
    field.getAttribute('aria-label') ||
    field.tagName.toLowerCase()
  return `${activeEditorSurface}:${target}:${fieldKey}`
}

function upsertSavedDocument(document: HmiSavedDocument) {
  const normalizedDocument = normalizeSavedDocument(document, savedDocuments.length) ?? document
  savedDocuments = [
    normalizedDocument,
    ...savedDocuments.filter((item) => item.id !== normalizedDocument.id),
  ].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  return normalizedDocument
}

function currentDocumentSnapshot(document: HmiSavedDocument): HmiSavedDocument {
  const nextPageViewStates = pageViewStatesSnapshot()
  const activePageView = nextPageViewStates[activePageId] ?? currentCanvasViewState()

  return {
    ...document,
    activePageId,
    pages: clonePages(pages),
    pageViewStates: nextPageViewStates,
    canvasScale: activePageView.canvasScale,
    canvasPanX: activePageView.canvasPanX,
    canvasPanY: activePageView.canvasPanY,
    canvasBackground,
    nextComponentIndex,
    nextFrameIndex,
    nextPageIndex,
    popupModules: clonePopupModules(popupModules),
    popupDefinitions: JSON.parse(JSON.stringify(popupDefinitions)) as PopupDefinition[],
    systemShellItems: cloneSystemShellItems(systemShellItems),
    systemShell: cloneSystemShellConfig(systemShell),
    overlayResources: cloneOverlayResources(overlayResources),
    overlayFrames: cloneOverlayFrames(overlayFrames),
    updatedAt: new Date().toISOString(),
  }
}

function saveActiveDocument(historyGroupKey?: string | null) {
  if (isApplyingRemoteDocument) return
  if (isRestoringHistory) return
  if (!canEditDocument()) return

  const document = activeDocument()
  if (!document) return

  if (documentSaveTimer !== null) {
    window.clearTimeout(documentSaveTimer)
    documentSaveTimer = null
  }
  const snapshot = currentDocumentSnapshot(document)
  if (documentPersistSignature(document) === documentPersistSignature(snapshot)) return

  recordUndoSnapshot(document, snapshot, historyGroupKey)
  Object.assign(document, snapshot)
  upsertSavedDocument(document)

  if (collaborationSession && collaborationDoc && collaborationSnapshot) {
    collaborationDoc.transact(() => {
      collaborationSnapshot?.set('snapshot', cloneDocument(snapshot))
    }, LOCAL_COLLAB_ORIGIN)
  }

  saveDocumentList()
  updateHistoryControls()
}

function scheduleActiveDocumentSave(delay = 300) {
  if (!activeDocumentId || isApplyingRemoteDocument) return
  if (!canEditDocument()) return
  if (documentSaveTimer !== null) window.clearTimeout(documentSaveTimer)
  documentSaveTimer = window.setTimeout(() => {
    documentSaveTimer = null
    saveActiveDocument()
  }, delay)
}

function formatUpdatedAt(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '刚刚'

  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function loadStoredCollaborationSession() {
  try {
    const raw = window.localStorage.getItem(COLLAB_SESSION_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CollaborationSession
    if (!parsed?.token || !parsed?.user?.id) return null
    return parsed
  } catch {
    return null
  }
}

function saveStoredCollaborationSession(session: CollaborationSession | null) {
  if (!session) {
    window.localStorage.removeItem(COLLAB_SESSION_STORAGE_KEY)
    return
  }

  window.localStorage.setItem(COLLAB_SESSION_STORAGE_KEY, JSON.stringify(session))
}

function isCollaborationUser(value: unknown): value is CollaborationUser {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<CollaborationUser>
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.username === 'string' &&
    typeof candidate.color === 'string'
  )
}

function isCollaborationCursor(value: unknown): value is CollaborationCursor {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<CollaborationCursor>
  return Number.isFinite(candidate.x) && Number.isFinite(candidate.y)
}

function collaborationAwareness() {
  return collaborationProvider?.awareness as
    | {
        clientID?: number
        getStates: () => Map<number, unknown>
      }
    | undefined
}

function currentAwarenessClientId() {
  return collaborationAwareness()?.clientID ?? -1
}

function canEditDocument() {
  return !collaborationSession || collaborationSession.user.role !== 'viewer'
}

function isReadOnlySession() {
  return Boolean(collaborationSession && collaborationSession.user.role === 'viewer')
}

function showReadOnlyNotice() {
  if (!isReadOnlySession()) return
  window.alert('当前账号为只读权限，可以查看和预览，不能修改画布内容。')
}

function updateCollaborationStatus(status = collaborationStatus) {
  collaborationStatus = status
  const node = document.getElementById('collabStatus')
  if (!node) return

  const isOnline = status === '在线'
  const userCount = Math.max(collaborationUsers.length, collaborationSession ? 1 : 0)
  const textNode = node.querySelector('span:last-child')
  node.classList.toggle('is-online', isOnline)
  node.classList.toggle('is-read-only', isReadOnlySession())
  if (textNode) {
    textNode.textContent = collaborationSession
      ? `${isReadOnlySession() ? '只读 · ' : ''}${status} · ${userCount}人`
      : '本地'
  }
}

function updateCollaborationUsers() {
  const users = new Map<string, CollaborationUser>()
  const presences: CollaborationPresence[] = []
  if (collaborationSession) users.set(collaborationSession.user.id, collaborationSession.user)

  collaborationAwareness()?.getStates().forEach((state, clientId) => {
    const awarenessState = state as {
      user?: unknown
      cursor?: unknown
      editing?: unknown
      updatedAt?: unknown
    }
    const user = awarenessState.user
    if (!isCollaborationUser(user)) return

    users.set(user.id, user)
    presences.push({
      clientId,
      user,
      cursor: isCollaborationCursor(awarenessState.cursor) ? awarenessState.cursor : null,
      editing: typeof awarenessState.editing === 'string' ? awarenessState.editing : '正在查看画布',
      updatedAt: typeof awarenessState.updatedAt === 'number' ? awarenessState.updatedAt : Date.now(),
    })
  })

  collaborationUsers = Array.from(users.values())
  collaborationPresences = presences
  updateCollaborationStatus()
  renderCollaborationPresence()
}

function renderCollaborationPresence() {
  const layer = document.getElementById('collaborationLayer')
  const dock = document.getElementById('presenceDock')
  if (!layer || !dock) return

  const localClientId = currentAwarenessClientId()
  const remotePresences = collaborationPresences.filter((presence) => presence.clientId !== localClientId)
  const activePresences = remotePresences.filter((presence) => presence.cursor)

  layer.innerHTML = activePresences
    .map((presence) => {
      const cursor = presence.cursor
      if (!cursor) return ''
      const left = canvasToViewportX(cursor.x)
      const top = canvasToViewportY(cursor.y)

      return `
        <div class="remote-cursor" style="left: ${left}px; top: ${top}px; color: ${escapeHtml(presence.user.color)};">
          <div class="remote-cursor-pointer"></div>
          <div class="remote-cursor-label">
            <span class="team-avatar" style="background: ${escapeHtml(presence.user.color)}">${escapeHtml(userInitial(presence.user))}</span>
            <span>${escapeHtml(presence.user.name)}</span>
          </div>
        </div>
      `
    })
    .join('')

  dock.innerHTML = remotePresences
    .filter((presence) => presence.editing)
    .slice(0, 4)
    .map(
      (presence) => `
        <div class="presence-card">
          <span class="team-avatar" style="background: ${escapeHtml(presence.user.color)}">${escapeHtml(userInitial(presence.user))}</span>
          <strong>${escapeHtml(presence.user.name)}</strong>
          <span>${escapeHtml(presence.editing)}</span>
        </div>
      `
    )
    .join('')
}

function canvasObjectLabel(object: HmiCanvasObject) {
  return 'fill' in object ? object.name : object.name
}

function selectionEditingLabel() {
  if (selectedTargetKeys.size > 1) return `正在编辑 ${selectedTargetKeys.size} 个对象`
  const frame = selectedFrame()
  if (frame) return `正在编辑 ${canvasObjectLabel(frame)}`
  const component = selectedComponent()
  if (component) return `正在编辑 ${canvasObjectLabel(component)}`
  return '正在查看画布'
}

function updateLocalEditingPresence(label = selectionEditingLabel()) {
  if (!collaborationProvider || !collaborationSession) return
  collaborationProvider.setAwarenessField('editing', label)
  collaborationProvider.setAwarenessField('updatedAt', Date.now())
}

function updateLocalCursorPresence(event: PointerEvent) {
  if (!collaborationProvider || !collaborationSession) return
  collaborationProvider.setAwarenessField('cursor', screenToCanvas(event.clientX, event.clientY))
  collaborationProvider.setAwarenessField('updatedAt', Date.now())
}

function clearLocalCursorPresence() {
  if (!collaborationProvider || !collaborationSession) return
  collaborationProvider.setAwarenessField('cursor', null)
  collaborationProvider.setAwarenessField('updatedAt', Date.now())
}

function disconnectCollaboration() {
  collaborationProvider?.destroy()
  collaborationDoc?.destroy()
  collaborationProvider = null
  collaborationDoc = null
  collaborationSnapshot = null
  collaborationUsers = []
  collaborationPresences = []
  collaborationStatus = collaborationSession ? '离线' : '本地'
  updateCollaborationStatus()
  renderCollaborationPresence()
}

function applyDocumentState(document: HmiSavedDocument) {
  activeDocumentId = document.id
  pages = clonePages(document.pages)
  if (pages.length === 0) pages = [createDefaultPage()]
  activePageId = pages.some((page) => page.id === document.activePageId) ? document.activePageId : pages[0].id
  frameInstances = pages.find((page) => page.id === activePageId)?.frames ?? pages[0].frames
  componentInstances = pages.find((page) => page.id === activePageId)?.components ?? pages[0].components
  const legacyCanvasView =
    normalizeCanvasViewState({
      canvasScale: document.canvasScale,
      canvasPanX: document.canvasPanX,
      canvasPanY: document.canvasPanY,
    }, DEFAULT_CANVAS_VIEW_STATE) ?? DEFAULT_CANVAS_VIEW_STATE
  pageViewStates = normalizePageViewStates(document.pageViewStates, pages, activePageId, legacyCanvasView)
  const activeCanvasView = pageViewStates[activePageId] ?? legacyCanvasView
  canvasScale = activeCanvasView.canvasScale
  canvasPanX = activeCanvasView.canvasPanX
  canvasPanY = activeCanvasView.canvasPanY
  canvasBackground = normalizeCanvasBackground(document.canvasBackground)
  nextComponentIndex = Math.max(Number(document.nextComponentIndex) || 1, 1)
  nextFrameIndex = Math.max(Number(document.nextFrameIndex) || 1, 1)
  nextPageIndex = Math.max(Number(document.nextPageIndex) || pages.length + 1, pages.length + 1)
  popupModules = normalizePopupModules(document.popupModules)
  popupDefinitions = normalizePopupDefinitions(document.popupDefinitions, popupModules)
  systemShellItems = normalizeSystemShellItems(document.systemShellItems)
  systemShell = normalizeSystemShellConfig(document.systemShell)
  const statusItem = statusBarShellItem()
  const statusShellFrame = shellFrameForRole('statusBar')
  if (statusItem) statusItem.enabled = !!statusShellFrame?.enabled && systemShell.statusBar.enabled
  const dockItem = bottomDockShellItem()
  const dockShellFrame = shellFrameForRole('bottomDock')
  if (dockItem) dockItem.enabled = dockShellFrame?.enabled !== false
  overlayResources = normalizeOverlayResources(document.overlayResources)
  overlayFrames = normalizeOverlayFrames(document.overlayFrames, overlayResources)
  if (!popupModules.some((module) => module.id === activePopupModuleFilter)) activePopupModuleFilter = 'all'

  const validSelectionKeys = Array.from(selectedTargetKeys).filter((key) => {
    const target = parseTargetKey(key)
    if (!target) return false
    return target.kind === 'frame'
      ? frameInstances.some((frame) => frame.id === target.id)
      : componentInstances.some((component) => component.id === target.id)
  })

  if (validSelectionKeys.length > 0) {
    setSelection(validSelectionKeys)
  } else {
    clearSelection()
  }
}

function applyRemoteDocumentSnapshot(value: unknown) {
  const normalizedDocument = normalizeSavedDocument(value, savedDocuments.length)
  if (!normalizedDocument || normalizedDocument.id !== activeDocumentId) return

  isApplyingRemoteDocument = true
  try {
    upsertSavedDocument(normalizedDocument)
    applyDocumentState(normalizedDocument)
    updateCanvasAppearance()
    updateCanvasTransform()
    renderAll()
  } finally {
    isApplyingRemoteDocument = false
  }
}

function pushActiveSnapshotToCollaboration() {
  if (!collaborationSession || !collaborationDoc || !collaborationSnapshot) return
  const document = activeDocument()
  if (!document) return

  const snapshot = currentDocumentSnapshot(document)
  Object.assign(document, snapshot)
  upsertSavedDocument(document)
  collaborationDoc.transact(() => {
    collaborationSnapshot?.set('snapshot', cloneDocument(snapshot))
  }, LOCAL_COLLAB_ORIGIN)
}

function connectCollaboration(documentId: string) {
  if (!collaborationSession) {
    updateCollaborationStatus('本地')
    return
  }

  disconnectCollaboration()
  const ydoc = new Y.Doc()
  const snapshotMap = ydoc.getMap('hmi')
  collaborationDoc = ydoc
  collaborationSnapshot = snapshotMap
  collaborationStatus = '连接中'
  updateCollaborationStatus()

  snapshotMap.observe((event) => {
    if (event.transaction.origin === LOCAL_COLLAB_ORIGIN) return
    const snapshot = snapshotMap.get('snapshot')
    applyRemoteDocumentSnapshot(snapshot)
  })

  const provider = new HocuspocusProvider({
    url: WS_BASE,
    name: `doc:${documentId}`,
    document: ydoc,
    token: collaborationSession.token,
    onStatus: ({ status }) => {
      const nextStatus =
        status === 'connected' ? '在线' : status === 'connecting' ? '连接中' : '离线'
      updateCollaborationStatus(nextStatus)
    },
    onSynced: ({ state }) => {
      if (!state) return

      const snapshot = snapshotMap.get('snapshot')
      if (snapshot && typeof snapshot === 'object') {
        applyRemoteDocumentSnapshot(snapshot)
      } else {
        pushActiveSnapshotToCollaboration()
      }
      updateCollaborationUsers()
    },
    onAuthenticationFailed: () => {
      updateCollaborationStatus('未授权')
    },
  })

  collaborationProvider = provider
  provider.setAwarenessField('user', collaborationSession.user)
  provider.setAwarenessField('editing', selectionEditingLabel())
  provider.setAwarenessField('updatedAt', Date.now())
  provider.on('awarenessChange', updateCollaborationUsers)
  provider.on('awarenessUpdate', updateCollaborationUsers)
  updateCollaborationUsers()
}

async function apiRequest<T>(path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers)
  if (!headers.has('Content-Type') && options.body) headers.set('Content-Type', 'application/json')
  if (collaborationSession?.token) headers.set('Authorization', `Bearer ${collaborationSession.token}`)

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    throw new Error(`API ${response.status}`)
  }

  return (await response.json()) as T
}

async function loginToTeam(username: string, password: string) {
  const result = await apiRequest<CollaborationSession>('/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })

  collaborationSession = result
  saveStoredCollaborationSession(result)
  await loadTeamDocuments()
  await loadTeamUsers()
  await loadTeamComponentLibrary()
  renderWorkspaceHome()
}

async function logoutFromTeam() {
  try {
    await apiRequest('/logout', { method: 'POST' })
  } catch {
    // Ignore network/logout failures; the local session is cleared either way.
  }

  disconnectCollaboration()
  collaborationSession = null
  teamUsers = []
  saveStoredCollaborationSession(null)
  renderLoginScreen()
}

async function validateStoredSession() {
  if (!collaborationSession) return false

  try {
    const result = await apiRequest<{ user: CollaborationUser }>('/session')
    collaborationSession = { ...collaborationSession, user: result.user }
    saveStoredCollaborationSession(collaborationSession)
    await loadTeamDocuments()
    await loadTeamUsers()
    await loadTeamComponentLibrary()
    return true
  } catch {
    collaborationSession = null
    teamUsers = []
    saveStoredCollaborationSession(null)
    return false
  }
}

async function loadTeamDocuments() {
  const result = await apiRequest<{ documents: HmiSavedDocument[] }>('/documents')
  savedDocuments = result.documents
}

async function loadTeamUsers() {
  if (!collaborationSession || collaborationSession.user.role !== 'admin') {
    teamUsers = collaborationSession ? [collaborationSession.user] : []
    return
  }

  try {
    const result = await apiRequest<{ users: CollaborationUser[] }>('/users')
    teamUsers = result.users
  } catch {
    teamUsers = [collaborationSession.user]
  }
}

function collaborationRoleLabel(role: CollaborationUser['role']) {
  if (role === 'admin') return '管理员'
  if (role === 'viewer') return '查看'
  return '编辑'
}

function userInitial(user: CollaborationUser) {
  return (user.name || user.username || '?').slice(0, 1).toUpperCase()
}

function renderTeamMemberChips() {
  const users = teamUsers.length > 0 ? teamUsers : collaborationSession ? [collaborationSession.user] : []

  return users
    .slice(0, 6)
    .map(
      (user) => `
        <span class="team-member-chip${user.disabled ? ' is-disabled' : ''}" title="${escapeHtml(user.name)} · ${escapeHtml(user.username)}">
          <span class="team-avatar" style="background: ${escapeHtml(user.color)}">${escapeHtml(userInitial(user))}</span>
          <span class="team-name">${escapeHtml(user.name)}${user.disabled ? ' · 停用' : ''}</span>
        </span>
      `
    )
    .join('')
}

function renderTeamMemberDialog() {
  if (!collaborationSession || collaborationSession.user.role !== 'admin') return ''

  const rows = teamUsers
    .map(
      (user) => `
        <div class="team-user-row${user.disabled ? ' is-disabled' : ''}" data-team-user-id="${user.id}">
          <span class="team-avatar" style="background: ${escapeHtml(user.color)}">${escapeHtml(userInitial(user))}</span>
          <div class="team-user-main">
            <p class="team-user-name">${escapeHtml(user.name)}</p>
            <p class="team-user-meta">${escapeHtml(user.username)} · ${collaborationRoleLabel(user.role)}${user.disabled ? ' · 已停用' : ''}</p>
            <div class="team-user-controls">
              <label class="field">
                <span class="field-label">权限</span>
                <select class="field-select" data-team-role="${user.id}">
                  <option value="editor"${user.role === 'editor' ? ' selected' : ''}>编辑</option>
                  <option value="viewer"${user.role === 'viewer' ? ' selected' : ''}>只读</option>
                  <option value="admin"${user.role === 'admin' ? ' selected' : ''}>管理员</option>
                </select>
              </label>
              <label class="field">
                <span class="field-label">新密码</span>
                <input class="field-input" data-team-password="${user.id}" placeholder="留空不修改" autocomplete="new-password" />
              </label>
              <button class="team-toggle-button${user.disabled ? '' : ' is-danger'}" data-team-disabled="${user.id}" type="button">
                ${user.disabled ? '启用' : '停用'}
              </button>
            </div>
          </div>
        </div>
      `
    )
    .join('')

  return `
    <div class="modal-backdrop" id="teamMemberDialog" aria-hidden="true">
      <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="teamMemberDialogTitle">
        <div class="dialog-head">
          <h2 class="dialog-title" id="teamMemberDialogTitle">团队成员</h2>
          <button class="icon-button" id="closeTeamMemberDialog" type="button" aria-label="关闭">×</button>
        </div>
        <div class="team-user-list">${rows}</div>
        <form class="stack" id="teamMemberForm">
          <label class="field">
            <span class="field-label">成员姓名</span>
            <input class="field-input" id="teamMemberName" placeholder="例如：设计师 03" autocomplete="off" />
          </label>
          <div class="field-row">
            <label class="field">
              <span class="field-label">账号</span>
              <input class="field-input" id="teamMemberUsername" placeholder="designer3" autocomplete="off" />
            </label>
            <label class="field">
              <span class="field-label">初始密码</span>
              <input class="field-input" id="teamMemberPassword" placeholder="至少 6 位" autocomplete="new-password" />
            </label>
          </div>
          <label class="field">
            <span class="field-label">角色</span>
            <select class="field-select" id="teamMemberRole">
              <option value="editor">编辑成员</option>
              <option value="viewer">只读查看</option>
              <option value="admin">管理员</option>
            </select>
          </label>
          <div class="login-error" id="teamMemberError"></div>
          <p class="hint">第一阶段先由管理员创建账号并分发密码。正式部署前会改成密码哈希、可停用账号和权限控制。</p>
          <button class="primary-button" type="submit">创建成员账号</button>
        </form>
      </div>
    </div>
  `
}

function renderLoginScreen(message = '') {
  appRoot.innerHTML = `
    <style>${styles}</style>
    <main class="login-shell">
      <section class="login-card">
        <h1 class="login-title">HMI 团队协作</h1>
        <p class="login-copy">登录后进入团队 Layers 工作台。第一阶段账号由管理员创建并分发，适合 10 人以内内部协作。</p>
        <div class="stack">
          <label class="field">
            <span class="field-label">账号</span>
            <input class="field-input" id="loginUsername" value="admin" autocomplete="username" />
          </label>
          <label class="field">
            <span class="field-label">密码</span>
            <input class="field-input" id="loginPassword" type="password" autocomplete="current-password" />
          </label>
          <div class="login-error${message ? ' is-visible' : ''}" id="loginError">${escapeHtml(message)}</div>
          <button class="primary-button" id="loginButton" type="button">登录团队工作台</button>
          <button class="secondary-button" id="openLocalWorkspaceButton" type="button">继续使用本地工作台</button>
          <p class="hint">测试账号请向团队管理员获取。</p>
        </div>
      </section>
    </main>
  `

  const submit = async () => {
    const username = (document.getElementById('loginUsername') as HTMLInputElement | null)?.value.trim() ?? ''
    const password = (document.getElementById('loginPassword') as HTMLInputElement | null)?.value ?? ''
    const error = document.getElementById('loginError')

    try {
      await loginToTeam(username, password)
    } catch {
      if (error) {
        error.textContent = '登录失败。请确认协作服务已启动，并检查账号密码。'
        error.classList.add('is-visible')
      }
    }
  }

  document.getElementById('loginButton')?.addEventListener('click', submit)
  document.getElementById('openLocalWorkspaceButton')?.addEventListener('click', () => {
    collaborationSession = null
    teamUsers = []
    savedDocuments = loadSavedDocuments()
    renderWorkspaceHome()
  })
  document.getElementById('loginPassword')?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') submit()
  })
}

function documentThumb(document: HmiSavedDocument) {
  const firstFrames = document.pages.flatMap((page) => page.frames).slice(0, 4)
  if (firstFrames.length === 0) return ''

  const bounds = {
    left: Math.min(...firstFrames.map((frame) => frame.x)),
    top: Math.min(...firstFrames.map((frame) => frame.y)),
    right: Math.max(...firstFrames.map((frame) => frame.x + frame.width)),
    bottom: Math.max(...firstFrames.map((frame) => frame.y + frame.height)),
  }
  const width = Math.max(bounds.right - bounds.left, 1)
  const height = Math.max(bounds.bottom - bounds.top, 1)
  const scale = Math.min(196 / width, 58 / height)

  return firstFrames
    .map((frame) => {
      const left = 14 + (frame.x - bounds.left) * scale
      const top = 10 + (frame.y - bounds.top) * scale
      return `
        <div
          class="document-thumb-frame"
          style="left: ${left}px; top: ${top}px; width: ${Math.max(frame.width * scale, 12)}px; height: ${Math.max(frame.height * scale, 10)}px; background: ${escapeHtml(normalizeFrameFill(frame.fill))};"
        ></div>
      `
    })
    .join('')
}

function renderWorkspaceHome() {
  activeDocumentId = null
  disconnectCollaboration()
  const url = new URL(window.location.href)
  url.search = ''
  url.hash = ''
  window.history.replaceState(null, '', url)
  const isTeamAdmin = collaborationSession?.user.role === 'admin'

  const documentCards = savedDocuments
    .map((document) => {
      const counts = documentItemCounts(document)

      return `
        <article class="document-card" data-document-id="${document.id}">
          <div class="document-thumb">${documentThumb(document)}</div>
          <h2 class="document-card-name">${escapeHtml(document.name)}</h2>
          <div class="document-card-meta">
            <span>${counts.pageCount} Pages</span>
            <span>${counts.frameCount} Frames</span>
            <span>${counts.componentCount} Components</span>
          </div>
          <div class="document-card-foot">
            <span>${formatUpdatedAt(document.updatedAt)}</span>
            <button class="document-delete" type="button" data-delete-document-id="${document.id}" aria-label="删除文档">×</button>
          </div>
        </article>
      `
    })
    .join('')

  appRoot.innerHTML = `
    <style>${styles}</style>
    <main class="workspace-home">
      <header class="home-topbar">
        <div>
          <h1 class="home-title">${collaborationSession ? 'HMI 团队工作台' : 'HMI 本地工作台'}</h1>
          <p class="home-subtitle">每个 Layers 文档都会保存自己的 Page、Frame、组件实例和画布视图。${
            collaborationSession
              ? `当前登录：${escapeHtml(collaborationSession.user.name)}，团队成员可以同时进入同一文档协作。`
              : '当前为本地模式，文档只保存在这台电脑的浏览器里。'
          }</p>
        </div>
        <div class="home-actions">
          ${
            isTeamAdmin
              ? '<button class="secondary-button" id="teamMembersButton" type="button">成员管理</button>'
              : ''
          }
          <button class="primary-button" id="createDocumentButton" type="button">新建 Layers</button>
          ${
            collaborationSession
              ? '<button class="secondary-button" id="logoutButton" type="button">退出登录</button>'
              : '<button class="secondary-button" id="teamLoginButton" type="button">团队登录</button>'
          }
        </div>
      </header>
      ${
        collaborationSession
          ? `
            <section class="home-team-panel">
              <p class="home-team-copy">团队空间 · 文档与成员账号保存在协作服务中。进入同一个 Layers 文档后会自动实时同步。</p>
              <div class="team-member-strip">${renderTeamMemberChips()}</div>
            </section>
          `
          : ''
      }
      ${
        documentCards
          ? `<section class="home-doc-grid">${documentCards}</section>`
          : '<section class="home-empty">还没有 Layers 文档。新建一个文档后，就可以像 Figma 文件一样进入编辑。</section>'
      }
      ${renderTeamMemberDialog()}
    </main>
  `

  document.getElementById('createDocumentButton')?.addEventListener('click', () => {
    void createDocumentFromWorkspace()
  })
  document.getElementById('logoutButton')?.addEventListener('click', () => void logoutFromTeam())
  document.getElementById('teamLoginButton')?.addEventListener('click', () => renderLoginScreen())
  document.getElementById('teamMembersButton')?.addEventListener('click', () => setTeamMemberDialogOpen(true))
  document.getElementById('closeTeamMemberDialog')?.addEventListener('click', () => setTeamMemberDialogOpen(false))
  document.getElementById('teamMemberDialog')?.addEventListener('click', (event) => {
    if (event.target === event.currentTarget) setTeamMemberDialogOpen(false)
  })
  document.getElementById('teamMemberForm')?.addEventListener('submit', (event) => {
    event.preventDefault()
    void createTeamMemberFromHome()
  })
  document.querySelectorAll<HTMLSelectElement>('[data-team-role]').forEach((field) => {
    field.addEventListener('change', () => {
      void updateTeamMemberFromHome(field.dataset.teamRole ?? '', { role: field.value })
    })
  })
  document.querySelectorAll<HTMLInputElement>('[data-team-password]').forEach((field) => {
    const submitPassword = () => {
      const password = field.value.trim()
      if (!password) return
      void updateTeamMemberFromHome(field.dataset.teamPassword ?? '', { password })
    }

    field.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return
      event.preventDefault()
      submitPassword()
    })
    field.addEventListener('blur', submitPassword)
  })
  document.querySelectorAll<HTMLButtonElement>('[data-team-disabled]').forEach((button) => {
    button.addEventListener('click', () => {
      const user = teamUsers.find((item) => item.id === button.dataset.teamDisabled)
      if (!user) return
      void updateTeamMemberFromHome(user.id, { disabled: !user.disabled })
    })
  })

  document.querySelectorAll<HTMLElement>('[data-document-id]').forEach((card) => {
    card.addEventListener('click', () => void openDocument(card.dataset.documentId ?? ''))
  })

  document.querySelectorAll<HTMLElement>('[data-delete-document-id]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation()
      void deleteDocument(button.dataset.deleteDocumentId ?? '')
    })
  })
}

function setTeamMemberDialogOpen(open: boolean) {
  const dialog = document.getElementById('teamMemberDialog')
  if (!dialog) return

  dialog.classList.toggle('is-open', open)
  dialog.setAttribute('aria-hidden', String(!open))
}

async function createTeamMemberFromHome() {
  const nameField = document.getElementById('teamMemberName') as HTMLInputElement | null
  const usernameField = document.getElementById('teamMemberUsername') as HTMLInputElement | null
  const passwordField = document.getElementById('teamMemberPassword') as HTMLInputElement | null
  const roleField = document.getElementById('teamMemberRole') as HTMLSelectElement | null
  const error = document.getElementById('teamMemberError')
  const name = nameField?.value.trim() ?? ''
  const username = usernameField?.value.trim() ?? ''
  const password = passwordField?.value.trim() ?? ''
  const role = roleField?.value === 'admin' ? 'admin' : roleField?.value === 'viewer' ? 'viewer' : 'editor'

  const showError = (message: string) => {
    if (!error) return
    error.textContent = message
    error.classList.add('is-visible')
  }

  if (!username || !password) {
    showError('请填写账号和初始密码。')
    return
  }

  if (password.length < 6) {
    showError('初始密码至少 6 位，方便团队分发后直接登录。')
    return
  }

  try {
    await apiRequest<{ user: CollaborationUser }>('/users', {
      method: 'POST',
      body: JSON.stringify({ name: name || username, username, password, role }),
    })
    await loadTeamUsers()
    renderWorkspaceHome()
    setTeamMemberDialogOpen(true)
  } catch {
    showError('创建失败。请检查账号是否已存在，或协作服务是否在线。')
  }
}

async function updateTeamMemberFromHome(
  userId: string,
  patch: { role?: string; password?: string; disabled?: boolean }
) {
  if (!userId) return
  const error = document.getElementById('teamMemberError')
  const showError = (message: string) => {
    if (!error) return
    error.textContent = message
    error.classList.add('is-visible')
  }

  if (patch.password !== undefined && patch.password.trim().length < 6) {
    showError('新密码至少 6 位。')
    return
  }

  try {
    await apiRequest<{ user: CollaborationUser }>(`/users/${encodeURIComponent(userId)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    })
    await loadTeamUsers()
    renderWorkspaceHome()
    setTeamMemberDialogOpen(true)
  } catch {
    showError('保存失败。请确认不能停用当前账号或最后一个管理员。')
  }
}

async function createDocumentFromWorkspace() {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  if (collaborationSession) {
    const result = await apiRequest<{ document: HmiSavedDocument }>('/documents', {
      method: 'POST',
      body: JSON.stringify({ name: `HMI Layers ${savedDocuments.length + 1}` }),
    })
    savedDocuments = [result.document, ...savedDocuments]
    void openDocument(result.document.id)
    return
  }

  const document = createBlankDocument()
  savedDocuments = [document, ...savedDocuments]
  saveDocumentList()
  void openDocument(document.id)
}

async function deleteDocument(documentId: string) {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const document = savedDocuments.find((item) => item.id === documentId)
  if (!document) return

  const confirmed = window.confirm(`删除“${document.name}”？这个 Layers 文档内的 Pages、Frames 和组件实例都会被删除。`)
  if (!confirmed) return

  if (collaborationSession) {
    await apiRequest(`/documents/${encodeURIComponent(documentId)}`, { method: 'DELETE' })
  }

  savedDocuments = savedDocuments.filter((item) => item.id !== documentId)
  saveDocumentList()
  renderWorkspaceHome()
}

async function openDocument(documentId: string) {
  let document = savedDocuments.find((item) => item.id === documentId) ?? null
  if (collaborationSession) {
    const result = await apiRequest<{ document: HmiSavedDocument }>(`/documents/${encodeURIComponent(documentId)}`)
    document = upsertSavedDocument(result.document)
  }

  if (!document) return

  disconnectCollaboration()
  clearEditHistory()
  applyDocumentState(document)
  clearSelection()

  const url = new URL(window.location.href)
  url.search = `?doc=${encodeURIComponent(document.id)}`
  url.hash = ''
  window.history.replaceState(null, '', url)

  appRoot.innerHTML = editorShellMarkup
  mountBlockSuiteEditor()
  bindGlobalControls()
  renderComponentLibrary()
  updateCanvasAppearance()
  updateCanvasScale(canvasScale)
  renderAll()
  connectCollaboration(document.id)
}

function coerceHtmlComponentDefinition(value: unknown, fallbackName: string, usedIds = new Set<string>()) {
  if (!value || typeof value !== 'object') return null

  const candidate = value as Partial<HtmlComponentDefinition>
  const html = normalizePastedHtml(String(candidate.html ?? ''))
  if (!html) return null

  const sourceId = typeof candidate.id === 'string' && candidate.id.trim() ? candidate.id.trim() : ''
  const id = sourceId && !usedIds.has(sourceId) ? sourceId : crypto.randomUUID()
  const name = typeof candidate.name === 'string' && candidate.name.trim() ? candidate.name.trim() : fallbackName
  const width = Math.max(Number(candidate.width) || 320, 40)
  const height = Math.max(Number(candidate.height) || 120, 32)

  usedIds.add(id)

  return {
    id,
    name,
    html,
    width,
    height,
  } satisfies HtmlComponentDefinition
}

function readHtmlComponentPayload(raw: string) {
  const parsed = JSON.parse(raw) as Partial<HtmlComponentLibraryPackage> | HtmlComponentDefinition[]
  return Array.isArray(parsed) ? parsed : Array.isArray(parsed.components) ? parsed.components : []
}

function loadHtmlComponentDefinitions() {
  try {
    const raw = window.localStorage.getItem(HTML_COMPONENT_LIBRARY_STORAGE_KEY)
    if (!raw) return []

    const usedIds = new Set<string>()
    return readHtmlComponentPayload(raw)
      .map((item, index) => coerceHtmlComponentDefinition(item, `HTML 组件 ${index + 1}`, usedIds))
      .filter((item): item is HtmlComponentDefinition => !!item)
  } catch (error) {
    console.warn('Failed to load custom HTML component library', error)
    return []
  }
}

function saveHtmlComponentDefinitions() {
  try {
    const payload: HtmlComponentLibraryPackage = {
      version: 1,
      exportedAt: new Date().toISOString(),
      components: htmlComponentDefinitions,
    }
    window.localStorage.setItem(HTML_COMPONENT_LIBRARY_STORAGE_KEY, JSON.stringify(payload))
  } catch (error) {
    console.warn('Failed to save custom HTML component library', error)
  }
}

function replaceHtmlComponentDefinitions(nextDefinitions: HtmlComponentDefinition[]) {
  htmlComponentDefinitions.splice(0, htmlComponentDefinitions.length, ...nextDefinitions)
  nextHtmlComponentIndex = Math.max(1, htmlComponentDefinitions.length + 1)
  saveHtmlComponentDefinitions()
  renderComponentLibrary()
}

async function loadTeamComponentLibrary() {
  if (!collaborationSession) return

  try {
    const result = await apiRequest<{ components: HtmlComponentDefinition[] }>('/component-library')
    const usedIds = new Set<string>()
    const definitions = result.components
      .map((item, index) => coerceHtmlComponentDefinition(item, `HTML 组件 ${index + 1}`, usedIds))
      .filter((item): item is HtmlComponentDefinition => !!item)
    replaceHtmlComponentDefinitions(definitions)
  } catch (error) {
    console.warn('Failed to load team component library', error)
  }
}

async function refreshTeamComponentLibrary(showNotice = false) {
  if (!collaborationSession) {
    renderComponentLibrary()
    if (showNotice) window.alert('当前是本地工作台，组件库已从本机缓存刷新。')
    return
  }

  await loadTeamComponentLibrary()
  if (showNotice) window.alert('团队组件库已刷新。')
}

async function createTeamComponentDefinition(definition: HtmlComponentDefinition) {
  const result = await apiRequest<{ component: HtmlComponentDefinition }>('/component-library', {
    method: 'POST',
    body: JSON.stringify(definition),
  })
  return coerceHtmlComponentDefinition(result.component, definition.name)
}

async function deleteTeamComponentDefinition(definitionId: string) {
  await apiRequest(`/component-library/${encodeURIComponent(definitionId)}`, { method: 'DELETE' })
}

function downloadTextFile(filename: string, text: string, type = 'application/json') {
  const blob = new Blob([text], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')

  anchor.href = url
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

function exportHtmlComponentLibrary() {
  if (htmlComponentDefinitions.length === 0) {
    window.alert(`${collaborationSession ? '团队' : '我的'}组件库还是空的，先添加一个 HTML 组件再导出。`)
    return
  }

  const payload: HtmlComponentLibraryPackage = {
    version: 1,
    exportedAt: new Date().toISOString(),
    components: htmlComponentDefinitions,
  }

  downloadTextFile('hmi-html-component-library.json', JSON.stringify(payload, null, 2))
}

async function importHtmlComponentLibrary(raw: string) {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const importedItems = readHtmlComponentPayload(raw)
  const usedIds = new Set(htmlComponentDefinitions.map((definition) => definition.id))
  const importedDefinitions = importedItems
    .map((item, index) => coerceHtmlComponentDefinition(item, `导入 HTML 组件 ${index + 1}`, usedIds))
    .filter((item): item is HtmlComponentDefinition => !!item)

  if (importedDefinitions.length === 0) {
    window.alert('没有识别到可导入的 HTML 组件。')
    return
  }

  if (collaborationSession) {
    try {
      const savedDefinitions = (
        await Promise.all(importedDefinitions.map((definition) => createTeamComponentDefinition(definition)))
      ).filter((item): item is HtmlComponentDefinition => !!item)
      htmlComponentDefinitions.push(...savedDefinitions)
    } catch (error) {
      console.error(error)
      window.alert('导入失败：团队组件库暂时无法保存，请稍后再试。')
      return
    }
  } else {
    htmlComponentDefinitions.push(...importedDefinitions)
  }

  nextHtmlComponentIndex = Math.max(nextHtmlComponentIndex, htmlComponentDefinitions.length + 1)
  saveHtmlComponentDefinitions()
  renderComponentLibrary()
  window.alert(`已导入 ${importedDefinitions.length} 个 HTML 组件。`)
}

function iconSvg(index: number) {
  const path = segmentIconPaths[index % segmentIconPaths.length]
  return `
    <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="${path}"></path>
    </svg>
  `
}

function renderSegmentedControl(
  instance: Pick<HmiSegmentedComponentInstance, 'options' | 'selectedIndex'> & {
    optionInteractions?: HmiSegmentedOptionInteraction[]
  }
) {
  const options = instance.options.slice(0, 8)
  const selectedIndex = Math.min(Math.max(instance.selectedIndex, 0), options.length - 1)
  const interactions = Array.isArray(instance.optionInteractions) ? instance.optionInteractions : []

  return `
    <div class="hmi-segmented-root">
      <div class="hmi-segmented-control" data-selected-index="${selectedIndex}">
        <div class="hmi-slider-bg"></div>
        ${options
          .map((option, index) => {
            const interaction = normalizePrototypeInteraction(interactions[index])
            const interactionAttrs = prototypeInteractionAttributes(interaction)

            return `
              <div class="hmi-segment-item${index === selectedIndex ? ' active' : ''}" data-index="${index}"${interactionAttrs}>
                <div class="hmi-icon-wrapper">${iconSvg(index)}</div>
                <div class="hmi-item-text">${escapeHtml(option)}</div>
              </div>
            `
          })
          .join('')}
      </div>
    </div>
  `
}

function renderHtmlComponent(html: string) {
  const srcdoc = escapeHtml(createHtmlComponentDocument(html))

  return `
    <div class="html-component-shell">
      <iframe
        class="html-component-frame"
        sandbox="allow-scripts allow-forms allow-pointer-lock allow-popups"
        srcdoc="${srcdoc}"
      ></iframe>
    </div>
  `
}

function createHtmlComponentDocument(html: string, interactive = true) {
  return `
    <!doctype html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <style>
          html,
          body {
            width: 100%;
            height: 100%;
            margin: 0;
            overflow: hidden;
            background: transparent;
          }

          *,
          *::before,
          *::after {
            box-sizing: border-box;
          }

          .hmi-code-root {
            width: 100vw;
            height: 100vh;
            overflow: hidden;
          }

          .hmi-code-root > :not(style):not(script):not(link):not(meta):not(title) {
            width: 100% !important;
            height: 100% !important;
            max-width: 100% !important;
            max-height: 100% !important;
          }

          .hmi-code-root > :not(style):not(script):not(link):not(meta):not(title) > :only-child {
            width: 100% !important;
            height: 100% !important;
            max-width: 100% !important;
            max-height: 100% !important;
          }
        </style>
      </head>
      <body${interactive ? '' : ' inert'}>
        <div class="hmi-code-root">${html}</div>
      </body>
    </html>
  `
}

function normalizePastedHtml(rawHtml: string) {
  const trimmed = rawHtml.trim()
  if (!trimmed) return ''

  if (!/<html[\s>]/i.test(trimmed) && !/<body[\s>]/i.test(trimmed) && !/<head[\s>]/i.test(trimmed)) {
    return trimmed
  }

  const parsed = new DOMParser().parseFromString(trimmed, 'text/html')
  const headStyles = Array.from(parsed.head.querySelectorAll('style'))
    .map((style) => style.outerHTML)
    .join('\n')
  const bodyContent = parsed.body.innerHTML.trim()

  return [headStyles, bodyContent].filter(Boolean).join('\n')
}

function measureHtmlComponent(html: string, fallbackWidth: number, fallbackHeight: number) {
  const host = document.createElement('div')
  host.style.position = 'fixed'
  host.style.left = '-10000px'
  host.style.top = '-10000px'
  host.style.width = 'max-content'
  host.style.height = 'max-content'
  host.style.visibility = 'hidden'
  host.style.pointerEvents = 'none'
  host.style.contain = 'layout style paint'
  host.innerHTML = `<div class="html-component-shell">${html}</div>`
  document.body.append(host)

  const shell = host.querySelector<HTMLElement>('.html-component-shell')
  const elements = Array.from(shell?.children ?? []).filter(
    (element) => !['STYLE', 'SCRIPT', 'LINK', 'META', 'TITLE'].includes(element.tagName)
  )
  const rects = elements
    .map((element) => element.getBoundingClientRect())
    .filter((rect) => rect.width > 0 && rect.height > 0)
  const shellRect = shell?.getBoundingClientRect()
  const measured =
    rects.length > 0
      ? {
          width: Math.ceil(Math.max(...rects.map((rect) => rect.right)) - Math.min(...rects.map((rect) => rect.left))),
          height: Math.ceil(Math.max(...rects.map((rect) => rect.bottom)) - Math.min(...rects.map((rect) => rect.top))),
        }
      : shellRect && shellRect.width > 0 && shellRect.height > 0
        ? { width: Math.ceil(shellRect.width), height: Math.ceil(shellRect.height) }
        : null

  host.remove()

  return {
    width: Math.max(measured?.width || fallbackWidth, 40),
    height: Math.max(measured?.height || fallbackHeight, 32),
  }
}

function renderComponentContent(instance: HmiComponentInstance) {
  if (instance.type === 'segmentedControl') return renderSegmentedControl(instance)
  if (instance.type === 'text') return renderTextComponent(instance)
  if (instance.type === 'rectangle') return renderRectangleComponent(instance)
  return renderHtmlComponent(instance.html)
}

function renderTextComponent(instance: HmiTextComponentInstance) {
  const fontFamily = escapeHtml(instance.fontFamily || DEFAULT_TEXT_FONT_FAMILY)
  const color = escapeHtml(instance.color || DEFAULT_TEXT_COLOR)
  const isEditing = editingTextComponentId === instance.id
  return `
    <div
      class="hmi-text-root ${textResizeModeClass(instance.textResizeMode)}"
      style="font-family: '${fontFamily}', 'PingFang SC', sans-serif; font-size: ${instance.fontSize}px; font-weight: ${instance.fontWeight}; color: ${color}; text-align: ${instance.textAlign}; line-height: ${instance.lineHeight}; letter-spacing: ${instance.letterSpacing}px;"
    >
      <div
        class="hmi-text-content"
        data-placeholder="输入文本"
        ${isEditing ? 'contenteditable="true" spellcheck="false"' : ''}
      >${escapeHtml(instance.text || '')}</div>
    </div>
  `
}

function renderRectangleComponent(instance: HmiRectangleComponentInstance) {
  const fill = escapeHtml(instance.fillColor || DEFAULT_RECTANGLE_FILL)
  const stroke = escapeHtml(instance.stroke || DEFAULT_RECTANGLE_STROKE)
  return `
    <div
      class="hmi-rectangle-root"
      style="background: ${fill}; border: ${Math.max(instance.strokeWidth, 0)}px solid ${stroke}; border-radius: ${Math.max(instance.cornerRadius, 0)}px; opacity: ${Math.min(Math.max(instance.opacity, 0), 1)};"
    ></div>
  `
}

function syncSegmentedSlider(root: ParentNode) {
  const controls = Array.from(root.querySelectorAll<HTMLElement>('.hmi-segmented-control'))

  controls.forEach((control) => {
    const items = Array.from(control.querySelectorAll<HTMLElement>('.hmi-segment-item'))
    const slider = control.querySelector<HTMLElement>('.hmi-slider-bg')
    if (!slider || items.length === 0) return

    const selectedIndex = Math.min(
      Math.max(Number(control.dataset.selectedIndex || 0), 0),
      items.length - 1
    )
    const style = getComputedStyle(control)
    const paddingX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0)
    const itemWidth = (control.clientWidth - paddingX) / items.length

    items.forEach((item, index) => {
      item.dataset.index = String(index)
      item.classList.toggle('active', index === selectedIndex)
    })

    slider.style.width = `${itemWidth}px`
    slider.style.transform = `translateX(${selectedIndex * itemWidth}px)`
  })
}

function createRipple(event: PointerEvent | MouseEvent, item: HTMLElement) {
  item.querySelector('.hmi-ripple')?.remove()

  const ripple = document.createElement('span')
  const rect = item.getBoundingClientRect()
  const size = Math.max(rect.width, rect.height)
  const x = event.clientX - rect.left - size / 2
  const y = event.clientY - rect.top - size / 2

  ripple.className = 'hmi-ripple'
  ripple.style.width = `${size}px`
  ripple.style.height = `${size}px`
  ripple.style.left = `${x}px`
  ripple.style.top = `${y}px`

  item.append(ripple)
  window.setTimeout(() => ripple.remove(), 600)
}

function selectedComponent() {
  const selection = selectionTarget
  if (!selection || selection.kind !== 'component') return null
  return editorComponentInstances().find((instance) => instance.id === selection.id) ?? null
}

function selectedFrame() {
  const selection = selectionTarget
  if (!selection || selection.kind !== 'frame') return null
  return editorFrameInstances().find((instance) => instance.id === selection.id) ?? null
}

function targetKey(kind: 'frame' | 'component', id: string) {
  return `${kind}:${id}`
}

function parseTargetKey(key: string): Exclude<SelectionTarget, null> | null {
  const [kind, id] = key.split(':')
  if ((kind !== 'frame' && kind !== 'component') || !id) return null
  return { kind, id }
}

function selectOnly(kind: 'frame' | 'component', id: string) {
  if (!isResourceEditorSurface()) activateAppContentSurface()
  selectionTarget = { kind, id }
  selectedTargetKeys = new Set([targetKey(kind, id)])
  updateLocalEditingPresence()
}

function setSelection(keys: string[]) {
  if (!isResourceEditorSurface()) activateAppContentSurface()
  selectedTargetKeys = new Set(keys)
  selectionTarget = parseTargetKey(keys[0] ?? '') ?? null
  updateLocalEditingPresence()
}

function hasSelectionModifier(event: MouseEvent | PointerEvent | KeyboardEvent) {
  return event.metaKey || event.ctrlKey || event.shiftKey
}

function selectPointTarget(kind: 'frame' | 'component', id: string, event: MouseEvent | PointerEvent) {
  const key = targetKey(kind, id)

  if (!hasSelectionModifier(event)) {
    selectOnly(kind, id)
    return true
  }

  const wasSelected = selectedTargetKeys.has(key)
  const nextKeys = Array.from(selectedTargetKeys).filter((item) => item !== key)
  if (!wasSelected) nextKeys.unshift(key)
  setSelection(nextKeys)
  return !wasSelected
}

function syncSelectionDomClasses() {
  document.querySelectorAll<HTMLElement>('.hmi-component-frame[data-id]').forEach((node) => {
    const id = node.dataset.id
    node.classList.toggle('is-selected', !!id && isSelected('component', id))
  })

  document.querySelectorAll<HTMLElement>('.hmi-frame[data-frame-id]').forEach((node) => {
    const id = node.dataset.frameId
    node.classList.toggle('is-selected', !!id && isSelected('frame', id))
  })
}

function switchPage(pageId: string, options: { rememberCurrentView?: boolean } = {}) {
  const page = pages.find((item) => item.id === pageId)
  if (!page) return

  if (options.rememberCurrentView !== false) rememberActivePageCanvasView()
  closePageContextMenu()
  activateAppContentSurface()
  activePageId = page.id
  frameInstances = page.frames
  componentInstances = page.components
  clearSelection()
  restoreOrInitializeCanvasViewForPage(page.id)
  renderAll()
}

function addPage() {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  closePageContextMenu()
  const page: HmiPageInstance = {
    id: crypto.randomUUID(),
    name: `Page ${nextPageIndex++}`,
    frames: [],
    components: [],
  }

  pages.push(page)
  switchPage(page.id)
}

function clearSelection() {
  selectionTarget = null
  selectedTargetKeys.clear()
  updateLocalEditingPresence()
}

function activateAppContentSurface() {
  activeEditorSurface = 'appContent'
  activeSystemShellItemId = null
  activeOverlayResourceId = null
}

function activeSystemShellItem() {
  if (activeEditorSurface !== 'systemShell' || !activeSystemShellItemId) return null
  return systemShellItems.find((item) => item.id === activeSystemShellItemId) ?? null
}

function activeOverlayResource() {
  if (activeEditorSurface !== 'overlay' || !activeOverlayResourceId) return null
  return overlayResources.find((item) => item.id === activeOverlayResourceId) ?? null
}

function shellRoleForItem(item: SystemShellItem | null): HmiShellRole | null {
  if (!item) return null
  if (item.kind === 'dock') return 'bottomDock'
  if (item.kind === 'statusBar') return 'statusBar'
  return null
}

function shellFrameForRole(role: HmiShellRole) {
  return systemShell.shellFrames.find((frame) => frame.role === role) ?? null
}

function activeShellFrame() {
  const role = shellRoleForItem(activeSystemShellItem())
  return role ? shellFrameForRole(role) : null
}

function overlayFrameForResource(resourceId: string) {
  const normalizedResourceId = normalizeOverlayResourceId(resourceId)
  return overlayFrames.find((frame) => frame.resourceId === normalizedResourceId) ?? null
}

function activeOverlayFrame() {
  const resource = activeOverlayResource()
  return resource ? overlayFrameForResource(resource.id) : null
}

function activeResourceFrame() {
  return activeShellFrame() ?? activeOverlayFrame()
}

function isResourceEditorSurface(surface = activeEditorSurface) {
  return surface === 'systemShell' || surface === 'overlay'
}

function isShellFrame(frame: HmiEditableFrame | null | undefined): frame is HmiShellFrame {
  return !!frame && 'role' in frame
}

function isOverlayFrame(frame: HmiEditableFrame | null | undefined): frame is HmiOverlayFrame {
  return !!frame && 'resourceId' in frame
}

function isAppContentFrame(frame: HmiEditableFrame | null | undefined): frame is HmiFrameInstance {
  return !!frame && !isShellFrame(frame) && !isOverlayFrame(frame)
}

function editorFrameInstances(): HmiEditableFrame[] {
  const shellFrame = activeShellFrame()
  const overlayFrame = activeOverlayFrame()
  return shellFrame ? [shellFrame] : overlayFrame ? [overlayFrame] : frameInstances
}

function editorComponentInstances() {
  return activeResourceFrame()?.components ?? componentInstances
}

function shellFrameContainsComponent(shellFrame: HmiShellFrame, component: HmiComponentInstance) {
  return component.frameId === shellFrame.id
}

function centerViewOnObject(object: Pick<HmiCanvasObject, 'x' | 'y' | 'width' | 'height'>) {
  const viewport = document.getElementById('canvasViewport')
  const rect = viewport?.getBoundingClientRect()
  if (!rect) return

  canvasPanX = Math.round(rect.width / 2 - (object.x + object.width / 2) * canvasScale)
  canvasPanY = Math.round(rect.height / 2 - (object.y + object.height / 2) * canvasScale)
  updateCanvasTransform()
}

function openSystemShellResource(itemId: string) {
  const item = systemShellItems.find((candidate) => candidate.id === itemId)
  if (!item) return

  rememberActivePageCanvasView()
  activeEditorSurface = 'systemShell'
  activeSystemShellItemId = item.id
  activeOverlayResourceId = null
  clearSelection()
  setActiveEditorTool('select')
  const shellFrame = activeShellFrame()
  if (shellFrame) {
    selectionTarget = { kind: 'frame', id: shellFrame.id }
    selectedTargetKeys = new Set([targetKey('frame', shellFrame.id)])
    centerViewOnObject(shellFrame)
  }
  renderAll()
}

function openOverlayResource(resourceId: string) {
  const resource = overlayResources.find((candidate) => candidate.id === normalizeOverlayResourceId(resourceId))
  if (!resource) return

  rememberActivePageCanvasView()
  if (resource.kind === 'popupLibrary') {
    openPopupLibraryDialog()
    return
  }

  const overlayFrame = overlayFrameForResource(resource.id)
  if (!overlayFrame) return

  activeEditorSurface = 'overlay'
  activeSystemShellItemId = null
  activeOverlayResourceId = resource.id
  clearSelection()
  setActiveEditorTool('select')
  selectionTarget = { kind: 'frame', id: overlayFrame.id }
  selectedTargetKeys = new Set([targetKey('frame', overlayFrame.id)])
  centerViewOnObject(overlayFrame)
  renderAll()
}

function isSelected(kind: 'frame' | 'component', id: string) {
  return selectedTargetKeys.has(targetKey(kind, id)) || (selectionTarget?.kind === kind && selectionTarget.id === id)
}

function screenToCanvas(clientX: number, clientY: number) {
  const viewport = document.getElementById('canvasViewport')
  const rect = viewport?.getBoundingClientRect()

  return {
    x: ((clientX - (rect?.left ?? 0)) - canvasPanX) / canvasScale,
    y: ((clientY - (rect?.top ?? 0)) - canvasPanY) / canvasScale,
  }
}

function frameContainsPoint(frame: HmiEditableFrame, x: number, y: number) {
  return x >= frame.x && x <= frame.x + frame.width && y >= frame.y && y <= frame.y + frame.height
}

function componentCenter(component: HmiComponentInstance) {
  return {
    x: component.x + component.width / 2,
    y: component.y + component.height / 2,
  }
}

function frameAtComponentCenter(component: HmiComponentInstance) {
  const center = componentCenter(component)

  return (
    [...editorFrameInstances()]
      .reverse()
      .find((frame) => frameContainsPoint(frame, center.x, center.y)) ?? null
  )
}

function frameAtCanvasPoint(x: number, y: number) {
  return [...editorFrameInstances()].reverse().find((frame) => frameContainsPoint(frame, x, y)) ?? null
}

function syncComponentFrameMembership(component: HmiComponentInstance) {
  const targetFrame = frameAtComponentCenter(component)
  component.frameId = targetFrame?.id ?? null
  return targetFrame
}

function componentClipStyle(component: HmiComponentInstance) {
  if (!component.frameId) return ''
  const frame = editorFrameInstances().find((item) => item.id === component.frameId)
  if (!frame) return ''

  const top = Math.max(0, frame.y - component.y)
  const left = Math.max(0, frame.x - component.x)
  const right = Math.max(0, component.x + component.width - (frame.x + frame.width))
  const bottom = Math.max(0, component.y + component.height - (frame.y + frame.height))

  if (top === 0 && right === 0 && bottom === 0 && left === 0) return ''
  return `clip-path: inset(${top}px ${right}px ${bottom}px ${left}px);`
}

function moveFrameTo(frame: HmiEditableFrame, nextX: number, nextY: number) {
  const dx = nextX - frame.x
  const dy = nextY - frame.y

  frame.x = nextX
  frame.y = nextY

  editorComponentInstances().forEach((component) => {
    if (component.frameId !== frame.id) return
    component.x += dx
    component.y += dy
  })
}

function objectIntersectsRect(
  object: Pick<HmiCanvasObject, 'x' | 'y' | 'width' | 'height'>,
  rect: { x: number; y: number; width: number; height: number }
) {
  return (
    object.x < rect.x + rect.width &&
    object.x + object.width > rect.x &&
    object.y < rect.y + rect.height &&
    object.y + object.height > rect.y
  )
}

function rectsOverlap(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
  gap = 0
) {
  return (
    a.x - gap < b.x + b.width &&
    a.x + a.width + gap > b.x &&
    a.y - gap < b.y + b.height &&
    a.y + a.height + gap > b.y
  )
}

function snapToGrid(value: number, grid = 24) {
  return Math.round(value / grid) * grid
}

function viewportCenterOnCanvas() {
  const viewport = document.getElementById('canvasViewport')
  const rect = viewport?.getBoundingClientRect()

  return rect
    ? screenToCanvas(rect.left + rect.width / 2, rect.top + rect.height / 2)
    : { x: 520, y: 360 }
}

function findOpenFramePosition(width: number, height: number, preferred?: { x: number; y: number }) {
  const center = viewportCenterOnCanvas()
  const base = {
    x: snapToGrid(preferred?.x ?? center.x - width / 2),
    y: snapToGrid(preferred?.y ?? center.y - height / 2),
  }
  const columnStep = width + 96
  const rowStep = height + 96

  for (let ring = 0; ring <= 8; ring += 1) {
    const offsets =
      ring === 0
        ? [{ x: 0, y: 0 }]
        : [
            { x: ring, y: 0 },
            { x: 0, y: ring },
            { x: ring, y: ring },
            { x: -ring, y: 0 },
            { x: 0, y: -ring },
            { x: ring, y: -ring },
            { x: -ring, y: ring },
            { x: -ring, y: -ring },
          ]

    for (const offset of offsets) {
      const candidate = {
        x: snapToGrid(base.x + offset.x * columnStep),
        y: snapToGrid(base.y + offset.y * rowStep),
        width,
        height,
      }
      const overlaps = editorFrameInstances().some((frame) => rectsOverlap(candidate, frame, 48))
      if (!overlaps) return { x: candidate.x, y: candidate.y }
    }
  }

  const rightMost = editorFrameInstances().reduce((right, frame) => Math.max(right, frame.x + frame.width), base.x)
  return { x: snapToGrid(rightMost + 96), y: base.y }
}

function findOpenComponentPosition(
  width: number,
  height: number,
  frame?: HmiEditableFrame | null,
  preferred?: { x: number; y: number }
) {
  const center = viewportCenterOnCanvas()
  const base = frame
    ? { x: frame.x + 40, y: frame.y + 56 }
    : {
        x: preferred?.x ?? center.x - width / 2,
        y: preferred?.y ?? center.y - height / 2,
      }
  const stepY = height + 24
  const stepX = width + 32
  const siblings = editorComponentInstances().filter((component) =>
    frame ? component.frameId === frame.id : !component.frameId
  )

  for (let row = 0; row < 10; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const candidate = {
        x: snapToGrid(base.x + column * stepX),
        y: snapToGrid(base.y + row * stepY),
        width,
        height,
      }

      if (
        frame &&
        (candidate.x < frame.x + 16 ||
          candidate.y < frame.y + 16 ||
          candidate.x + candidate.width > frame.x + frame.width - 16 ||
          candidate.y + candidate.height > frame.y + frame.height - 16)
      ) {
        continue
      }

      const overlaps = siblings.some((component) => rectsOverlap(candidate, component, 16))
      if (!overlaps) return { x: candidate.x, y: candidate.y }
    }
  }

  return {
    x: snapToGrid(base.x),
    y: snapToGrid(base.y + siblings.length * stepY),
  }
}

function canvasToViewportX(x: number) {
  return canvasPanX + x * canvasScale
}

function canvasToViewportY(y: number) {
  return canvasPanY + y * canvasScale
}

function getObjectBounds(objects: HmiCanvasObject[]) {
  const left = Math.min(...objects.map((object) => object.x))
  const top = Math.min(...objects.map((object) => object.y))
  const right = Math.max(...objects.map((object) => object.x + object.width))
  const bottom = Math.max(...objects.map((object) => object.y + object.height))

  return {
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
  }
}

function selectedDragObjects() {
  const selectedFrameIds = Array.from(selectedTargetKeys)
    .map(parseTargetKey)
    .filter((target): target is Exclude<SelectionTarget, null> => !!target && target.kind === 'frame')
    .map((target) => target.id)

  const selectedComponentIds = Array.from(selectedTargetKeys)
    .map(parseTargetKey)
    .filter((target): target is Exclude<SelectionTarget, null> => !!target && target.kind === 'component')
    .map((target) => target.id)

  const frames = editorFrameInstances().filter((frame) => selectedFrameIds.includes(frame.id))
  const components = editorComponentInstances().filter(
    (component) =>
      selectedComponentIds.includes(component.id) &&
      (!component.frameId || !selectedFrameIds.includes(component.frameId))
  )

  return [...frames, ...components]
}

function componentScopeId(component: HmiComponentInstance) {
  return component.frameId ?? '__canvas__'
}

function componentGroupName(component: HmiComponentInstance) {
  return component.groupName?.trim() || 'Group'
}

function groupedComponents(groupId: string, scopeId?: string) {
  return editorComponentInstances().filter(
    (component) =>
      component.groupId === groupId &&
      (scopeId === undefined || componentScopeId(component) === scopeId)
  )
}

function groupSelectionKeys(groupId: string, scopeId?: string) {
  return groupedComponents(groupId, scopeId).map((component) => targetKey('component', component.id))
}

function selectedComponentsInEditor() {
  const selectedComponentIds = Array.from(selectedTargetKeys)
    .map(parseTargetKey)
    .filter((target): target is Exclude<SelectionTarget, null> => !!target && target.kind === 'component')
    .map((target) => target.id)

  return editorComponentInstances().filter((component) => selectedComponentIds.includes(component.id))
}

function selectedFramesInEditor() {
  const selectedFrameIds = Array.from(selectedTargetKeys)
    .map(parseTargetKey)
    .filter((target): target is Exclude<SelectionTarget, null> => !!target && target.kind === 'frame')
    .map((target) => target.id)

  return editorFrameInstances().filter(
    (frame): frame is HmiFrameInstance => isAppContentFrame(frame) && selectedFrameIds.includes(frame.id)
  )
}

function selectedComponentScope() {
  const selectedComponents = selectedComponentsInEditor()
  if (selectedComponents.length === 0) return null
  const scopeId = componentScopeId(selectedComponents[0])
  return selectedComponents.every((component) => componentScopeId(component) === scopeId) ? scopeId : null
}

function hideDragFeedback() {
  document.getElementById('snapGuideX')?.removeAttribute('style')
  document.getElementById('snapGuideY')?.removeAttribute('style')
  document.getElementById('dragMetrics')?.removeAttribute('style')
}

function showDragFeedback(options: {
  guideX?: number
  guideY?: number
  label: string
  event: PointerEvent
}) {
  const viewport = document.getElementById('canvasViewport')
  const rect = viewport?.getBoundingClientRect()
  const guideX = document.getElementById('snapGuideX')
  const guideY = document.getElementById('snapGuideY')
  const metrics = document.getElementById('dragMetrics')

  if (guideX) {
    if (options.guideX === undefined) {
      guideX.removeAttribute('style')
    } else {
      guideX.style.display = 'block'
      guideX.style.left = `${canvasToViewportX(options.guideX)}px`
    }
  }

  if (guideY) {
    if (options.guideY === undefined) {
      guideY.removeAttribute('style')
    } else {
      guideY.style.display = 'block'
      guideY.style.top = `${canvasToViewportY(options.guideY)}px`
    }
  }

  if (metrics) {
    metrics.textContent = options.label
    metrics.style.display = 'block'
    metrics.style.left = `${options.event.clientX - (rect?.left ?? 0) + 14}px`
    metrics.style.top = `${options.event.clientY - (rect?.top ?? 0) + 14}px`
  }
}

function snapDeltaForBounds(
  bounds: { x: number; y: number; width: number; height: number },
  dx: number,
  dy: number,
  draggedIds: Set<string>
) {
  const threshold = 6 / canvasScale
  const moved = {
    left: bounds.x + dx,
    centerX: bounds.x + bounds.width / 2 + dx,
    right: bounds.x + bounds.width + dx,
    top: bounds.y + dy,
    centerY: bounds.y + bounds.height / 2 + dy,
    bottom: bounds.y + bounds.height + dy,
  }
  const objects = [
    ...editorFrameInstances().map((frame) => ({ kind: 'frame' as const, ...frame })),
    ...editorComponentInstances().map((component) => ({ kind: 'component' as const, ...component })),
  ].filter((object) => !draggedIds.has(targetKey(object.kind, object.id)))

  const xCandidates = objects.flatMap((object) => [
    object.x,
    object.x + object.width / 2,
    object.x + object.width,
  ])
  const yCandidates = objects.flatMap((object) => [
    object.y,
    object.y + object.height / 2,
    object.y + object.height,
  ])

  let snapXDelta = 0
  let snapYDelta = 0
  let snapXGuide: number | undefined
  let snapYGuide: number | undefined
  let snapXDistance = Number.POSITIVE_INFINITY
  let snapYDistance = Number.POSITIVE_INFINITY

  xCandidates.forEach((candidate) => {
    ;[moved.left, moved.centerX, moved.right].forEach((edge) => {
      const distance = Math.abs(candidate - edge)
      if (distance <= threshold && distance < snapXDistance) {
        snapXDelta = candidate - edge
        snapXGuide = candidate
        snapXDistance = distance
      }
    })
  })

  yCandidates.forEach((candidate) => {
    ;[moved.top, moved.centerY, moved.bottom].forEach((edge) => {
      const distance = Math.abs(candidate - edge)
      if (distance <= threshold && distance < snapYDistance) {
        snapYDelta = candidate - edge
        snapYGuide = candidate
        snapYDistance = distance
      }
    })
  })

  return {
    dx: Math.round(dx + snapXDelta),
    dy: Math.round(dy + snapYDelta),
    guideX: snapXGuide,
    guideY: snapYGuide,
  }
}

function dragMetricLabel(dx: number, dy: number, object?: HmiCanvasObject) {
  if (object && !('fill' in object)) {
    const parent = frameAtComponentCenter(object)
    if (parent) {
      const left = Math.round(object.x - parent.x)
      const top = Math.round(object.y - parent.y)
      return `x ${left}  y ${top}  Δ ${dx}, ${dy}`
    }
  }

  return `Δ ${dx}, ${dy}`
}

function clampCanvasScale(value: number) {
  return Math.min(Math.max(value || 1, CANVAS_MIN_ZOOM), CANVAS_MAX_ZOOM)
}

function updateCanvasScale(nextScale: number) {
  canvasScale = clampCanvasScale(nextScale)
  updateCanvasTransform()
}

function updateCanvasAppearance() {
  document.documentElement.style.setProperty('--canvas-bg', normalizeCanvasBackground(canvasBackground))
}

function zoomCanvasAt(nextScale: number, clientX?: number, clientY?: number) {
  const oldScale = canvasScale
  const next = clampCanvasScale(nextScale)
  if (next === oldScale) return

  if (clientX !== undefined && clientY !== undefined) {
    const viewport = document.getElementById('canvasViewport')
    const rect = viewport?.getBoundingClientRect()
    const localX = clientX - (rect?.left ?? 0)
    const localY = clientY - (rect?.top ?? 0)
    const canvasX = (localX - canvasPanX) / oldScale
    const canvasY = (localY - canvasPanY) / oldScale

    canvasPanX = Math.round(localX - canvasX * next)
    canvasPanY = Math.round(localY - canvasY * next)
  }

  canvasScale = next
  updateCanvasTransform()
}

function normalizeCanvasWheelDelta(event: WheelEvent) {
  const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1
  return event.deltaY * multiplier
}

function canvasZoomFactorFromWheel(event: WheelEvent) {
  return Math.exp(-normalizeCanvasWheelDelta(event) * CANVAS_WHEEL_ZOOM_SENSITIVITY)
}

function updateCanvasTransform() {
  document.documentElement.style.setProperty('--canvas-scale', String(canvasScale))
  document.documentElement.style.setProperty('--canvas-pan-x', `${canvasPanX}px`)
  document.documentElement.style.setProperty('--canvas-pan-y', `${canvasPanY}px`)
  document.documentElement.style.setProperty('--canvas-label-scale', String(1 / Math.max(canvasScale, 0.001)))

  const zoomValue = document.getElementById('zoomValue')
  if (zoomValue) zoomValue.textContent = `${Math.round(canvasScale * 100)}%`
  rememberActivePageCanvasView()
  renderCollaborationPresence()
  scheduleActiveDocumentSave()
}

function renderComponentLayer() {
  const layer = document.getElementById('hmiObjectLayer')
  if (!layer) return

  componentInstances.forEach((instance) => {
    if (instance.type === 'text') applyTextAutoSize(instance)
  })

  layer.innerHTML = componentInstances
    .map(
      (instance) => `
        <div
          class="hmi-component-frame${isSelected('component', instance.id) ? ' is-selected' : ''}${editingTextComponentId === instance.id ? ' is-text-editing' : ''}"
          data-id="${instance.id}"
          style="left: ${instance.x}px; top: ${instance.y}px; width: ${instance.width}px; height: ${instance.height}px; ${componentClipStyle(instance)}"
        >
          ${renderComponentContent(instance)}
          <div class="resize-edge" data-edge="top"></div>
          <div class="resize-edge" data-edge="right"></div>
          <div class="resize-edge" data-edge="bottom"></div>
          <div class="resize-edge" data-edge="left"></div>
          <div class="resize-edge" data-edge="top-left"></div>
          <div class="resize-edge" data-edge="top-right"></div>
          <div class="resize-edge" data-edge="bottom-right"></div>
          <div class="resize-edge" data-edge="bottom-left"></div>
        </div>
      `
    )
    .join('')

  syncSegmentedSlider(layer)
  bindComponentFrames(layer)
}

function renderFrameLayer() {
  const layer = document.getElementById('hmiFrameLayer')
  if (!layer) return

  layer.innerHTML = frameInstances
    .map(
      (frame) => `
        <div
          class="hmi-frame${isSelected('frame', frame.id) ? ' is-selected' : ''}${activeDropFrameId === frame.id ? ' is-drop-target' : ''}"
          data-frame-id="${frame.id}"
          style="left: ${frame.x}px; top: ${frame.y}px; width: ${frame.width}px; height: ${frame.height}px; background: ${escapeHtml(normalizeFrameFill(frame.fill))};"
        >
          <div class="hmi-frame-label">${escapeHtml(frame.name)}</div>
          <div class="resize-edge" data-edge="top"></div>
          <div class="resize-edge" data-edge="right"></div>
          <div class="resize-edge" data-edge="bottom"></div>
          <div class="resize-edge" data-edge="left"></div>
          <div class="resize-edge" data-edge="top-left"></div>
          <div class="resize-edge" data-edge="top-right"></div>
          <div class="resize-edge" data-edge="bottom-right"></div>
          <div class="resize-edge" data-edge="bottom-left"></div>
        </div>
      `
    )
    .join('')

  bindFrameNodes(layer)
}

function renderSelectionUi() {
  syncSelectionDomClasses()
  renderLayerPanel()
  renderInspector()
}

function overlayFrameStyleVariables(overlayFrame: HmiOverlayFrame) {
  return [
    `--quick-panel-mask-color: ${overlayFrame.maskColor}`,
    `--quick-panel-backdrop-blur: ${overlayFrame.backdropBlur}`,
    `--quick-panel-animation-duration: ${overlayFrame.animationDuration}ms`,
  ].join('; ')
}

function applyOverlayFrameAttributes(source: HTMLElement | null, overlayFrame: HmiOverlayFrame) {
  if (!source) return

  source.setAttribute('data-preview-builtin-id', overlayFrame.builtinComponentId)
  source.setAttribute('data-overlay-resource-id', overlayFrame.resourceId)
  source.setAttribute('data-overlay-open-animation', overlayFrame.openAnimation)
  source.setAttribute('data-overlay-mask-color', overlayFrame.maskColor)
  source.setAttribute('data-overlay-backdrop-blur', overlayFrame.backdropBlur)
  source.setAttribute('data-overlay-animation-duration', String(Math.round(overlayFrame.animationDuration)))
  source.style.setProperty('--quick-panel-mask-color', overlayFrame.maskColor)
  source.style.setProperty('--quick-panel-backdrop-blur', overlayFrame.backdropBlur)
  source.style.setProperty('--quick-panel-animation-duration', `${Math.round(overlayFrame.animationDuration)}ms`)
}

function renderOverlayComponentHtml(instance: HmiHtmlComponentInstance, overlayFrame: HmiOverlayFrame) {
  const template = document.createElement('template')
  template.innerHTML = instance.html
  const source = template.content.querySelector<HTMLElement>('[data-overlay-role="quick-control-panel"]')
  applyOverlayFrameAttributes(source, overlayFrame)
  return template.innerHTML
}

function renderResourceComponentContent(instance: HmiComponentInstance, resourceFrame: HmiResourceFrame) {
  if (instance.type !== 'htmlComponent') return renderComponentContent(instance)

  const isStatusTemplate =
    isShellFrame(resourceFrame) &&
    resourceFrame.role === 'statusBar' &&
    (instance.componentDefId === `builtin:${SYSTEM_STATUS_BAR_COMPONENT_ID}` ||
      instance.componentDefId === SYSTEM_STATUS_BAR_COMPONENT_ID ||
      instance.html.includes('data-shell-role="status-bar"'))

  if (isStatusTemplate) {
    return `
      <div class="shell-inline-html">
        ${renderStatusBarComponentHtml(
          { ...systemShell.statusBar, html: instance.html, width: instance.width, height: instance.height },
          null,
          resourceFrame.containerInteraction
        )}
      </div>
    `
  }

  if (isOverlayFrame(resourceFrame) && instance.html.includes('data-overlay-role="quick-control-panel"')) {
    return `
      <div class="shell-inline-html">
        ${renderOverlayComponentHtml(instance, resourceFrame)}
      </div>
    `
  }

  return `
    <div class="shell-inline-html">
      ${instance.html}
    </div>
  `
}

function renderResourceComponentFrame(instance: HmiComponentInstance, resourceFrame: HmiResourceFrame) {
  const left = instance.x - resourceFrame.x
  const top = instance.y - resourceFrame.y

  return `
    <div
      class="hmi-component-frame${isSelected('component', instance.id) ? ' is-selected' : ''}${editingTextComponentId === instance.id ? ' is-text-editing' : ''}"
      data-id="${escapeHtml(instance.id)}"
      data-resource-component-id="${escapeHtml(instance.id)}"
      style="left: ${left}px; top: ${top}px; width: ${instance.width}px; height: ${instance.height}px;"
    >
      ${renderResourceComponentContent(instance, resourceFrame)}
      <div class="resize-edge" data-edge="top"></div>
      <div class="resize-edge" data-edge="right"></div>
      <div class="resize-edge" data-edge="bottom"></div>
      <div class="resize-edge" data-edge="left"></div>
      <div class="resize-edge" data-edge="top-left"></div>
      <div class="resize-edge" data-edge="top-right"></div>
      <div class="resize-edge" data-edge="bottom-right"></div>
      <div class="resize-edge" data-edge="bottom-left"></div>
    </div>
  `
}

function renderSystemShellEditorLayer() {
  const workspace = document.getElementById('hmiWorkspace')
  const frameLayer = document.getElementById('hmiFrameLayer')
  const objectLayer = document.getElementById('hmiObjectLayer')
  const shellLayer = document.getElementById('systemShellEditorLayer')
  if (!workspace || !frameLayer || !objectLayer || !shellLayer) return

  const shellItem = activeSystemShellItem()
  const shellFrame = activeShellFrame()
  const overlayResource = activeOverlayResource()
  const overlayFrame = activeOverlayFrame()
  const resourceFrame = shellFrame ?? overlayFrame
  const isShellEditor = activeEditorSurface === 'systemShell' && !!shellFrame
  const isOverlayEditor = activeEditorSurface === 'overlay' && !!overlayFrame
  const isResourceEditor = isShellEditor || isOverlayEditor

  document.body.classList.toggle('is-system-shell-editor', isShellEditor)
  document.body.classList.toggle('is-overlay-editor', isOverlayEditor)
  document.body.classList.toggle('is-resource-frame-editor', isResourceEditor)
  workspace.classList.toggle('is-system-shell-editor', isShellEditor)
  workspace.classList.toggle('is-overlay-editor', isOverlayEditor)
  workspace.classList.toggle('is-resource-frame-editor', isResourceEditor)
  frameLayer.toggleAttribute('hidden', isResourceEditor)
  objectLayer.toggleAttribute('hidden', isResourceEditor)
  shellLayer.hidden = !isResourceEditor

  if (!isResourceEditor || !resourceFrame) {
    shellLayer.innerHTML = ''
    return
  }

  const componentsHtml = resourceFrame.components
    .map((component) => renderResourceComponentFrame(component, resourceFrame))
    .join('')
  const roleLabel = isOverlayFrame(resourceFrame)
    ? overlayResource?.kind === 'quickControls'
      ? 'Overlay'
      : 'Overlay'
    : 'System Shell'
  const frameClass = isOverlayFrame(resourceFrame) ? 'hmi-overlay-frame' : 'hmi-shell-frame'
  const dataAttrs = isOverlayFrame(resourceFrame)
    ? `data-overlay-editor="${escapeHtml(resourceFrame.resourceId)}" data-overlay-role="quick-control-panel"`
    : `data-system-shell-editor="${escapeHtml(resourceFrame.role)}" data-shell-role="${escapeHtml(resourceFrame.role)}"`
  const cornerRadiusStyle = isOverlayFrame(resourceFrame) ? `border-radius: ${resourceFrame.cornerRadius}px;` : ''

  shellLayer.innerHTML = `
    <section
      class="hmi-frame ${frameClass}${isSelected('frame', resourceFrame.id) ? ' is-selected' : ''}"
      data-frame-id="${escapeHtml(resourceFrame.id)}"
      ${dataAttrs}
      style="left: ${resourceFrame.x}px; top: ${resourceFrame.y}px; width: ${resourceFrame.width}px; height: ${resourceFrame.height}px; background: ${escapeHtml(resourceFrame.fill)}; ${cornerRadiusStyle}"
    >
      <div class="hmi-shell-frame-label">
        <span>${escapeHtml(resourceFrame.name)}</span>
        <span class="hmi-shell-role-badge">${escapeHtml(roleLabel)} · ${escapeHtml(resourceFrame.builtinComponentId)}</span>
      </div>
      ${componentsHtml || `<div class="hmi-shell-empty">从右上组件库添加 ${escapeHtml(roleLabel)} 内部元素</div>`}
      <div class="resize-edge" data-edge="top"></div>
      <div class="resize-edge" data-edge="right"></div>
      <div class="resize-edge" data-edge="bottom"></div>
      <div class="resize-edge" data-edge="left"></div>
      <div class="resize-edge" data-edge="top-left"></div>
      <div class="resize-edge" data-edge="top-right"></div>
      <div class="resize-edge" data-edge="bottom-right"></div>
      <div class="resize-edge" data-edge="bottom-left"></div>
    </section>
  `
  syncSegmentedSlider(shellLayer)
  bindResourceEditorNodes(shellLayer, resourceFrame)
}

function bindResourceEditorNodes(layer: HTMLElement, resourceFrame: HmiResourceFrame) {
  const frameNode = layer.querySelector<HTMLElement>('.hmi-shell-frame, .hmi-overlay-frame')

  frameNode?.addEventListener('pointerdown', (event) => {
    const target = event.target as HTMLElement
    if (target.closest('.resize-edge') || target.closest('.hmi-component-frame')) return
    if (editingTextComponentId) commitTextEditing()
    if (activeEditorTool === 'text') return
    if (activeEditorTool === 'rectangle') {
      startRectangleCreation(event)
      return
    }

    const selectionModifier = hasSelectionModifier(event)
    const remainsSelected = selectPointTarget('frame', resourceFrame.id, event)
    renderSelectionUi()
    if (!remainsSelected || selectionModifier) return

    if (target.closest('.hmi-shell-frame-label')) {
      startDrag(event, resourceFrame)
      return
    }

    event.stopPropagation()
  })

  frameNode?.querySelectorAll<HTMLElement>(':scope > .resize-edge').forEach((edge) => {
    edge.addEventListener('pointerdown', (event) => {
      event.stopPropagation()
      if (editingTextComponentId) commitTextEditing()
      selectOnly('frame', resourceFrame.id)
      startResize(event, resourceFrame, edge.dataset.edge as ResizeEdge)
    })
  })

  frameNode?.querySelectorAll<HTMLElement>('.hmi-component-frame').forEach((node) => {
    const instance = resourceFrame.components.find((component) => component.id === node.dataset.id)
    if (!instance) return

    const textContent = node.querySelector<HTMLElement>('.hmi-text-content[contenteditable="true"]')
    textContent?.addEventListener('pointerdown', (event) => {
      event.stopPropagation()
    })
    textContent?.addEventListener('input', () => {
      if (instance.type !== 'text') return
      instance.text = textFromEditable(textContent)
      applyTextAutoSize(instance)
      updateRenderedObjectNode(instance)
      renderInspector()
      saveActiveDocument(`text-content:${instance.id}`)
    })
    textContent?.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        commitTextEditing()
      }
    })
    textContent?.addEventListener('blur', () => {
      if (editingTextComponentId === instance.id) commitTextEditing()
    })

    node.addEventListener('pointerdown', (event) => {
      const target = event.target as HTMLElement
      if (target.closest('.resize-edge')) return
      if (editingTextComponentId === instance.id) return
      if (editingTextComponentId && editingTextComponentId !== instance.id) {
        commitTextEditing()
      }
      if (instance.type === 'text' && activeEditorTool === 'text') {
        event.preventDefault()
        event.stopPropagation()
        setActiveEditorTool('select')
        startTextEditing(instance)
        return
      }
      if (activeEditorTool === 'rectangle') {
        startRectangleCreation(event)
        return
      }

      const selectionModifier = hasSelectionModifier(event)
      const remainsSelected = selectComponentForCanvas(instance, event)
      syncSelectionDomClasses()
      renderLayerPanel()
      renderInspector()
      if (!remainsSelected || selectionModifier) return

      startComponentPointerInteraction(event, instance)
    })

    node.addEventListener('dblclick', (event) => {
      if (instance.type !== 'text') return
      if ((event.target as HTMLElement).closest('.resize-edge')) return
      event.preventDefault()
      event.stopPropagation()
      startTextEditing(instance)
    })

    node.querySelectorAll<HTMLElement>('.resize-edge').forEach((edge) => {
      edge.addEventListener('pointerdown', (event) => {
        event.stopPropagation()
        if (editingTextComponentId) commitTextEditing()
        selectOnly('component', instance.id)
        startResize(event, instance, edge.dataset.edge as ResizeEdge)
      })
    })
  })
}

function updateRenderedObjectNode(object: HmiCanvasObject) {
  const kind = 'fill' in object ? 'frame' : 'component'
  const selector = kind === 'frame' ? `[data-frame-id="${object.id}"]` : `[data-id="${object.id}"]`
  const node = document.querySelector<HTMLElement>(selector)
  if (!node) return

  const resourceFrame = activeResourceFrame()
  const resourceComponent =
    kind === 'component' && resourceFrame?.components.some((component) => component.id === object.id)
      ? resourceFrame
      : null

  node.style.left = `${resourceComponent ? object.x - resourceComponent.x : object.x}px`
  node.style.top = `${resourceComponent ? object.y - resourceComponent.y : object.y}px`
  node.style.width = `${object.width}px`
  node.style.height = `${object.height}px`
  if (kind === 'component') {
    node.style.clipPath = componentClipStyle(object as HmiComponentInstance).match(/clip-path: ([^;]+);/)?.[1] ?? ''
  }
}

function updateRenderedObjects(objects: HmiCanvasObject[]) {
  objects.forEach(updateRenderedObjectNode)
}

function updateInspectorNumberField(id: string, value: number) {
  const field = document.getElementById(id) as HTMLInputElement | null
  if (!field) return

  const nextValue = String(Math.round(value))
  if (field.value !== nextValue) field.value = nextValue
}

function updateInspectorGeometryFields(object: HmiCanvasObject) {
  if ('fill' in object) {
    if (isOverlayFrame(object)) {
      updateInspectorNumberField('overlayFrameX', object.x)
      updateInspectorNumberField('overlayFrameY', object.y)
      updateInspectorNumberField('overlayFrameWidth', object.width)
      updateInspectorNumberField('overlayFrameHeight', object.height)
      return
    }

    if (isShellFrame(object)) {
      updateInspectorNumberField('shellFrameX', object.x)
      updateInspectorNumberField('shellFrameY', object.y)
      updateInspectorNumberField('shellFrameWidth', object.width)
      updateInspectorNumberField('shellFrameHeight', object.height)
      return
    }

    updateInspectorNumberField('frameX', object.x)
    updateInspectorNumberField('frameY', object.y)
    updateInspectorNumberField('frameWidth', object.width)
    updateInspectorNumberField('frameHeight', object.height)
    return
  }

  const parentFrame = object.frameId
    ? editorFrameInstances().find((frameInstance) => frameInstance.id === object.frameId) ?? null
    : null
  updateInspectorNumberField('propX', parentFrame ? object.x - parentFrame.x : object.x)
  updateInspectorNumberField('propY', parentFrame ? object.y - parentFrame.y : object.y)
  updateInspectorNumberField('propWidth', object.width)
  updateInspectorNumberField('propHeight', object.height)
}

function resizeEdgeAffectsRight(edge: ResizeEdge) {
  return edge === 'right' || edge === 'top-right' || edge === 'bottom-right'
}

function resizeEdgeAffectsBottom(edge: ResizeEdge) {
  return edge === 'bottom' || edge === 'bottom-right' || edge === 'bottom-left'
}

function resizeEdgeAffectsLeft(edge: ResizeEdge) {
  return edge === 'left' || edge === 'top-left' || edge === 'bottom-left'
}

function resizeEdgeAffectsTop(edge: ResizeEdge) {
  return edge === 'top' || edge === 'top-left' || edge === 'top-right'
}

function nearestSnapCandidate(value: number, candidates: number[], threshold: number) {
  let snapped: number | undefined
  let bestDistance = Number.POSITIVE_INFINITY

  candidates.forEach((candidate) => {
    const distance = Math.abs(candidate - value)
    if (distance <= threshold && distance < bestDistance) {
      snapped = candidate
      bestDistance = distance
    }
  })

  return snapped
}

function snapComponentResizeToFrame(
  rect: { x: number; y: number; width: number; height: number },
  edge: ResizeEdge,
  frame: HmiEditableFrame | null,
  minWidth: number,
  minHeight: number
) {
  if (!frame) return { rect, guideX: undefined as number | undefined, guideY: undefined as number | undefined }

  const threshold = 8 / canvasScale
  const next = { ...rect }
  const xCandidates = [frame.x, frame.x + frame.width]
  const yCandidates = [frame.y, frame.y + frame.height]
  let guideX: number | undefined
  let guideY: number | undefined

  if (resizeEdgeAffectsRight(edge)) {
    const right = next.x + next.width
    const snappedRight = nearestSnapCandidate(right, xCandidates, threshold)
    if (snappedRight !== undefined && snappedRight - next.x >= minWidth) {
      next.width = Math.round(snappedRight - next.x)
      guideX = snappedRight
    }
  } else if (resizeEdgeAffectsLeft(edge)) {
    const right = next.x + next.width
    const snappedLeft = nearestSnapCandidate(next.x, xCandidates, threshold)
    if (snappedLeft !== undefined && right - snappedLeft >= minWidth) {
      next.x = Math.round(snappedLeft)
      next.width = Math.round(right - snappedLeft)
      guideX = snappedLeft
    }
  }

  if (resizeEdgeAffectsBottom(edge)) {
    const bottom = next.y + next.height
    const snappedBottom = nearestSnapCandidate(bottom, yCandidates, threshold)
    if (snappedBottom !== undefined && snappedBottom - next.y >= minHeight) {
      next.height = Math.round(snappedBottom - next.y)
      guideY = snappedBottom
    }
  } else if (resizeEdgeAffectsTop(edge)) {
    const bottom = next.y + next.height
    const snappedTop = nearestSnapCandidate(next.y, yCandidates, threshold)
    if (snappedTop !== undefined && bottom - snappedTop >= minHeight) {
      next.y = Math.round(snappedTop)
      next.height = Math.round(bottom - snappedTop)
      guideY = snappedTop
    }
  }

  return {
    rect: next,
    guideX,
    guideY,
  }
}

function cancelLayerClick() {
  if (layerClickTimer === null) return
  window.clearTimeout(layerClickTimer)
  layerClickTimer = null
}

function scheduleLayerClick(action: () => void) {
  cancelLayerClick()
  layerClickTimer = window.setTimeout(() => {
    layerClickTimer = null
    action()
  }, 180)
}

function systemShellKindLabel(kind: SystemShellItemKind) {
  if (kind === 'dock') return 'Dock'
  if (kind === 'globalBack') return 'Back'
  if (kind === 'globalHome') return 'Home'
  if (kind === 'shortcut') return 'Shortcut'
  if (kind === 'custom') return 'Custom'
  return 'Status'
}

function systemShellVisibilityLabel(visibility: SystemShellVisibility) {
  if (visibility === 'perFrame') return '按 Frame'
  if (visibility === 'hidden') return '隐藏'
  return '始终'
}

function overlayResourceMeta(resource: OverlayResource) {
  if (resource.kind === 'popupLibrary') return `${popupDefinitions.length} popups`
  if (resource.kind === 'toast') return 'Toast'
  if (resource.kind === 'notification') return '通知'
  const overlayFrame = overlayFrameForResource(resource.id)
  if (resource.kind === 'quickControls' && overlayFrame) {
    return `${Math.round(overlayFrame.width)} × ${Math.round(overlayFrame.height)}`
  }
  if (resource.kind === 'quickControls') return '面板'
  return 'Custom'
}

function overlayResourceOptions(selectedId?: string) {
  const resources = overlayResources.length > 0 ? overlayResources : cloneOverlayResources(DEFAULT_OVERLAY_RESOURCES)
  const normalizedSelectedId = normalizeOverlayResourceId(selectedId)
  return resources
    .map(
      (resource) => `
        <option value="${escapeHtml(resource.id)}"${resource.id === normalizedSelectedId ? ' selected' : ''}>
          ${escapeHtml(resource.name)} · ${escapeHtml(overlayResourceMeta(resource))}
        </option>
      `
    )
    .join('')
}

function shellContainerInteractionForEditor(shellFrame: HmiShellFrame) {
  return (
    normalizeShellContainerInteraction(shellFrame.containerInteraction, shellFrame.role) ?? {
      trigger: 'dragDown',
      action: 'openOverlay',
      overlayId: defaultQuickControlsOverlayId(),
      enabled: false,
      threshold: DEFAULT_SHELL_DRAG_THRESHOLD,
    }
  )
}

function shellFrameForItem(item: SystemShellItem) {
  const role = shellRoleForItem(item)
  return role ? shellFrameForRole(role) : null
}

function expandableResourceArrow(isExpanded: boolean, label: string) {
  return `
    <button
      class="resource-enter-arrow resource-expand-toggle${isExpanded ? ' is-expanded' : ''}"
      type="button"
      aria-label="${escapeHtml(label)}"
      aria-expanded="${isExpanded ? 'true' : 'false'}"
      data-resource-expand="true"
    >${isExpanded ? '⌄' : '&rsaquo;'}</button>
  `
}

function staticResourceArrow() {
  return '<span class="resource-enter-arrow" aria-hidden="true">&rsaquo;</span>'
}

function renderResourceComponentChildRows(
  resourceFrame: HmiResourceFrame | null,
  ownerSurface: Extract<HmiEditorSurface, 'systemShell' | 'overlay'>,
  ownerId: string
) {
  if (!resourceFrame) return ''

  const ownerAttributes = `data-resource-owner-surface="${ownerSurface}" data-resource-owner-id="${escapeHtml(ownerId)}"`
  if (resourceFrame.components.length === 0) {
    return `<div class="empty-layer" ${ownerAttributes}>暂无内部元素</div>`
  }

  return renderComponentRowsForScope(resourceFrame.components, 'child', ownerAttributes)
}

function renderSystemShellRows() {
  return systemShellItems
    .map((item) => {
      const role = shellRoleForItem(item)
      const shellFrame = shellFrameForItem(item)
      const isEnabled = item.enabled && (role ? shellFrame?.enabled !== false : true)
      const canExpand = !!shellFrame
      const isExpanded = canExpand && expandedSystemShellItemIds.has(item.id)
      const arrow = canExpand
        ? expandableResourceArrow(isExpanded, `${isExpanded ? '收起' : '展开'}${item.name}`)
        : staticResourceArrow()
      const childRows = isExpanded ? renderResourceComponentChildRows(shellFrame, 'systemShell', item.id) : ''

      return `
        <div class="layer-item${isEnabled ? '' : ' is-muted'}${activeEditorSurface === 'systemShell' && activeSystemShellItemId === item.id ? ' is-active' : ''}" role="button" tabindex="0" data-shell-id="${escapeHtml(item.id)}" data-shell-kind="${escapeHtml(item.kind)}">
          <span class="layer-icon">◆</span>
          <span class="layer-name">${escapeHtml(item.name)}</span>
          ${arrow}
        </div>
        ${childRows}
      `
    })
    .join('')
}

function renderOverlayRows() {
  return overlayResources
    .map((resource) => {
      const overlayFrame = overlayFrameForResource(resource.id)
      const canExpand = !!overlayFrame
      const isExpanded = canExpand && expandedOverlayResourceIds.has(resource.id)
      const arrow = canExpand
        ? expandableResourceArrow(isExpanded, `${isExpanded ? '收起' : '展开'}${resource.name}`)
        : staticResourceArrow()
      const childRows = isExpanded ? renderResourceComponentChildRows(overlayFrame, 'overlay', resource.id) : ''

      return `
        <div class="layer-item${resource.enabled ? '' : ' is-muted'}${activeEditorSurface === 'overlay' && activeOverlayResourceId === resource.id ? ' is-active' : ''}" role="button" tabindex="0" data-overlay-id="${escapeHtml(resource.id)}" data-overlay-kind="${escapeHtml(resource.kind)}">
          <span class="layer-icon">◈</span>
          <span class="layer-name">${escapeHtml(resource.name)}</span>
          ${arrow}
        </div>
        ${childRows}
      `
    })
    .join('')
}

function moveArrayItem<T>(items: T[], fromIndex: number, toIndex: number) {
  if (fromIndex < 0 || fromIndex >= items.length) return false
  let nextIndex = Math.max(0, Math.min(toIndex, items.length))
  if (fromIndex < nextIndex) nextIndex -= 1
  if (fromIndex === nextIndex) return false

  const [item] = items.splice(fromIndex, 1)
  items.splice(nextIndex, 0, item)
  return true
}

function sidebarDropPosition(event: DragEvent, row: HTMLElement) {
  const rect = row.getBoundingClientRect()
  return event.clientY < rect.top + rect.height / 2 ? 'before' : 'after'
}

function clearSidebarDropIndicators(container?: HTMLElement | null) {
  const root = container ?? document
  root.querySelectorAll<HTMLElement>('.is-drop-before, .is-drop-after, .is-dragging').forEach((row) => {
    row.classList.remove('is-drop-before', 'is-drop-after', 'is-dragging')
  })
}

function showSidebarDropIndicator(row: HTMLElement, position: 'before' | 'after') {
  const container = row.parentElement
  clearSidebarDropIndicators(container)
  row.classList.add(position === 'before' ? 'is-drop-before' : 'is-drop-after')
}

function finishSidebarReorder() {
  clearSidebarDropIndicators()
  sidebarReorderState = null
}

function bindPageReordering(pageRows: HTMLElement) {
  pageRows.querySelectorAll<HTMLElement>('[data-page-id]').forEach((row) => {
    row.draggable = canEditDocument()

    row.addEventListener('dragstart', (event) => {
      if (!canEditDocument()) {
        event.preventDefault()
        showReadOnlyNotice()
        return
      }

      const pageId = row.dataset.pageId ?? ''
      if (!pageId) {
        event.preventDefault()
        return
      }

      cancelLayerClick()
      closePageContextMenu()
      sidebarReorderState = { kind: 'page', id: pageId }
      row.classList.add('is-dragging')
      event.dataTransfer?.setData('text/plain', pageId)
      if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
    })

    row.addEventListener('dragover', (event) => {
      if (sidebarReorderState?.kind !== 'page' || sidebarReorderState.id === row.dataset.pageId) return
      event.preventDefault()
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
      showSidebarDropIndicator(row, sidebarDropPosition(event, row))
    })

    row.addEventListener('dragleave', (event) => {
      if (row.contains(event.relatedTarget as Node | null)) return
      row.classList.remove('is-drop-before', 'is-drop-after')
    })

    row.addEventListener('drop', (event) => {
      if (sidebarReorderState?.kind !== 'page') return
      event.preventDefault()
      const fromIndex = pages.findIndex((page) => page.id === sidebarReorderState?.id)
      const targetIndex = pages.findIndex((page) => page.id === row.dataset.pageId)
      const insertIndex = sidebarDropPosition(event, row) === 'after' ? targetIndex + 1 : targetIndex

      if (moveArrayItem(pages, fromIndex, insertIndex)) {
        renderAll()
      } else {
        clearSidebarDropIndicators(pageRows)
      }
      sidebarReorderState = null
    })

    row.addEventListener('dragend', finishSidebarReorder)
  })
}

function bindFrameReordering(layerRows: HTMLElement) {
  layerRows.querySelectorAll<HTMLElement>('[data-layer-kind="frame"][data-layer-id]').forEach((row) => {
    row.draggable = canEditDocument()

    row.addEventListener('dragstart', (event) => {
      if (!canEditDocument()) {
        event.preventDefault()
        showReadOnlyNotice()
        return
      }

      const frameId = row.dataset.layerId ?? ''
      if (!frameId) {
        event.preventDefault()
        return
      }

      cancelLayerClick()
      sidebarReorderState = { kind: 'frame', id: frameId }
      row.classList.add('is-dragging')
      event.dataTransfer?.setData('text/plain', frameId)
      if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
    })

    row.addEventListener('dragover', (event) => {
      if (sidebarReorderState?.kind !== 'frame' || sidebarReorderState.id === row.dataset.layerId) return
      event.preventDefault()
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
      showSidebarDropIndicator(row, sidebarDropPosition(event, row))
    })

    row.addEventListener('dragleave', (event) => {
      if (row.contains(event.relatedTarget as Node | null)) return
      row.classList.remove('is-drop-before', 'is-drop-after')
    })

    row.addEventListener('drop', (event) => {
      if (sidebarReorderState?.kind !== 'frame') return
      event.preventDefault()
      const fromIndex = frameInstances.findIndex((frame) => frame.id === sidebarReorderState?.id)
      const targetIndex = frameInstances.findIndex((frame) => frame.id === row.dataset.layerId)
      const insertIndex = sidebarDropPosition(event, row) === 'after' ? targetIndex + 1 : targetIndex

      if (moveArrayItem(frameInstances, fromIndex, insertIndex)) {
        renderAll()
      } else {
        clearSidebarDropIndicators(layerRows)
      }
      sidebarReorderState = null
    })

    row.addEventListener('dragend', finishSidebarReorder)
  })
}

function componentLayerRowClass(component: HmiComponentInstance, depth: 'root' | 'child' | 'grandchild') {
  const depthClass = depth === 'grandchild' ? ' is-grandchild' : depth === 'child' ? ' is-child' : ''
  return `layer-item${depthClass}${isSelected('component', component.id) ? ' is-active' : ''}`
}

function renderComponentLayerRow(
  component: HmiComponentInstance,
  depth: 'root' | 'child' | 'grandchild',
  extraAttributes = ''
) {
  return `
    <div
      class="${componentLayerRowClass(component, depth)}"
      role="button"
      tabindex="0"
      data-layer-kind="component"
      data-layer-id="${escapeHtml(component.id)}"
      data-layer-scope="${escapeHtml(componentScopeId(component))}"
      ${extraAttributes}
    >
      <span class="layer-icon">◇</span>
      <span class="layer-name">${escapeHtml(component.name)}</span>
    </div>
  `
}

function renderComponentRowsForScope(scopeComponents: HmiComponentInstance[], depth: 'root' | 'child', extraAttributes = '') {
  const seenGroups = new Set<string>()
  const rows: string[] = []
  const displayComponents = [...scopeComponents].reverse()

  displayComponents.forEach((component) => {
    if (!component.groupId) {
      rows.push(renderComponentLayerRow(component, depth, extraAttributes))
      return
    }

    if (seenGroups.has(component.groupId)) return
    seenGroups.add(component.groupId)
    const groupMembers = displayComponents.filter((item) => item.groupId === component.groupId)
    const groupSelected = groupMembers.length > 0 && groupMembers.every((item) => isSelected('component', item.id))
    rows.push(`
      <div
        class="layer-item is-group${depth === 'child' ? ' is-child' : ''}${groupSelected ? ' is-active' : ''}"
        role="button"
        tabindex="0"
        data-layer-kind="group"
        data-layer-id="${escapeHtml(component.groupId)}"
        data-layer-scope="${escapeHtml(componentScopeId(component))}"
        ${extraAttributes}
      >
        <span class="layer-icon">▤</span>
        <span class="layer-name">${escapeHtml(componentGroupName(component))}</span>
      </div>
    `)
    groupMembers.forEach((member) => {
      rows.push(renderComponentLayerRow(member, depth === 'child' ? 'grandchild' : 'child', extraAttributes))
    })
  })

  return rows.join('')
}

function componentIdsForLayerRow(row: HTMLElement) {
  const kind = row.dataset.layerKind
  const id = row.dataset.layerId ?? ''
  const scopeId = row.dataset.layerScope
  if (kind === 'group') return groupSelectionKeys(id, scopeId)
    .map(parseTargetKey)
    .filter((target): target is Exclude<SelectionTarget, null> => !!target && target.kind === 'component')
    .map((target) => target.id)
  if (kind === 'component') return id ? [id] : []
  return []
}

function rewriteComponentScopeOrder(scopeId: string, orderedScopeIds: string[]) {
  const componentMap = new Map(editorComponentInstances().map((component) => [component.id, component]))
  const nextScopeComponents = orderedScopeIds
    .map((id) => componentMap.get(id))
    .filter((component): component is HmiComponentInstance => !!component)
  let scopeIndex = 0
  const components = editorComponentInstances()

  components.forEach((component, index) => {
    if (componentScopeId(component) !== scopeId) return
    const replacement = nextScopeComponents[scopeIndex]
    if (replacement) components[index] = replacement
    scopeIndex += 1
  })
}

function moveComponentLayerBlock(sourceIds: string[], targetIds: string[], position: 'before' | 'after') {
  if (sourceIds.length === 0 || targetIds.length === 0) return false
  const components = editorComponentInstances()
  const firstSource = components.find((component) => sourceIds.includes(component.id))
  const firstTarget = components.find((component) => targetIds.includes(component.id))
  if (!firstSource || !firstTarget) return false
  const scopeId = componentScopeId(firstSource)
  if (componentScopeId(firstTarget) !== scopeId) return false

  const scopeIds = components.filter((component) => componentScopeId(component) === scopeId).map((component) => component.id)
  const sourceSet = new Set(sourceIds)
  const movingIds = scopeIds.filter((id) => sourceSet.has(id))
  const remainingIds = scopeIds.filter((id) => !sourceSet.has(id))
  const targetIndexes = targetIds
    .map((id) => remainingIds.indexOf(id))
    .filter((index) => index >= 0)
  if (targetIndexes.length === 0) return false
  const targetStart = Math.min(...targetIndexes)
  const targetEnd = Math.max(...targetIndexes)
  const insertIndex = position === 'before' ? targetEnd + 1 : targetStart

  remainingIds.splice(insertIndex, 0, ...movingIds)
  if (remainingIds.join('|') === scopeIds.join('|')) return false
  rewriteComponentScopeOrder(scopeId, remainingIds)
  return true
}

function bindComponentReordering(layerRows: HTMLElement) {
  layerRows.querySelectorAll<HTMLElement>('[data-layer-kind="component"][data-layer-id], [data-layer-kind="group"][data-layer-id]').forEach((row) => {
    row.draggable = canEditDocument()

    row.addEventListener('dragstart', (event) => {
      if (!canEditDocument()) {
        event.preventDefault()
        showReadOnlyNotice()
        return
      }

      const ids = componentIdsForLayerRow(row)
      if (ids.length === 0) {
        event.preventDefault()
        return
      }

      cancelLayerClick()
      sidebarReorderState = { kind: 'component' as SidebarReorderKind, id: ids.join('|') }
      row.classList.add('is-dragging')
      event.dataTransfer?.setData('text/plain', ids.join('|'))
      if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
    })

    row.addEventListener('dragover', (event) => {
      if (sidebarReorderState?.kind !== 'component') return
      const sourceIds = sidebarReorderState.id.split('|').filter(Boolean)
      const targetIds = componentIdsForLayerRow(row)
      if (targetIds.length === 0 || targetIds.some((id) => sourceIds.includes(id))) return
      const source = editorComponentInstances().find((component) => sourceIds.includes(component.id))
      const target = editorComponentInstances().find((component) => targetIds.includes(component.id))
      if (!source || !target || componentScopeId(source) !== componentScopeId(target)) return

      event.preventDefault()
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
      showSidebarDropIndicator(row, sidebarDropPosition(event, row))
    })

    row.addEventListener('dragleave', (event) => {
      if (row.contains(event.relatedTarget as Node | null)) return
      row.classList.remove('is-drop-before', 'is-drop-after')
    })

    row.addEventListener('drop', (event) => {
      if (sidebarReorderState?.kind !== 'component') return
      event.preventDefault()
      const sourceIds = sidebarReorderState.id.split('|').filter(Boolean)
      const targetIds = componentIdsForLayerRow(row)
      const position = sidebarDropPosition(event, row)

      if (moveComponentLayerBlock(sourceIds, targetIds, position)) {
        renderAll()
      } else {
        clearSidebarDropIndicators(layerRows)
      }
      sidebarReorderState = null
    })

    row.addEventListener('dragend', finishSidebarReorder)
  })
}

function toggleExpandedResource(set: Set<string>, id: string) {
  if (!id) return
  if (set.has(id)) {
    set.delete(id)
  } else {
    set.add(id)
  }
  renderLayerPanel()
}

function bindResourceExpansionControls(
  container: HTMLElement,
  ownerSurface: Extract<HmiEditorSurface, 'systemShell' | 'overlay'>
) {
  container.querySelectorAll<HTMLElement>('[data-resource-expand]').forEach((button) => {
    const row =
      ownerSurface === 'systemShell'
        ? button.closest<HTMLElement>('[data-shell-id]')
        : button.closest<HTMLElement>('[data-overlay-id]')
    const resourceId = ownerSurface === 'systemShell' ? row?.dataset.shellId : row?.dataset.overlayId

    const toggle = () => {
      toggleExpandedResource(ownerSurface === 'systemShell' ? expandedSystemShellItemIds : expandedOverlayResourceIds, resourceId ?? '')
    }

    button.addEventListener('click', (event) => {
      event.preventDefault()
      event.stopPropagation()
      toggle()
    })
    button.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      event.stopPropagation()
      toggle()
    })
  })
}

function focusResourceLayerRow(row: HTMLElement) {
  const ownerSurface = row.dataset.resourceOwnerSurface
  const ownerId = row.dataset.resourceOwnerId ?? ''
  if (!ownerId) return

  if (ownerSurface === 'systemShell') {
    openSystemShellResource(ownerId)
  } else if (ownerSurface === 'overlay') {
    openOverlayResource(ownerId)
  } else {
    return
  }

  selectLayerRow(row)
  renderAll()
}

function bindResourceChildRows(container: HTMLElement) {
  container
    .querySelectorAll<HTMLElement>('[data-resource-owner-surface][data-resource-owner-id][data-layer-id]')
    .forEach((row) => {
      row.addEventListener('click', (event) => {
        if (event.detail > 1) return
        event.stopPropagation()
        focusResourceLayerRow(row)
      })
      row.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter') return
        event.stopPropagation()
        focusResourceLayerRow(row)
      })
    })
}

function renderLayerPanel() {
  const itemCount = document.getElementById('itemCount')
  const layerRows = document.getElementById('layerRows')
  const pageRows = document.getElementById('pageRows')
  const systemShellRows = document.getElementById('systemShellRows')
  const overlayRows = document.getElementById('overlayRows')
  if (!itemCount || !layerRows || !pageRows || !systemShellRows || !overlayRows) return

  const documentName = document.getElementById('editorDocumentName')
  const currentDocument = activeDocument()
  if (documentName) documentName.textContent = currentDocument?.name ?? 'Layers'

  systemShellRows.innerHTML = renderSystemShellRows()
  bindResourceExpansionControls(systemShellRows, 'systemShell')
  bindResourceChildRows(systemShellRows)
  systemShellRows.querySelectorAll<HTMLElement>('[data-shell-id]').forEach((row) => {
    const openShellResource = () => {
      openSystemShellResource(row.dataset.shellId ?? '')
    }
    row.addEventListener('click', (event) => {
      if (event.detail > 1) return
      if ((event.target as HTMLElement | null)?.closest('[data-resource-expand]')) return
      openShellResource()
    })
    row.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') openShellResource()
    })
  })
  overlayRows.innerHTML = renderOverlayRows()
  bindResourceExpansionControls(overlayRows, 'overlay')
  bindResourceChildRows(overlayRows)
  overlayRows.querySelectorAll<HTMLElement>('[data-overlay-id]').forEach((row) => {
    const openOverlay = () => {
      openOverlayResource(row.dataset.overlayId ?? '')
    }
    row.addEventListener('click', (event) => {
      if (event.detail > 1) return
      if ((event.target as HTMLElement | null)?.closest('[data-resource-expand]')) return
      openOverlay()
    })
    row.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') openOverlay()
    })
  })

  const isAppContentActive = activeEditorSurface === 'appContent'

  pageRows.innerHTML = pages
    .map(
      (page) => `
        <div class="page-item${isAppContentActive && page.id === activePageId ? ' is-active' : ''}" role="button" tabindex="0" data-page-id="${page.id}">
          <span class="page-name">${escapeHtml(page.name)}</span>
        </div>
      `
    )
    .join('')

  pageRows.querySelectorAll<HTMLElement>('[data-page-id]').forEach((row) => {
    row.addEventListener('pointerdown', (event) => {
      if (event.button !== 2) return
      cancelLayerClick()
    })
    row.addEventListener('click', (event) => {
      if (event instanceof MouseEvent && event.button !== 0) return
      if (event.detail > 1) return
      scheduleLayerClick(() => switchPage(row.dataset.pageId ?? ''))
    })
    row.addEventListener('dblclick', (event) => {
      cancelLayerClick()
      beginRenamePage(event, row)
    })
    row.addEventListener('contextmenu', (event) => {
      event.preventDefault()
      event.stopPropagation()
      cancelLayerClick()
      openPageContextMenu(row.dataset.pageId ?? '', event.clientX, event.clientY)
    })
    row.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') switchPage(row.dataset.pageId ?? '')
    })
  })
  bindPageReordering(pageRows)

  const appContentItems = frameInstances.length + componentInstances.length
  const totalItems = systemShellItems.length + overlayResources.length + pages.length + appContentItems
  itemCount.textContent = `${totalItems} items`

  if (appContentItems === 0) {
    layerRows.innerHTML = '<div class="empty-layer">空画板，等待放置组件</div>'
    return
  }

  const frameRows = frameInstances
    .map((frame) => {
      const childRows = renderComponentRowsForScope(
        componentInstances.filter((component) => component.frameId === frame.id),
        'child'
      )

      return `
        <div class="layer-item${isAppContentActive && isSelected('frame', frame.id) ? ' is-active' : ''}" role="button" tabindex="0" data-layer-kind="frame" data-layer-id="${frame.id}">
          <span class="layer-icon">▣</span>
          <span class="layer-name">${escapeHtml(frame.name)}</span>
        </div>
        ${childRows}
      `
    })
    .join('')

  const componentRows = componentInstances
    .filter((instance) => !instance.frameId)
  const componentRowsHtml = renderComponentRowsForScope(componentRows, 'root')

  layerRows.innerHTML = `${frameRows}${componentRowsHtml}`

  layerRows.querySelectorAll<HTMLElement>('[data-layer-id]').forEach((row) => {
    row.addEventListener('click', (event) => {
      if (event.detail > 1) return
      scheduleLayerClick(() => {
        const wasResourceEditor = isResourceEditorSurface()
        activateAppContentSurface()
        if (wasResourceEditor) restoreOrInitializeCanvasViewForPage(activePageId)
        selectLayerRow(row)
        if (wasResourceEditor) renderSystemShellEditorLayer()
        renderSelectionUi()
      })
    })
    row.addEventListener('dblclick', (event) => {
      cancelLayerClick()
      beginRenameLayer(event, row)
    })
    row.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return
      const wasResourceEditor = isResourceEditorSurface()
      activateAppContentSurface()
      if (wasResourceEditor) restoreOrInitializeCanvasViewForPage(activePageId)
      selectLayerRow(row)
      if (wasResourceEditor) renderSystemShellEditorLayer()
      renderSelectionUi()
    })
  })
  bindFrameReordering(layerRows)
  bindComponentReordering(layerRows)
}

function mountRenameInput(row: HTMLElement, nameNode: HTMLElement, initialName: string, onCommit: (name: string) => void) {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const input = document.createElement('input')
  input.className = 'layer-rename-input'
  input.value = initialName
  input.setAttribute('aria-label', '修改名称')

  let finished = false
  const finish = (commit: boolean) => {
    if (finished) return
    finished = true

    const nextName = input.value.trim()
    if (commit && nextName) onCommit(nextName)
    renderAll()
  }

  input.addEventListener('click', (event) => event.stopPropagation())
  input.addEventListener('dblclick', (event) => event.stopPropagation())
  input.addEventListener('pointerdown', (event) => event.stopPropagation())
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      finish(true)
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      finish(false)
    }
  })
  input.addEventListener('blur', () => finish(true))

  nameNode.replaceWith(input)
  row.classList.add('is-renaming')
  input.focus()
  input.select()
}

function beginRenamePage(event: Event, row: HTMLElement) {
  event.preventDefault()
  event.stopPropagation()

  const page = pages.find((item) => item.id === row.dataset.pageId)
  const nameNode = row.querySelector<HTMLElement>('.page-name')
  if (!page || !nameNode) return

  mountRenameInput(row, nameNode, page.name, (name) => {
    page.name = name
  })
}

function closePageContextMenu() {
  pageContextMenuPageId = null
  document.getElementById('pageContextMenu')?.remove()
}

function openPageContextMenu(pageId: string, clientX: number, clientY: number) {
  const page = pages.find((item) => item.id === pageId)
  if (!page) return

  closePageContextMenu()
  pageContextMenuPageId = pageId

  const menu = document.createElement('div')
  menu.className = 'page-context-menu'
  menu.id = 'pageContextMenu'
  menu.style.left = `${Math.max(8, Math.min(clientX, window.innerWidth - 168))}px`
  menu.style.top = `${Math.max(8, Math.min(clientY, window.innerHeight - 52))}px`
  menu.innerHTML = `
    <button type="button" data-delete-page="${escapeHtml(pageId)}"${pages.length <= 1 ? ' disabled' : ''}>删除 Page</button>
  `

  menu.addEventListener('pointerdown', (event) => event.stopPropagation())
  menu.querySelector<HTMLButtonElement>('[data-delete-page]')?.addEventListener('click', () => {
    if (pageContextMenuPageId !== pageId) {
      closePageContextMenu()
      return
    }

    deletePage(pageId)
  })
  document.body.append(menu)
}

function deletePage(pageId: string) {
  if (!canEditDocument()) {
    closePageContextMenu()
    showReadOnlyNotice()
    return
  }

  if (pages.length <= 1) {
    closePageContextMenu()
    window.alert('至少需要保留一个 Page。')
    return
  }

  const pageIndex = pages.findIndex((page) => page.id === pageId)
  if (pageIndex < 0) {
    closePageContextMenu()
    return
  }

  const wasActivePage = activePageId === pageId
  cleanPagePrototypeInteractions(pageId)
  pages.splice(pageIndex, 1)
  removePageCanvasViewState(pageId)
  closePageContextMenu()

  if (wasActivePage) {
    const nextPage = pages[Math.min(pageIndex, pages.length - 1)]
    switchPage(nextPage.id, { rememberCurrentView: false })
    return
  }

  renderAll()
}

function selectLayerRow(row: HTMLElement) {
  const kind = row.dataset.layerKind
  const id = row.dataset.layerId ?? ''
  if (!id) return

  if (kind === 'frame') {
    selectOnly('frame', id)
    return
  }

  if (kind === 'group') {
    const keys = groupSelectionKeys(id, row.dataset.layerScope)
    if (keys.length > 0) setSelection(keys)
    return
  }

  selectOnly('component', id)
}

function selectComponentForCanvas(component: HmiComponentInstance, event: MouseEvent | PointerEvent) {
  return selectPointTarget('component', component.id, event)
}

function beginRenameLayer(event: Event, row: HTMLElement) {
  event.preventDefault()
  event.stopPropagation()

  const kind =
    row.dataset.layerKind === 'frame'
      ? 'frame'
      : row.dataset.layerKind === 'group'
        ? 'group'
        : 'component'
  const id = row.dataset.layerId ?? ''
  const nameNode = row.querySelector<HTMLElement>('.layer-name')
  if (!nameNode) return

  if (kind === 'group') {
    const members = groupedComponents(id, row.dataset.layerScope)
    const first = members[0]
    if (!first) return
    mountRenameInput(row, nameNode, componentGroupName(first), (name) => {
      members.forEach((component) => {
        component.groupName = name
      })
    })
    return
  }

  const target =
    kind === 'frame'
      ? frameInstances.find((frame) => frame.id === id)
      : componentInstances.find((component) => component.id === id)
  if (!target) return

  mountRenameInput(row, nameNode, target.name, (name) => {
    target.name = name
  })
}

function deleteSelectedTargets() {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const resourceFrame = activeResourceFrame()
  const selectedKeys = Array.from(selectedTargetKeys)
  const selectedFrameIds = selectedKeys
    .map(parseTargetKey)
    .filter((target): target is Exclude<SelectionTarget, null> => !!target && target.kind === 'frame')
    .map((target) => target.id)
  const selectedComponentIds = selectedKeys
    .map(parseTargetKey)
    .filter((target): target is Exclude<SelectionTarget, null> => !!target && target.kind === 'component')
    .map((target) => target.id)

  if (!resourceFrame) {
  for (let frameIndex = frameInstances.length - 1; frameIndex >= 0; frameIndex -= 1) {
    if (selectedFrameIds.includes(frameInstances[frameIndex].id)) {
      frameInstances.splice(frameIndex, 1)
    }
  }
  }

  const components = editorComponentInstances()
  for (let componentIndex = components.length - 1; componentIndex >= 0; componentIndex -= 1) {
    const component = components[componentIndex]
    if (
      selectedComponentIds.includes(component.id) ||
      (!resourceFrame && component.frameId && selectedFrameIds.includes(component.frameId))
    ) {
      components.splice(componentIndex, 1)
    }
  }

  clearSelection()
  renderAll()
}

function selectedClipboardObjects() {
  const frames = selectedFramesInEditor()
  const selectedFrameIds = new Set(frames.map((frame) => frame.id))
  const components = selectedComponentsInEditor().filter(
    (component) => !component.frameId || !selectedFrameIds.has(component.frameId)
  )
  const frameChildren = isResourceEditorSurface()
    ? []
    : componentInstances.filter((component) => component.frameId && selectedFrameIds.has(component.frameId))

  return {
    frames,
    components: [...components, ...frameChildren],
  }
}

function copySelectedObjects() {
  const { frames, components } = selectedClipboardObjects()
  if (frames.length === 0 && components.length === 0) return false

  editorClipboard = {
    surface: activeEditorSurface,
    frames: JSON.parse(JSON.stringify(frames)) as HmiFrameInstance[],
    components: JSON.parse(JSON.stringify(components)) as HmiComponentInstance[],
  }
  clipboardPasteCount = 0
  return true
}

function removeComponentsByIds(componentIds: string[]) {
  if (componentIds.length === 0) return

  const idSet = new Set(componentIds)
  const components = editorComponentInstances()
  for (let index = components.length - 1; index >= 0; index -= 1) {
    if (idSet.has(components[index].id)) components.splice(index, 1)
  }
}

function cutSelectedObjects() {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  if (!copySelectedObjects()) return
  deleteSelectedTargets()
}

function pastedComponentName(name: string) {
  return name.endsWith(' Copy') ? name : `${name} Copy`
}

function cloneComponentForDuplicate(
  component: HmiComponentInstance,
  options: {
    offset: number
    frameIdMap?: Map<string, string>
    groupIdMap?: Map<string, string>
  }
) {
  const copy = JSON.parse(JSON.stringify(component)) as HmiComponentInstance
  copy.id = crypto.randomUUID()
  copy.name = pastedComponentName(copy.name)
  copy.x += options.offset
  copy.y += options.offset

  if (copy.frameId && options.frameIdMap?.has(copy.frameId)) {
    copy.frameId = options.frameIdMap.get(copy.frameId) ?? copy.frameId
  } else if (!isResourceEditorSurface()) {
    copy.frameId = null
  }

  if (copy.groupId) {
    if (!options.groupIdMap?.has(copy.groupId)) {
      options.groupIdMap?.set(copy.groupId, crypto.randomUUID())
    }
    copy.groupId = options.groupIdMap?.get(copy.groupId)
  }

  return copy
}

function pasteClipboardObjects() {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }
  if (!editorClipboard || (editorClipboard.frames.length === 0 && editorClipboard.components.length === 0)) return

  clipboardPasteCount += 1
  const offset = clipboardPasteCount * PASTE_OFFSET_STEP
  const frameIdMap = new Map<string, string>()
  const groupIdMap = new Map<string, string>()
  const pastedFrames = editorClipboard.frames.map((frame) => {
    const copy: HmiFrameInstance = {
      ...frame,
      id: crypto.randomUUID(),
      name: pastedComponentName(frame.name),
      x: frame.x + offset,
      y: frame.y + offset,
    }
    frameIdMap.set(frame.id, copy.id)
    return copy
  })
  const pastedComponents = editorClipboard.components.map((component) => {
    const copy = cloneComponentForDuplicate(component, { offset, frameIdMap, groupIdMap })
    if (!copy.frameId) syncComponentFrameMembership(copy)
    return copy
  })

  if (isResourceEditorSurface()) {
    editorComponentInstances().push(...pastedComponents)
  } else {
    frameInstances.push(...pastedFrames)
    componentInstances.push(...pastedComponents)
  }
  setSelection([
    ...pastedFrames.map((frame) => targetKey('frame', frame.id)),
    ...pastedComponents
      .filter((component) => !component.frameId || !frameIdMap.size || !pastedFrames.some((frame) => frame.id === component.frameId))
      .map((component) => targetKey('component', component.id)),
  ].filter(Boolean))
  renderAll()
}

function duplicateSelectedObjects(offset = PASTE_OFFSET_STEP) {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return []
  }

  const { frames, components } = selectedClipboardObjects()
  if (frames.length === 0 && components.length === 0) return []

  const frameIdMap = new Map<string, string>()
  const groupIdMap = new Map<string, string>()
  const frameCopies = isResourceEditorSurface()
    ? []
    : frames.map((frame) => {
        const copy: HmiFrameInstance = {
          ...frame,
          id: crypto.randomUUID(),
          name: pastedComponentName(frame.name),
          x: frame.x + offset,
          y: frame.y + offset,
        }
        frameIdMap.set(frame.id, copy.id)
        return copy
      })
  const componentCopies = components.map((component) => {
    const copy = cloneComponentForDuplicate(component, { offset, frameIdMap, groupIdMap })
    if (!copy.frameId) syncComponentFrameMembership(copy)
    return copy
  })

  if (isResourceEditorSurface()) {
    editorComponentInstances().push(...componentCopies)
  } else {
    frameInstances.push(...frameCopies)
    componentInstances.push(...componentCopies)
  }

  const nextSelection = [
    ...frameCopies.map((frame) => targetKey('frame', frame.id)),
    ...componentCopies
      .filter((component) => !component.frameId || !frameIdMap.size || !frameCopies.some((frame) => frame.id === component.frameId))
      .map((component) => targetKey('component', component.id)),
  ]
  setSelection(nextSelection)
  renderAll()
  return currentSelectionObjects()
}

function existingGroupCount() {
  return new Set(editorComponentInstances().map((component) => component.groupId).filter(Boolean)).size
}

function groupSelectedComponents() {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const components = selectedComponentsInEditor()
  if (components.length < 2) return
  const scopeId = componentScopeId(components[0])
  if (!components.every((component) => componentScopeId(component) === scopeId)) {
    window.alert('请先选择同一个 Frame 或同一层级内的组件再编组。')
    return
  }

  const groupId = crypto.randomUUID()
  const groupName = `Group ${existingGroupCount() + 1}`
  components.forEach((component) => {
    component.groupId = groupId
    component.groupName = groupName
  })
  setSelection(components.map((component) => targetKey('component', component.id)))
  renderAll()
}

function ungroupSelectedComponents() {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const components = selectedComponentsInEditor()
  if (components.length === 0) return
  const selectedGroupIds = new Set(components.map((component) => component.groupId).filter(Boolean) as string[])
  editorComponentInstances().forEach((component) => {
    if (!component.groupId) return
    if (!selectedGroupIds.has(component.groupId) && !components.some((item) => item.id === component.id)) return
    component.groupId = undefined
    component.groupName = undefined
  })
  renderAll()
}

type AlignmentMode = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom'

function moveCanvasObjectTo(object: HmiCanvasObject, x: number, y: number) {
  if ('fill' in object) {
    moveFrameTo(object, x, y)
    return
  }

  object.x = x
  object.y = y
  syncComponentFrameMembership(object)
}

function alignSelectedObjects(mode: AlignmentMode) {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const objects = currentSelectionObjects()
  if (objects.length < 2) return
  const bounds = getObjectBounds(objects)

  objects.forEach((object) => {
    const nextX =
      mode === 'left'
        ? bounds.x
        : mode === 'center'
          ? bounds.x + bounds.width / 2 - object.width / 2
          : mode === 'right'
            ? bounds.x + bounds.width - object.width
            : object.x
    const nextY =
      mode === 'top'
        ? bounds.y
        : mode === 'middle'
          ? bounds.y + bounds.height / 2 - object.height / 2
          : mode === 'bottom'
            ? bounds.y + bounds.height - object.height
            : object.y
    moveCanvasObjectTo(object, Math.round(nextX), Math.round(nextY))
  })
  renderAll()
}

function distributeSelectedObjects(axis: 'horizontal' | 'vertical') {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const objects = [...currentSelectionObjects()]
  if (objects.length < 3) return
  const sorted = objects.sort((a, b) => axis === 'horizontal' ? a.x - b.x : a.y - b.y)
  const first = sorted[0]
  const last = sorted[sorted.length - 1]

  if (axis === 'horizontal') {
    const span = last.x + last.width - first.x
    const occupied = sorted.reduce((total, object) => total + object.width, 0)
    const gap = (span - occupied) / (sorted.length - 1)
    let cursor = first.x
    sorted.forEach((object, index) => {
      if (index === 0 || index === sorted.length - 1) return
      cursor += sorted[index - 1].width + gap
      moveCanvasObjectTo(object, Math.round(cursor), object.y)
    })
  } else {
    const span = last.y + last.height - first.y
    const occupied = sorted.reduce((total, object) => total + object.height, 0)
    const gap = (span - occupied) / (sorted.length - 1)
    let cursor = first.y
    sorted.forEach((object, index) => {
      if (index === 0 || index === sorted.length - 1) return
      cursor += sorted[index - 1].height + gap
      moveCanvasObjectTo(object, object.x, Math.round(cursor))
    })
  }

  renderAll()
}

type ComponentLayerDirection = 'front' | 'forward' | 'backward' | 'back'

function moveSelectedComponentsInLayer(direction: ComponentLayerDirection) {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const selectedComponents = selectedComponentsInEditor()
  const scopeId = selectedComponentScope()
  if (!scopeId || selectedComponents.length === 0) return

  const selectedIds = new Set(selectedComponents.map((component) => component.id))
  const orderedIds = editorComponentInstances()
    .filter((component) => componentScopeId(component) === scopeId)
    .map((component) => component.id)
  const selectedOrderedIds = orderedIds.filter((id) => selectedIds.has(id))
  let nextIds = [...orderedIds]

  if (direction === 'front' || direction === 'back') {
    nextIds = orderedIds.filter((id) => !selectedIds.has(id))
    if (direction === 'front') nextIds.push(...selectedOrderedIds)
    else nextIds.unshift(...selectedOrderedIds)
  } else if (direction === 'forward') {
    for (let index = nextIds.length - 2; index >= 0; index -= 1) {
      if (!selectedIds.has(nextIds[index]) || selectedIds.has(nextIds[index + 1])) continue
      ;[nextIds[index], nextIds[index + 1]] = [nextIds[index + 1], nextIds[index]]
    }
  } else {
    for (let index = 1; index < nextIds.length; index += 1) {
      if (!selectedIds.has(nextIds[index]) || selectedIds.has(nextIds[index - 1])) continue
      ;[nextIds[index - 1], nextIds[index]] = [nextIds[index], nextIds[index - 1]]
    }
  }

  if (nextIds.join('|') === orderedIds.join('|')) return
  rewriteComponentScopeOrder(scopeId, nextIds)
  renderAll()
}

function componentFallbackName(instance: HmiComponentInstance) {
  if (instance.type === 'segmentedControl') return '未命名分段选择器'
  if (instance.type === 'text') return '未命名文本'
  if (instance.type === 'rectangle') return '未命名矩形'
  return '未命名 HTML 组件'
}

function currentFrameModuleId(frame: HmiFrameInstance) {
  if (frame.moduleId) return frame.moduleId
  const page = pages.find((item) => item.frames.some((pageFrame) => pageFrame.id === frame.id))
  return page?.moduleId
}

function statusBarShellItem() {
  return systemShellItems.find((item) => item.kind === 'statusBar')
}

function bottomDockShellItem() {
  return systemShellItems.find((item) => item.kind === 'dock')
}

function frameShowsStatusBar(frame: HmiFrameInstance) {
  const item = statusBarShellItem()
  const shellFrame = shellFrameForRole('statusBar')
  return !!item?.enabled && !!shellFrame?.enabled && systemShell.statusBar.enabled && item.visibility !== 'hidden' && frame.showStatusBar !== false
}

function frameShowsBottomDock(frame: HmiFrameInstance) {
  const item = bottomDockShellItem()
  const shellFrame = shellFrameForRole('bottomDock')
  return !!item?.enabled && !!shellFrame?.enabled && item.visibility !== 'hidden' && frame.showBottomDock !== false
}

function renderCurrentFramePopupItems(frame: HmiFrameInstance) {
  const moduleId = currentFrameModuleId(frame)
  if (!moduleId) {
    return '<div class="current-popup-empty">先给当前 Frame 设置所属模块。</div>'
  }

  const relatedPopups = sortedPopupDefinitions(
    popupDefinitions.filter((popup) => popup.moduleId === moduleId)
  ).filter((popup) => popupMatchesQuery(popup, currentFramePopupQuery))

  if (relatedPopups.length === 0) {
    return `<div class="current-popup-empty">${currentFramePopupQuery.trim() ? '没有匹配的弹窗。' : '该模块还没有弹窗。'}</div>`
  }

  return relatedPopups
    .map((popup) => {
      const buttons = [popup.primaryButton, popup.secondaryButton].filter(Boolean).join(' / ') || '未配置按钮'
      return `
        <div class="popup-row">
          <div class="popup-row-title">
            <div class="popup-row-name">${escapeHtml(popup.name)}</div>
            <span class="status-dot ${popupReviewStatusClass(popup.reviewStatus)}">${popupReviewStatusLabel(popup.reviewStatus)}</span>
          </div>
          <div class="popup-row-meta">${escapeHtml(popup.title || '未命名标题')}</div>
          <div class="popup-row-buttons">${escapeHtml(buttons)}</div>
        </div>
      `
    })
    .join('')
}

function bindCurrentFramePopupSearch(frame: HmiFrameInstance) {
  const input = document.getElementById('currentFramePopupSearch') as HTMLInputElement | null
  const list = document.getElementById('currentFramePopupList')
  if (!input || !list) return

  input.addEventListener('input', () => {
    currentFramePopupQuery = input.value
    list.innerHTML = renderCurrentFramePopupItems(frame)
  })
}

type RgbaColor = {
  r: number
  g: number
  b: number
  a: number
}

type HsvColor = {
  h: number
  s: number
  v: number
}

function clampNumber(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function normalizeColorChannel(value: number) {
  return Math.round(clampNumber(Number.isFinite(value) ? value : 0, 0, 255))
}

function normalizeAlpha(value: number) {
  return clampNumber(Number.isFinite(value) ? value : 1, 0, 1)
}

function rgbaColor(r: number, g: number, b: number, a = 1): RgbaColor {
  return {
    r: normalizeColorChannel(r),
    g: normalizeColorChannel(g),
    b: normalizeColorChannel(b),
    a: normalizeAlpha(a),
  }
}

function parseColorChannel(value: string) {
  const trimmed = value.trim()
  if (trimmed.endsWith('%')) return normalizeColorChannel((Number(trimmed.slice(0, -1)) / 100) * 255)
  return normalizeColorChannel(Number(trimmed))
}

function parseColorAlpha(value: string | undefined) {
  if (!value) return 1
  const trimmed = value.trim()
  if (trimmed.endsWith('%')) return normalizeAlpha(Number(trimmed.slice(0, -1)) / 100)
  return normalizeAlpha(Number(trimmed))
}

function parseHexColor(value: string): RgbaColor | null {
  const raw = value.trim().replace(/^#/, '')
  if (![3, 4, 6, 8].includes(raw.length) || !/^[0-9a-f]+$/i.test(raw)) return null

  const expanded =
    raw.length === 3 || raw.length === 4
      ? raw
          .split('')
          .map((character) => character + character)
          .join('')
      : raw
  const hasAlpha = expanded.length === 8
  const r = parseInt(expanded.slice(0, 2), 16)
  const g = parseInt(expanded.slice(2, 4), 16)
  const b = parseInt(expanded.slice(4, 6), 16)
  const a = hasAlpha ? parseInt(expanded.slice(6, 8), 16) / 255 : 1
  return rgbaColor(r, g, b, a)
}

function parseColorValue(value: string): RgbaColor | null {
  const trimmed = value.trim()
  const lower = trimmed.toLowerCase()
  if (!trimmed) return null
  if (lower === 'transparent') return rgbaColor(0, 0, 0, 0)
  if (lower === 'white') return rgbaColor(255, 255, 255)
  if (lower === 'black') return rgbaColor(0, 0, 0)
  if (lower === 'red') return rgbaColor(255, 0, 0)
  if (lower === 'green') return rgbaColor(0, 128, 0)
  if (lower === 'blue') return rgbaColor(0, 0, 255)

  if (trimmed.startsWith('#')) return parseHexColor(trimmed)

  const rgbMatch = trimmed.match(/^rgba?\((.+)\)$/i)
  if (rgbMatch) {
    const parts = rgbMatch[1].includes(',')
      ? rgbMatch[1].split(',').map((part) => part.trim())
      : rgbMatch[1].split(/[\s/]+/).filter(Boolean)
    if (parts.length >= 3) {
      return rgbaColor(
        parseColorChannel(parts[0]),
        parseColorChannel(parts[1]),
        parseColorChannel(parts[2]),
        parseColorAlpha(parts[3])
      )
    }
  }

  return parseHexColor(trimmed)
}

function colorToHex(color: RgbaColor) {
  const channelToHex = (value: number) => normalizeColorChannel(value).toString(16).padStart(2, '0')
  return `#${channelToHex(color.r)}${channelToHex(color.g)}${channelToHex(color.b)}`
}

function colorToCssValue(color: RgbaColor) {
  const alpha = normalizeAlpha(color.a)
  if (alpha >= 0.995) return colorToHex(color)
  const roundedAlpha = Math.round(alpha * 100) / 100
  return `rgba(${normalizeColorChannel(color.r)}, ${normalizeColorChannel(color.g)}, ${normalizeColorChannel(color.b)}, ${roundedAlpha})`
}

function rgbToHsv(color: RgbaColor): HsvColor {
  const r = color.r / 255
  const g = color.g / 255
  const b = color.b / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const delta = max - min
  let h = 0

  if (delta !== 0) {
    if (max === r) h = ((g - b) / delta) % 6
    else if (max === g) h = (b - r) / delta + 2
    else h = (r - g) / delta + 4
    h *= 60
    if (h < 0) h += 360
  }

  return {
    h,
    s: max === 0 ? 0 : delta / max,
    v: max,
  }
}

function hsvToRgb(color: HsvColor): RgbaColor {
  const h = ((color.h % 360) + 360) % 360
  const s = clampNumber(color.s, 0, 1)
  const v = clampNumber(color.v, 0, 1)
  const c = v * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = v - c
  let r = 0
  let g = 0
  let b = 0

  if (h < 60) {
    r = c
    g = x
  } else if (h < 120) {
    r = x
    g = c
  } else if (h < 180) {
    g = c
    b = x
  } else if (h < 240) {
    g = x
    b = c
  } else if (h < 300) {
    r = x
    b = c
  } else {
    r = c
    b = x
  }

  return rgbaColor((r + m) * 255, (g + m) * 255, (b + m) * 255)
}

function colorDisplayText(value: string) {
  const trimmed = value.trim()
  const parsed = parseColorValue(trimmed)
  if (!parsed) return trimmed || '未设置'
  if (trimmed.toLowerCase() === 'transparent') return 'transparent'
  return colorToHex(parsed).slice(1).toUpperCase()
}

function colorOpacityPercent(value: string) {
  return Math.round((parseColorValue(value)?.a ?? 1) * 100)
}

function colorSwatchStyle(value: string) {
  const parsed = parseColorValue(value)
  return parsed ? `background: ${escapeHtml(colorToCssValue(parsed))};` : 'background: transparent;'
}

function renderColorField(id: string, label: string, value: string) {
  const opacity = colorOpacityPercent(value)
  return `
    <label class="field color-field" data-color-field="${escapeHtml(id)}">
      <span class="field-label">${escapeHtml(label)}</span>
      <input class="color-field-source" id="${escapeHtml(id)}" data-color-source="true" value="${escapeHtml(value)}" />
      <div class="color-field-shell">
        <button class="color-field-main" data-color-trigger="${escapeHtml(id)}" type="button" aria-label="打开${escapeHtml(label)}颜色选择器">
          <span class="color-field-swatch" aria-hidden="true">
            <span class="color-field-swatch-fill" data-color-swatch-fill="${escapeHtml(id)}" style="${colorSwatchStyle(value)}"></span>
          </span>
          <span class="color-field-value" data-color-display="${escapeHtml(id)}">${escapeHtml(colorDisplayText(value))}</span>
        </button>
        <input class="color-field-opacity" data-color-opacity="${escapeHtml(id)}" inputmode="numeric" value="${opacity}" aria-label="${escapeHtml(label)}透明度" />
      </div>
    </label>
  `
}

function collectColorSwatchesForPicker(currentValue: string) {
  const values: string[] = []
  const add = (value: string | undefined) => {
    if (!value) return
    const parsed = parseColorValue(value)
    if (!parsed) return
    const css = colorToCssValue(parsed)
    if (!values.includes(css)) values.push(css)
  }

  add(currentValue)
  add(canvasBackground)
  add(DEFAULT_CANVAS_BACKGROUND)
  add(DEFAULT_FRAME_FILL)
  add(DEFAULT_TEXT_COLOR)
  add(DEFAULT_RECTANGLE_FILL)
  add(DEFAULT_RECTANGLE_STROKE)

  const page = pages.find((item) => item.id === activePageId)
  page?.frames.forEach((frame) => add(frame.fill))
  page?.components.forEach((component) => {
    if (component.type === 'text') add(component.color)
    if (component.type === 'rectangle') {
      add(component.fillColor)
      add(component.stroke)
    }
  })

  const resourceFrame = activeResourceFrame()
  if (resourceFrame) {
    add(resourceFrame.fill)
    resourceFrame.components.forEach((component) => {
      if (component.type === 'text') add(component.color)
      if (component.type === 'rectangle') {
        add(component.fillColor)
        add(component.stroke)
      }
    })
  }

  overlayFrames.forEach((frame) => {
    add(frame.fill)
    add(frame.maskColor)
  })
  systemShell.shellFrames.forEach((frame) => add(frame.fill))

  return values.slice(0, 24)
}

function refreshColorFieldDisplay(field: HTMLInputElement) {
  const id = field.id
  const root = field.closest<HTMLElement>('.color-field')
  const display = root?.querySelector<HTMLElement>(`[data-color-display="${CSS.escape(id)}"]`)
  const swatch = root?.querySelector<HTMLElement>(`[data-color-swatch-fill="${CSS.escape(id)}"]`)
  const opacity = root?.querySelector<HTMLInputElement>(`[data-color-opacity="${CSS.escape(id)}"]`)
  if (display) display.textContent = colorDisplayText(field.value)
  if (swatch) swatch.setAttribute('style', colorSwatchStyle(field.value))
  if (opacity && document.activeElement !== opacity) opacity.value = String(colorOpacityPercent(field.value))
}

function setColorFieldValue(field: HTMLInputElement, value: string) {
  field.value = value
  refreshColorFieldDisplay(field)
  field.dispatchEvent(new Event('input', { bubbles: true }))
}

function closeColorPopover() {
  const cleanup = activeColorPopoverCleanup
  activeColorPopoverCleanup = null
  cleanup?.()
}

function positionColorPopover(popover: HTMLElement, anchor: HTMLElement) {
  const anchorRect = anchor.getBoundingClientRect()
  const panelRect = document.querySelector<HTMLElement>('.panel-right')?.getBoundingClientRect()
  const width = popover.offsetWidth
  const height = popover.offsetHeight
  const sideLeft = panelRect ? panelRect.left - width - 12 : anchorRect.left
  const fallbackLeft = Math.min(anchorRect.left, window.innerWidth - width - 12)
  const left = clampNumber(sideLeft >= 12 ? sideLeft : fallbackLeft, 12, Math.max(12, window.innerWidth - width - 12))
  const top = clampNumber(anchorRect.top - 8, 12, Math.max(12, window.innerHeight - height - 12))
  popover.style.left = `${Math.round(left)}px`
  popover.style.top = `${Math.round(top)}px`
}

function openColorPopover(field: HTMLInputElement) {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  closeColorPopover()

  const fieldRoot = field.closest<HTMLElement>('.color-field')
  const anchor = fieldRoot?.querySelector<HTMLElement>('.color-field-shell') ?? field
  const fieldLabel = fieldRoot?.querySelector<HTMLElement>('.field-label')?.textContent?.trim() || '颜色'
  let rgba = parseColorValue(field.value) ?? rgbaColor(217, 217, 217)
  let hsv = rgbToHsv(rgba)
  const swatches = collectColorSwatchesForPicker(field.value)
  const popover = document.createElement('div')
  popover.className = 'color-popover'
  popover.id = 'colorPopover'
  popover.setAttribute('role', 'dialog')
  popover.setAttribute('aria-label', `${fieldLabel}颜色选择`)
  popover.innerHTML = `
    <div class="color-popover-head">
      <div class="color-popover-tabs">
        <button class="color-popover-tab is-active" type="button">Custom</button>
        <button class="color-popover-tab" type="button">Libraries</button>
      </div>
      <div class="color-popover-actions">
        <button class="color-popover-icon-button" type="button" aria-label="添加颜色">+</button>
        <button class="color-popover-icon-button" id="colorPopoverClose" type="button" aria-label="关闭颜色选择器">×</button>
      </div>
    </div>
    <div class="color-popover-modebar">
      <div class="color-mode-icons" aria-label="颜色类型">
        <button class="color-mode-icon is-active" type="button">□</button>
        <button class="color-mode-icon" type="button">▦</button>
        <button class="color-mode-icon" type="button">▧</button>
        <button class="color-mode-icon" type="button">▻</button>
      </div>
      <div class="color-mode-options" aria-label="填充模式">
        <button class="color-mode-icon is-active" type="button">◌</button>
        <button class="color-mode-icon" type="button">◍</button>
      </div>
    </div>
    <div class="color-popover-body">
      <div class="color-sv-plane" data-color-sv-plane>
        <span class="color-sv-handle" data-color-sv-handle></span>
      </div>
      <div class="color-slider-row">
        <span class="color-eyedropper" aria-hidden="true">⌖</span>
        <div class="color-sliders">
          <input class="color-range color-hue-range" data-color-hue type="range" min="0" max="359" value="0" aria-label="色相" />
          <input class="color-range color-alpha-range" data-color-alpha type="range" min="0" max="100" value="100" aria-label="透明度" />
        </div>
      </div>
      <div class="color-popover-inputs">
        <select class="color-popover-select" aria-label="颜色格式">
          <option>Hex</option>
        </select>
        <input class="color-popover-input" data-color-hex inputmode="text" value="" aria-label="Hex 色值" />
        <span class="color-opacity-wrap">
          <input class="color-popover-input with-suffix" data-color-opacity-input inputmode="numeric" value="100" aria-label="透明度百分比" />
        </span>
      </div>
      <div class="color-popover-library">
        <div class="color-popover-library-head">
          <span class="color-library-title">On this page</span>
        </div>
        <div class="color-library-grid">
          ${swatches
            .map(
              (value) => `
                <button class="color-library-swatch" data-color-swatch="${escapeHtml(value)}" type="button" title="${escapeHtml(value)}">
                  <span class="color-library-swatch-fill" style="${colorSwatchStyle(value)}"></span>
                </button>
              `
            )
            .join('')}
        </div>
      </div>
    </div>
  `
  document.body.appendChild(popover)
  positionColorPopover(popover, anchor)

  const svPlane = popover.querySelector<HTMLElement>('[data-color-sv-plane]')
  const svHandle = popover.querySelector<HTMLElement>('[data-color-sv-handle]')
  const hueInput = popover.querySelector<HTMLInputElement>('[data-color-hue]')
  const alphaInput = popover.querySelector<HTMLInputElement>('[data-color-alpha]')
  const hexInput = popover.querySelector<HTMLInputElement>('[data-color-hex]')
  const opacityInput = popover.querySelector<HTMLInputElement>('[data-color-opacity-input]')

  const refreshPopover = (commit = false) => {
    popover.style.setProperty('--picker-hue', String(Math.round(hsv.h)))
    if (svHandle) {
      svHandle.style.left = `${Math.round(hsv.s * 1000) / 10}%`
      svHandle.style.top = `${Math.round((1 - hsv.v) * 1000) / 10}%`
    }
    if (hueInput && document.activeElement !== hueInput) hueInput.value = String(Math.round(hsv.h))
    if (alphaInput && document.activeElement !== alphaInput) alphaInput.value = String(Math.round(rgba.a * 100))
    if (hexInput && document.activeElement !== hexInput) hexInput.value = colorToHex(rgba).slice(1).toUpperCase()
    if (opacityInput && document.activeElement !== opacityInput) opacityInput.value = String(Math.round(rgba.a * 100))
    popover.style.setProperty('--alpha-from', `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, 0)`)
    popover.style.setProperty('--alpha-to', `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, 1)`)
    if (commit) setColorFieldValue(field, colorToCssValue(rgba))
  }

  const setRgbFromHsv = () => {
    const nextRgb = hsvToRgb(hsv)
    rgba = { ...nextRgb, a: rgba.a }
  }

  const setSvFromPointer = (event: PointerEvent) => {
    if (!svPlane) return
    const rect = svPlane.getBoundingClientRect()
    hsv = {
      ...hsv,
      s: clampNumber((event.clientX - rect.left) / rect.width, 0, 1),
      v: clampNumber(1 - (event.clientY - rect.top) / rect.height, 0, 1),
    }
    setRgbFromHsv()
    refreshPopover(true)
  }

  refreshPopover()

  svPlane?.addEventListener('pointerdown', (event) => {
    if (!canEditDocument()) return
    event.preventDefault()
    svPlane.setPointerCapture(event.pointerId)
    setSvFromPointer(event)
  })
  svPlane?.addEventListener('pointermove', (event) => {
    if (!svPlane.hasPointerCapture(event.pointerId)) return
    setSvFromPointer(event)
  })
  svPlane?.addEventListener('pointerup', (event) => {
    if (svPlane.hasPointerCapture(event.pointerId)) svPlane.releasePointerCapture(event.pointerId)
  })
  svPlane?.addEventListener('pointercancel', (event) => {
    if (svPlane.hasPointerCapture(event.pointerId)) svPlane.releasePointerCapture(event.pointerId)
  })

  hueInput?.addEventListener('input', () => {
    hsv = { ...hsv, h: clampNumber(Number(hueInput.value) || 0, 0, 359) }
    setRgbFromHsv()
    refreshPopover(true)
  })
  alphaInput?.addEventListener('input', () => {
    rgba = { ...rgba, a: clampNumber((Number(alphaInput.value) || 0) / 100, 0, 1) }
    refreshPopover(true)
  })
  hexInput?.addEventListener('input', () => {
    const parsed = parseHexColor(hexInput.value)
    if (!parsed) return
    rgba = { ...parsed, a: rgba.a }
    hsv = rgbToHsv(rgba)
    refreshPopover(true)
  })
  opacityInput?.addEventListener('input', () => {
    rgba = { ...rgba, a: clampNumber((Number(opacityInput.value) || 0) / 100, 0, 1) }
    refreshPopover(true)
  })
  popover.querySelectorAll<HTMLButtonElement>('[data-color-swatch]').forEach((button) => {
    button.addEventListener('click', () => {
      const parsed = parseColorValue(button.dataset.colorSwatch ?? '')
      if (!parsed) return
      rgba = parsed
      hsv = rgbToHsv(rgba)
      refreshPopover(true)
    })
  })

  const handleDocumentPointerDown = (event: PointerEvent) => {
    const target = event.target as Node | null
    if (!target || popover.contains(target) || fieldRoot?.contains(target)) return
    closeColorPopover()
  }
  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') closeColorPopover()
  }
  const handleResize = () => positionColorPopover(popover, anchor)

  document.getElementById('colorPopoverClose')?.addEventListener('click', closeColorPopover)
  window.setTimeout(() => document.addEventListener('pointerdown', handleDocumentPointerDown, true), 0)
  document.addEventListener('keydown', handleKeydown)
  window.addEventListener('resize', handleResize)
  activeColorPopoverCleanup = () => {
    document.removeEventListener('pointerdown', handleDocumentPointerDown, true)
    document.removeEventListener('keydown', handleKeydown)
    window.removeEventListener('resize', handleResize)
    popover.remove()
  }
}

function bindInspectorColorField(field: HTMLInputElement) {
  const id = field.id
  const root = field.closest<HTMLElement>('.color-field')
  const trigger = root?.querySelector<HTMLButtonElement>(`[data-color-trigger="${CSS.escape(id)}"]`)
  const opacity = root?.querySelector<HTMLInputElement>(`[data-color-opacity="${CSS.escape(id)}"]`)
  if (!root || !trigger) return

  refreshColorFieldDisplay(field)

  trigger.addEventListener('click', () => openColorPopover(field))
  field.addEventListener('input', () => refreshColorFieldDisplay(field))
  opacity?.addEventListener('input', () => {
    if (!canEditDocument()) return
    const parsed = parseColorValue(field.value) ?? rgbaColor(0, 0, 0)
    parsed.a = clampNumber((Number(opacity.value) || 0) / 100, 0, 1)
    setColorFieldValue(field, colorToCssValue(parsed))
  })
  opacity?.addEventListener('change', () => {
    const parsed = parseColorValue(field.value)
    if (!parsed && opacity.value.trim()) setColorFieldValue(field, field.value)
  })
}

function renderInspector() {
  closeColorPopover()
  const inspector = document.getElementById('inspectorContent')
  if (!inspector) return

  const frame = selectedFrame()
  const instance = selectedComponent()
  const readOnlyBanner = isReadOnlySession()
    ? '<div class="read-only-banner">当前账号为只读权限：可以查看、缩放和打开预览，不能修改画布内容。</div>'
    : ''

  const shellItem = activeSystemShellItem()
  const shellFrame = activeShellFrame()
  const overlayResource = activeOverlayResource()
  const overlayFrame = activeOverlayFrame()
  if (overlayResource && overlayFrame && frame?.id === overlayFrame.id) {
    inspector.innerHTML = `
      ${readOnlyBanner}
      <section class="section-card">
        <div class="section-head">
          <div class="section-title">Overlay Frame</div>
        </div>
        <div class="stack">
          <label class="field">
            <span class="field-label">资源</span>
            <input class="field-input" id="overlayFrameName" value="${escapeHtml(overlayFrame.name)}" />
          </label>
          <label class="field">
            <span class="field-label">内置模板</span>
            <input class="field-input" id="overlayFrameBuiltinComponentId" value="${escapeHtml(overlayFrame.builtinComponentId)}" />
          </label>
          <label class="field">
            <span class="field-label">显示 / 隐藏</span>
            <select class="field-select" id="overlayFrameEnabled">
              <option value="true"${overlayFrame.enabled ? ' selected' : ''}>显示</option>
              <option value="false"${overlayFrame.enabled ? '' : ' selected'}>隐藏</option>
            </select>
          </label>
          <div class="field-row">
            <label class="field">
              <span class="field-label">X</span>
              <input class="field-input" id="overlayFrameX" type="number" value="${Math.round(overlayFrame.x)}" />
            </label>
            <label class="field">
              <span class="field-label">Y</span>
              <input class="field-input" id="overlayFrameY" type="number" value="${Math.round(overlayFrame.y)}" />
            </label>
          </div>
          <div class="field-row">
            <label class="field">
              <span class="field-label">宽度</span>
              <input class="field-input" id="overlayFrameWidth" type="number" min="120" value="${Math.round(overlayFrame.width)}" />
            </label>
            <label class="field">
              <span class="field-label">高度</span>
              <input class="field-input" id="overlayFrameHeight" type="number" min="120" value="${Math.round(overlayFrame.height)}" />
            </label>
          </div>
          ${renderColorField('overlayFrameFill', '背景色', overlayFrame.fill)}
          <label class="field">
            <span class="field-label">圆角</span>
            <input class="field-input" id="overlayFrameCornerRadius" type="number" min="0" max="80" value="${Math.round(overlayFrame.cornerRadius)}" />
          </label>
          <button class="secondary-button" id="resetOverlayTemplateButton" type="button">恢复默认内置模板</button>
          <p class="hint">这是 Overlay 层的可编辑容器。内部元素保存到 Overlay Frame，不会插入 App Content Frame。</p>
        </div>
      </section>
      <section class="section-card">
        <div class="section-head">
          <div class="section-title">Overlay Motion</div>
        </div>
        <div class="stack">
          <label class="field">
            <span class="field-label">打开动画</span>
            <select class="field-select" id="overlayFrameOpenAnimation">
              <option value="follow-drag"${overlayFrame.openAnimation === 'follow-drag' ? ' selected' : ''}>跟随下拉</option>
              <option value="fade"${overlayFrame.openAnimation === 'fade' ? ' selected' : ''}>渐显</option>
            </select>
          </label>
          ${renderColorField('overlayFrameMaskColor', '蒙版颜色', overlayFrame.maskColor)}
          <label class="field">
            <span class="field-label">背景模糊</span>
            <input class="field-input" id="overlayFrameBackdropBlur" value="${escapeHtml(overlayFrame.backdropBlur)}" />
          </label>
          <label class="field">
            <span class="field-label">动画时长</span>
            <input class="field-input" id="overlayFrameAnimationDuration" type="number" min="60" max="1200" value="${Math.round(overlayFrame.animationDuration)}" />
          </label>
          <p class="hint">状态栏下拉打开该 Overlay 时，会读取这里的动画、蒙版和模糊配置。</p>
        </div>
      </section>
    `

    bindInspectorField('overlayFrameName', (value) => {
      overlayFrame.name = value.trim() || '快捷控制面板'
      overlayResource.name = overlayFrame.name
    })
    bindInspectorField('overlayFrameBuiltinComponentId', (value) => {
      overlayFrame.builtinComponentId = value.trim() || OVERLAY_QUICK_PANEL_COMPONENT_ID
    })
    bindInspectorField('overlayFrameEnabled', (value) => {
      overlayFrame.enabled = value !== 'false'
      overlayResource.enabled = overlayFrame.enabled
    })
    bindInspectorField('overlayFrameX', (value) => {
      moveFrameTo(overlayFrame, Number(value) || 0, overlayFrame.y)
    })
    bindInspectorField('overlayFrameY', (value) => {
      moveFrameTo(overlayFrame, overlayFrame.x, Number(value) || 0)
    })
    bindInspectorField('overlayFrameWidth', (value) => {
      overlayFrame.width = Math.max(Number(value) || 120, 120)
    })
    bindInspectorField('overlayFrameHeight', (value) => {
      overlayFrame.height = Math.max(Number(value) || 120, 120)
    })
    bindInspectorField('overlayFrameFill', (value) => {
      overlayFrame.fill = value.trim() || 'transparent'
    })
    bindInspectorField('overlayFrameCornerRadius', (value) => {
      overlayFrame.cornerRadius = Math.min(Math.max(Number(value) || 0, 0), 80)
    })
    bindInspectorField('overlayFrameOpenAnimation', (value) => {
      overlayFrame.openAnimation = normalizeOverlayOpenAnimation(value)
    })
    bindInspectorField('overlayFrameMaskColor', (value) => {
      overlayFrame.maskColor = value.trim() || overlayAnimationDefaultsFromDefinition().maskColor
    })
    bindInspectorField('overlayFrameBackdropBlur', (value) => {
      overlayFrame.backdropBlur = value.trim() || overlayAnimationDefaultsFromDefinition().backdropBlur
    })
    bindInspectorField('overlayFrameAnimationDuration', (value) => {
      overlayFrame.animationDuration = Math.min(Math.max(Number(value) || 180, 60), 1200)
    })
    document.getElementById('resetOverlayTemplateButton')?.addEventListener('click', () => {
      if (!canEditDocument()) return
      const fallback = defaultOverlayFrame(overlayResource)
      if (!fallback) return
      overlayFrame.builtinComponentId = fallback.builtinComponentId
      overlayFrame.components = fallback.components.map((component) => ({
        ...component,
        id: crypto.randomUUID(),
        frameId: overlayFrame.id,
        x: overlayFrame.x,
        y: overlayFrame.y,
        width: overlayFrame.width,
        height: overlayFrame.height,
      }))
      renderAll()
    })
    return
  }
  if (shellFrame && frame?.id === shellFrame.id) {
    const isStatusShell = shellFrame.role === 'statusBar'
    const containerInteraction = shellContainerInteractionForEditor(shellFrame)
    inspector.innerHTML = `
      ${readOnlyBanner}
      <section class="section-card">
        <div class="section-head">
          <div class="section-title">Shell Frame</div>
        </div>
        <div class="stack">
          <label class="field">
            <span class="field-label">资源</span>
            <input class="field-input" id="shellFrameName" value="${escapeHtml(shellFrame.name)}" />
          </label>
          <label class="field">
            <span class="field-label">内置模板</span>
            <input class="field-input" id="shellFrameBuiltinComponentId" value="${escapeHtml(shellFrame.builtinComponentId)}" />
          </label>
          <label class="field">
            <span class="field-label">显示 / 隐藏</span>
            <select class="field-select" id="shellFrameEnabled">
              <option value="true"${shellFrame.enabled ? ' selected' : ''}>显示</option>
              <option value="false"${shellFrame.enabled ? '' : ' selected'}>隐藏</option>
            </select>
          </label>
          <div class="field-row">
            <label class="field">
              <span class="field-label">X</span>
              <input class="field-input" id="shellFrameX" type="number" value="${Math.round(shellFrame.x)}" />
            </label>
            <label class="field">
              <span class="field-label">Y</span>
              <input class="field-input" id="shellFrameY" type="number" value="${Math.round(shellFrame.y)}" />
            </label>
          </div>
          <div class="field-row">
            <label class="field">
              <span class="field-label">宽度</span>
              <input class="field-input" id="shellFrameWidth" type="number" min="120" value="${Math.round(shellFrame.width)}" />
            </label>
            <label class="field">
              <span class="field-label">高度</span>
              <input class="field-input" id="shellFrameHeight" type="number" min="24" value="${Math.round(shellFrame.height)}" />
            </label>
          </div>
          ${renderColorField('shellFrameFill', '背景色', shellFrame.fill)}
          <button class="secondary-button" id="resetShellTemplateButton" type="button">恢复默认内置模板</button>
          <p class="hint">这是项目级 System Shell 容器。内部元素会保存到 Shell Frame，不会插入 App Content Frame。</p>
        </div>
      </section>
      <section class="section-card">
        <div class="section-head">
          <div class="section-title">Container Interaction</div>
        </div>
        <div class="stack">
          <label class="field">
            <span class="field-label">下拉手势</span>
            <select class="field-select" id="shellGestureEnabled">
              <option value="true"${containerInteraction.enabled ? ' selected' : ''}>启用</option>
              <option value="false"${containerInteraction.enabled ? '' : ' selected'}>关闭</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">触发类型</span>
            <select class="field-select" id="shellGestureTrigger">
              <option value="dragDown"${containerInteraction.trigger === 'dragDown' ? ' selected' : ''}>dragDown</option>
              <option value="swipeDown"${containerInteraction.trigger === 'swipeDown' ? ' selected' : ''}>swipeDown</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">打开 Overlay</span>
            <select class="field-select" id="shellGestureOverlay">${overlayResourceOptions(containerInteraction.overlayId)}</select>
          </label>
          <label class="field">
            <span class="field-label">触发距离</span>
            <input class="field-input" id="shellGestureThreshold" type="number" min="12" max="180" value="${Math.round(containerInteraction.threshold)}" />
          </label>
          <p class="hint">${isStatusShell ? '预览中从状态栏区域向下拖动超过触发距离时打开该 Overlay。' : '底部 Dock 暂先保留容器手势配置，当前优先验证状态栏下拉。'}</p>
        </div>
      </section>
      ${
        isStatusShell
          ? `
      <section class="section-card">
        <div class="section-head">
          <div class="section-title">Status Data</div>
        </div>
        <div class="stack">
          <div class="field-row">
            <label class="field">
              <span class="field-label">时间</span>
              <input class="field-input" id="statusBarTime" value="${escapeHtml(systemShell.statusBar.time)}" />
            </label>
            <label class="field">
              <span class="field-label">网络</span>
              <input class="field-input" id="statusBarNetwork" value="${escapeHtml(systemShell.statusBar.network)}" />
            </label>
          </div>
          <label class="field">
            <span class="field-label">当前模块/模式文案</span>
            <input class="field-input" id="statusBarModeText" value="${escapeHtml(systemShell.statusBar.modeText)}" />
          </label>
          <label class="field">
            <span class="field-label">电量</span>
            <input class="field-input" id="statusBarBattery" type="number" min="0" max="100" value="${Math.round(systemShell.statusBar.battery)}" />
          </label>
          <label class="field">
            <span class="field-label">主题</span>
            <select class="field-select" id="statusBarTheme">
              <option value="dark"${systemShell.statusBar.theme === 'dark' ? ' selected' : ''}>Dark</option>
              <option value="light"${systemShell.statusBar.theme === 'light' ? ' selected' : ''}>Light</option>
            </select>
          </label>
        </div>
      </section>
          `
          : ''
      }
    `

    bindInspectorField('shellFrameName', (value) => {
      shellFrame.name = value.trim() || shellRoleLabel(shellFrame.role)
      if (shellItem) shellItem.name = shellFrame.name
    })
    bindInspectorField('shellFrameBuiltinComponentId', (value) => {
      shellFrame.builtinComponentId = value.trim() || shellBuiltinComponentId(shellFrame.role)
      if (isStatusShell) systemShell.statusBar.builtinComponentId = shellFrame.builtinComponentId
    })
    bindInspectorField('shellFrameEnabled', (value) => {
      shellFrame.enabled = value !== 'false'
      if (shellItem) shellItem.enabled = shellFrame.enabled
      if (isStatusShell) systemShell.statusBar.enabled = shellFrame.enabled
    })
    bindInspectorField('shellFrameX', (value) => {
      moveFrameTo(shellFrame, Number(value) || 0, shellFrame.y)
    })
    bindInspectorField('shellFrameY', (value) => {
      moveFrameTo(shellFrame, shellFrame.x, Number(value) || 0)
    })
    bindInspectorField('shellFrameWidth', (value) => {
      shellFrame.width = Math.max(Number(value) || 120, 120)
      if (isStatusShell) systemShell.statusBar.width = shellFrame.width
    })
    bindInspectorField('shellFrameHeight', (value) => {
      shellFrame.height = Math.max(Number(value) || 24, 24)
      if (isStatusShell) systemShell.statusBar.height = shellFrame.height
    })
    bindInspectorField('shellFrameFill', (value) => {
      shellFrame.fill = value.trim() || 'transparent'
    })
    const updateShellContainerInteraction = () => {
      const enabled = (document.getElementById('shellGestureEnabled') as HTMLSelectElement | null)?.value !== 'false'
      const trigger = normalizeShellContainerTrigger(
        (document.getElementById('shellGestureTrigger') as HTMLSelectElement | null)?.value
      )
      const overlayId =
        (document.getElementById('shellGestureOverlay') as HTMLSelectElement | null)?.value ||
        defaultQuickControlsOverlayId()
      const threshold = Math.min(
        Math.max(Number((document.getElementById('shellGestureThreshold') as HTMLInputElement | null)?.value) || DEFAULT_SHELL_DRAG_THRESHOLD, 12),
        180
      )

      shellFrame.containerInteraction = {
        trigger,
        action: 'openOverlay',
        overlayId: normalizeOverlayResourceId(overlayId),
        enabled,
        threshold,
      }
      renderSystemShellEditorLayer()
      renderLayerPanel()
      saveActiveDocument('shell-container-interaction')
    }
    ;['shellGestureEnabled', 'shellGestureTrigger', 'shellGestureOverlay', 'shellGestureThreshold'].forEach((id) => {
      const field = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | null
      field?.addEventListener('input', updateShellContainerInteraction)
      field?.addEventListener('change', updateShellContainerInteraction)
    })
    bindInspectorField('statusBarTime', (value) => {
      systemShell.statusBar.time = value.trim() || '10:28'
    })
    bindInspectorField('statusBarNetwork', (value) => {
      systemShell.statusBar.network = value.trim() || '5G'
    })
    bindInspectorField('statusBarModeText', (value) => {
      systemShell.statusBar.modeText = value.trim()
    })
    bindInspectorField('statusBarBattery', (value) => {
      systemShell.statusBar.battery = Math.min(Math.max(Number(value) || 0, 0), 100)
    })
    bindInspectorField('statusBarTheme', (value) => {
      systemShell.statusBar.theme = normalizeStatusBarTheme(value)
    })
    document.getElementById('resetShellTemplateButton')?.addEventListener('click', () => {
      if (!canEditDocument()) return
      const fallback = defaultShellFrame(shellFrame.role, systemShell.statusBar)
      shellFrame.components = fallback.components.map((component) => ({
        ...component,
        id: crypto.randomUUID(),
        frameId: shellFrame.id,
        x: shellFrame.x,
        y: shellFrame.y,
        width: shellFrame.width,
        height: shellFrame.height,
      }))
      renderAll()
    })
    return
  }

  if (shellItem && !shellFrame) {
    inspector.innerHTML = `
      ${readOnlyBanner}
      <section class="section-card">
        <div class="section-head">
          <div class="section-title">System Shell</div>
        </div>
        <div class="property-empty">${escapeHtml(shellItem.name)} 的编辑面板后续接入。</div>
      </section>
    `
    return
  }

  const appFrame = isAppContentFrame(frame) ? frame : null

  if (selectedTargetKeys.size > 1) {
    inspector.innerHTML = `
      ${readOnlyBanner}
      <section class="section-card">
        <div class="section-head">
          <div class="section-title">Multi selection</div>
        </div>
        <div class="property-empty">已选择 ${selectedTargetKeys.size} 个对象。</div>
      </section>
      <section class="section-card">
        <div class="section-head">
          <div class="section-title">Actions</div>
        </div>
        <div class="stack">
          <div class="field-row">
            <button class="secondary-button" id="groupSelection" type="button">编组</button>
            <button class="secondary-button" id="ungroupSelection" type="button">取消编组</button>
          </div>
          <div class="button-grid" aria-label="对齐">
            <button class="secondary-button" data-align-selection="left" type="button">左</button>
            <button class="secondary-button" data-align-selection="center" type="button">水平中</button>
            <button class="secondary-button" data-align-selection="right" type="button">右</button>
            <button class="secondary-button" data-align-selection="top" type="button">上</button>
            <button class="secondary-button" data-align-selection="middle" type="button">垂直中</button>
            <button class="secondary-button" data-align-selection="bottom" type="button">下</button>
          </div>
          <div class="field-row">
            <button class="secondary-button" data-distribute-selection="horizontal" type="button">水平分布</button>
            <button class="secondary-button" data-distribute-selection="vertical" type="button">垂直分布</button>
          </div>
          <div class="field-row">
            <button class="secondary-button" data-layer-action="backward" type="button">后移一层</button>
            <button class="secondary-button" data-layer-action="forward" type="button">前移一层</button>
          </div>
          <div class="field-row">
            <button class="secondary-button" data-layer-action="back" type="button">置底</button>
            <button class="secondary-button" data-layer-action="front" type="button">置顶</button>
          </div>
          <button class="secondary-button" id="duplicateSelection" type="button">复制所选</button>
          <button class="secondary-button" id="fitSelection" type="button">居中查看所选</button>
          <button class="danger-button" id="deleteSelection" type="button">删除所选对象</button>
        </div>
      </section>
    `
    document.getElementById('groupSelection')?.addEventListener('click', groupSelectedComponents)
    document.getElementById('ungroupSelection')?.addEventListener('click', ungroupSelectedComponents)
    document.querySelectorAll<HTMLButtonElement>('[data-align-selection]').forEach((button) => {
      button.addEventListener('click', () => alignSelectedObjects(button.dataset.alignSelection as AlignmentMode))
    })
    document.querySelectorAll<HTMLButtonElement>('[data-distribute-selection]').forEach((button) => {
      button.addEventListener('click', () => distributeSelectedObjects(button.dataset.distributeSelection === 'vertical' ? 'vertical' : 'horizontal'))
    })
    document.querySelectorAll<HTMLButtonElement>('[data-layer-action]').forEach((button) => {
      button.addEventListener('click', () => moveSelectedComponentsInLayer(button.dataset.layerAction as ComponentLayerDirection))
    })
    document.getElementById('duplicateSelection')?.addEventListener('click', () => duplicateSelectedObjects())
    document.getElementById('fitSelection')?.addEventListener('click', fitViewToSelectionOrAll)
    document.getElementById('deleteSelection')?.addEventListener('click', deleteSelectedTargets)
    return
  }

  if (!appFrame && !instance) {
    inspector.innerHTML = `
      ${readOnlyBanner}
      <section class="section-card">
        <div class="section-head">
          <div class="section-title">Canvas</div>
        </div>
        <div class="stack">
          ${renderColorField('canvasBackground', '背景色', canvasBackground)}
        </div>
      </section>
    `
    bindInspectorField('canvasBackground', (value) => {
      canvasBackground = normalizeCanvasBackground(value)
      updateCanvasAppearance()
    })
    return
  }

  if (appFrame) {
    const frame = appFrame
    const frameModuleId = currentFrameModuleId(frame)
    inspector.innerHTML = `
      ${readOnlyBanner}
      <section class="section-card">
        <div class="section-head">
          <div class="section-title">Selected frame</div>
        </div>
        <div class="stack">
          <label class="field">
            <span class="field-label">名称</span>
            <input class="field-input" id="frameName" value="${escapeHtml(frame.name)}" />
          </label>
          <label class="field">
            <span class="field-label">所属模块</span>
            <select class="field-select" id="frameModuleId">${popupModuleOptions(frameModuleId, true)}</select>
          </label>
          <label class="field">
            <span class="field-label">状态栏</span>
            <select class="field-select" id="frameShowStatusBar">
              <option value="true"${frame.showStatusBar !== false ? ' selected' : ''}>显示</option>
              <option value="false"${frame.showStatusBar === false ? ' selected' : ''}>隐藏</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">底部 Dock</span>
            <select class="field-select" id="frameShowBottomDock">
              <option value="true"${frame.showBottomDock !== false ? ' selected' : ''}>显示</option>
              <option value="false"${frame.showBottomDock === false ? ' selected' : ''}>隐藏</option>
            </select>
          </label>
          <div class="field-row">
            <label class="field">
              <span class="field-label">X</span>
              <input class="field-input" id="frameX" type="number" value="${Math.round(frame.x)}" />
            </label>
            <label class="field">
              <span class="field-label">Y</span>
              <input class="field-input" id="frameY" type="number" value="${Math.round(frame.y)}" />
            </label>
          </div>
          <div class="field-row">
            <label class="field">
              <span class="field-label">宽度</span>
              <input class="field-input" id="frameWidth" type="number" min="240" value="${Math.round(frame.width)}" />
            </label>
            <label class="field">
              <span class="field-label">高度</span>
              <input class="field-input" id="frameHeight" type="number" min="160" value="${Math.round(frame.height)}" />
            </label>
          </div>
          ${renderColorField('frameFill', '背景色', normalizeFrameFill(frame.fill))}
        </div>
      </section>

      <section class="section-card">
        <div class="section-head">
          <div class="section-title">当前模块弹窗</div>
          <button class="secondary-button" id="openPopupLibraryFromFrame" type="button" style="width: auto; min-height: 30px; padding: 0 10px;">管理</button>
        </div>
        <div class="stack">
          <p class="hint">模块：${escapeHtml(popupModuleName(frameModuleId))}</p>
          <label class="field">
            <span class="field-label">搜索弹窗</span>
            <input class="field-input" id="currentFramePopupSearch" value="${escapeHtml(currentFramePopupQuery)}" placeholder="名称、标题、按钮、备注" />
          </label>
          <div class="current-popup-list" id="currentFramePopupList">
            ${renderCurrentFramePopupItems(frame)}
          </div>
        </div>
      </section>

      <section class="section-card">
        <div class="section-head">
          <div class="section-title">Actions</div>
        </div>
        <div class="stack">
          <button class="secondary-button" id="fitFrame" type="button">居中查看 Frame</button>
          <button class="secondary-button" id="openPreviewFromFrame" type="button">打开预览窗口</button>
          <button class="secondary-button" id="duplicateFrame" type="button">复制 Frame</button>
          <button class="danger-button" id="deleteFrame" type="button">删除 Frame</button>
        </div>
      </section>
    `

    bindInspectorField('frameName', (value) => {
      frame.name = value || 'Frame'
    })
    bindInspectorField('frameModuleId', (value) => {
      frame.moduleId = value || undefined
      currentFramePopupQuery = ''
    })
    bindInspectorField('frameShowStatusBar', (value) => {
      frame.showStatusBar = value !== 'false'
    })
    bindInspectorField('frameShowBottomDock', (value) => {
      frame.showBottomDock = value !== 'false'
    })
    bindInspectorField('frameX', (value) => {
      moveFrameTo(frame, Number(value) || 0, frame.y)
    })
    bindInspectorField('frameY', (value) => {
      moveFrameTo(frame, frame.x, Number(value) || 0)
    })
    bindInspectorField('frameWidth', (value) => {
      frame.width = Math.max(Number(value) || 240, 240)
    })
    bindInspectorField('frameHeight', (value) => {
      frame.height = Math.max(Number(value) || 160, 160)
    })
    bindInspectorField('frameFill', (value) => {
      frame.fill = normalizeFrameFill(value)
    })

    document.getElementById('fitFrame')?.addEventListener('click', fitViewToSelectionOrAll)
    document.getElementById('openPopupLibraryFromFrame')?.addEventListener('click', openPopupLibraryDialog)
    bindCurrentFramePopupSearch(frame)
    document.getElementById('openPreviewFromFrame')?.addEventListener('click', openPreviewWindow)
    document.getElementById('duplicateFrame')?.addEventListener('click', () => {
      duplicateSelectedObjects(48)
    })
    document.getElementById('deleteFrame')?.addEventListener('click', () => {
      const index = frameInstances.findIndex((item) => item.id === frame.id)
      if (index >= 0) frameInstances.splice(index, 1)
      for (let componentIndex = componentInstances.length - 1; componentIndex >= 0; componentIndex -= 1) {
        if (componentInstances[componentIndex].frameId === frame.id) {
          componentInstances.splice(componentIndex, 1)
        }
      }
      clearSelection()
      renderAll()
    })
    return
  }

  if (!instance) return

  const parentFrame = instance.frameId
    ? editorFrameInstances().find((frameInstance) => frameInstance.id === instance.frameId) ?? null
    : null
  const xValue = parentFrame ? instance.x - parentFrame.x : instance.x
  const yValue = parentFrame ? instance.y - parentFrame.y : instance.y
  const positionScope = parentFrame ? `相对 ${parentFrame.name}` : '画布坐标'
  const resourceFrame = activeResourceFrame()
  const isResourceComponent = !!resourceFrame?.components.some((component) => component.id === instance.id)
  const componentInteraction = normalizePrototypeInteraction(instance.interaction)
  const componentInteractionAction = componentInteraction?.action ?? 'none'
  const componentInteractionPageId =
    componentInteraction?.action === 'jumpFrame' ? componentInteraction.pageId : activePageId
  const componentInteractionFrameId =
    componentInteraction?.action === 'jumpFrame' ? componentInteraction.frameId : undefined
  const componentInteractionOverlayId =
    componentInteraction?.action === 'openOverlay' ? componentInteraction.overlayId : defaultQuickControlsOverlayId()
  const componentInteractionFrameOptions = frameOptionsForPage(
    componentInteractionPageId,
    componentInteractionFrameId
  )
  const componentMinWidth = instance.type === 'rectangle' ? MIN_RECTANGLE_SIZE : 40
  const componentMinHeight = instance.type === 'rectangle' ? MIN_RECTANGLE_SIZE : 32
  const resourceInteractionSettings = isResourceComponent
    ? `
      <section class="section-card">
        <div class="section-head">
          <div class="section-title">Resource Interaction</div>
        </div>
        <div class="stack">
          <label class="field">
            <span class="field-label">点击动作</span>
            <select class="field-select" id="componentInteractionAction">
              <option value="none"${componentInteractionAction === 'none' ? ' selected' : ''}>无</option>
              <option value="jumpFrame"${componentInteractionAction === 'jumpFrame' ? ' selected' : ''}>跳转 Frame</option>
              <option value="openOverlay"${componentInteractionAction === 'openOverlay' ? ' selected' : ''}>打开 Overlay</option>
            </select>
          </label>
          <div class="field-row">
            <label class="field">
              <span class="field-label">目标 Page</span>
              <select class="field-select" id="componentInteractionPage">
                ${pages
                  .map(
                    (page) => `
                      <option value="${escapeHtml(page.id)}"${page.id === componentInteractionPageId ? ' selected' : ''}>${escapeHtml(page.name)}</option>
                    `
                  )
                  .join('')}
              </select>
            </label>
            <label class="field">
              <span class="field-label">目标 Frame</span>
              <select class="field-select" id="componentInteractionFrame">${componentInteractionFrameOptions}</select>
            </label>
          </div>
          <label class="field">
            <span class="field-label">Overlay 资源</span>
            <select class="field-select" id="componentInteractionOverlay">${overlayResourceOptions(componentInteractionOverlayId)}</select>
          </label>
          <p class="hint">预览模式下短点击该资源容器内部元素时触发；状态栏下拉超过阈值时会优先触发容器手势。</p>
        </div>
      </section>
    `
    : ''
  const groupMeta = instance.groupId
    ? `<p class="hint">所在编组：${escapeHtml(componentGroupName(instance))}</p>`
    : ''
  let componentSettings = ''

  if (instance.type === 'segmentedControl') {
    const interactions = normalizeSegmentedInteractions(instance)
    componentSettings = `
      <label class="field">
        <span class="field-label">当前选中项</span>
        <select class="field-select" id="propSelectedIndex">
          ${instance.options
            .map(
              (option, index) => `
                <option value="${index}"${index === instance.selectedIndex ? ' selected' : ''}>${index + 1} · ${escapeHtml(option)}</option>
              `
            )
            .join('')}
        </select>
      </label>
      <div class="field">
        <span class="field-label">选项文字</span>
        <div class="option-editor-list">
          ${instance.options
            .slice(0, 8)
            .map((option, index) => {
              const hasInteraction = isValidPrototypeInteraction(interactions[index])
              return `
                <div class="option-editor-row">
                  <label class="field">
                    <span class="field-label">选项 ${index + 1}</span>
                    <input class="field-input" data-segment-option-index="${index}" value="${escapeHtml(option)}" />
                  </label>
                  <button class="option-interaction-button${hasInteraction ? ' has-interaction' : ''}" data-option-interaction-index="${index}" type="button" aria-label="设置选项 ${index + 1} 交互">+</button>
                </div>
              `
            })
            .join('')}
        </div>
      </div>
      <p class="hint">点击每个选项右侧的 +，可设置预览模式下的跳转或打开弹窗。</p>
    `
  } else if (instance.type === 'text') {
    componentSettings = `
      <label class="field">
        <span class="field-label">文本内容</span>
        <textarea class="field-textarea" id="propText">${escapeHtml(instance.text)}</textarea>
      </label>
      <label class="field">
        <span class="field-label">字体</span>
        <input class="field-input" id="propFontFamily" value="${escapeHtml(instance.fontFamily)}" />
      </label>
      <label class="field">
        <span class="field-label">文本框尺寸</span>
        <select class="field-select" id="propTextResizeMode">
          <option value="autoWidth"${instance.textResizeMode === 'autoWidth' ? ' selected' : ''}>自动宽度</option>
          <option value="autoHeight"${instance.textResizeMode === 'autoHeight' ? ' selected' : ''}>自动高度</option>
          <option value="fixed"${instance.textResizeMode === 'fixed' ? ' selected' : ''}>固定宽高</option>
        </select>
      </label>
      <div class="field-row">
        <label class="field">
          <span class="field-label">字号</span>
          <input class="field-input" id="propFontSize" type="number" min="8" max="160" value="${Math.round(instance.fontSize)}" />
        </label>
        <label class="field">
          <span class="field-label">字重</span>
          <select class="field-select" id="propFontWeight">
            ${[400, 500, 600, 700]
              .map((weight) => `<option value="${weight}"${weight === instance.fontWeight ? ' selected' : ''}>${weight}</option>`)
              .join('')}
          </select>
        </label>
      </div>
      ${renderColorField('propTextColor', '颜色', instance.color)}
      <label class="field">
        <span class="field-label">对齐</span>
        <select class="field-select" id="propTextAlign">
          <option value="left"${instance.textAlign === 'left' ? ' selected' : ''}>左对齐</option>
          <option value="center"${instance.textAlign === 'center' ? ' selected' : ''}>居中</option>
          <option value="right"${instance.textAlign === 'right' ? ' selected' : ''}>右对齐</option>
        </select>
      </label>
      <div class="field-row">
        <label class="field">
          <span class="field-label">行高</span>
          <input class="field-input" id="propLineHeight" type="number" min="0.8" max="3" step="0.05" value="${instance.lineHeight}" />
        </label>
        <label class="field">
          <span class="field-label">字距</span>
          <input class="field-input" id="propLetterSpacing" type="number" min="-20" max="80" step="0.5" value="${instance.letterSpacing}" />
        </label>
      </div>
    `
  } else if (instance.type === 'rectangle') {
    componentSettings = `
      ${renderColorField('propRectangleFill', '填充', instance.fillColor)}
      ${renderColorField('propRectangleStroke', '描边', instance.stroke)}
      <div class="field-row">
        <label class="field">
          <span class="field-label">描边宽度</span>
          <input class="field-input" id="propRectangleStrokeWidth" type="number" min="0" max="80" value="${Math.round(instance.strokeWidth)}" />
        </label>
        <label class="field">
          <span class="field-label">圆角</span>
          <input class="field-input" id="propRectangleCornerRadius" type="number" min="0" max="999" value="${Math.round(instance.cornerRadius)}" />
        </label>
      </div>
      <label class="field">
        <span class="field-label">透明度</span>
        <input class="field-input" id="propRectangleOpacity" type="number" min="0" max="100" value="${Math.round(instance.opacity * 100)}" />
      </label>
    `
  } else {
    componentSettings = `
      <label class="field">
        <span class="field-label">HTML 源码</span>
        <textarea class="field-textarea html-paste-box" id="propHtml">${escapeHtml(instance.html)}</textarea>
      </label>
      <p class="hint">这里编辑的是当前画布实例。组件库中的原始组件不会被覆盖。</p>
    `
  }

  inspector.innerHTML = `
    ${readOnlyBanner}
    <section class="section-card">
      <div class="section-head">
        <div class="section-title">Selected component</div>
      </div>
      <div class="stack">
        <label class="field">
          <span class="field-label">名称</span>
          <input class="field-input" id="propName" value="${escapeHtml(instance.name)}" />
        </label>
        <div class="field-row">
          <label class="field">
            <span class="field-label">X · ${escapeHtml(positionScope)}</span>
            <input class="field-input" id="propX" type="number" value="${Math.round(xValue)}" />
          </label>
          <label class="field">
            <span class="field-label">Y · ${escapeHtml(positionScope)}</span>
            <input class="field-input" id="propY" type="number" value="${Math.round(yValue)}" />
          </label>
        </div>
        <p class="hint">${parentFrame ? `父级 Frame：${escapeHtml(parentFrame.name)}` : '当前组件不属于任何 Frame。'}</p>
        <div class="field-row">
          <label class="field">
            <span class="field-label">宽度</span>
            <input class="field-input" id="propWidth" type="number" min="${componentMinWidth}" value="${Math.round(instance.width)}" />
          </label>
          <label class="field">
            <span class="field-label">高度</span>
            <input class="field-input" id="propHeight" type="number" min="${componentMinHeight}" value="${Math.round(instance.height)}" />
          </label>
        </div>
        ${componentSettings}
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <div class="section-title">Layer</div>
      </div>
      <div class="stack">
        ${groupMeta}
        <div class="field-row">
          <button class="secondary-button" data-layer-action="backward" type="button">后移一层</button>
          <button class="secondary-button" data-layer-action="forward" type="button">前移一层</button>
        </div>
        <div class="field-row">
          <button class="secondary-button" data-layer-action="back" type="button">置底</button>
          <button class="secondary-button" data-layer-action="front" type="button">置顶</button>
        </div>
        ${
          instance.groupId
            ? '<button class="secondary-button" id="ungroupComponent" type="button">取消当前编组</button>'
            : ''
        }
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <div class="section-title">Prototype</div>
      </div>
      <div class="stack">
        <button class="secondary-button" id="fitComponent" type="button">居中查看组件</button>
        <button class="secondary-button" id="openPreviewFromInspector" type="button">打开预览窗口</button>
        <button class="secondary-button" id="duplicateComponent" type="button">复制当前组件</button>
        <button class="danger-button" id="deleteComponent" type="button">删除当前组件</button>
      </div>
    </section>
    ${resourceInteractionSettings}
  `

  bindInspectorField('propName', (value) => {
    instance.name = value || componentFallbackName(instance)
  })
  bindInspectorField('propX', (value) => {
    instance.x = parentFrame ? parentFrame.x + (Number(value) || 0) : Number(value) || 0
  })
  bindInspectorField('propY', (value) => {
    instance.y = parentFrame ? parentFrame.y + (Number(value) || 0) : Number(value) || 0
  })
  bindInspectorField('propWidth', (value) => {
    instance.width = Math.max(Number(value) || componentMinWidth, componentMinWidth)
    if (instance.type === 'text') {
      if (instance.textResizeMode === 'autoWidth') instance.textResizeMode = 'fixed'
      applyTextAutoSize(instance)
    }
  })
  bindInspectorField('propHeight', (value) => {
    instance.height = Math.max(Number(value) || componentMinHeight, componentMinHeight)
    if (instance.type === 'text' && instance.textResizeMode !== 'fixed') {
      instance.textResizeMode = 'fixed'
    }
  })
  if (instance.type === 'segmentedControl') {
    bindInspectorField('propSelectedIndex', (value) => {
      instance.selectedIndex = Math.min(Math.max(Number(value) || 0, 0), instance.options.length - 1)
    })
    normalizeSegmentedInteractions(instance)
    document.querySelectorAll<HTMLInputElement>('[data-segment-option-index]').forEach((input) => {
      input.addEventListener('input', () => {
        if (!canEditDocument()) return

        const index = Number(input.dataset.segmentOptionIndex)
        if (!Number.isInteger(index) || index < 0 || index >= instance.options.length) return

        instance.options[index] = input.value.trim() || `选项 ${index + 1}`
        instance.selectedIndex = Math.min(instance.selectedIndex, instance.options.length - 1)
        syncComponentFrameMembership(instance)
        renderFrameLayer()
        renderComponentLayer()
        renderLayerPanel()
        saveActiveDocument(`segment-option:${instance.id}:${index}`)
      })
    })
    document.querySelectorAll<HTMLButtonElement>('[data-option-interaction-index]').forEach((button) => {
      button.addEventListener('click', () => {
        const index = Number(button.dataset.optionInteractionIndex)
        if (!Number.isInteger(index)) return
        openPrototypeInteractionDialog(instance.id, index)
      })
    })
  } else if (instance.type === 'text') {
    bindInspectorField('propText', (value) => {
      instance.text = value || '文本'
      applyTextAutoSize(instance)
    })
    bindInspectorField('propFontFamily', (value) => {
      instance.fontFamily = value.trim() || DEFAULT_TEXT_FONT_FAMILY
      applyTextAutoSize(instance)
    })
    bindInspectorField('propTextResizeMode', (value) => {
      instance.textResizeMode = normalizeTextResizeMode(value)
      applyTextAutoSize(instance)
    })
    bindInspectorField('propFontSize', (value) => {
      instance.fontSize = Math.min(Math.max(Number(value) || 24, 8), 160)
      applyTextAutoSize(instance)
    })
    bindInspectorField('propFontWeight', (value) => {
      instance.fontWeight = Math.min(Math.max(Number(value) || 400, 100), 900)
      applyTextAutoSize(instance)
    })
    bindInspectorField('propTextColor', (value) => {
      instance.color = value.trim() || DEFAULT_TEXT_COLOR
    })
    bindInspectorField('propTextAlign', (value) => {
      instance.textAlign = normalizeTextAlign(value)
    })
    bindInspectorField('propLineHeight', (value) => {
      instance.lineHeight = Math.min(Math.max(Number(value) || 1.35, 0.8), 3)
      applyTextAutoSize(instance)
    })
    bindInspectorField('propLetterSpacing', (value) => {
      instance.letterSpacing = Math.min(Math.max(Number(value) || 0, -20), 80)
      applyTextAutoSize(instance)
    })
  } else if (instance.type === 'rectangle') {
    bindInspectorField('propRectangleFill', (value) => {
      instance.fillColor = value.trim() || DEFAULT_RECTANGLE_FILL
    })
    bindInspectorField('propRectangleStroke', (value) => {
      instance.stroke = value.trim() || DEFAULT_RECTANGLE_STROKE
    })
    bindInspectorField('propRectangleStrokeWidth', (value) => {
      instance.strokeWidth = Math.min(Math.max(Number(value) || 0, 0), 80)
    })
    bindInspectorField('propRectangleCornerRadius', (value) => {
      instance.cornerRadius = Math.min(Math.max(Number(value) || 0, 0), 999)
    })
    bindInspectorField('propRectangleOpacity', (value) => {
      instance.opacity = Math.min(Math.max((Number(value) || 0) / 100, 0), 1)
    })
  } else {
    bindInspectorField('propHtml', (value) => {
      instance.html = normalizePastedHtml(value)
    })
  }

  if (isResourceComponent) {
    const applyComponentInteraction = (rerenderInspector = false) => {
      if (!canEditDocument()) return

      const action = (document.getElementById('componentInteractionAction') as HTMLSelectElement | null)?.value
      if (action === 'openOverlay') {
        const overlayId = (document.getElementById('componentInteractionOverlay') as HTMLSelectElement | null)?.value ?? ''
        instance.interaction = overlayId
          ? {
              trigger: 'click',
              action: 'openOverlay',
              overlayId: normalizeOverlayResourceId(overlayId),
            }
          : null
      } else if (action === 'jumpFrame') {
        const pageId = (document.getElementById('componentInteractionPage') as HTMLSelectElement | null)?.value ?? ''
        const frameId = (document.getElementById('componentInteractionFrame') as HTMLSelectElement | null)?.value ?? ''
        instance.interaction =
          pageId && frameId
            ? {
                trigger: 'click',
                action: 'jumpFrame',
                pageId,
                frameId,
              }
            : null
      } else {
        instance.interaction = null
      }

      renderSystemShellEditorLayer()
      renderLayerPanel()
      saveActiveDocument()
      if (rerenderInspector) renderInspector()
    }

    document.getElementById('componentInteractionAction')?.addEventListener('change', () => applyComponentInteraction(true))
    document.getElementById('componentInteractionPage')?.addEventListener('change', () => applyComponentInteraction(true))
    document.getElementById('componentInteractionFrame')?.addEventListener('change', () => applyComponentInteraction())
    document.getElementById('componentInteractionOverlay')?.addEventListener('change', () => applyComponentInteraction())
  }

  document.getElementById('fitComponent')?.addEventListener('click', fitViewToSelectionOrAll)
  document.getElementById('openPreviewFromInspector')?.addEventListener('click', openPreviewWindow)
  document.querySelectorAll<HTMLButtonElement>('[data-layer-action]').forEach((button) => {
    button.addEventListener('click', () => moveSelectedComponentsInLayer(button.dataset.layerAction as ComponentLayerDirection))
  })
  document.getElementById('ungroupComponent')?.addEventListener('click', ungroupSelectedComponents)
  document.getElementById('duplicateComponent')?.addEventListener('click', () => {
    duplicateSelectedObjects()
  })
  document.getElementById('deleteComponent')?.addEventListener('click', () => {
    const components = editorComponentInstances()
    const index = components.findIndex((item) => item.id === instance.id)
    if (index >= 0) components.splice(index, 1)
    clearSelection()
    renderAll()
  })
}

function bindInspectorField(id: string, apply: (value: string) => void) {
  const field = document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null
  if (!field) return

  const applyFieldValue = () => {
    if (!canEditDocument()) return
    apply(field.value)
    const component = selectedComponent()
    if (component) syncComponentFrameMembership(component)
    renderFrameLayer()
    renderComponentLayer()
    renderSystemShellEditorLayer()
    renderLayerPanel()
    saveActiveDocument(historyGroupKeyForField(field))
  }

  field.addEventListener('input', applyFieldValue)
  field.addEventListener('change', applyFieldValue)
  if (field instanceof HTMLInputElement && field.dataset.colorSource === 'true') {
    bindInspectorColorField(field)
  }
}

function renderAll() {
  closePageContextMenu()
  renderFrameLayer()
  renderComponentLayer()
  renderSystemShellEditorLayer()
  renderLayerPanel()
  renderInspector()
  applyReadOnlyControls()
  saveActiveDocument()
}

function applyReadOnlyControls() {
  const readOnly = isReadOnlySession()
  document.body.classList.toggle('is-read-only', readOnly)

  const mutationSelectors = [
    '#addPageButton',
    '#addFrameInlineButton',
    '#openHtmlComponentDialog',
    '#insertSegmentedControl',
    '[data-insert-html-component]',
    '[data-delete-html-component]',
    '#createFrameFromEmpty',
    '#insertComponentFromEmpty',
    '#deleteSelection',
    '#deleteFrame',
    '#duplicateFrame',
    '#duplicateComponent',
    '#deleteComponent',
    '#addHtmlComponentButton',
    '#addPopupModuleButton',
    '#newPopupDefinitionButton',
    '#savePopupDefinitionButton',
    '#deletePopupDefinitionButton',
    '#savePrototypeInteractionButton',
    '#clearPrototypeInteractionButton',
    '#undoButton',
    '#redoButton',
    '#resetOverlayTemplateButton',
    '#groupSelection',
    '#ungroupSelection',
    '#duplicateSelection',
    '#ungroupComponent',
    '[data-align-selection]',
    '[data-distribute-selection]',
    '[data-layer-action]',
    '[data-option-interaction-index]',
    '[data-color-trigger]',
    '[data-color-swatch]',
    '#colorPopoverClose',
  ]

  document.querySelectorAll<HTMLButtonElement>(mutationSelectors.join(',')).forEach((button) => {
    button.disabled = readOnly
    button.title = readOnly ? '当前账号为只读权限' : ''
  })

  document
    .querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
      '#inspectorContent input, #inspectorContent textarea, #inspectorContent select, #popupLibraryDialog input, #popupLibraryDialog textarea, #popupLibraryDialog select, #prototypeInteractionDialog input, #prototypeInteractionDialog textarea, #prototypeInteractionDialog select'
    )
    .forEach((field) => {
      field.disabled = readOnly
    })
  updateHistoryControls()
}

function allCanvasObjects() {
  return [...editorFrameInstances(), ...editorComponentInstances()]
}

function currentSelectionObjects() {
  return Array.from(selectedTargetKeys)
    .map(parseTargetKey)
    .map((target) => {
      if (!target) return null
      return target.kind === 'frame'
        ? editorFrameInstances().find((frame) => frame.id === target.id) ?? null
        : editorComponentInstances().find((component) => component.id === target.id) ?? null
    })
    .filter((object): object is HmiCanvasObject => !!object)
}

function fitViewToObjects(objects: HmiCanvasObject[]) {
  const viewport = document.getElementById('canvasViewport')
  const rect = viewport?.getBoundingClientRect()
  if (!rect || objects.length === 0) return

  const bounds = getObjectBounds(objects)
  const padding = 140
  const nextScale = Math.min(
    CANVAS_MAX_ZOOM,
    Math.max(
      CANVAS_MIN_ZOOM,
      Math.min(rect.width / (bounds.width + padding), rect.height / (bounds.height + padding))
    )
  )

  canvasScale = nextScale
  canvasPanX = Math.round(rect.width / 2 - (bounds.x + bounds.width / 2) * nextScale)
  canvasPanY = Math.round(rect.height / 2 - (bounds.y + bounds.height / 2) * nextScale)
  updateCanvasTransform()
}

function fitViewToSelectionOrAll() {
  const selectedObjects = currentSelectionObjects()
  fitViewToObjects(selectedObjects.length > 0 ? selectedObjects : allCanvasObjects())
}

function libraryPreviewScale(width: number, height: number) {
  return Math.min(1, 204 / Math.max(width, 1), 48 / Math.max(height, 1))
}

function renderBuiltinPreview(definition: BuiltinComponentDefinition) {
  if (definition.kind === 'segmentedControl') {
    return renderSegmentedControl({
      selectedIndex: definition.previewSelectedIndex ?? definition.defaultSelectedIndex ?? 0,
      options: definition.previewOptions ?? definition.defaultOptions ?? ['车身', '门窗', '能源'],
    })
  }

  return renderHtmlComponent(definition.html)
}

function renderLibraryPreview(width: number, height: number, content: string) {
  return `
    <div class="library-component-preview" style="width: ${width}px; height: ${height}px; transform: scale(${libraryPreviewScale(width, height)});">
      ${content}
    </div>
  `
}

function renderBuiltinComponentCard(definition: BuiltinComponentDefinition) {
  return `
    <div class="library-card">
      <div class="library-head">
        <div>
          <div class="library-name">${escapeHtml(definition.name)}</div>
          <div class="library-meta">${escapeHtml(definition.category)} · ${definition.width} × ${definition.height}</div>
        </div>
        <span class="status-dot">${escapeHtml(definition.badge ?? '内置')}</span>
      </div>
      <div class="library-preview" data-builtin-preview="${escapeHtml(definition.id)}">
        ${renderLibraryPreview(definition.width, definition.height, renderBuiltinPreview(definition))}
      </div>
      <button class="primary-button" data-insert-builtin-component="${escapeHtml(definition.id)}" type="button">插入组件</button>
    </div>
  `
}

function renderCustomHtmlComponentCard(definition: HtmlComponentDefinition) {
  return `
    <div class="library-card">
      <div class="library-head">
        <div>
          <div class="library-name">${escapeHtml(definition.name)}</div>
          <div class="library-meta">HTML · ${definition.width} × ${definition.height}</div>
        </div>
        <span class="status-dot">${collaborationSession ? '团队' : '我的'}</span>
      </div>
      <div class="library-preview">
        ${renderLibraryPreview(definition.width, definition.height, renderHtmlComponent(definition.html))}
      </div>
      <div class="library-card-actions">
        <button class="primary-button" data-insert-html-component="${escapeHtml(definition.id)}" type="button">插入组件</button>
        <button class="icon-button" data-delete-html-component="${escapeHtml(definition.id)}" type="button" aria-label="删除组件">×</button>
      </div>
    </div>
  `
}

function renderComponentLibrary() {
  const list = document.getElementById('componentLibraryList')
  if (!list) return

  document.querySelectorAll<HTMLButtonElement>('[data-library-tab]').forEach((button) => {
    const tab = button.dataset.libraryTab as LibraryTab | undefined
    const isActive = tab === activeLibraryTab
    button.classList.toggle('is-active', isActive)
    button.setAttribute('aria-selected', String(isActive))
    button.onclick = () => {
      if (!tab || tab === activeLibraryTab) return
      activeLibraryTab = tab
      renderComponentLibrary()
    }
  })

  const builtinCards = builtinComponentDefinitions.map(renderBuiltinComponentCard).join('')
  const customCards = htmlComponentDefinitions.map(renderCustomHtmlComponentCard).join('')

  if (activeLibraryTab === 'builtins') {
    list.innerHTML = `
      <div class="library-section-title">内置组件</div>
      ${builtinCards}
    `
  } else {
    list.innerHTML = `
      <div class="library-toolbar" aria-label="我的组件操作">
        <button class="secondary-button" id="refreshComponentLibraryButton" type="button">刷新</button>
        <button class="secondary-button" id="importComponentLibraryButton" type="button">导入</button>
        <button class="secondary-button" id="exportComponentLibraryButton" type="button">导出</button>
        <button class="secondary-button" id="openHtmlComponentDialog" type="button">新增</button>
      </div>
      <div class="library-section-title">我的组件</div>
      ${
        customCards ||
        `<div class="library-empty">还没有${collaborationSession ? '团队' : '自定义'} HTML 组件。点击“新增”，粘贴完整控件代码后即可复用。</div>`
      }
    `
  }

  mountLibraryPreview()
  document
    .getElementById('refreshComponentLibraryButton')
    ?.addEventListener('click', () => void refreshTeamComponentLibrary(true))
  document.getElementById('exportComponentLibraryButton')?.addEventListener('click', exportHtmlComponentLibrary)
  document.getElementById('importComponentLibraryButton')?.addEventListener('click', () => {
    document.getElementById('componentLibraryImportInput')?.click()
  })
  document.getElementById('openHtmlComponentDialog')?.addEventListener('click', openHtmlComponentDialog)
  list.querySelectorAll<HTMLElement>('[data-insert-builtin-component]').forEach((button) => {
    button.addEventListener('click', () => addBuiltinComponentInstance(button.dataset.insertBuiltinComponent ?? ''))
  })
  list.querySelectorAll<HTMLElement>('[data-insert-html-component]').forEach((button) => {
    button.addEventListener('click', () => addHtmlComponentInstance(button.dataset.insertHtmlComponent ?? ''))
  })
  list.querySelectorAll<HTMLElement>('[data-delete-html-component]').forEach((button) => {
    button.addEventListener('click', () => void deleteHtmlComponentDefinition(button.dataset.deleteHtmlComponent ?? ''))
  })
}

async function addHtmlComponentDefinition() {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const nameInput = document.getElementById('htmlComponentName') as HTMLInputElement | null
  const codeInput = document.getElementById('htmlComponentCode') as HTMLTextAreaElement | null
  const widthInput = document.getElementById('htmlComponentWidth') as HTMLInputElement | null
  const heightInput = document.getElementById('htmlComponentHeight') as HTMLInputElement | null
  const html = normalizePastedHtml(codeInput?.value ?? '')
  const fallbackWidth = Math.max(Number(widthInput?.value) || 320, 40)
  const fallbackHeight = Math.max(Number(heightInput?.value) || 120, 32)

  if (!html) {
    codeInput?.focus()
    return
  }

  const measuredSize = measureHtmlComponent(html, fallbackWidth, fallbackHeight)
  let definition: HtmlComponentDefinition = {
    id: crypto.randomUUID(),
    name: nameInput?.value.trim() || `HTML 组件 ${nextHtmlComponentIndex}`,
    html,
    width: measuredSize.width,
    height: measuredSize.height,
  }

  if (collaborationSession) {
    try {
      const teamDefinition = await createTeamComponentDefinition(definition)
      if (!teamDefinition) throw new Error('INVALID_COMPONENT')
      definition = teamDefinition
    } catch (error) {
      console.error(error)
      window.alert('保存失败：团队组件库暂时无法写入，请稍后再试。')
      return
    }
  }

  nextHtmlComponentIndex += 1
  htmlComponentDefinitions.push(definition)
  saveHtmlComponentDefinitions()

  if (nameInput) nameInput.value = ''
  if (codeInput) codeInput.value = ''
  closeHtmlComponentDialog()
  renderComponentLibrary()
}

async function deleteHtmlComponentDefinition(definitionId: string) {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const definition = htmlComponentDefinitions.find((item) => item.id === definitionId)
  if (!definition) return

  const confirmed = window.confirm(`从${collaborationSession ? '团队' : '我的'}组件库删除“${definition.name}”？画布中已经插入的实例不会被删除。`)
  if (!confirmed) return

  if (collaborationSession) {
    try {
      await deleteTeamComponentDefinition(definitionId)
    } catch (error) {
      console.error(error)
      window.alert('删除失败：你可能没有删除这个组件的权限，或协作服务暂时不可用。')
      return
    }
  }

  const index = htmlComponentDefinitions.findIndex((item) => item.id === definitionId)
  if (index >= 0) htmlComponentDefinitions.splice(index, 1)
  saveHtmlComponentDefinitions()
  renderComponentLibrary()
}

function openHtmlComponentDialog() {
  const dialog = document.getElementById('htmlComponentDialog')
  dialog?.classList.add('is-open')
  dialog?.setAttribute('aria-hidden', 'false')
  window.setTimeout(() => document.getElementById('htmlComponentName')?.focus(), 0)
}

function closeHtmlComponentDialog() {
  const dialog = document.getElementById('htmlComponentDialog')
  dialog?.classList.remove('is-open')
  dialog?.setAttribute('aria-hidden', 'true')
}

function popupModuleName(moduleId?: string) {
  if (!moduleId) return '未设置模块'
  return popupModules.find((module) => module.id === moduleId)?.name ?? '未知模块'
}

function popupReviewStatusLabel(status: PopupReviewStatus) {
  if (status === 'todo') return '待检查'
  if (status === 'checked') return '已检查'
  return '草稿'
}

function popupReviewStatusClass(status: PopupReviewStatus) {
  if (status === 'todo') return 'is-warning'
  if (status === 'checked') return ''
  return 'is-muted'
}

function popupModuleOptions(selectedModuleId?: string, includeNone = false) {
  return [
    includeNone ? `<option value=""${selectedModuleId ? '' : ' selected'}>未设置</option>` : '',
    ...popupModules.map(
      (module) => `
        <option value="${escapeHtml(module.id)}"${module.id === selectedModuleId ? ' selected' : ''}>${escapeHtml(module.name)}</option>
      `
    ),
  ].join('')
}

function popupMatchesQuery(popup: PopupDefinition, query: string) {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery) return true

  return [popup.name, popup.title, popup.content, popup.primaryButton, popup.secondaryButton, popup.note]
    .join(' ')
    .toLowerCase()
    .includes(normalizedQuery)
}

function sortedPopupModules() {
  return [...popupModules].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
}

function sortedPopupDefinitions(source = popupDefinitions) {
  return [...source].sort((a, b) => {
    const moduleDelta =
      (popupModules.find((module) => module.id === a.moduleId)?.order ?? 9999) -
      (popupModules.find((module) => module.id === b.moduleId)?.order ?? 9999)
    if (moduleDelta !== 0) return moduleDelta
    return a.name.localeCompare(b.name)
  })
}

function filteredPopupDefinitions(moduleId: string, query: string) {
  return sortedPopupDefinitions(
    popupDefinitions.filter((popup) => moduleId === 'all' || popup.moduleId === moduleId)
  ).filter((popup) => popupMatchesQuery(popup, query))
}

function renderPopupRow(popup: PopupDefinition, activeId?: string) {
  const buttons = [popup.primaryButton, popup.secondaryButton].filter(Boolean).join(' / ') || '未配置按钮'
  return `
    <button class="popup-row${popup.id === activeId ? ' is-active' : ''}" data-edit-popup="${escapeHtml(popup.id)}" type="button">
      <div class="popup-row-title">
        <div class="popup-row-name">${escapeHtml(popup.name)}</div>
        <span class="status-dot ${popupReviewStatusClass(popup.reviewStatus)}">${popupReviewStatusLabel(popup.reviewStatus)}</span>
      </div>
      <div class="popup-row-meta">${escapeHtml(popupModuleName(popup.moduleId))} · ${escapeHtml(popup.title || '未命名标题')}</div>
      <div class="popup-row-buttons">${escapeHtml(buttons)}</div>
    </button>
  `
}

function emptyPopupFormValue(): PopupDefinition {
  return {
    id: '',
    moduleId: popupModules[0]?.id ?? '',
    name: '',
    type: 'system',
    title: '',
    content: '',
    primaryButton: '',
    secondaryButton: '',
    width: 360,
    height: 220,
    sourceImage: '',
    crop: null,
    reviewStatus: 'draft',
    note: '',
  }
}

function popupFormValue() {
  return popupDefinitions.find((popup) => popup.id === editingPopupDefinitionId) ?? emptyPopupFormValue()
}

function renderPopupLibraryDialog() {
  const body = document.getElementById('popupLibraryDialogBody')
  if (!body) return

  if (activePopupModuleFilter !== 'all' && !popupModules.some((module) => module.id === activePopupModuleFilter)) {
    activePopupModuleFilter = 'all'
  }

  const visiblePopups = filteredPopupDefinitions(activePopupModuleFilter, popupLibrarySearchQuery)
  const currentPopup = popupFormValue()
  const crop = currentPopup.crop ?? { x: 0, y: 0, width: 0, height: 0 }
  const maxOrder = popupModules.reduce((max, module) => Math.max(max, module.order), 0)

  body.innerHTML = `
    <div class="popup-manager-grid">
      <section class="popup-manager-column section-card">
        <div class="section-head">
          <div class="section-title">Modules</div>
        </div>
        <div class="popup-module-list">
          <button class="popup-module-chip${activePopupModuleFilter === 'all' ? ' is-active' : ''}" data-popup-module-filter="all" type="button">
            全部 · ${popupDefinitions.length}
          </button>
          ${sortedPopupModules()
            .map((module) => {
              const count = popupDefinitions.filter((popup) => popup.moduleId === module.id).length
              return `
                <button class="popup-module-chip${activePopupModuleFilter === module.id ? ' is-active' : ''}" data-popup-module-filter="${escapeHtml(module.id)}" type="button">
                  ${escapeHtml(module.name)} · ${count}
                </button>
              `
            })
            .join('')}
        </div>
        <div class="stack" style="margin-top: 14px;">
          <label class="field">
            <span class="field-label">新增模块</span>
            <input class="field-input" id="popupModuleName" placeholder="例如：泊车" />
          </label>
          <label class="field">
            <span class="field-label">排序</span>
            <input class="field-input" id="popupModuleOrder" type="number" value="${maxOrder + 10}" />
          </label>
          <button class="secondary-button" id="addPopupModuleButton" type="button">创建模块</button>
        </div>
      </section>

      <section class="popup-manager-column section-card">
        <div class="section-head">
          <div class="section-title">Popups</div>
          <button class="secondary-button" id="newPopupDefinitionButton" type="button" style="width: auto; min-height: 30px; padding: 0 10px;">新增</button>
        </div>
        <label class="field">
          <span class="field-label">搜索</span>
          <input class="field-input" id="popupLibrarySearch" value="${escapeHtml(popupLibrarySearchQuery)}" placeholder="名称、标题、按钮、备注" />
        </label>
        <div class="popup-list" style="margin-top: 10px;">
          ${visiblePopups.map((popup) => renderPopupRow(popup, editingPopupDefinitionId ?? undefined)).join('') || '<div class="current-popup-empty">当前筛选下还没有弹窗。</div>'}
        </div>
      </section>

      <section class="popup-manager-column section-card">
        <div class="section-head">
          <div class="section-title">${currentPopup.id ? 'Edit popup' : 'New popup'}</div>
        </div>
        <div class="stack">
          <label class="field">
            <span class="field-label">所属模块</span>
            <select class="field-select" id="popupFormModule">${popupModuleOptions(currentPopup.moduleId)}</select>
          </label>
          <div class="field-row">
            <label class="field">
              <span class="field-label">名称</span>
              <input class="field-input" id="popupFormName" value="${escapeHtml(currentPopup.name)}" placeholder="如：保存设置确认" />
            </label>
            <label class="field">
              <span class="field-label">类型</span>
              <input class="field-input" id="popupFormType" value="${escapeHtml(currentPopup.type)}" placeholder="system / alert" />
            </label>
          </div>
          <label class="field">
            <span class="field-label">标题</span>
            <input class="field-input" id="popupFormTitle" value="${escapeHtml(currentPopup.title)}" />
          </label>
          <label class="field">
            <span class="field-label">正文</span>
            <textarea class="field-textarea" id="popupFormContent">${escapeHtml(currentPopup.content)}</textarea>
          </label>
          <div class="field-row">
            <label class="field">
              <span class="field-label">主按钮</span>
              <input class="field-input" id="popupFormPrimary" value="${escapeHtml(currentPopup.primaryButton)}" />
            </label>
            <label class="field">
              <span class="field-label">次按钮</span>
              <input class="field-input" id="popupFormSecondary" value="${escapeHtml(currentPopup.secondaryButton)}" />
            </label>
          </div>
          <div class="field-row">
            <label class="field">
              <span class="field-label">宽度</span>
              <input class="field-input" id="popupFormWidth" type="number" min="120" value="${Math.round(currentPopup.width)}" />
            </label>
            <label class="field">
              <span class="field-label">高度</span>
              <input class="field-input" id="popupFormHeight" type="number" min="96" value="${Math.round(currentPopup.height)}" />
            </label>
          </div>
          <label class="field">
            <span class="field-label">检查状态</span>
            <select class="field-select" id="popupFormReviewStatus">
              <option value="draft"${currentPopup.reviewStatus === 'draft' ? ' selected' : ''}>草稿</option>
              <option value="todo"${currentPopup.reviewStatus === 'todo' ? ' selected' : ''}>待检查</option>
              <option value="checked"${currentPopup.reviewStatus === 'checked' ? ' selected' : ''}>已检查</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">sourceImage</span>
            <input class="field-input" id="popupFormSourceImage" value="${escapeHtml(currentPopup.sourceImage)}" placeholder="第一阶段先保留字段" />
          </label>
          <div class="field-row">
            <label class="field">
              <span class="field-label">Crop X</span>
              <input class="field-input" id="popupFormCropX" type="number" value="${Math.round(crop.x)}" />
            </label>
            <label class="field">
              <span class="field-label">Crop Y</span>
              <input class="field-input" id="popupFormCropY" type="number" value="${Math.round(crop.y)}" />
            </label>
          </div>
          <div class="field-row">
            <label class="field">
              <span class="field-label">Crop W</span>
              <input class="field-input" id="popupFormCropWidth" type="number" min="0" value="${Math.round(crop.width)}" />
            </label>
            <label class="field">
              <span class="field-label">Crop H</span>
              <input class="field-input" id="popupFormCropHeight" type="number" min="0" value="${Math.round(crop.height)}" />
            </label>
          </div>
          <label class="field">
            <span class="field-label">备注</span>
            <textarea class="field-textarea" id="popupFormNote">${escapeHtml(currentPopup.note)}</textarea>
          </label>
          <button class="primary-button" id="savePopupDefinitionButton" type="button">${currentPopup.id ? '保存弹窗' : '创建弹窗'}</button>
          <button class="danger-button" id="deletePopupDefinitionButton" type="button"${currentPopup.id ? '' : ' disabled'}>删除弹窗</button>
        </div>
      </section>
    </div>
  `

  bindPopupLibraryDialog()
  applyReadOnlyControls()
}

function bindPopupLibraryDialog() {
  document.querySelectorAll<HTMLElement>('[data-popup-module-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      activePopupModuleFilter = button.dataset.popupModuleFilter ?? 'all'
      renderPopupLibraryDialog()
    })
  })

  document.getElementById('addPopupModuleButton')?.addEventListener('click', addPopupModuleFromDialog)
  document.getElementById('newPopupDefinitionButton')?.addEventListener('click', () => {
    editingPopupDefinitionId = null
    renderPopupLibraryDialog()
  })
  document.getElementById('popupLibrarySearch')?.addEventListener('input', (event) => {
    popupLibrarySearchQuery = (event.target as HTMLInputElement).value
    renderPopupLibraryDialog()
    window.setTimeout(() => {
      const field = document.getElementById('popupLibrarySearch') as HTMLInputElement | null
      field?.focus()
      field?.setSelectionRange(field.value.length, field.value.length)
    }, 0)
  })
  document.querySelectorAll<HTMLElement>('[data-edit-popup]').forEach((button) => {
    button.addEventListener('click', () => {
      editingPopupDefinitionId = button.dataset.editPopup ?? null
      renderPopupLibraryDialog()
    })
  })
  document.getElementById('savePopupDefinitionButton')?.addEventListener('click', savePopupDefinitionFromDialog)
  document.getElementById('deletePopupDefinitionButton')?.addEventListener('click', deletePopupDefinitionFromDialog)
}

function addPopupModuleFromDialog() {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const nameInput = document.getElementById('popupModuleName') as HTMLInputElement | null
  const orderInput = document.getElementById('popupModuleOrder') as HTMLInputElement | null
  const name = nameInput?.value.trim() ?? ''
  if (!name) {
    nameInput?.focus()
    return
  }

  const module: PopupModule = {
    id: crypto.randomUUID(),
    name,
    order: Number(orderInput?.value) || popupModules.reduce((max, item) => Math.max(max, item.order), 0) + 10,
  }
  popupModules.push(module)
  popupModules = sortedPopupModules()
  activePopupModuleFilter = module.id
  saveActiveDocument()
  renderInspector()
  renderPopupLibraryDialog()
}

function readPopupDefinitionForm(): PopupDefinition | null {
  const nameInput = document.getElementById('popupFormName') as HTMLInputElement | null
  const moduleSelect = document.getElementById('popupFormModule') as HTMLSelectElement | null
  const name = nameInput?.value.trim() ?? ''
  const moduleId = moduleSelect?.value ?? popupModules[0]?.id ?? ''
  if (!name || !moduleId) {
    nameInput?.focus()
    return null
  }

  const cropWidth = Number((document.getElementById('popupFormCropWidth') as HTMLInputElement | null)?.value) || 0
  const cropHeight = Number((document.getElementById('popupFormCropHeight') as HTMLInputElement | null)?.value) || 0
  const crop =
    cropWidth > 0 && cropHeight > 0
      ? {
          x: Number((document.getElementById('popupFormCropX') as HTMLInputElement | null)?.value) || 0,
          y: Number((document.getElementById('popupFormCropY') as HTMLInputElement | null)?.value) || 0,
          width: cropWidth,
          height: cropHeight,
        }
      : null

  return {
    id: editingPopupDefinitionId ?? crypto.randomUUID(),
    moduleId,
    name,
    type: ((document.getElementById('popupFormType') as HTMLInputElement | null)?.value.trim() || 'system'),
    title: (document.getElementById('popupFormTitle') as HTMLInputElement | null)?.value ?? '',
    content: (document.getElementById('popupFormContent') as HTMLTextAreaElement | null)?.value ?? '',
    primaryButton: (document.getElementById('popupFormPrimary') as HTMLInputElement | null)?.value ?? '',
    secondaryButton: (document.getElementById('popupFormSecondary') as HTMLInputElement | null)?.value ?? '',
    width: Math.max(Number((document.getElementById('popupFormWidth') as HTMLInputElement | null)?.value) || 360, 120),
    height: Math.max(Number((document.getElementById('popupFormHeight') as HTMLInputElement | null)?.value) || 220, 96),
    sourceImage: (document.getElementById('popupFormSourceImage') as HTMLInputElement | null)?.value ?? '',
    crop,
    reviewStatus: normalizePopupReviewStatus(
      (document.getElementById('popupFormReviewStatus') as HTMLSelectElement | null)?.value
    ),
    note: (document.getElementById('popupFormNote') as HTMLTextAreaElement | null)?.value ?? '',
  }
}

function savePopupDefinitionFromDialog() {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const definition = readPopupDefinitionForm()
  if (!definition) return

  const index = popupDefinitions.findIndex((popup) => popup.id === definition.id)
  if (index >= 0) {
    popupDefinitions[index] = definition
  } else {
    popupDefinitions.push(definition)
  }

  editingPopupDefinitionId = definition.id
  activePopupModuleFilter = definition.moduleId
  saveActiveDocument()
  renderInspector()
  renderPopupLibraryDialog()
}

function deletePopupDefinitionFromDialog() {
  if (!editingPopupDefinitionId || !canEditDocument()) return
  const popup = popupDefinitions.find((item) => item.id === editingPopupDefinitionId)
  if (!popup) return
  if (!window.confirm(`删除弹窗“${popup.name}”？`)) return

  cleanPopupPrototypeInteractions(popup.id)
  popupDefinitions = popupDefinitions.filter((item) => item.id !== editingPopupDefinitionId)
  editingPopupDefinitionId = null
  saveActiveDocument()
  renderInspector()
  renderPopupLibraryDialog()
}

function openPopupLibraryDialog() {
  const dialog = document.getElementById('popupLibraryDialog')
  renderPopupLibraryDialog()
  dialog?.classList.add('is-open')
  dialog?.setAttribute('aria-hidden', 'false')
}

function closePopupLibraryDialog() {
  const dialog = document.getElementById('popupLibraryDialog')
  dialog?.classList.remove('is-open')
  dialog?.setAttribute('aria-hidden', 'true')
}

function frameOptionsForPage(pageId: string, selectedFrameId?: string) {
  const page = pages.find((item) => item.id === pageId) ?? pages[0]
  const frames = page?.frames ?? []

  if (frames.length === 0) {
    return '<option value="" disabled selected>当前页面没有 Frame</option>'
  }

  return frames
    .map(
      (frame) => `
        <option value="${escapeHtml(frame.id)}"${frame.id === selectedFrameId ? ' selected' : ''}>${escapeHtml(frame.name)}</option>
      `
    )
    .join('')
}

function updatePrototypeInteractionFrameOptions(selectedFrameId?: string) {
  const pageSelect = document.getElementById('prototypeInteractionPage') as HTMLSelectElement | null
  const frameSelect = document.getElementById('prototypeInteractionFrame') as HTMLSelectElement | null
  if (!pageSelect || !frameSelect) return

  frameSelect.innerHTML = frameOptionsForPage(pageSelect.value, selectedFrameId)
}

function prototypeInteractionInstance() {
  if (!prototypeInteractionTarget) return null

  return componentInstances.find(
    (component): component is HmiSegmentedComponentInstance =>
      component.id === prototypeInteractionTarget?.componentId && component.type === 'segmentedControl'
  ) ?? null
}

function prototypeInteractionFrame(instance: HmiSegmentedComponentInstance) {
  if (instance.frameId) {
    const explicitFrame = frameInstances.find((frame) => frame.id === instance.frameId)
    if (explicitFrame) return explicitFrame
  }

  return frameForComponent(instance)
}

function prototypePopupOptions(instance: HmiSegmentedComponentInstance | null) {
  const scope = prototypePopupFilterScope
  const query = prototypePopupSearchQuery
  const frame = instance ? prototypeInteractionFrame(instance) : null
  const moduleId = frame ? currentFrameModuleId(frame) : undefined

  return sortedPopupDefinitions(
    popupDefinitions.filter((popup) => {
      if (scope === 'current' && (!moduleId || popup.moduleId !== moduleId)) return false
      return popupMatchesQuery(popup, query)
    })
  )
}

function updatePrototypePopupOptions(selectedPopupId?: string) {
  const instance = prototypeInteractionInstance()
  const popupSelect = document.getElementById('prototypeInteractionPopup') as HTMLSelectElement | null
  const scopeSelect = document.getElementById('prototypePopupFilterScope') as HTMLSelectElement | null
  const queryInput = document.getElementById('prototypePopupSearch') as HTMLInputElement | null
  const hint = document.getElementById('prototypePopupFilterHint')
  if (!popupSelect) return

  prototypePopupFilterScope = scopeSelect?.value === 'all' ? 'all' : 'current'
  prototypePopupSearchQuery = queryInput?.value ?? ''

  const frame = instance ? prototypeInteractionFrame(instance) : null
  const moduleId = frame ? currentFrameModuleId(frame) : undefined
  const visiblePopups = prototypePopupOptions(instance)
  const activePopupId =
    selectedPopupId && visiblePopups.some((popup) => popup.id === selectedPopupId)
      ? selectedPopupId
      : popupSelect.value

  popupSelect.innerHTML =
    visiblePopups.length > 0
      ? visiblePopups
          .map(
            (popup) => `
              <option value="${escapeHtml(popup.id)}"${popup.id === activePopupId ? ' selected' : ''}>
                ${escapeHtml(popup.name)} · ${escapeHtml(popup.title || popupModuleName(popup.moduleId))}
              </option>
            `
          )
          .join('')
      : '<option value="" disabled selected>没有可用弹窗</option>'
  popupSelect.disabled = visiblePopups.length === 0

  if (hint) {
    if (prototypePopupFilterScope === 'current') {
      hint.textContent = moduleId
        ? `默认按当前 Frame 模块过滤：${popupModuleName(moduleId)}。`
        : '当前 Frame 未设置模块，可切到全部弹窗搜索。'
    } else {
      hint.textContent = '正在全部弹窗中搜索。'
    }
  }
}

function updatePrototypeInteractionTargetVisibility() {
  const actionSelect = document.getElementById('prototypeInteractionAction') as HTMLSelectElement | null
  const jumpTargetGroup = document.getElementById('prototypeJumpTargetGroup')
  const popupTargetGroup = document.getElementById('prototypePopupTargetGroup')
  const hint = document.getElementById('prototypeInteractionHint')
  const isPopupAction = actionSelect?.value === 'openPopup'

  if (jumpTargetGroup) jumpTargetGroup.hidden = isPopupAction
  if (popupTargetGroup) popupTargetGroup.hidden = !isPopupAction
  if (hint) {
    hint.textContent = isPopupAction
      ? '预览模式下点击该选项时，会在当前 Frame 上方打开所选弹窗。'
      : '预览模式下点击该选项时，会跳转到所选页面中的指定 Frame。'
  }

  if (isPopupAction) updatePrototypePopupOptions()
}

function openPrototypeInteractionDialog(componentId: string, optionIndex: number) {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const instance = componentInstances.find(
    (component): component is HmiSegmentedComponentInstance =>
      component.id === componentId && component.type === 'segmentedControl'
  )
  if (!instance || optionIndex < 0 || optionIndex >= instance.options.length) return

  prototypeInteractionTarget = { componentId, optionIndex }
  const interactions = normalizeSegmentedInteractions(instance)
  const currentInteraction = normalizePrototypeInteraction(interactions[optionIndex])
  const pageSelect = document.getElementById('prototypeInteractionPage') as HTMLSelectElement | null
  const triggerSelect = document.getElementById('prototypeInteractionTrigger') as HTMLSelectElement | null
  const actionSelect = document.getElementById('prototypeInteractionAction') as HTMLSelectElement | null
  const scopeSelect = document.getElementById('prototypePopupFilterScope') as HTMLSelectElement | null
  const queryInput = document.getElementById('prototypePopupSearch') as HTMLInputElement | null
  const title = document.getElementById('prototypeInteractionDialogTitle')
  const dialog = document.getElementById('prototypeInteractionDialog')
  const componentPageId =
    pages.find((page) => page.frames.some((frame) => frame.id === instance.frameId))?.id ?? activePageId
  const selectedPageId = currentInteraction?.action === 'jumpFrame' ? currentInteraction.pageId : componentPageId
  const selectedPopup =
    currentInteraction?.action === 'openPopup'
      ? popupDefinitions.find((popup) => popup.id === currentInteraction.popupId) ?? null
      : null
  const currentFrame = prototypeInteractionFrame(instance)
  const currentModuleId = currentFrame ? currentFrameModuleId(currentFrame) : undefined

  prototypePopupFilterScope = selectedPopup && selectedPopup.moduleId !== currentModuleId ? 'all' : 'current'
  prototypePopupSearchQuery = ''

  if (title) title.textContent = `设置“${instance.options[optionIndex]}”交互`
  if (triggerSelect) triggerSelect.value = 'click'
  if (actionSelect) {
    actionSelect.value = currentInteraction?.action ?? 'jumpFrame'
    actionSelect.onchange = updatePrototypeInteractionTargetVisibility
  }
  if (pageSelect) {
    pageSelect.innerHTML = pages
      .map(
        (page) => `
          <option value="${escapeHtml(page.id)}"${page.id === selectedPageId ? ' selected' : ''}>${escapeHtml(page.name)}</option>
        `
      )
      .join('')
    pageSelect.onchange = () => updatePrototypeInteractionFrameOptions()
  }
  if (scopeSelect) {
    scopeSelect.value = prototypePopupFilterScope
    scopeSelect.onchange = () => updatePrototypePopupOptions()
  }
  if (queryInput) {
    queryInput.value = prototypePopupSearchQuery
    queryInput.oninput = () => updatePrototypePopupOptions()
  }

  updatePrototypeInteractionFrameOptions(
    currentInteraction?.action === 'jumpFrame' ? currentInteraction.frameId : undefined
  )
  updatePrototypePopupOptions(selectedPopup?.id)
  updatePrototypeInteractionTargetVisibility()
  dialog?.classList.add('is-open')
  dialog?.setAttribute('aria-hidden', 'false')
}

function closePrototypeInteractionDialog() {
  prototypeInteractionTarget = null
  const dialog = document.getElementById('prototypeInteractionDialog')
  dialog?.classList.remove('is-open')
  dialog?.setAttribute('aria-hidden', 'true')
}

function savePrototypeInteraction() {
  if (!prototypeInteractionTarget || !canEditDocument()) return

  const instance = componentInstances.find(
    (component): component is HmiSegmentedComponentInstance =>
      component.id === prototypeInteractionTarget?.componentId && component.type === 'segmentedControl'
  )
  const actionSelect = document.getElementById('prototypeInteractionAction') as HTMLSelectElement | null
  const pageSelect = document.getElementById('prototypeInteractionPage') as HTMLSelectElement | null
  const frameSelect = document.getElementById('prototypeInteractionFrame') as HTMLSelectElement | null
  const popupSelect = document.getElementById('prototypeInteractionPopup') as HTMLSelectElement | null
  const action: HmiPrototypeInteractionAction = actionSelect?.value === 'openPopup' ? 'openPopup' : 'jumpFrame'

  if (!instance) return

  if (action === 'openPopup') {
    if (!popupSelect?.value) {
      popupSelect?.focus()
      return
    }

    const interactions = normalizeSegmentedInteractions(instance)
    interactions[prototypeInteractionTarget.optionIndex] = {
      trigger: 'click',
      action: 'openPopup',
      popupId: popupSelect.value,
    }

    closePrototypeInteractionDialog()
    renderInspector()
    saveActiveDocument()
    return
  }

  if (!pageSelect || !frameSelect || !frameSelect.value) {
    frameSelect?.focus()
    return
  }

  const interactions = normalizeSegmentedInteractions(instance)
  interactions[prototypeInteractionTarget.optionIndex] = {
    trigger: 'click',
    action: 'jumpFrame',
    pageId: pageSelect.value,
    frameId: frameSelect.value,
  }

  closePrototypeInteractionDialog()
  renderInspector()
  saveActiveDocument()
}

function clearPrototypeInteraction() {
  if (!prototypeInteractionTarget || !canEditDocument()) return

  const instance = componentInstances.find(
    (component): component is HmiSegmentedComponentInstance =>
      component.id === prototypeInteractionTarget?.componentId && component.type === 'segmentedControl'
  )
  if (!instance) return

  const interactions = normalizeSegmentedInteractions(instance)
  interactions[prototypeInteractionTarget.optionIndex] = null
  closePrototypeInteractionDialog()
  renderInspector()
  saveActiveDocument()
}

function addSegmentedControl(definition?: BuiltinComponentDefinition) {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const width = definition?.width ?? 520
  const height = definition?.height ?? 62
  const defaultOptions = definition?.defaultOptions?.length
    ? definition.defaultOptions
    : ['车身', '门窗', '灯光', '能源']
  const viewport = document.getElementById('canvasViewport')
  const rect = viewport?.getBoundingClientRect()
  const selectedFrameInstance = selectedFrame()
  const center = rect
    ? screenToCanvas(rect.left + rect.width / 2, rect.top + rect.height / 2)
    : { x: 420, y: 260 }
  const placement = findOpenComponentPosition(
    width,
    height,
    selectedFrameInstance,
    { x: center.x - width / 2, y: center.y - height / 2 }
  )
  const instance: HmiComponentInstance = {
    id: crypto.randomUUID(),
    type: 'segmentedControl',
    name: `${definition?.name ?? '车辆设置分段选择器'} ${nextComponentIndex++}`,
    frameId: selectedFrameInstance?.id ?? null,
    x: placement.x,
    y: placement.y,
    width,
    height,
    selectedIndex: definition?.defaultSelectedIndex ?? 0,
    options: defaultOptions,
    optionInteractions: defaultOptions.map(() => null),
  }

  syncComponentFrameMembership(instance)
  editorComponentInstances().push(instance)
  selectOnly('component', instance.id)
  renderAll()
}

function addBuiltinHtmlComponent(definition: BuiltinComponentDefinition) {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const selectedFrameInstance = selectedFrame()
  const placement = findOpenComponentPosition(definition.width, definition.height, selectedFrameInstance)
  const instance: HmiHtmlComponentInstance = {
    id: crypto.randomUUID(),
    type: 'htmlComponent',
    name: `${definition.name} ${nextComponentIndex++}`,
    frameId: selectedFrameInstance?.id ?? null,
    componentDefId: `builtin:${definition.id}`,
    html: definition.html,
    x: placement.x,
    y: placement.y,
    width: definition.width,
    height: definition.height,
  }

  syncComponentFrameMembership(instance)
  editorComponentInstances().push(instance)
  selectOnly('component', instance.id)
  renderAll()
}

function addBuiltinComponentInstance(definitionId: string) {
  const definition = builtinComponentDefinitions.find((item) => item.id === definitionId)
  if (!definition) return

  if (definition.kind === 'segmentedControl') {
    addSegmentedControl(definition)
    return
  }

  addBuiltinHtmlComponent(definition)
}

function addHtmlComponentInstance(definitionId: string) {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const definition = htmlComponentDefinitions.find((item) => item.id === definitionId)
  if (!definition) return

  const selectedFrameInstance = selectedFrame()
  const placement = findOpenComponentPosition(definition.width, definition.height, selectedFrameInstance)
  const instance: HmiHtmlComponentInstance = {
    id: crypto.randomUUID(),
    type: 'htmlComponent',
    name: `${definition.name} ${nextComponentIndex++}`,
    frameId: selectedFrameInstance?.id ?? null,
    componentDefId: definition.id,
    html: definition.html,
    x: placement.x,
    y: placement.y,
    width: definition.width,
    height: definition.height,
  }

  syncComponentFrameMembership(instance)
  editorComponentInstances().push(instance)
  selectOnly('component', instance.id)
  renderAll()
}

function setActiveEditorTool(tool: HmiEditorTool) {
  activeEditorTool = tool
  document.body.classList.toggle('is-text-tool', activeEditorTool === 'text')
  document.body.classList.toggle('is-rectangle-tool', activeEditorTool === 'rectangle')
}

function textFromEditable(element: HTMLElement) {
  return element.innerText.replace(/\n+$/, '')
}

function focusEditableText(componentId: string, selectAll = false) {
  window.setTimeout(() => {
    const content = document.querySelector<HTMLElement>(
      `.hmi-component-frame[data-id="${componentId}"] .hmi-text-content`
    )
    if (!content) return

    content.focus()
    const selection = window.getSelection()
    const range = document.createRange()
    range.selectNodeContents(content)
    if (!selectAll) range.collapse(false)
    selection?.removeAllRanges()
    selection?.addRange(range)
  }, 0)
}

function commitTextEditing() {
  if (!editingTextComponentId) return

  const id = editingTextComponentId
  const instance = editorComponentInstances().find(
    (component): component is HmiTextComponentInstance => component.id === id && component.type === 'text'
  )
  const content = document.querySelector<HTMLElement>(
    `.hmi-component-frame[data-id="${id}"] .hmi-text-content`
  )

  if (instance && content) {
    instance.text = textFromEditable(content)
    if (!instance.text.trim()) instance.text = '文本'
    applyTextAutoSize(instance)
  }

  editingTextComponentId = null
  renderComponentLayer()
  renderInspector()
  renderLayerPanel()
  saveActiveDocument()
}

function startTextEditing(instance: HmiTextComponentInstance, selectAll = false) {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  selectedTargetKeys = new Set([targetKey('component', instance.id)])
  selectionTarget = { kind: 'component', id: instance.id }
  editingTextComponentId = instance.id
  updateLocalEditingPresence(`正在编辑 ${instance.name}`)
  renderComponentLayer()
  renderInspector()
  renderLayerPanel()
  focusEditableText(instance.id, selectAll)
}

function addTextComponentAt(
  point?: { x: number; y: number },
  box?: { width: number; height: number; resizeMode: HmiTextResizeMode }
) {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const width = box ? Math.max(MIN_TEXT_BOX_WIDTH, Math.round(box.width)) : 240
  const height = box ? Math.max(MIN_TEXT_BOX_HEIGHT, Math.round(box.height)) : 64
  const targetFrame = point
    ? frameAtCanvasPoint(point.x + width / 2, point.y + height / 2) ?? frameAtCanvasPoint(point.x, point.y)
    : selectedFrame()
  const viewport = document.getElementById('canvasViewport')
  const rect = viewport?.getBoundingClientRect()
  const center = rect
    ? screenToCanvas(rect.left + rect.width / 2, rect.top + rect.height / 2)
    : { x: 420, y: 260 }
  const placement = point
    ? { x: Math.round(point.x), y: Math.round(point.y) }
    : findOpenComponentPosition(width, height, targetFrame, {
        x: center.x - width / 2,
        y: center.y - height / 2,
      })
  const instance: HmiTextComponentInstance = {
    id: crypto.randomUUID(),
    type: 'text',
    name: `文本 ${nextComponentIndex++}`,
    frameId: targetFrame?.id ?? null,
    x: placement.x,
    y: placement.y,
    width,
    height,
    text: '文本',
    fontFamily: DEFAULT_TEXT_FONT_FAMILY,
    fontSize: 24,
    fontWeight: 400,
    color: DEFAULT_TEXT_COLOR,
    textAlign: 'left',
    lineHeight: 1.35,
    letterSpacing: 0,
    textResizeMode: box?.resizeMode ?? 'autoWidth',
  }

  applyTextAutoSize(instance)
  syncComponentFrameMembership(instance)
  if (targetFrame && !instance.frameId) instance.frameId = targetFrame.id
  editorComponentInstances().push(instance)
  setActiveEditorTool('select')
  startTextEditing(instance, true)
  saveActiveDocument()
}

function startTextCreation(event: PointerEvent) {
  if (event.button !== 0) return
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  event.preventDefault()
  event.stopPropagation()

  const viewport = document.getElementById('canvasViewport')
  const marquee = document.getElementById('selectionMarquee')
  const viewportRect = viewport?.getBoundingClientRect()
  const startScreenX = event.clientX
  const startScreenY = event.clientY
  const startCanvas = screenToCanvas(event.clientX, event.clientY)
  let dragged = false
  let latestRect = {
    x: startCanvas.x,
    y: startCanvas.y,
    width: 0,
    height: 0,
  }

  const move = (moveEvent: PointerEvent) => {
    const screenWidth = Math.abs(moveEvent.clientX - startScreenX)
    const screenHeight = Math.abs(moveEvent.clientY - startScreenY)
    dragged =
      dragged ||
      screenWidth >= TEXT_CREATION_DRAG_THRESHOLD ||
      screenHeight >= TEXT_CREATION_DRAG_THRESHOLD

    if (!dragged) return

    const currentCanvas = screenToCanvas(moveEvent.clientX, moveEvent.clientY)
    latestRect = {
      x: Math.min(startCanvas.x, currentCanvas.x),
      y: Math.min(startCanvas.y, currentCanvas.y),
      width: Math.abs(currentCanvas.x - startCanvas.x),
      height: Math.abs(currentCanvas.y - startCanvas.y),
    }

    if (marquee) {
      marquee.style.display = 'block'
      marquee.style.left = `${Math.min(startScreenX, moveEvent.clientX) - (viewportRect?.left ?? 0)}px`
      marquee.style.top = `${Math.min(startScreenY, moveEvent.clientY) - (viewportRect?.top ?? 0)}px`
      marquee.style.width = `${screenWidth}px`
      marquee.style.height = `${screenHeight}px`
    }

    showDragFeedback({
      label: `文本框 ${Math.round(latestRect.width)} × ${Math.round(latestRect.height)}`,
      event: moveEvent,
    })
  }

  const up = () => {
    marquee?.removeAttribute('style')
    hideDragFeedback()
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)

    if (!dragged) {
      addTextComponentAt(startCanvas)
      return
    }

    addTextComponentAt(
      { x: latestRect.x, y: latestRect.y },
      {
        width: latestRect.width,
        height: latestRect.height,
        resizeMode: 'fixed',
      }
    )
  }

  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
}

function rectangleRectFromPoints(
  anchor: { x: number; y: number },
  pointer: { x: number; y: number },
  options: { constrainSquare: boolean; fromCenter: boolean }
) {
  let dx = pointer.x - anchor.x
  let dy = pointer.y - anchor.y

  if (options.constrainSquare) {
    const side = Math.max(Math.abs(dx), Math.abs(dy))
    dx = (dx < 0 ? -1 : 1) * side
    dy = (dy < 0 ? -1 : 1) * side
  }

  if (options.fromCenter) {
    return {
      x: Math.round(anchor.x - Math.abs(dx)),
      y: Math.round(anchor.y - Math.abs(dy)),
      width: Math.max(MIN_RECTANGLE_SIZE, Math.round(Math.abs(dx) * 2)),
      height: Math.max(MIN_RECTANGLE_SIZE, Math.round(Math.abs(dy) * 2)),
    }
  }

  return {
    x: Math.round(Math.min(anchor.x, anchor.x + dx)),
    y: Math.round(Math.min(anchor.y, anchor.y + dy)),
    width: Math.max(MIN_RECTANGLE_SIZE, Math.round(Math.abs(dx))),
    height: Math.max(MIN_RECTANGLE_SIZE, Math.round(Math.abs(dy))),
  }
}

function updateCreationMarquee(rect: { x: number; y: number; width: number; height: number }) {
  const marquee = document.getElementById('selectionMarquee')
  if (!marquee) return

  marquee.style.display = 'block'
  marquee.style.left = `${canvasToViewportX(rect.x)}px`
  marquee.style.top = `${canvasToViewportY(rect.y)}px`
  marquee.style.width = `${rect.width * canvasScale}px`
  marquee.style.height = `${rect.height * canvasScale}px`
}

function addRectangleComponentAt(point?: { x: number; y: number }, size?: { width: number; height: number }) {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const width = Math.max(MIN_RECTANGLE_SIZE, Math.round(size?.width ?? DEFAULT_RECTANGLE_SIZE))
  const height = Math.max(MIN_RECTANGLE_SIZE, Math.round(size?.height ?? DEFAULT_RECTANGLE_SIZE))
  const targetFrame = point
    ? frameAtCanvasPoint(point.x + width / 2, point.y + height / 2) ?? frameAtCanvasPoint(point.x, point.y)
    : selectedFrame()
  const viewport = document.getElementById('canvasViewport')
  const rect = viewport?.getBoundingClientRect()
  const center = rect
    ? screenToCanvas(rect.left + rect.width / 2, rect.top + rect.height / 2)
    : { x: 420, y: 260 }
  const placement = point
    ? { x: Math.round(point.x), y: Math.round(point.y) }
    : findOpenComponentPosition(width, height, targetFrame, {
        x: center.x - width / 2,
        y: center.y - height / 2,
      })
  const instance: HmiRectangleComponentInstance = {
    id: crypto.randomUUID(),
    type: 'rectangle',
    name: `矩形 ${nextComponentIndex++}`,
    frameId: targetFrame?.id ?? null,
    x: placement.x,
    y: placement.y,
    width,
    height,
    fillColor: DEFAULT_RECTANGLE_FILL,
    stroke: DEFAULT_RECTANGLE_STROKE,
    strokeWidth: 0,
    cornerRadius: 0,
    opacity: 1,
  }

  syncComponentFrameMembership(instance)
  if (targetFrame && !instance.frameId) instance.frameId = targetFrame.id
  editorComponentInstances().push(instance)
  setActiveEditorTool('select')
  selectOnly('component', instance.id)
  renderAll()
}

function startRectangleCreation(event: PointerEvent) {
  if (event.button !== 0) return
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  event.preventDefault()
  event.stopPropagation()

  let anchorCanvas = screenToCanvas(event.clientX, event.clientY)
  let pointerCanvas = anchorCanvas
  const startScreenX = event.clientX
  const startScreenY = event.clientY
  let dragged = false
  let latestRect = {
    x: anchorCanvas.x,
    y: anchorCanvas.y,
    width: DEFAULT_RECTANGLE_SIZE,
    height: DEFAULT_RECTANGLE_SIZE,
  }
  let spaceMoveState: {
    screenX: number
    screenY: number
    anchor: { x: number; y: number }
    pointer: { x: number; y: number }
  } | null = null

  const move = (moveEvent: PointerEvent) => {
    const screenWidth = Math.abs(moveEvent.clientX - startScreenX)
    const screenHeight = Math.abs(moveEvent.clientY - startScreenY)
    dragged =
      dragged ||
      screenWidth >= RECTANGLE_CREATION_DRAG_THRESHOLD ||
      screenHeight >= RECTANGLE_CREATION_DRAG_THRESHOLD

    if (!dragged) return

    if (isSpacePressed) {
      if (!spaceMoveState) {
        spaceMoveState = {
          screenX: moveEvent.clientX,
          screenY: moveEvent.clientY,
          anchor: { ...anchorCanvas },
          pointer: { ...pointerCanvas },
        }
      }

      const dx = (moveEvent.clientX - spaceMoveState.screenX) / canvasScale
      const dy = (moveEvent.clientY - spaceMoveState.screenY) / canvasScale
      anchorCanvas = {
        x: spaceMoveState.anchor.x + dx,
        y: spaceMoveState.anchor.y + dy,
      }
      pointerCanvas = {
        x: spaceMoveState.pointer.x + dx,
        y: spaceMoveState.pointer.y + dy,
      }
    } else {
      spaceMoveState = null
      pointerCanvas = screenToCanvas(moveEvent.clientX, moveEvent.clientY)
    }

    latestRect = rectangleRectFromPoints(anchorCanvas, pointerCanvas, {
      constrainSquare: moveEvent.shiftKey,
      fromCenter: moveEvent.altKey,
    })
    updateCreationMarquee(latestRect)
    showDragFeedback({
      label: `矩形 ${Math.round(latestRect.width)} × ${Math.round(latestRect.height)}`,
      event: moveEvent,
    })
  }

  const up = () => {
    document.getElementById('selectionMarquee')?.removeAttribute('style')
    hideDragFeedback()
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)

    if (!dragged) {
      addRectangleComponentAt(anchorCanvas)
      return
    }

    addRectangleComponentAt(
      { x: latestRect.x, y: latestRect.y },
      { width: latestRect.width, height: latestRect.height }
    )
  }

  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
}

function addFrame() {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const placement = findOpenFramePosition(DEFAULT_APP_FRAME_WIDTH, DEFAULT_APP_FRAME_HEIGHT)
  const frame: HmiFrameInstance = {
    id: crypto.randomUUID(),
    name: `Frame ${nextFrameIndex++}`,
    x: placement.x,
    y: placement.y,
    width: DEFAULT_APP_FRAME_WIDTH,
    height: DEFAULT_APP_FRAME_HEIGHT,
    fill: DEFAULT_FRAME_FILL,
    showStatusBar: true,
    showBottomDock: true,
  }

  frameInstances.push(frame)
  selectOnly('frame', frame.id)
  renderAll()
}

function bindComponentFrames(layer: HTMLElement) {
  layer.querySelectorAll<HTMLElement>('.hmi-component-frame').forEach((frame) => {
    const instance = componentInstances.find((item) => item.id === frame.dataset.id)
    if (!instance) return

    const textContent = frame.querySelector<HTMLElement>('.hmi-text-content[contenteditable="true"]')
    textContent?.addEventListener('pointerdown', (event) => {
      event.stopPropagation()
    })
    textContent?.addEventListener('input', () => {
      if (instance.type !== 'text') return
      instance.text = textFromEditable(textContent)
      applyTextAutoSize(instance)
      updateRenderedObjectNode(instance)
      renderInspector()
      saveActiveDocument(`text-content:${instance.id}`)
    })
    textContent?.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        commitTextEditing()
      }
    })
    textContent?.addEventListener('blur', () => {
      if (editingTextComponentId === instance.id) commitTextEditing()
    })

    frame.addEventListener('pointerdown', (event) => {
      const target = event.target as HTMLElement
      if (target.closest('.resize-edge')) return
      if (editingTextComponentId === instance.id) return
      if (editingTextComponentId && editingTextComponentId !== instance.id) {
        commitTextEditing()
      }
      if (instance.type === 'text' && activeEditorTool === 'text') {
        event.preventDefault()
        event.stopPropagation()
        setActiveEditorTool('select')
        startTextEditing(instance)
        return
      }
      if (activeEditorTool === 'rectangle') {
        startRectangleCreation(event)
        return
      }

      const selectionModifier = hasSelectionModifier(event)
      const remainsSelected = selectComponentForCanvas(instance, event)
      syncSelectionDomClasses()
      renderLayerPanel()
      renderInspector()
      if (!remainsSelected || selectionModifier) return

      startComponentPointerInteraction(event, instance)
    })

    frame.addEventListener('dblclick', (event) => {
      if (instance.type !== 'text') return
      if ((event.target as HTMLElement).closest('.resize-edge')) return
      event.preventDefault()
      event.stopPropagation()
      startTextEditing(instance)
    })

    frame.querySelectorAll<HTMLElement>('.resize-edge').forEach((edge) => {
      edge.addEventListener('pointerdown', (event) => {
        event.stopPropagation()
        if (editingTextComponentId) commitTextEditing()
        selectOnly('component', instance.id)
        startResize(event, instance, edge.dataset.edge as ResizeEdge)
      })
    })
  })
}

function bindFrameNodes(layer: HTMLElement) {
  layer.querySelectorAll<HTMLElement>('.hmi-frame').forEach((node) => {
    const frame = frameInstances.find((item) => item.id === node.dataset.frameId)
    if (!frame) return

    node.addEventListener('pointerdown', (event) => {
      const target = event.target as HTMLElement
      if (target.closest('.resize-edge')) return
      if (editingTextComponentId) commitTextEditing()
      if (activeEditorTool === 'text') return
      if (activeEditorTool === 'rectangle') {
        startRectangleCreation(event)
        return
      }

      const selectionModifier = hasSelectionModifier(event)
      const remainsSelected = selectPointTarget('frame', frame.id, event)
      renderSelectionUi()
      if (!remainsSelected || selectionModifier) {
        return
      }

      if (target.closest('.hmi-frame-label')) {
        startDrag(event, frame)
        return
      }

      event.stopPropagation()
    })

    node.querySelectorAll<HTMLElement>('.resize-edge').forEach((edge) => {
      edge.addEventListener('pointerdown', (event) => {
        event.stopPropagation()
        if (editingTextComponentId) commitTextEditing()
        selectOnly('frame', frame.id)
        startResize(event, frame, edge.dataset.edge as ResizeEdge)
      })
    })
  })
}

function startComponentPointerInteraction(
  event: PointerEvent,
  instance: HmiComponentInstance
) {
  event.preventDefault()
  event.stopPropagation()

  const startX = event.clientX
  const startY = event.clientY
  let dragged = false

  const startDragIfNeeded = (moveEvent: PointerEvent) => {
    const movement = Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY)
    if (!dragged && movement > 3) {
      dragged = true
      window.removeEventListener('pointermove', startDragIfNeeded)
      window.removeEventListener('pointerup', finishClick)
      startDrag(event, instance)
    }
  }

  const finishClick = () => {
    window.removeEventListener('pointermove', startDragIfNeeded)
    window.removeEventListener('pointerup', finishClick)

    if (dragged) return
  }

  window.addEventListener('pointermove', startDragIfNeeded)
  window.addEventListener('pointerup', finishClick)
}

function startSelectionDrag(event: PointerEvent, allowDuplicate = true) {
  if (!canEditDocument()) return
  event.preventDefault()
  event.stopPropagation()

  if (allowDuplicate && event.altKey) {
    const copies = duplicateSelectedObjects()
    if (copies.length > 0) startSelectionDrag(event, false)
    return
  }

  const objects = selectedDragObjects()
  if (objects.length === 0) return

  const startX = event.clientX
  const startY = event.clientY
  const originBounds = getObjectBounds(objects)
  const origins = objects.map((object) => ({
    kind: 'fill' in object ? ('frame' as const) : ('component' as const),
    id: object.id,
    x: object.x,
    y: object.y,
  }))
  const draggedFrameIds = origins.filter((origin) => origin.kind === 'frame').map((origin) => origin.id)
  const draggedIds = new Set(origins.map((origin) => targetKey(origin.kind, origin.id)))

  editorFrameInstances().forEach((frame) => {
    if (!draggedIds.has(targetKey('frame', frame.id))) return
    editorComponentInstances().forEach((component) => {
      if (component.frameId === frame.id) draggedIds.add(targetKey('component', component.id))
    })
  })

  const move = (moveEvent: PointerEvent) => {
    const rawDx = (moveEvent.clientX - startX) / canvasScale
    const rawDy = (moveEvent.clientY - startY) / canvasScale
    const snapped = snapDeltaForBounds(originBounds, rawDx, rawDy, draggedIds)

    origins.forEach((origin) => {
      if (origin.kind === 'frame') {
        const frame = editorFrameInstances().find((item) => item.id === origin.id)
        if (!frame) return
        moveFrameTo(frame, origin.x + snapped.dx, origin.y + snapped.dy)
        return
      }

      const component = editorComponentInstances().find((item) => item.id === origin.id)
      if (!component) return
      component.x = origin.x + snapped.dx
      component.y = origin.y + snapped.dy
      syncComponentFrameMembership(component)
    })

    showDragFeedback({
      guideX: snapped.guideX,
      guideY: snapped.guideY,
      label: `移动 ${objects.length} 个对象  Δ ${snapped.dx}, ${snapped.dy}`,
      event: moveEvent,
    })
    updateRenderedObjects([
      ...objects,
      ...editorComponentInstances().filter((component) => component.frameId && draggedFrameIds.includes(component.frameId)),
    ])
  }

  const up = () => {
    origins.forEach((origin) => {
      if (origin.kind !== 'component') return
      const component = editorComponentInstances().find((item) => item.id === origin.id)
      if (component) syncComponentFrameMembership(component)
    })
    hideDragFeedback()
    activeDropFrameId = null
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    renderAll()
  }

  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
}

function startDrag(event: PointerEvent, instance: HmiCanvasObject, allowDuplicate = true) {
  if (!canEditDocument()) return
  event.preventDefault()
  if (allowDuplicate && event.altKey) {
    const copies = duplicateSelectedObjects()
    if (copies.length === 1) {
      startDrag(event, copies[0], false)
    } else if (copies.length > 1) {
      startSelectionDrag(event, false)
    }
    return
  }

  updateLocalEditingPresence(`正在移动 ${canvasObjectLabel(instance)}`)
  const startX = event.clientX
  const startY = event.clientY
  const originX = instance.x
  const originY = instance.y
  const originBounds = getObjectBounds([instance])
  const draggedIds = new Set([targetKey('fill' in instance ? 'frame' : 'component', instance.id)])
  if ('fill' in instance) {
    editorComponentInstances().forEach((component) => {
      if (component.frameId === instance.id) draggedIds.add(targetKey('component', component.id))
    })
  }
  const childOrigins =
    'fill' in instance
      ? editorComponentInstances()
          .filter((component) => component.frameId === instance.id)
          .map((component) => ({
            id: component.id,
            x: component.x,
            y: component.y,
          }))
      : []

  const move = (moveEvent: PointerEvent) => {
    const rawDx = (moveEvent.clientX - startX) / canvasScale
    const rawDy = (moveEvent.clientY - startY) / canvasScale
    const snapped = snapDeltaForBounds(originBounds, rawDx, rawDy, draggedIds)
    const dx = snapped.dx
    const dy = snapped.dy

    instance.x = originX + dx
    instance.y = originY + dy

    if ('fill' in instance) {
      childOrigins.forEach((origin) => {
        const child = editorComponentInstances().find((component) => component.id === origin.id)
        if (!child) return
        child.x = origin.x + dx
        child.y = origin.y + dy
      })
    } else {
      activeDropFrameId = syncComponentFrameMembership(instance)?.id ?? null
    }

    showDragFeedback({
      guideX: snapped.guideX,
      guideY: snapped.guideY,
      label: dragMetricLabel(dx, dy, instance),
      event: moveEvent,
    })
    updateRenderedObjects([instance, ...childOrigins
      .map((origin) => editorComponentInstances().find((component) => component.id === origin.id))
      .filter((component): component is HmiComponentInstance => !!component)])
  }

  const up = () => {
    if (!('fill' in instance)) {
      syncComponentFrameMembership(instance)
      activeDropFrameId = null
    }
    hideDragFeedback()
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    updateLocalEditingPresence()
    renderAll()
  }

  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
}

function startResize(event: PointerEvent, instance: HmiCanvasObject, edge: ResizeEdge) {
  if (!canEditDocument()) return
  event.preventDefault()
  updateLocalEditingPresence(`正在调整 ${canvasObjectLabel(instance)}`)
  if (!('fill' in instance) && instance.type === 'text') {
    instance.textResizeMode = 'fixed'
  }
  const startX = event.clientX
  const startY = event.clientY
  const origin = { ...instance }
  const isShellFrame = 'role' in instance
  const minWidth =
    !('fill' in instance) && instance.type === 'rectangle'
      ? MIN_RECTANGLE_SIZE
      : !('fill' in instance)
        ? 40
        : isShellFrame
          ? 120
          : 240
  const minHeight =
    !('fill' in instance) && instance.type === 'rectangle'
      ? MIN_RECTANGLE_SIZE
      : !('fill' in instance)
        ? 32
        : isShellFrame
          ? 24
          : 160
  const componentSnapFrame =
    !('fill' in instance)
      ? instance.frameId
        ? editorFrameInstances().find((frame) => frame.id === instance.frameId) ?? frameAtComponentCenter(instance)
        : frameAtComponentCenter(instance)
      : null

  const move = (moveEvent: PointerEvent) => {
    const dx = (moveEvent.clientX - startX) / canvasScale
    const dy = (moveEvent.clientY - startY) / canvasScale
    let nextRect = {
      x: origin.x,
      y: origin.y,
      width: origin.width,
      height: origin.height,
    }

    if (resizeEdgeAffectsRight(edge)) {
      nextRect.width = Math.max(minWidth, Math.round(origin.width + dx))
    }

    if (resizeEdgeAffectsBottom(edge)) {
      nextRect.height = Math.max(minHeight, Math.round(origin.height + dy))
    }

    if (resizeEdgeAffectsLeft(edge)) {
      const nextWidth = Math.max(minWidth, Math.round(origin.width - dx))
      nextRect.x = Math.round(origin.x + origin.width - nextWidth)
      nextRect.width = nextWidth
    }

    if (resizeEdgeAffectsTop(edge)) {
      const nextHeight = Math.max(minHeight, Math.round(origin.height - dy))
      nextRect.y = Math.round(origin.y + origin.height - nextHeight)
      nextRect.height = nextHeight
    }

    const snapped = !('fill' in instance)
      ? snapComponentResizeToFrame(nextRect, edge, componentSnapFrame, minWidth, minHeight)
      : { rect: nextRect, guideX: undefined as number | undefined, guideY: undefined as number | undefined }
    nextRect = snapped.rect
    instance.x = nextRect.x
    instance.y = nextRect.y
    instance.width = nextRect.width
    instance.height = nextRect.height

    if (!('fill' in instance)) {
      activeDropFrameId = syncComponentFrameMembership(instance)?.id ?? null
    }
    updateRenderedObjectNode(instance)
    updateInspectorGeometryFields(instance)
    showDragFeedback({
      guideX: snapped.guideX,
      guideY: snapped.guideY,
      label: `尺寸 ${Math.round(instance.width)} × ${Math.round(instance.height)}`,
      event: moveEvent,
    })
  }

  const up = () => {
    if (!('fill' in instance)) {
      syncComponentFrameMembership(instance)
      activeDropFrameId = null
    }
    hideDragFeedback()
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    updateLocalEditingPresence()
    renderAll()
  }

  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
}

function startViewportPan(event: PointerEvent) {
  if (event.button !== 0 && event.button !== 1) return
  event.preventDefault()

  const viewport = document.getElementById('canvasViewport')
  const startX = event.clientX
  const startY = event.clientY
  const originX = canvasPanX
  const originY = canvasPanY
  let moved = false

  viewport?.classList.add('is-panning')

  const move = (moveEvent: PointerEvent) => {
    const dx = moveEvent.clientX - startX
    const dy = moveEvent.clientY - startY
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true
    canvasPanX = Math.round(originX + dx)
    canvasPanY = Math.round(originY + dy)
    updateCanvasTransform()
  }

  const up = () => {
    viewport?.classList.remove('is-panning')
    if (!moved) {
      clearSelection()
      renderSelectionUi()
    } else {
      saveActiveDocument()
    }
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
  }

  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
}

function startMarqueeSelection(event: PointerEvent) {
  if (event.button !== 0) return
  event.preventDefault()

  const viewport = document.getElementById('canvasViewport')
  const marquee = document.getElementById('selectionMarquee')
  const viewportRect = viewport?.getBoundingClientRect()
  const startScreenX = event.clientX
  const startScreenY = event.clientY
  const startCanvas = screenToCanvas(event.clientX, event.clientY)

  let moved = false

  const updateMarquee = (moveEvent: PointerEvent) => {
    const currentCanvas = screenToCanvas(moveEvent.clientX, moveEvent.clientY)
    const rect = {
      x: Math.min(startCanvas.x, currentCanvas.x),
      y: Math.min(startCanvas.y, currentCanvas.y),
      width: Math.abs(currentCanvas.x - startCanvas.x),
      height: Math.abs(currentCanvas.y - startCanvas.y),
    }
    const screenRect = {
      left: Math.min(startScreenX, moveEvent.clientX) - (viewportRect?.left ?? 0),
      top: Math.min(startScreenY, moveEvent.clientY) - (viewportRect?.top ?? 0),
      width: Math.abs(moveEvent.clientX - startScreenX),
      height: Math.abs(moveEvent.clientY - startScreenY),
    }

    moved = screenRect.width > 3 || screenRect.height > 3

    if (marquee) {
      marquee.style.display = moved ? 'block' : 'none'
      marquee.style.left = `${screenRect.left}px`
      marquee.style.top = `${screenRect.top}px`
      marquee.style.width = `${screenRect.width}px`
      marquee.style.height = `${screenRect.height}px`
    }

    if (!moved) return

    const selectedKeys = [
      ...frameInstances
        .filter((frame) => objectIntersectsRect(frame, rect))
        .map((frame) => targetKey('frame', frame.id)),
      ...componentInstances
        .filter((component) => objectIntersectsRect(component, rect))
        .map((component) => targetKey('component', component.id)),
    ]

    setSelection(selectedKeys)
    renderSelectionUi()
  }

  const finishMarquee = () => {
    marquee?.removeAttribute('style')
    if (!moved) {
      clearSelection()
      renderSelectionUi()
    } else {
      renderSelectionUi()
    }
    window.removeEventListener('pointermove', updateMarquee)
    window.removeEventListener('pointerup', finishMarquee)
  }

  window.addEventListener('pointermove', updateMarquee)
  window.addEventListener('pointerup', finishMarquee)
}

function previewStatusBarTime() {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date())
}

function builtinHtmlComponentById(id: string) {
  return builtinComponentDefinitions.find((definition) => definition.id === id && definition.kind === 'htmlComponent') ?? null
}

function renderBuiltinHtml(definition: BuiltinComponentDefinition, mutate?: (root: DocumentFragment) => void) {
  const template = document.createElement('template')
  template.innerHTML = definition.html
  mutate?.(template.content)
  return template.innerHTML
}

function statusBarModeTextForFrame(frame?: HmiFrameInstance | null) {
  if (systemShell.statusBar.modeText.trim()) return systemShell.statusBar.modeText.trim()
  if (!frame) return popupModuleName(undefined)
  return popupModuleName(currentFrameModuleId(frame))
}

function statusBarThemeOverrideStyle(theme: HmiStatusBarTheme) {
  if (theme !== 'light') return ''

  return `
    <style data-status-theme-overrides>
      .hmi-system-status-bar-source {
        background: rgba(250, 252, 255, 0.96) !important;
        color: #121823 !important;
      }

      .hmi-status-mode,
      .hmi-status-text {
        color: rgba(18, 24, 35, 0.68) !important;
      }

      .hmi-status-chip {
        border-color: rgba(18, 24, 35, 0.14) !important;
        background: rgba(18, 24, 35, 0.06) !important;
        color: rgba(18, 24, 35, 0.78) !important;
      }

      .hmi-signal span {
        background: #121823 !important;
      }

      .hmi-battery {
        border-color: rgba(18, 24, 35, 0.76) !important;
      }

      .hmi-battery::after {
        background: rgba(18, 24, 35, 0.76) !important;
      }
    </style>
  `
}

function renderStatusBarComponentHtml(
  config = systemShell.statusBar,
  frame?: HmiFrameInstance | null,
  containerInteraction?: HmiShellContainerInteraction | null
) {
  const html = config.html.trim() || statusBarBuiltinDefinition()?.html || ''
  const template = document.createElement('template')
  template.innerHTML = html

  const root = template.content
  const source = root.querySelector<HTMLElement>('[data-shell-role="status-bar"]')
  source?.setAttribute('data-preview-builtin-id', config.builtinComponentId)
  source?.setAttribute('data-status-theme', config.theme)
  applyStatusBarGestureAttributes(source ?? null, containerInteraction ?? shellFrameForRole('statusBar')?.containerInteraction)

  const time = root.querySelector<HTMLElement>('[data-status-time]')
  if (time) time.textContent = config.time

  const mode = root.querySelector<HTMLElement>('[data-status-mode]')
  if (mode) mode.textContent = statusBarModeTextForFrame(frame)

  const statusTexts = Array.from(root.querySelectorAll<HTMLElement>('.hmi-status-right .hmi-status-text'))
  if (statusTexts[0]) statusTexts[0].textContent = config.network
  if (statusTexts[1]) statusTexts[1].textContent = `${Math.round(config.battery)}%`

  const battery = root.querySelector<HTMLElement>('.hmi-battery')
  battery?.setAttribute('aria-label', `电量 ${Math.round(config.battery)}%`)

  const batteryLevel = root.querySelector<HTMLElement>('.hmi-battery-level')
  if (batteryLevel) batteryLevel.style.width = `${Math.round(config.battery)}%`

  return `${template.innerHTML}${statusBarThemeOverrideStyle(config.theme)}`
}

function setPopupField(root: DocumentFragment, selector: string, value: string, hideWhenEmpty = false) {
  const element = root.querySelector<HTMLElement>(selector)
  if (!element) return

  element.textContent = value
  element.setAttribute(selector.slice(1, -1), value)
  if (hideWhenEmpty) element.hidden = !value.trim()
}

function renderPreviewStatusBar(frame: HmiFrameInstance) {
  if (!frameShowsStatusBar(frame)) return ''
  const statusBarHeight = Math.min(Math.max(systemShell.statusBar.height, 24), frame.height)
  const statusBarHtml = renderStatusBarComponentHtml(systemShell.statusBar, frame)

  return `
    <div
      class="preview-status-bar"
      data-preview-builtin-id="${escapeHtml(systemShell.statusBar.builtinComponentId)}"
      style="height: ${statusBarHeight}px;"
    >
      ${statusBarHtml}
    </div>
  `
}

function renderPreviewShellComponent(instance: HmiComponentInstance, shellFrame: HmiShellFrame, frame: HmiFrameInstance) {
  const left = instance.x - shellFrame.x
  const top = instance.y - shellFrame.y
  const interactionAttrs = prototypeInteractionAttributes(instance.interaction)
  let content = renderComponentContent(instance)

  if (instance.type === 'htmlComponent') {
    const isStatusTemplate =
      shellFrame.role === 'statusBar' &&
      (instance.componentDefId === `builtin:${SYSTEM_STATUS_BAR_COMPONENT_ID}` ||
        instance.componentDefId === SYSTEM_STATUS_BAR_COMPONENT_ID ||
        instance.html.includes('data-shell-role="status-bar"'))
    content = isStatusTemplate
      ? renderStatusBarComponentHtml(
          { ...systemShell.statusBar, html: instance.html, width: instance.width, height: instance.height },
          frame,
          shellFrame.containerInteraction
        )
      : `<div class="shell-inline-html">${instance.html}</div>`
  }

  return `
    <div
      class="preview-shell-component"
      style="left: ${left}px; top: ${top}px; width: ${instance.width}px; height: ${instance.height}px;"
      ${interactionAttrs}
    >
      ${content}
    </div>
  `
}

function renderPreviewShellFrame(shellFrame: HmiShellFrame, frame: HmiFrameInstance) {
  if (!shellFrame.enabled) return ''
  if (shellFrame.role === 'statusBar' && !frameShowsStatusBar(frame)) return ''
  if (shellFrame.role === 'bottomDock' && !frameShowsBottomDock(frame)) return ''

  const width = Math.min(Math.max(shellFrame.width, 120), frame.width)
  const height = Math.min(Math.max(shellFrame.height, 24), frame.height)
  const left = Math.max(0, Math.min(shellFrame.x, frame.width - width))
  const verticalStyle =
    shellFrame.role === 'bottomDock'
      ? `bottom: 0;`
      : `top: ${Math.max(0, Math.min(shellFrame.y, frame.height - height))}px;`
  const componentsHtml = shellFrame.components
    .map((component) => renderPreviewShellComponent(component, shellFrame, frame))
    .join('')
  const containerInteractionAttrs = shellContainerInteractionAttributes(shellFrame)

  return `
    <div
      class="preview-shell-frame is-${shellFrame.role === 'bottomDock' ? 'bottom-dock' : 'status-bar'}${containerInteractionAttrs ? ' has-container-interaction' : ''}"
      data-shell-role="${escapeHtml(shellFrame.role)}"
      data-preview-builtin-id="${escapeHtml(shellFrame.builtinComponentId)}"
      ${containerInteractionAttrs}
      style="left: ${left}px; ${verticalStyle} width: ${width}px; height: ${height}px; background: ${escapeHtml(shellFrame.fill)};"
    >
      ${componentsHtml}
    </div>
  `
}

function renderPreviewSystemShell(frame: HmiFrameInstance) {
  const shellFrames = systemShell.shellFrames
    .filter((shellFrame) => shellFrame.role === 'statusBar' || shellFrame.role === 'bottomDock')
    .map((shellFrame) => renderPreviewShellFrame(shellFrame, frame))
    .join('')

  return shellFrames ? `<div class="preview-shell-layer">${shellFrames}</div>` : ''
}

function renderFallbackPreviewPopup(popup: PopupDefinition) {
  const buttons = [
    popup.secondaryButton
      ? `<button data-close-popup type="button">${escapeHtml(popup.secondaryButton)}</button>`
      : '',
    popup.primaryButton
      ? `<button data-close-popup type="button">${escapeHtml(popup.primaryButton)}</button>`
      : '',
  ].join('')

  return `
    <div class="hmi-global-modal-source" data-overlay-role="global-modal">
      <button class="hmi-modal-backdrop" data-close-popup type="button" aria-label="关闭弹窗"></button>
      <section class="hmi-modal-panel" role="dialog" aria-modal="true">
        <div class="hmi-modal-kicker" data-popup-module>${escapeHtml(popupModuleName(popup.moduleId))}</div>
        <h2 class="hmi-modal-title" data-popup-title>${escapeHtml(popup.title || popup.name)}</h2>
        <p class="hmi-modal-content" data-popup-content>${escapeHtml(popup.content || popup.note || ' ')}</p>
        ${buttons ? `<div class="hmi-modal-actions">${buttons}</div>` : ''}
      </section>
    </div>
  `
}

function renderGlobalModalTemplate(popup: PopupDefinition) {
  const definition = builtinHtmlComponentById(GLOBAL_MODAL_COMPONENT_ID)
  if (!definition) return renderFallbackPreviewPopup(popup)

  return renderBuiltinHtml(definition, (root) => {
    const source = root.querySelector<HTMLElement>('[data-overlay-role="global-modal"]')
    source?.setAttribute('data-popup-id', popup.id)
    source?.setAttribute('data-preview-builtin-id', GLOBAL_MODAL_COMPONENT_ID)

    const backdrop = root.querySelector<HTMLElement>('.hmi-modal-backdrop')
    backdrop?.setAttribute('data-close-popup', '')

    setPopupField(root, '[data-popup-module]', popupModuleName(popup.moduleId))
    setPopupField(root, '[data-popup-title]', popup.title || popup.name)
    setPopupField(root, '[data-popup-content]', popup.content || popup.note || ' ')
    setPopupField(root, '[data-popup-primary]', popup.primaryButton, true)
    setPopupField(root, '[data-popup-secondary]', popup.secondaryButton, true)

    root.querySelector<HTMLElement>('[data-popup-primary]')?.setAttribute('data-close-popup', '')
    root.querySelector<HTMLElement>('[data-popup-secondary]')?.setAttribute('data-close-popup', '')
  })
}

function renderPreviewPopupTemplate(popup: PopupDefinition) {
  return `
    <article
      class="preview-popup-template"
      data-popup-template="${escapeHtml(popup.id)}"
      data-preview-builtin-id="${GLOBAL_MODAL_COMPONENT_ID}"
    >
      ${renderGlobalModalTemplate(popup)}
    </article>
  `
}

function renderPreviewPopupTemplateBank() {
  return `
    <div class="preview-popup-template-bank" hidden>
      ${popupDefinitions.map(renderPreviewPopupTemplate).join('')}
    </div>
  `
}

function renderPreviewPopupLayer() {
  return `
    <div class="preview-popup-layer" data-popup-layer hidden>
      <button class="preview-popup-scrim" data-close-popup type="button" aria-label="关闭弹窗"></button>
      <div class="preview-popup-host" data-popup-host></div>
    </div>
  `
}

function renderPreviewOverlayComponent(instance: HmiComponentInstance, overlayFrame: HmiOverlayFrame) {
  const left = instance.x - overlayFrame.x
  const top = instance.y - overlayFrame.y
  const interactionAttrs = prototypeInteractionAttributes(instance.interaction)
  let content = renderComponentContent(instance)

  if (instance.type === 'htmlComponent') {
    content = instance.html.includes('data-overlay-role="quick-control-panel"')
      ? `<div class="shell-inline-html">${renderOverlayComponentHtml(instance, overlayFrame)}</div>`
      : `<div class="shell-inline-html">${instance.html}</div>`
  }

  return `
    <div
      class="preview-overlay-component"
      style="left: ${left}px; top: ${top}px; width: ${instance.width}px; height: ${instance.height}px;"
      ${interactionAttrs}
    >
      ${content}
    </div>
  `
}

function renderPreviewOverlayFrameTemplate(resource: OverlayResource, overlayFrame: HmiOverlayFrame) {
  const componentsHtml = overlayFrame.components
    .map((component) => renderPreviewOverlayComponent(component, overlayFrame))
    .join('')

  return `
    <article
      class="preview-overlay-template"
      data-overlay-template="${escapeHtml(resource.id)}"
      data-overlay-kind="${escapeHtml(resource.kind)}"
      data-overlay-open-animation="${escapeHtml(overlayFrame.openAnimation)}"
      data-overlay-mask-color="${escapeHtml(overlayFrame.maskColor)}"
      data-overlay-backdrop-blur="${escapeHtml(overlayFrame.backdropBlur)}"
      data-overlay-animation-duration="${Math.round(overlayFrame.animationDuration)}"
    >
      <div
        class="preview-overlay-frame"
        data-overlay-frame-id="${escapeHtml(overlayFrame.id)}"
        style="left: ${overlayFrame.x}px; top: ${overlayFrame.y}px; width: ${overlayFrame.width}px; height: ${overlayFrame.height}px; background: ${escapeHtml(overlayFrame.fill)}; border-radius: ${overlayFrame.cornerRadius}px; ${overlayFrameStyleVariables(overlayFrame)}"
      >
        ${componentsHtml}
      </div>
    </article>
  `
}

function renderPreviewOverlayTemplate(resource: OverlayResource) {
  const overlayFrame = overlayFrameForResource(resource.id)
  if (overlayFrame?.enabled) return renderPreviewOverlayFrameTemplate(resource, overlayFrame)

  const kindLabel = overlayResourceMeta(resource)
  const quickPanelDefinition = resource.kind === 'quickControls' ? builtinHtmlComponentById(OVERLAY_QUICK_PANEL_COMPONENT_ID) : null
  const body =
    quickPanelDefinition
      ? renderBuiltinHtml(quickPanelDefinition, (root) => {
          const source = root.querySelector<HTMLElement>('[data-overlay-role="quick-control-panel"]')
          source?.setAttribute('data-preview-builtin-id', OVERLAY_QUICK_PANEL_COMPONENT_ID)
          source?.setAttribute('data-overlay-resource-id', resource.id)
        })
      : `
        <section class="preview-generic-overlay" role="dialog" aria-modal="true">
          <button class="preview-overlay-close" data-close-overlay type="button" aria-label="关闭 Overlay">×</button>
          <p>${escapeHtml(kindLabel)}</p>
          <h2>${escapeHtml(resource.name)}</h2>
          <span>${escapeHtml(resource.note || 'Overlay resource')}</span>
        </section>
      `

  return `
    <article
      class="preview-overlay-template"
      data-overlay-template="${escapeHtml(resource.id)}"
      data-overlay-kind="${escapeHtml(resource.kind)}"
    >
      ${body}
    </article>
  `
}

function renderPreviewOverlayTemplateBank() {
  return `
    <div class="preview-overlay-template-bank" hidden>
      ${overlayResources.filter((resource) => resource.enabled).map(renderPreviewOverlayTemplate).join('')}
    </div>
  `
}

function renderPreviewOverlayLayer() {
  return `
    <div class="preview-overlay-layer" data-overlay-layer hidden>
      <button class="preview-overlay-scrim" data-close-overlay type="button" aria-label="关闭 Overlay"></button>
      <div class="preview-overlay-host" data-overlay-host></div>
    </div>
  `
}

function previewStyles() {
  return `
    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    html, body {
      width: 100%;
      height: 100%;
      margin: 0;
      background: #0f1116;
      overflow: hidden;
      font-family: Inter, "PingFang SC", "SF Pro Display", sans-serif;
    }

    .preview-shell {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      padding: 64px 24px 24px;
      overflow: hidden;
    }

    .preview-viewport {
      width: 100%;
      height: 100%;
      min-height: 0;
      overflow: auto;
      overscroll-behavior: contain;
      scrollbar-gutter: stable both-edges;
      touch-action: pan-x pan-y;
    }

    .preview-shell.is-space-panning .preview-viewport {
      cursor: grab;
    }

    .preview-viewport.is-panning {
      cursor: grabbing;
      user-select: none;
    }

    .preview-shell.is-space-panning .preview-screen,
    .preview-shell.is-space-panning .preview-stage {
      pointer-events: none;
    }

    .preview-canvas {
      min-width: 100%;
      min-height: 100%;
      width: max-content;
      height: max-content;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }

    .preview-canvas.is-overflowing-x {
      justify-content: flex-start;
    }

    .preview-canvas.is-overflowing-y {
      align-items: flex-start;
    }

    .preview-zoom-toolbar {
      position: fixed;
      top: 16px;
      right: 16px;
      z-index: 90;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 5px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 12px;
      background: rgba(24, 27, 36, 0.86);
      box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28);
      backdrop-filter: blur(14px);
    }

    .preview-zoom-button {
      min-width: 34px;
      height: 30px;
      padding: 0 9px;
      border: 0;
      border-radius: 9px;
      background: transparent;
      color: rgba(246, 247, 251, 0.82);
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0;
    }

    .preview-zoom-button:hover {
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
    }

    .preview-zoom-label {
      min-width: 58px;
      color: #f6f7fb;
      font-size: 12px;
      font-weight: 800;
      text-align: center;
      user-select: none;
    }

    .preview-screen-mount {
      position: relative;
      flex: 0 0 auto;
      display: block;
    }

    .preview-screen-mount[hidden] {
      display: none;
    }

    .preview-screen {
      position: absolute;
      top: 0;
      left: 0;
      overflow: hidden;
      box-shadow: 0 32px 90px rgba(0, 0, 0, 0.42);
      transform-origin: top left;
    }

    .preview-screen[hidden] {
      display: none;
    }

    .preview-stage {
      position: absolute;
      top: 0;
      left: 0;
      width: 1440px;
      height: 960px;
      background:
        linear-gradient(rgba(47, 71, 112, 0.08) 1px, transparent 1px),
        linear-gradient(90deg, rgba(47, 71, 112, 0.08) 1px, transparent 1px),
        #eef1f6;
      background-size: 24px 24px, 24px 24px, auto;
      transform-origin: top left;
    }

    .preview-component {
      position: absolute;
      user-select: none;
    }

    .preview-shell-layer {
      position: absolute;
      inset: 0;
      z-index: 40;
      pointer-events: none;
    }

    .preview-shell-frame {
      position: absolute;
      overflow: hidden;
      pointer-events: none;
    }

    .preview-shell-frame.has-container-interaction {
      pointer-events: auto;
      touch-action: none;
    }

    .preview-shell-component {
      position: absolute;
      overflow: hidden;
      user-select: none;
      pointer-events: auto;
    }

    .preview-shell-component .shell-inline-html,
    .preview-shell-component [data-shell-role] {
      width: 100%;
      height: 100%;
    }

    .preview-popup-layer {
      position: absolute;
      inset: 0;
      z-index: 60;
      display: grid;
      place-items: center;
      padding: 0;
    }

    .preview-popup-layer[hidden] {
      display: none;
    }

    .preview-popup-scrim {
      position: absolute;
      inset: 0;
      border: 0;
      background: rgba(8, 12, 18, 0.44);
      backdrop-filter: blur(8px);
    }

    .preview-popup-host {
      position: relative;
      z-index: 1;
      display: grid;
      place-items: center;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .preview-popup-template {
      position: relative;
      width: 100%;
      height: 100%;
      pointer-events: auto;
    }

    .preview-popup-template > [data-overlay-role="global-modal"] {
      width: 100%;
      height: 100%;
    }

    .preview-popup-close {
      position: absolute;
      top: 12px;
      right: 12px;
      width: 30px;
      height: 30px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 9px;
      background: rgba(255, 255, 255, 0.06);
      color: #f6f7fb;
      font-size: 18px;
      line-height: 1;
    }

    .preview-popup-kicker {
      color: #90cdfb;
      font-size: 12px;
      font-weight: 800;
    }

    .preview-popup-title {
      margin: 0;
      padding-right: 28px;
      font-size: 22px;
      line-height: 1.25;
      letter-spacing: 0;
    }

    .preview-popup-content {
      margin: 0;
      color: rgba(246, 247, 251, 0.78);
      font-size: 15px;
      line-height: 1.6;
      white-space: pre-wrap;
    }

    .preview-popup-actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 6px;
    }

    .preview-popup-button {
      min-width: 96px;
      height: 38px;
      padding: 0 18px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: #f6f7fb;
      font-size: 14px;
      font-weight: 800;
    }

    .preview-popup-button.is-secondary {
      background: rgba(255, 255, 255, 0.08);
    }

    .preview-popup-button.is-primary {
      border-color: rgba(13, 153, 255, 0.72);
      background: #0d99ff;
    }

    .preview-overlay-layer {
      position: absolute;
      inset: 0;
      z-index: 55;
      display: grid;
      align-items: start;
      justify-items: center;
      padding: 0;
      --preview-overlay-mask-color: rgba(8, 12, 18, 0.34);
      --preview-overlay-backdrop-blur: 10px;
      --preview-overlay-animation-duration: 180ms;
      --preview-overlay-drag-y: 0px;
      --preview-overlay-hidden-offset: 140px;
    }

    .preview-overlay-layer[hidden] {
      display: none;
    }

    .preview-overlay-scrim {
      position: absolute;
      inset: 0;
      border: 0;
      background: var(--preview-overlay-mask-color);
      backdrop-filter: blur(var(--preview-overlay-backdrop-blur));
      opacity: 0;
      transition: opacity var(--preview-overlay-animation-duration) ease;
    }

    .preview-overlay-layer.is-open .preview-overlay-scrim,
    .preview-overlay-layer.is-dragging .preview-overlay-scrim {
      opacity: 1;
    }

    .preview-overlay-host {
      position: relative;
      z-index: 1;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .preview-overlay-template {
      position: relative;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .preview-overlay-frame {
      position: absolute;
      overflow: hidden;
      opacity: 0;
      transform: translateY(-16px);
      transition:
        opacity var(--preview-overlay-animation-duration) ease,
        transform var(--preview-overlay-animation-duration) ease;
      pointer-events: none;
    }

    .preview-overlay-component {
      position: absolute;
      overflow: hidden;
      user-select: none;
      pointer-events: auto;
    }

    .preview-overlay-component .shell-inline-html,
    .preview-overlay-component [data-overlay-role] {
      width: 100%;
      height: 100%;
      pointer-events: auto;
    }

    .preview-overlay-component > *,
    .preview-generic-overlay {
      pointer-events: auto;
    }

    .preview-overlay-layer.is-open .preview-overlay-frame,
    .preview-overlay-layer.is-fade.is-open .preview-overlay-frame {
      opacity: 1;
      transform: translateY(0);
    }

    .preview-overlay-layer.is-follow-drag .preview-overlay-frame {
      transform: translateY(calc(-1 * var(--preview-overlay-hidden-offset)));
    }

    .preview-overlay-layer.is-follow-drag.is-dragging .preview-overlay-frame {
      opacity: 1;
      transform: translateY(calc(var(--preview-overlay-drag-y) - var(--preview-overlay-hidden-offset)));
      transition: none;
    }

    .preview-overlay-layer.is-follow-drag.is-open .preview-overlay-frame {
      opacity: 1;
      transform: translateY(0);
      transition:
        opacity var(--preview-overlay-animation-duration) ease,
        transform var(--preview-overlay-animation-duration) ease;
    }

    .preview-overlay-layer.is-rebound .preview-overlay-frame {
      opacity: 0;
      transform: translateY(calc(-1 * var(--preview-overlay-hidden-offset)));
    }

    .preview-quick-controls {
      width: min(900px, calc(100% - 48px));
      margin: 18px auto 0;
      padding: 20px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 0 0 22px 22px;
      background: rgba(25, 29, 38, 0.94);
      box-shadow: 0 24px 70px rgba(0, 0, 0, 0.38);
      color: #f6f7fb;
    }

    .preview-overlay-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
      margin-bottom: 16px;
    }

    .preview-overlay-header p,
    .preview-generic-overlay p {
      margin: 0 0 4px;
      color: rgba(246, 247, 251, 0.58);
      font-size: 12px;
      font-weight: 800;
    }

    .preview-overlay-header h2,
    .preview-generic-overlay h2 {
      margin: 0;
      font-size: 22px;
      letter-spacing: 0;
    }

    .preview-overlay-close {
      width: 34px;
      height: 34px;
      border: 1px solid rgba(255, 255, 255, 0.13);
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.08);
      color: #f6f7fb;
      font-size: 20px;
    }

    .preview-quick-control-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
    }

    .preview-quick-control {
      min-height: 64px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.08);
      color: rgba(246, 247, 251, 0.78);
      font-size: 15px;
      font-weight: 800;
    }

    .preview-quick-control.is-active {
      border-color: rgba(13, 153, 255, 0.72);
      background: rgba(13, 153, 255, 0.22);
      color: #f6f7fb;
    }

    .preview-generic-overlay {
      width: min(520px, calc(100% - 64px));
      margin: 90px auto 0;
      padding: 22px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 18px;
      background: rgba(25, 29, 38, 0.94);
      color: #f6f7fb;
      box-shadow: 0 24px 70px rgba(0, 0, 0, 0.38);
    }

    .preview-generic-overlay .preview-overlay-close {
      float: right;
    }

    .preview-generic-overlay span {
      display: block;
      margin-top: 10px;
      color: rgba(246, 247, 251, 0.66);
      font-size: 14px;
    }

    .preview-status-bar {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      z-index: 40;
      display: block;
      overflow: hidden;
      pointer-events: none;
    }

    .preview-status-bar > [data-shell-role="status-bar"] {
      width: 100%;
      height: 100%;
    }

    .preview-status-left,
    .preview-status-center,
    .preview-status-right {
      display: flex;
      align-items: center;
      min-width: 0;
    }

    .preview-status-center {
      justify-content: center;
      color: rgba(255, 255, 255, 0.72);
    }

    .preview-status-right {
      justify-content: flex-end;
      gap: 7px;
    }

    .preview-status-signal {
      width: 22px;
      height: 10px;
      border-radius: 999px;
      background: linear-gradient(90deg, #ffffff 0 25%, rgba(255, 255, 255, 0.42) 25% 100%);
    }

    .preview-status-pill {
      width: 28px;
      height: 12px;
      border: 1px solid rgba(255, 255, 255, 0.72);
      border-radius: 999px;
    }

    .preview-status-dot {
      width: 7px;
      height: 7px;
      border-radius: 999px;
      background: #54d49c;
    }

    .html-component-shell {
      width: 100%;
      height: 100%;
      overflow: hidden;
    }

    .html-component-frame {
      width: 100%;
      height: 100%;
      display: block;
      border: 0;
      background: transparent;
      pointer-events: auto;
    }

    .hmi-text-root {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: flex-start;
      overflow: hidden;
      word-break: break-word;
      user-select: none;
      pointer-events: none;
    }

    .hmi-text-root.is-auto-width {
      white-space: pre;
    }

    .hmi-text-root.is-auto-height,
    .hmi-text-root.is-fixed {
      white-space: pre-wrap;
    }

    .hmi-text-content {
      width: 100%;
      min-width: 0;
    }

    .hmi-rectangle-root {
      width: 100%;
      height: 100%;
      display: block;
      box-sizing: border-box;
      pointer-events: none;
    }

    .preview-frame {
      position: absolute;
      border: 1px solid rgba(30, 36, 52, 0.14);
      border-radius: 2px;
      box-shadow: 0 18px 44px rgba(20, 28, 42, 0.18);
    }

    ${styles.match(/\.hmi-segmented-root[\s\S]*?@keyframes hmi-ripple \{[\s\S]*?\n  \}/)?.[0] ?? ''}

    .preview-component .hmi-segmented-root,
    .preview-component .hmi-segmented-control,
    .preview-component .hmi-segment-item {
      pointer-events: auto;
    }

    .preview-component .hmi-segment-item {
      cursor: pointer;
    }
  `
}

function componentBelongsToFrame(component: HmiComponentInstance, frame: HmiFrameInstance) {
  if (component.frameId === frame.id) return true

  const centerX = component.x + component.width / 2
  const centerY = component.y + component.height / 2

  return (
    centerX >= frame.x &&
    centerX <= frame.x + frame.width &&
    centerY >= frame.y &&
    centerY <= frame.y + frame.height
  )
}

function frameForComponent(component: HmiComponentInstance) {
  if (component.frameId) {
    const explicitFrame = frameInstances.find((frame) => frame.id === component.frameId)
    if (explicitFrame) return explicitFrame
  }

  return frameInstances.find((frame) => componentBelongsToFrame(component, frame)) ?? null
}

function previewTargetFrame() {
  if (activeEditorSurface !== 'appContent') return frameInstances[0] ?? null

  const frame = selectedFrame()
  if (isAppContentFrame(frame)) return frame
  const component = selectedComponent()
  if (component) return frameForComponent(component) ?? frameInstances[0] ?? null

  return frameInstances[0] ?? null
}

function renderPreviewZoomToolbar() {
  return `
    <div class="preview-zoom-toolbar" aria-label="预览缩放">
      <button class="preview-zoom-button" data-preview-zoom-action="out" type="button" title="缩小 Command -">−</button>
      <span class="preview-zoom-label" data-preview-zoom-label>Fit</span>
      <button class="preview-zoom-button" data-preview-zoom-action="in" type="button" title="放大 Command +">+</button>
      <button class="preview-zoom-button" data-preview-zoom-action="actual" type="button" title="100% Command 1">100%</button>
      <button class="preview-zoom-button" data-preview-zoom-action="fit" type="button" title="适应 Command 0">适应</button>
    </div>
  `
}

function buildPreviewDocument() {
  const previewFrame = previewTargetFrame()
  const previewFrameEntries = pages.flatMap((page) =>
    page.frames.map((frame) => ({
      page,
      frame,
    }))
  )
  const activePreviewFrame = previewFrame ?? previewFrameEntries[0]?.frame ?? null

  const previewScreensHtml = previewFrameEntries
    .map(({ page, frame }) => {
      const componentsHtml = page.components
        .filter((component) => componentBelongsToFrame(component, frame))
        .map((instance) => {
          const left = instance.x - frame.x
          const top = instance.y - frame.y

          return `
            <div class="preview-component" style="left: ${left}px; top: ${top}px; width: ${instance.width}px; height: ${instance.height}px;">
              ${renderComponentContent(instance)}
            </div>
          `
        })
        .join('')

      return `
        <div
          class="preview-screen-mount"
          data-preview-mount
          data-page-id="${escapeHtml(page.id)}"
          data-frame-id="${escapeHtml(frame.id)}"
          data-preview-width="${frame.width}"
          data-preview-height="${frame.height}"
          style="width: ${frame.width}px; height: ${frame.height}px;"
          ${activePreviewFrame?.id === frame.id ? '' : 'hidden'}
        >
          <section
            class="preview-screen"
            data-page-id="${escapeHtml(page.id)}"
            data-frame-id="${escapeHtml(frame.id)}"
            style="width: ${frame.width}px; height: ${frame.height}px; background: ${frame.fill};"
          >
            ${componentsHtml}
            ${renderPreviewPopupLayer()}
            ${renderPreviewOverlayLayer()}
            ${renderPreviewSystemShell(frame)}
          </section>
        </div>
      `
    })
    .join('')

  const previewContent = activePreviewFrame
    ? `
      <main class="preview-shell">
        ${renderPreviewZoomToolbar()}
        <div class="preview-viewport" data-preview-viewport>
          <div class="preview-canvas" data-preview-canvas>
            ${previewScreensHtml}
          </div>
        </div>
      </main>
    `
    : `
      <main class="preview-shell">
        ${renderPreviewZoomToolbar()}
        <div class="preview-viewport" data-preview-viewport>
          <div class="preview-canvas" data-preview-canvas>
            <div
              class="preview-screen-mount"
              data-preview-mount
              data-preview-width="1440"
              data-preview-height="960"
              style="width: 1440px; height: 960px;"
            >
              <section class="preview-stage">
                ${componentInstances
                  .map(
                    (instance) => `
                      <div class="preview-component" style="left: ${instance.x}px; top: ${instance.y}px; width: ${instance.width}px; height: ${instance.height}px;">
                        ${renderComponentContent(instance)}
                      </div>
                    `
                  )
                  .join('')}
              </section>
            </div>
          </div>
        </div>
      </main>
    `

  return `
    <!doctype html>
    <html lang="zh-CN">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>HMI Prototype Preview</title>
        <style>${previewStyles()}</style>
      </head>
      <body>
        ${previewContent}
        ${renderPreviewPopupTemplateBank()}
        ${renderPreviewOverlayTemplateBank()}
        <script>
          function syncPreviewSegmentedSlider(root) {
            const controls = Array.from(root.querySelectorAll('.hmi-segmented-control'))
            controls.forEach((control) => {
              const items = Array.from(control.querySelectorAll('.hmi-segment-item'))
              const slider = control.querySelector('.hmi-slider-bg')
              if (!slider || items.length === 0) return

              const selectedIndex = Math.min(
                Math.max(Number(control.dataset.selectedIndex || 0), 0),
                items.length - 1
              )
              const style = getComputedStyle(control)
              const paddingX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0)
              const itemWidth = (control.clientWidth - paddingX) / items.length

              items.forEach((item, index) => {
                item.dataset.index = String(index)
                item.classList.toggle('active', index === selectedIndex)
              })

              slider.style.width = itemWidth + 'px'
              slider.style.transform = 'translateX(' + selectedIndex * itemWidth + 'px)'
            })
          }

          function createPreviewRipple(event, item) {
            const oldRipple = item.querySelector('.hmi-ripple')
            if (oldRipple) oldRipple.remove()

            const ripple = document.createElement('span')
            const rect = item.getBoundingClientRect()
            const size = Math.max(rect.width, rect.height)
            const x = event.clientX - rect.left - size / 2
            const y = event.clientY - rect.top - size / 2

            ripple.className = 'hmi-ripple'
            ripple.style.width = size + 'px'
            ripple.style.height = size + 'px'
            ripple.style.left = x + 'px'
            ripple.style.top = y + 'px'
            item.append(ripple)
            window.setTimeout(() => ripple.remove(), 600)
          }

          const PREVIEW_MIN_ZOOM = ${CANVAS_MIN_ZOOM}
          const PREVIEW_MAX_ZOOM = ${CANVAS_MAX_ZOOM}
          const PREVIEW_ZOOM_STEP = ${CANVAS_ZOOM_STEP}
          let previewZoom = 1
          let previewZoomMode = 'fit'

          function clampPreviewZoom(value) {
            return Math.min(Math.max(value || 1, PREVIEW_MIN_ZOOM), PREVIEW_MAX_ZOOM)
          }

          function previewViewport() {
            return document.querySelector('[data-preview-viewport]')
          }

          function previewCanvas() {
            return document.querySelector('[data-preview-canvas]')
          }

          function activePreviewMount() {
            return Array.from(document.querySelectorAll('[data-preview-mount]')).find((mount) => !mount.hidden)
          }

          function previewMountSize(mount) {
            return {
              width: Math.max(Number(mount.dataset.previewWidth || 0) || 0, 1),
              height: Math.max(Number(mount.dataset.previewHeight || 0) || 0, 1),
            }
          }

          function previewCanvasPadding(canvas) {
            if (!canvas) return { x: 0, y: 0 }
            const style = window.getComputedStyle(canvas)
            return {
              x: (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0),
              y: (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0),
            }
          }

          function calculatePreviewFitZoom() {
            const viewport = previewViewport()
            const canvas = previewCanvas()
            const mount = activePreviewMount()
            if (!viewport || !mount) return 1

            const padding = previewCanvasPadding(canvas)
            const size = previewMountSize(mount)
            const availableWidth = Math.max(viewport.clientWidth - padding.x, 240)
            const availableHeight = Math.max(viewport.clientHeight - padding.y, 180)
            return clampPreviewZoom(Math.min(availableWidth / size.width, availableHeight / size.height))
          }

          function updatePreviewCanvasLayout() {
            const viewport = previewViewport()
            const canvas = previewCanvas()
            const mount = activePreviewMount()
            if (!viewport || !canvas || !mount) return

            const size = previewMountSize(mount)
            const padding = previewCanvasPadding(canvas)
            canvas.classList.toggle('is-overflowing-x', size.width * previewZoom + padding.x > viewport.clientWidth + 1)
            canvas.classList.toggle('is-overflowing-y', size.height * previewZoom + padding.y > viewport.clientHeight + 1)
          }

          function previewViewportCenterAnchor() {
            const viewport = previewViewport()
            if (!viewport) return null
            const rect = viewport.getBoundingClientRect()
            return {
              clientX: rect.left + rect.width / 2,
              clientY: rect.top + rect.height / 2,
            }
          }

          function capturePreviewZoomAnchor(anchor) {
            const viewport = previewViewport()
            const mount = activePreviewMount()
            if (!anchor || !viewport || !mount) return null

            const viewportRect = viewport.getBoundingClientRect()
            const offsetX = Math.min(Math.max(anchor.clientX - viewportRect.left, 0), viewport.clientWidth)
            const offsetY = Math.min(Math.max(anchor.clientY - viewportRect.top, 0), viewport.clientHeight)

            return {
              offsetX,
              offsetY,
              contentX: (viewport.scrollLeft + offsetX - mount.offsetLeft) / previewZoom,
              contentY: (viewport.scrollTop + offsetY - mount.offsetTop) / previewZoom,
            }
          }

          function clampPreviewScroll(value, max) {
            return Math.max(0, Math.min(value, Math.max(0, max)))
          }

          function restorePreviewZoomAnchor(anchorState) {
            const viewport = previewViewport()
            const mount = activePreviewMount()
            if (!anchorState || !viewport || !mount) return

            viewport.scrollLeft = clampPreviewScroll(
              mount.offsetLeft + anchorState.contentX * previewZoom - anchorState.offsetX,
              viewport.scrollWidth - viewport.clientWidth
            )
            viewport.scrollTop = clampPreviewScroll(
              mount.offsetTop + anchorState.contentY * previewZoom - anchorState.offsetY,
              viewport.scrollHeight - viewport.clientHeight
            )
          }

          function centerActivePreviewMount() {
            const viewport = previewViewport()
            const mount = activePreviewMount()
            if (!viewport || !mount) return

            viewport.scrollLeft = clampPreviewScroll(
              mount.offsetLeft + mount.offsetWidth / 2 - viewport.clientWidth / 2,
              viewport.scrollWidth - viewport.clientWidth
            )
            viewport.scrollTop = clampPreviewScroll(
              mount.offsetTop + mount.offsetHeight / 2 - viewport.clientHeight / 2,
              viewport.scrollHeight - viewport.clientHeight
            )
          }

          function applyPreviewZoom(nextZoom, mode, anchor) {
            const anchorState = capturePreviewZoomAnchor(anchor)
            previewZoom = clampPreviewZoom(nextZoom)
            previewZoomMode = mode || 'manual'
            document.querySelectorAll('[data-preview-mount]').forEach((mount) => {
              const size = previewMountSize(mount)
              const target = mount.querySelector('.preview-screen, .preview-stage')
              mount.style.width = size.width * previewZoom + 'px'
              mount.style.height = size.height * previewZoom + 'px'
              if (target) target.style.transform = 'scale(' + previewZoom + ')'
            })

            const label = document.querySelector('[data-preview-zoom-label]')
            if (label) {
              label.textContent = Math.round(previewZoom * 100) + '%'
              label.title = previewZoomMode === 'fit' ? '适应画布大小' : '自定义缩放'
            }
            updatePreviewCanvasLayout()
            restorePreviewZoomAnchor(anchorState)
            syncPreviewSegmentedSlider(document)
          }

          function setPreviewFitZoom() {
            applyPreviewZoom(calculatePreviewFitZoom(), 'fit')
            centerActivePreviewMount()
          }

          function setPreviewActualZoom() {
            applyPreviewZoom(1, 'manual', previewViewportCenterAnchor())
          }

          function stepPreviewZoom(direction, anchor) {
            applyPreviewZoom(
              previewZoom * (direction > 0 ? PREVIEW_ZOOM_STEP : 1 / PREVIEW_ZOOM_STEP),
              'manual',
              anchor || previewViewportCenterAnchor()
            )
          }

          function updatePreviewZoomForCurrentFrame() {
            if (previewZoomMode === 'fit') {
              setPreviewFitZoom()
            } else {
              applyPreviewZoom(previewZoom, 'manual')
              centerActivePreviewMount()
            }
          }

          function showPreviewFrame(frameId) {
            const mounts = Array.from(document.querySelectorAll('[data-preview-mount][data-frame-id]'))
            const target = mounts.find((mount) => mount.dataset.frameId === frameId)
            if (!target) return
            closePreviewPopup()
            closePreviewOverlay()
            mounts.forEach((mount) => {
              mount.hidden = mount !== target
            })
            updatePreviewZoomForCurrentFrame()
          }

          function activePreviewScreen() {
            return activePreviewMount()?.querySelector('.preview-screen, .preview-stage')
          }

          function normalizePreviewWheelDelta(event) {
            const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1
            return event.deltaY * multiplier
          }

          function previewZoomFactorFromWheel(event) {
            return Math.exp(-normalizePreviewWheelDelta(event) * ${CANVAS_WHEEL_ZOOM_SENSITIVITY})
          }

          let isPreviewSpacePressed = false
          let previewPanState = null

          function setPreviewSpacePressed(nextValue) {
            isPreviewSpacePressed = nextValue
            const shell = document.querySelector('.preview-shell')
            if (shell) shell.classList.toggle('is-space-panning', isPreviewSpacePressed)
          }

          function finishPreviewViewportPan(event) {
            const viewport = previewViewport()
            if (!previewPanState || !viewport || previewPanState.pointerId !== event.pointerId) return

            if (viewport.releasePointerCapture) {
              try {
                viewport.releasePointerCapture(event.pointerId)
              } catch {
                // Pointer capture can already be released when the browser cancels a sequence.
              }
            }
            viewport.classList.remove('is-panning')
            previewPanState = null
          }

          function bindPreviewViewportInteractions() {
            const viewport = previewViewport()
            if (!viewport) return

            viewport.addEventListener('wheel', (event) => {
              if (event.metaKey || event.ctrlKey) {
                event.preventDefault()
                event.stopPropagation()
                applyPreviewZoom(previewZoom * previewZoomFactorFromWheel(event), 'manual', {
                  clientX: event.clientX,
                  clientY: event.clientY,
                })
                return
              }

              if (event.shiftKey && Math.abs(event.deltaX) < Math.abs(event.deltaY)) {
                event.preventDefault()
                viewport.scrollLeft += event.deltaY
              }
            }, { passive: false })

            viewport.addEventListener('pointerdown', (event) => {
              if (event.button !== 1 && !isPreviewSpacePressed) return
              event.preventDefault()
              event.stopPropagation()

              previewPanState = {
                pointerId: event.pointerId,
                startX: event.clientX,
                startY: event.clientY,
                scrollLeft: viewport.scrollLeft,
                scrollTop: viewport.scrollTop,
              }
              viewport.classList.add('is-panning')
              if (viewport.setPointerCapture) {
                try {
                  viewport.setPointerCapture(event.pointerId)
                } catch {
                  // Some embedded preview content can already own capture; document-level movement is not required here.
                }
              }
            })

            viewport.addEventListener('pointermove', (event) => {
              if (!previewPanState || previewPanState.pointerId !== event.pointerId) return
              event.preventDefault()
              viewport.scrollLeft = previewPanState.scrollLeft - (event.clientX - previewPanState.startX)
              viewport.scrollTop = previewPanState.scrollTop - (event.clientY - previewPanState.startY)
            })

            viewport.addEventListener('pointerup', finishPreviewViewportPan)
            viewport.addEventListener('pointercancel', finishPreviewViewportPan)
          }

          function closePreviewPopup() {
            document.querySelectorAll('[data-popup-layer]').forEach((layer) => {
              const host = layer.querySelector('[data-popup-host]')
              if (host) host.innerHTML = ''
              layer.hidden = true
            })
          }

          function closePreviewOverlay() {
            document.querySelectorAll('[data-overlay-layer]').forEach((layer) => {
              closePreviewOverlayLayer(layer)
            })
          }

          function openPreviewPopup(popupId) {
            const screen = activePreviewScreen()
            const layer = screen && screen.querySelector('[data-popup-layer]')
            const host = layer && layer.querySelector('[data-popup-host]')
            const template = Array.from(document.querySelectorAll('[data-popup-template]')).find(
              (item) => item.dataset.popupTemplate === popupId
            )

            if (!screen || !layer || !host || !template) return

            closePreviewPopup()
            closePreviewOverlay()
            host.innerHTML = template.outerHTML
            layer.hidden = false
          }

          function normalizePreviewOverlayId(overlayId) {
            return overlayId === '${LEGACY_QUICK_CONTROLS_OVERLAY_ID}' ? '${OVERLAY_QUICK_PANEL_COMPONENT_ID}' : overlayId
          }

          function resetPreviewOverlayLayer(layer) {
            layer.classList.remove('is-open', 'is-fade', 'is-follow-drag', 'is-dragging', 'is-rebound')
            layer.style.setProperty('--preview-overlay-drag-y', '0px')
            const scrim = layer.querySelector('.preview-overlay-scrim')
            if (scrim) scrim.style.removeProperty('opacity')
          }

          function closePreviewOverlayLayer(layer) {
            const host = layer.querySelector('[data-overlay-host]')
            resetPreviewOverlayLayer(layer)
            if (host) host.innerHTML = ''
            layer.hidden = true
          }

          function previewOverlayAnimation(overlayId) {
            const normalizedOverlayId = normalizePreviewOverlayId(overlayId)
            const template = Array.from(document.querySelectorAll('[data-overlay-template]')).find(
              (item) => item.dataset.overlayTemplate === normalizedOverlayId
            )
            return template && template.dataset.overlayOpenAnimation === 'fade' ? 'fade' : 'follow-drag'
          }

          function configurePreviewOverlayLayer(layer, template) {
            const animation = template.dataset.overlayOpenAnimation === 'fade' ? 'fade' : 'follow-drag'
            const duration = Math.min(Math.max(Number(template.dataset.overlayAnimationDuration || 180) || 180, 60), 1200)

            layer.style.setProperty('--preview-overlay-mask-color', template.dataset.overlayMaskColor || 'rgba(8, 12, 18, 0.34)')
            layer.style.setProperty('--preview-overlay-backdrop-blur', template.dataset.overlayBackdropBlur || '10px')
            layer.style.setProperty('--preview-overlay-animation-duration', duration + 'ms')
            layer.style.setProperty('--preview-overlay-drag-y', '0px')
            layer.style.setProperty('--preview-overlay-hidden-offset', '140px')

            return animation
          }

          function previewOverlayDuration(layer) {
            const raw = layer.style.getPropertyValue('--preview-overlay-animation-duration') || '180ms'
            return Math.min(Math.max(parseFloat(raw) || 180, 60), 1200)
          }

          function previewOverlayScale(layer) {
            const frame = layer.querySelector('.preview-overlay-frame')
            if (!frame) return 1

            const frameRect = frame.getBoundingClientRect()
            const frameHeight = frame.offsetHeight || Number.parseFloat(frame.style.height || '0') || frameRect.height || 1
            return Math.max(frameRect.height / frameHeight, 0.01)
          }

          function previewOverlayHiddenOffset(layer) {
            const frame = layer.querySelector('.preview-overlay-frame')
            const sheet = layer.querySelector('.hmi-quick-panel-sheet')
            if (!frame) return 140

            const frameRect = frame.getBoundingClientRect()
            const scale = previewOverlayScale(layer)
            const frameHeight = frame.offsetHeight || Number.parseFloat(frame.style.height || '0') || frameRect.height / scale || 140

            if (sheet) {
              const sheetRect = sheet.getBoundingClientRect()
              const sheetTop = (sheetRect.top - frameRect.top) / scale
              const sheetHeight = sheetRect.height / scale || sheet.offsetHeight || 140
              const sheetBottom = sheetTop + sheetHeight
              const sheetIsInsideFrame = sheetBottom > 0 && sheetTop < frameHeight

              if (sheetIsInsideFrame) {
                return Math.ceil(Math.max(sheetTop, 0) + sheetHeight + 24)
              }
            }

            return Math.ceil(frameHeight)
          }

          function updatePreviewOverlayHiddenOffset(layer) {
            const hiddenOffset = previewOverlayHiddenOffset(layer)
            layer.style.setProperty('--preview-overlay-hidden-offset', hiddenOffset + 'px')
            return hiddenOffset
          }

          function preparePreviewOverlay(overlayId) {
            const normalizedOverlayId = normalizePreviewOverlayId(overlayId)
            const screen = activePreviewScreen()
            const layer = screen && screen.querySelector('[data-overlay-layer]')
            const host = layer && layer.querySelector('[data-overlay-host]')
            const template = Array.from(document.querySelectorAll('[data-overlay-template]')).find(
              (item) => item.dataset.overlayTemplate === normalizedOverlayId
            )

            if (!screen || !layer || !host || !template) return

            closePreviewPopup()
            closePreviewOverlay()
            host.innerHTML = template.outerHTML
            resetPreviewOverlayLayer(layer)
            const animation = configurePreviewOverlayLayer(layer, template)

            return {
              screen,
              layer,
              host,
              template,
              animation,
            }
          }

          function openPreviewOverlay(overlayId, options) {
            const prepared = preparePreviewOverlay(overlayId)
            if (!prepared) return null

            const animation = options && options.animation ? options.animation : prepared.animation
            const dragY = Math.max(Number(options && options.dragY ? options.dragY : 0) || 0, 0)

            prepared.layer.hidden = false
            updatePreviewOverlayHiddenOffset(prepared.layer)
            prepared.layer.classList.add(animation === 'fade' ? 'is-fade' : 'is-follow-drag')
            prepared.layer.style.setProperty('--preview-overlay-drag-y', dragY + 'px')
            prepared.layer.getBoundingClientRect()
            window.requestAnimationFrame(() => {
              prepared.layer.style.setProperty('--preview-overlay-drag-y', '0px')
              prepared.layer.classList.add('is-open')
            })

            return prepared
          }

          function beginPreviewOverlayDrag(overlayId) {
            const prepared = preparePreviewOverlay(overlayId)
            if (!prepared || prepared.animation !== 'follow-drag') return null

            prepared.layer.hidden = false
            updatePreviewOverlayHiddenOffset(prepared.layer)
            prepared.layer.classList.add('is-follow-drag', 'is-dragging')
            prepared.layer.style.setProperty('--preview-overlay-drag-y', '0px')
            prepared.layer.getBoundingClientRect()

            return prepared
          }

          function updatePreviewOverlayDrag(dragState, dy, threshold) {
            if (!dragState) return
            const scale = previewOverlayScale(dragState.layer)
            const maxDragY = Math.max((dragState.screen.clientHeight || dy) / scale, dy / scale)
            const dragY = Math.max(Math.min(dy / scale, maxDragY), 0)
            const scrim = dragState.layer.querySelector('.preview-overlay-scrim')

            dragState.layer.style.setProperty('--preview-overlay-drag-y', dragY + 'px')
            if (scrim) {
              const opacity = Math.min(Math.max(dragY / Math.max(threshold * 1.6, 80), 0), 1)
              scrim.style.opacity = String(opacity)
            }
          }

          function finishPreviewOverlayDrag(dragState, shouldOpen) {
            if (!dragState) return

            if (shouldOpen) {
              dragState.layer.classList.add('is-open')
              dragState.layer.classList.remove('is-dragging', 'is-rebound')
              const scrim = dragState.layer.querySelector('.preview-overlay-scrim')
              if (scrim) scrim.style.removeProperty('opacity')
              window.requestAnimationFrame(() => {
                dragState.layer.style.setProperty('--preview-overlay-drag-y', '0px')
              })
              return
            }

            dragState.layer.classList.remove('is-dragging', 'is-open')
            dragState.layer.classList.add('is-rebound')
            window.setTimeout(() => {
              if (dragState.layer.classList.contains('is-rebound')) closePreviewOverlayLayer(dragState.layer)
            }, previewOverlayDuration(dragState.layer))
          }

          function bindPreviewOverlayDismissControls() {
            document.querySelectorAll('[data-overlay-layer]').forEach((layer) => {
              const handleDismiss = (event) => {
                const rawTarget = event.target
                const target = rawTarget && rawTarget.closest ? rawTarget : rawTarget && rawTarget.parentElement
                if (!target) return

                const dismissTarget = target.closest('[data-close-overlay], [data-overlay-dismiss], .preview-overlay-scrim')
                if (!dismissTarget || !layer.contains(dismissTarget)) return

                closePreviewOverlay()
                event.preventDefault()
                event.stopPropagation()
              }

              layer.addEventListener('pointerdown', handleDismiss, true)
              layer.addEventListener('click', handleDismiss, true)
            })
          }

          let activeShellContainerDrag = null

          function bindShellContainerGestures() {
            document.querySelectorAll('[data-shell-container-action="openOverlay"]').forEach((shell) => {
              shell.addEventListener('pointerdown', (event) => {
                if (event.button !== undefined && event.button !== 0) return
                const overlayId = normalizePreviewOverlayId(shell.dataset.openOverlayId || shell.dataset.overlayTarget || '')
                activeShellContainerDrag = {
                  shell,
                  pointerId: event.pointerId,
                  startX: event.clientX,
                  startY: event.clientY,
                  threshold: Math.max(Number(shell.dataset.shellDragThreshold || 48), 12),
                  overlayId,
                  animation: previewOverlayAnimation(overlayId),
                  overlayDrag: null,
                  opened: false,
                  dragging: false,
                  triggered: false,
                  lastDy: 0,
                }
                if (shell.setPointerCapture) {
                  try {
                    shell.setPointerCapture(event.pointerId)
                  } catch {
                    // The pointer may already be captured by the browser; the document listeners still track it.
                  }
                }
              })
            })

            document.addEventListener('pointermove', (event) => {
              if (!activeShellContainerDrag || activeShellContainerDrag.pointerId !== event.pointerId) return
              const dx = event.clientX - activeShellContainerDrag.startX
              const dy = event.clientY - activeShellContainerDrag.startY
              const isVerticalDrag = dy > 2 && Math.abs(dy) > Math.abs(dx) * 1.15
              if (!isVerticalDrag) return

              event.preventDefault()
              event.stopPropagation()
              activeShellContainerDrag.dragging = true
              activeShellContainerDrag.lastDy = Math.max(dy, 0)
              activeShellContainerDrag.shell.dataset.shellSuppressClick = 'true'

              if (
                activeShellContainerDrag.animation === 'follow-drag' &&
                activeShellContainerDrag.overlayId &&
                !activeShellContainerDrag.overlayDrag
              ) {
                activeShellContainerDrag.overlayDrag = beginPreviewOverlayDrag(activeShellContainerDrag.overlayId)
              }

              if (activeShellContainerDrag.overlayDrag) {
                updatePreviewOverlayDrag(activeShellContainerDrag.overlayDrag, dy, activeShellContainerDrag.threshold)
              }

              activeShellContainerDrag.triggered = dy >= activeShellContainerDrag.threshold

              if (!activeShellContainerDrag.triggered) return

              if (
                activeShellContainerDrag.animation !== 'follow-drag' &&
                activeShellContainerDrag.overlayId &&
                !activeShellContainerDrag.opened
              ) {
                openPreviewOverlay(activeShellContainerDrag.overlayId, { animation: activeShellContainerDrag.animation })
                activeShellContainerDrag.opened = true
              }
            }, { passive: false })

            const finishContainerDrag = (event, cancelled) => {
              if (!activeShellContainerDrag || activeShellContainerDrag.pointerId !== event.pointerId) return
              const shell = activeShellContainerDrag.shell
              const shouldOpen = activeShellContainerDrag.triggered && !cancelled
              const shouldSuppressClick = activeShellContainerDrag.dragging || shouldOpen
              if (activeShellContainerDrag.overlayDrag) {
                finishPreviewOverlayDrag(activeShellContainerDrag.overlayDrag, shouldOpen)
              } else if (shouldOpen && activeShellContainerDrag.overlayId && !activeShellContainerDrag.opened) {
                openPreviewOverlay(activeShellContainerDrag.overlayId, { animation: activeShellContainerDrag.animation })
              }
              if (shell.releasePointerCapture) {
                try {
                  shell.releasePointerCapture(event.pointerId)
                } catch {
                  // Ignore capture release races; the pointer sequence is already ending.
                }
              }
              activeShellContainerDrag = null
              if (shouldSuppressClick) {
                window.setTimeout(() => {
                  delete shell.dataset.shellSuppressClick
                }, 180)
              } else {
                delete shell.dataset.shellSuppressClick
              }
            }

            document.addEventListener('pointerup', (event) => finishContainerDrag(event, false))
            document.addEventListener('pointercancel', (event) => finishContainerDrag(event, true))

            document.addEventListener('click', (event) => {
              const shell = event.target.closest('[data-shell-container-action="openOverlay"]')
              if (shell && shell.dataset.shellSuppressClick === 'true') {
                event.preventDefault()
                event.stopPropagation()
              }
            }, true)
          }

          document.querySelectorAll('.hmi-segmented-control').forEach((control) => {
            control.addEventListener('click', (event) => {
              const item = event.target.closest('.hmi-segment-item')
              if (!item) return
              control.dataset.selectedIndex = item.dataset.index || '0'
              syncPreviewSegmentedSlider(document)
              createPreviewRipple(event, item)
              if (item.dataset.prototypeTrigger === 'click' && item.dataset.prototypeAction === 'openPopup' && item.dataset.openPopupId) {
                window.setTimeout(() => openPreviewPopup(item.dataset.openPopupId), 120)
              } else if (item.dataset.prototypeTrigger === 'click' && item.dataset.prototypeAction === 'openOverlay' && item.dataset.openOverlayId) {
                window.setTimeout(() => openPreviewOverlay(item.dataset.openOverlayId), 120)
              } else if (item.dataset.prototypeTrigger === 'click' && item.dataset.jumpFrameId) {
                window.setTimeout(() => showPreviewFrame(item.dataset.jumpFrameId), 120)
              }
            })
          })
          document.addEventListener('click', (event) => {
            const trigger = event.target.closest('[data-prototype-trigger="click"][data-prototype-action]')
            if (trigger && !trigger.classList.contains('hmi-segment-item')) {
              if (trigger.dataset.prototypeAction === 'openPopup' && trigger.dataset.openPopupId) {
                openPreviewPopup(trigger.dataset.openPopupId)
              } else if (trigger.dataset.prototypeAction === 'openOverlay' && trigger.dataset.openOverlayId) {
                openPreviewOverlay(trigger.dataset.openOverlayId)
              } else if (trigger.dataset.jumpFrameId) {
                showPreviewFrame(trigger.dataset.jumpFrameId)
              }
              return
            }
            if (event.target.closest('[data-close-popup]')) closePreviewPopup()
            if (event.target.closest('[data-close-overlay], [data-overlay-dismiss]')) closePreviewOverlay()
          })
          document.querySelectorAll('[data-preview-zoom-action]').forEach((button) => {
            button.addEventListener('click', () => {
              const action = button.dataset.previewZoomAction
              if (action === 'in') stepPreviewZoom(1)
              if (action === 'out') stepPreviewZoom(-1)
              if (action === 'actual') setPreviewActualZoom()
              if (action === 'fit') setPreviewFitZoom()
            })
          })
          bindPreviewViewportInteractions()
          bindPreviewOverlayDismissControls()
          window.addEventListener('keydown', (event) => {
            const target = event.target && event.target.closest ? event.target : null
            if (target && target.closest('input, textarea, select, [contenteditable="true"]')) return

            const hasPrimaryModifier = event.metaKey || event.ctrlKey
            const key = event.key.toLowerCase()
            if (!hasPrimaryModifier && !event.altKey && event.code === 'Space') {
              event.preventDefault()
              if (!event.repeat) setPreviewSpacePressed(true)
              return
            }
            if (hasPrimaryModifier && (key === '+' || key === '=')) {
              event.preventDefault()
              stepPreviewZoom(1)
              return
            }
            if (hasPrimaryModifier && (key === '-' || key === '_')) {
              event.preventDefault()
              stepPreviewZoom(-1)
              return
            }
            if (hasPrimaryModifier && key === '1') {
              event.preventDefault()
              setPreviewActualZoom()
              return
            }
            if (hasPrimaryModifier && key === '0') {
              event.preventDefault()
              setPreviewFitZoom()
              return
            }
            if (event.key === 'Escape') {
              closePreviewPopup()
              closePreviewOverlay()
            }
          })
          window.addEventListener('keyup', (event) => {
            if (event.code === 'Space') setPreviewSpacePressed(false)
          })
          window.addEventListener('blur', () => setPreviewSpacePressed(false))
          bindShellContainerGestures()
          window.addEventListener('load', () => setPreviewFitZoom())
          window.addEventListener('resize', () => updatePreviewZoomForCurrentFrame())
        </script>
      </body>
    </html>
  `
}

function openPreviewWindow() {
  const previewDocument = buildPreviewDocument()
  const previewId = crypto.randomUUID()
  const previewUrl = new URL(window.location.href)

  window.localStorage.setItem(`${PREVIEW_DOCUMENT_STORAGE_PREFIX}${previewId}`, previewDocument)
  previewUrl.search = `?hmi-preview=${encodeURIComponent(previewId)}`
  previewUrl.hash = ''

  const preview = window.open(previewUrl.toString(), '_blank')

  if (!preview) {
    window.localStorage.removeItem(`${PREVIEW_DOCUMENT_STORAGE_PREFIX}${previewId}`)
    window.alert('浏览器拦截了预览窗口。请允许此页面打开新标签页后再试。')
    return
  }

  window.setTimeout(() => {
    window.localStorage.removeItem(`${PREVIEW_DOCUMENT_STORAGE_PREFIX}${previewId}`)
  }, 5 * 60 * 1000)
}

function renderStoredPreviewRoute() {
  const previewId = new URLSearchParams(window.location.search).get('hmi-preview')
  if (!previewId) return false

  const previewDocument = window.localStorage.getItem(`${PREVIEW_DOCUMENT_STORAGE_PREFIX}${previewId}`)

  if (!previewDocument) {
    document.title = 'HMI Prototype Preview'
    document.body.innerHTML = `
      <main style="
        min-height: 100vh;
        display: grid;
        place-items: center;
        margin: 0;
        background: #0f1116;
        color: #f3f4f8;
        font-family: Inter, 'PingFang SC', 'SF Pro Display', sans-serif;
      ">
        <section style="
          width: min(520px, calc(100vw - 48px));
          padding: 28px;
          border-radius: 18px;
          background: #25262b;
          border: 1px solid rgba(255,255,255,.12);
          box-shadow: 0 28px 80px rgba(0,0,0,.38);
        ">
          <h1 style="margin: 0 0 10px; font-size: 20px;">预览已失效</h1>
          <p style="margin: 0; color: #a8adba; line-height: 1.7;">请回到编辑器重新点击“预览”。</p>
        </section>
      </main>
    `
    return true
  }

  document.open()
  document.write(previewDocument)
  document.close()
  return true
}

function bindGlobalControls() {
  document.getElementById('backToWorkspaceButton')?.addEventListener('click', () => {
    saveActiveDocument()
    renderWorkspaceHome()
  })
  document.getElementById('openHtmlComponentDialog')?.addEventListener('click', openHtmlComponentDialog)
  document.getElementById('closeHtmlComponentDialog')?.addEventListener('click', closeHtmlComponentDialog)
  document.getElementById('addHtmlComponentButton')?.addEventListener('click', () => void addHtmlComponentDefinition())
  document.getElementById('openPopupLibraryButton')?.addEventListener('click', openPopupLibraryDialog)
  document.getElementById('closePopupLibraryDialog')?.addEventListener('click', closePopupLibraryDialog)
  document.getElementById('undoButton')?.addEventListener('click', undoActiveDocument)
  document.getElementById('redoButton')?.addEventListener('click', redoActiveDocument)
  document.getElementById('closePrototypeInteractionDialog')?.addEventListener('click', closePrototypeInteractionDialog)
  document.getElementById('savePrototypeInteractionButton')?.addEventListener('click', savePrototypeInteraction)
  document.getElementById('clearPrototypeInteractionButton')?.addEventListener('click', clearPrototypeInteraction)
  document
    .getElementById('refreshComponentLibraryButton')
    ?.addEventListener('click', () => void refreshTeamComponentLibrary(true))
  document.getElementById('exportComponentLibraryButton')?.addEventListener('click', exportHtmlComponentLibrary)
  document.getElementById('importComponentLibraryButton')?.addEventListener('click', () => {
    document.getElementById('componentLibraryImportInput')?.click()
  })
  document.getElementById('addFrameInlineButton')?.addEventListener('click', addFrame)
  document.getElementById('addPageButton')?.addEventListener('click', addPage)
  document.getElementById('previewButton')?.addEventListener('click', openPreviewWindow)
  document.getElementById('zoomOutButton')?.addEventListener('click', () => stepCanvasZoomFromViewportCenter(-1))
  document.getElementById('zoomInButton')?.addEventListener('click', () => stepCanvasZoomFromViewportCenter(1))

  const viewport = document.getElementById('canvasViewport')
  const htmlComponentDialog = document.getElementById('htmlComponentDialog')
  const popupLibraryDialog = document.getElementById('popupLibraryDialog')
  const prototypeInteractionDialog = document.getElementById('prototypeInteractionDialog')
  const componentLibraryImportInput = document.getElementById('componentLibraryImportInput') as HTMLInputElement | null

  componentLibraryImportInput?.addEventListener('change', async () => {
    const file = componentLibraryImportInput.files?.[0]
    componentLibraryImportInput.value = ''
    if (!file) return

    try {
      await importHtmlComponentLibrary(await file.text())
    } catch (error) {
      console.error(error)
      window.alert('组件包读取失败，请确认导入的是 JSON 文件。')
    }
  })

  htmlComponentDialog?.addEventListener('pointerdown', (event) => {
    if (event.target === htmlComponentDialog) closeHtmlComponentDialog()
  })
  popupLibraryDialog?.addEventListener('pointerdown', (event) => {
    if (event.target === popupLibraryDialog) closePopupLibraryDialog()
  })
  prototypeInteractionDialog?.addEventListener('pointerdown', (event) => {
    if (event.target === prototypeInteractionDialog) closePrototypeInteractionDialog()
  })

  window.addEventListener('pointerdown', (event) => {
    if ((event.target as HTMLElement | null)?.closest('.page-context-menu')) return
    closePageContextMenu()
  })
  window.addEventListener('contextmenu', (event) => {
    const target = event.target as HTMLElement | null
    if (target?.closest('.page-item') || target?.closest('.page-context-menu')) return
    closePageContextMenu()
  })
  window.addEventListener('resize', closePageContextMenu)
  window.addEventListener('scroll', closePageContextMenu, true)

  viewport?.addEventListener('pointerdown', (event) => {
    const target = event.target as HTMLElement
    if (isResourceEditorSurface()) {
      if (target.closest('.hmi-component-frame') || target.closest('.hmi-frame')) return
      if (editingTextComponentId) commitTextEditing()
      if (event.button === 1 || isSpacePressed) {
        startViewportPan(event)
        return
      }
      if (activeEditorTool === 'text') {
        startTextCreation(event)
        return
      }
      if (activeEditorTool === 'rectangle') {
        startRectangleCreation(event)
        return
      }
      const resourceFrame = activeResourceFrame()
      if (resourceFrame) {
        selectOnly('frame', resourceFrame.id)
        renderSelectionUi()
      }
      return
    }
    if (target.closest('.hmi-component-frame')) return
    if (editingTextComponentId) commitTextEditing()

    if (event.button === 1 || isSpacePressed) {
      startViewportPan(event)
      return
    }

    if (activeEditorTool === 'text') {
      startTextCreation(event)
      return
    }
    if (activeEditorTool === 'rectangle') {
      startRectangleCreation(event)
      return
    }

    if (target.closest('.hmi-frame')) return

    startMarqueeSelection(event)
  })
  viewport?.addEventListener('pointermove', updateLocalCursorPresence)
  viewport?.addEventListener('pointerleave', clearLocalCursorPresence)

  viewport?.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault()
      closePageContextMenu()

      if (event.ctrlKey || event.metaKey) {
        zoomCanvasAt(canvasScale * canvasZoomFactorFromWheel(event), event.clientX, event.clientY)
        return
      }

      canvasPanX = Math.round(canvasPanX - event.deltaX)
      canvasPanY = Math.round(canvasPanY - event.deltaY)
      updateCanvasTransform()
    },
    { passive: false }
  )

  window.addEventListener('keydown', (event) => {
    const target = event.target as HTMLElement | null

    if (event.key === 'Escape') {
      if (editingTextComponentId) {
        event.preventDefault()
        commitTextEditing()
      }
      closePageContextMenu()
      closeHtmlComponentDialog()
      closePopupLibraryDialog()
      closePrototypeInteractionDialog()
      setActiveEditorTool('select')
      return
    }

    if (target?.closest('input, textarea, select, [contenteditable="true"]')) return

    const hasPrimaryModifier = event.metaKey || event.ctrlKey
    const key = event.key.toLowerCase()

    if (hasPrimaryModifier && (key === '+' || key === '=' || event.code === 'Equal' || event.code === 'NumpadAdd')) {
      event.preventDefault()
      stepCanvasZoomFromViewportCenter(1)
      return
    }

    if (hasPrimaryModifier && (key === '-' || key === '_' || event.code === 'Minus' || event.code === 'NumpadSubtract')) {
      event.preventDefault()
      stepCanvasZoomFromViewportCenter(-1)
      return
    }

    if (hasPrimaryModifier && key === '1') {
      event.preventDefault()
      setCanvasActualZoom()
      return
    }

    if (hasPrimaryModifier && key === '0') {
      event.preventDefault()
      fitViewToObjects(allCanvasObjects())
      return
    }

    if (hasPrimaryModifier && key === 'z') {
      event.preventDefault()
      if (event.shiftKey) {
        redoActiveDocument()
      } else {
        undoActiveDocument()
      }
      return
    }

    if (hasPrimaryModifier && !event.shiftKey && key === 'c') {
      event.preventDefault()
      copySelectedObjects()
      return
    }

    if (hasPrimaryModifier && !event.shiftKey && key === 'x') {
      event.preventDefault()
      cutSelectedObjects()
      return
    }

    if (hasPrimaryModifier && !event.shiftKey && key === 'd') {
      event.preventDefault()
      duplicateSelectedObjects()
      return
    }

    if (hasPrimaryModifier && key === 'g') {
      event.preventDefault()
      if (event.shiftKey) {
        ungroupSelectedComponents()
      } else {
        groupSelectedComponents()
      }
      return
    }

    if (hasPrimaryModifier && !event.shiftKey && key === 'v') {
      event.preventDefault()
      pasteClipboardObjects()
      return
    }

    if (!event.metaKey && !event.ctrlKey && !event.altKey && event.key.toLowerCase() === 't') {
      event.preventDefault()
      if (!canEditDocument()) {
        showReadOnlyNotice()
        return
      }
      setActiveEditorTool('text')
      return
    }

    if (!event.metaKey && !event.ctrlKey && !event.altKey && event.key.toLowerCase() === 'r') {
      event.preventDefault()
      if (!canEditDocument()) {
        showReadOnlyNotice()
        return
      }
      setActiveEditorTool('rectangle')
      return
    }

    if (event.key === 'Delete' || event.key === 'Backspace') {
      if (selectedTargetKeys.size > 0) {
        event.preventDefault()
        deleteSelectedTargets()
      }
      return
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'a') {
      event.preventDefault()
      setSelection([
        ...editorFrameInstances().map((frame) => targetKey('frame', frame.id)),
        ...editorComponentInstances().map((component) => targetKey('component', component.id)),
      ])
      renderAll()
      return
    }

    if (event.code === 'Space') {
      event.preventDefault()
      isSpacePressed = true
      viewport?.classList.add('is-panning')
    }
  })

  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space') {
      isSpacePressed = false
      viewport?.classList.remove('is-panning')
    }
  })
}

function canvasViewportCenter() {
  const viewport = document.getElementById('canvasViewport')
  const rect = viewport?.getBoundingClientRect()
  if (!rect) return null

  return {
    clientX: rect.left + rect.width / 2,
    clientY: rect.top + rect.height / 2,
  }
}

function stepCanvasZoomFromViewportCenter(direction: number) {
  const anchor = canvasViewportCenter()
  const factor = direction > 0 ? CANVAS_ZOOM_STEP : 1 / CANVAS_ZOOM_STEP
  zoomCanvasAt(canvasScale * factor, anchor?.clientX, anchor?.clientY)
}

function setCanvasActualZoom() {
  const anchor = canvasViewportCenter()
  zoomCanvasAt(1, anchor?.clientX, anchor?.clientY)
}

function mountLibraryPreview() {
  document.querySelectorAll<HTMLElement>('[data-builtin-preview]').forEach((preview) => {
    syncSegmentedSlider(preview)
  })
}

async function bootApplication() {
  if (renderStoredPreviewRoute()) return

  const requestedDocumentId = new URLSearchParams(window.location.search).get('doc')

  if (collaborationSession) {
    const hasSession = await validateStoredSession()
    if (!hasSession) {
      renderLoginScreen('团队登录已过期，或协作服务还没有启动。')
      return
    }

    if (requestedDocumentId && savedDocuments.some((document) => document.id === requestedDocumentId)) {
      void openDocument(requestedDocumentId)
      return
    }

    renderWorkspaceHome()
    return
  }

  const requestedLocalDocument = requestedDocumentId
    ? savedDocuments.find((document) => document.id === requestedDocumentId)
    : null

  if (requestedLocalDocument) {
    void openDocument(requestedLocalDocument.id)
    return
  }

  renderLoginScreen()
}

window.addEventListener('popstate', () => void bootApplication())
void bootApplication()
