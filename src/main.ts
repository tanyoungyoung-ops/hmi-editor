import { AffineSchemas } from '@blocksuite/blocks'
import { effects } from '@blocksuite/presets/effects'
import type { AffineEditorContainer } from '@blocksuite/presets'
import { DocCollection, Schema } from '@blocksuite/store'
import { HocuspocusProvider } from '@hocuspocus/provider'
import * as Y from 'yjs'
import { builtinComponentDefinitions, type BuiltinComponentDefinition } from './builtin-components/registry'

effects()

type HmiComponentType = 'segmentedControl' | 'htmlComponent' | 'text'

type HmiBaseComponentInstance = {
  id: string
  type: HmiComponentType
  name: string
  frameId: string | null
  x: number
  y: number
  width: number
  height: number
}

type HmiPrototypeInteraction = {
  trigger: 'click'
  pageId: string
  frameId: string
}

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

type HmiComponentInstance = HmiSegmentedComponentInstance | HmiHtmlComponentInstance | HmiTextComponentInstance

type HmiFrameInstance = {
  id: string
  name: string
  x: number
  y: number
  width: number
  height: number
  fill: string
}

type HmiPageInstance = {
  id: string
  name: string
  frames: HmiFrameInstance[]
  components: HmiComponentInstance[]
}

type HmiCanvasObject = HmiComponentInstance | HmiFrameInstance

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

type HmiSavedDocument = {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  activePageId: string
  pages: HmiPageInstance[]
  canvasScale: number
  canvasPanX: number
  canvasPanY: number
  canvasBackground: string
  nextComponentIndex: number
  nextFrameIndex: number
  nextPageIndex: number
}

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
const HTML_COMPONENT_LIBRARY_STORAGE_KEY = 'hmi-builder.html-components.v1'
const DOCUMENT_STORAGE_KEY = 'hmi-builder.documents.v1'
const COLLAB_SESSION_STORAGE_KEY = 'hmi-builder.collab-session.v1'
const PREVIEW_DOCUMENT_STORAGE_PREFIX = 'hmi-builder.preview.'
const LOCAL_COLLAB_ORIGIN = 'hmi-local-save'
const DEFAULT_FRAME_FILL = '#ffffff'
const LEGACY_DEFAULT_FRAME_FILL = '#111821'
const DEFAULT_TEXT_FONT_FAMILY = 'PingFang SC'
const DEFAULT_TEXT_COLOR = '#111827'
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
let activeEditorTool: 'select' | 'text' = 'select'
let editingTextComponentId: string | null = null
let nextComponentIndex = 1
let nextFrameIndex = 1
let nextHtmlComponentIndex = htmlComponentDefinitions.length + 1
let nextPageIndex = 2
let canvasScale = 1
let canvasPanX = 0
let canvasPanY = 0
let canvasBackground = DEFAULT_CANVAS_BACKGROUND
let isSpacePressed = false
let activeDropFrameId: string | null = null
let selectedTargetKeys = new Set<string>()
let documentSaveTimer: number | null = null
let layerClickTimer: number | null = null
let pageContextMenuPageId: string | null = null
let prototypeInteractionTarget: { componentId: string; optionIndex: number } | null = null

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
    padding-right: 15px;
  }

  .section-card {
    padding-bottom: 18px;
    margin-bottom: 18px;
    border-bottom: 1px solid var(--border);
  }

  .left-content .section-card {
    width: 208px;
    max-width: 100%;
  }

  .left-content .section-card:first-child {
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
    border-radius: 10px;
    background: transparent;
    border: 1px solid transparent;
    color: var(--text);
    text-align: left;
    cursor: default;
    user-select: none;
  }

  .left-content .page-item,
  .left-content .layer-item {
    font-size: 11px;
  }

  .left-content .page-item {
    height: 24px;
    min-height: 24px;
    border-radius: 8px;
  }

  .page-item:focus-visible,
  .layer-item:focus-visible {
    outline: 1px solid var(--accent);
    outline-offset: 2px;
  }

  .page-item.is-active,
  .layer-item.is-active {
    background: rgba(84, 136, 204, 0.32);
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

  body.is-text-tool .canvas-viewport {
    cursor: crosshair;
  }

  body.is-text-tool .hmi-frame,
  body.is-text-tool .hmi-component-frame {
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
  .hmi-object-layer {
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
    top: -24px;
    color: #253048;
    font-size: 12px;
    font-weight: 700;
    line-height: 18px;
    white-space: nowrap;
    pointer-events: auto;
    cursor: move;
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
            <div class="section-title">Pages</div>
            <button class="icon-button" id="addPageButton" type="button" aria-label="新增页面">+</button>
          </div>
          <div class="page-list" id="pageRows"></div>
        </section>

        <section class="section-card">
          <div class="section-head">
            <div class="section-title">Frames</div>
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
          <div class="field-row">
            <label class="field">
              <span class="field-label">选择跳转页面</span>
              <select class="field-select" id="prototypeInteractionPage"></select>
            </label>
            <label class="field">
              <span class="field-label">选择 Frame</span>
              <select class="field-select" id="prototypeInteractionFrame"></select>
            </label>
          </div>
          <p class="hint">预览模式下点击该选项时，会跳转到所选页面中的指定 Frame。</p>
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

  const candidate = value as Partial<HmiPrototypeInteraction>
  if (
    candidate.trigger !== 'click' ||
    typeof candidate.pageId !== 'string' ||
    typeof candidate.frameId !== 'string' ||
    !candidate.pageId ||
    !candidate.frameId
  ) {
    return null
  }

  return {
    trigger: 'click',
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

function cleanPagePrototypeInteractions(pageId: string) {
  pages.forEach((page) => {
    page.components.forEach((component) => {
      if (component.type !== 'segmentedControl' || !Array.isArray(component.optionInteractions)) return

      component.optionInteractions = component.optionInteractions.map((interaction) =>
        interaction?.pageId === pageId ? null : interaction
      )
    })
  })
}

function isValidPrototypeInteraction(interaction: HmiSegmentedOptionInteraction) {
  if (!interaction) return false
  const page = pages.find((item) => item.id === interaction.pageId)
  return !!page?.frames.some((frame) => frame.id === interaction.frameId)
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
    canvasScale: 1,
    canvasPanX: 0,
    canvasPanY: 0,
    canvasBackground: DEFAULT_CANVAS_BACKGROUND,
    nextComponentIndex: 1,
    nextFrameIndex: 1,
    nextPageIndex: 2,
  }
}

function clonePages(sourcePages: HmiPageInstance[]) {
  return JSON.parse(JSON.stringify(sourcePages)) as HmiPageInstance[]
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
      return {
        id: typeof pageCandidate.id === 'string' && pageCandidate.id ? pageCandidate.id : crypto.randomUUID(),
        name: typeof pageCandidate.name === 'string' && pageCandidate.name ? pageCandidate.name : `Page ${pageIndex + 1}`,
        frames: Array.isArray(pageCandidate.frames)
          ? pageCandidate.frames.map((frame) => ({
              ...frame,
              fill: normalizeFrameFill((frame as Partial<HmiFrameInstance>).fill),
            }))
          : [],
        components: Array.isArray(pageCandidate.components)
          ? pageCandidate.components.map((component) => {
              const instance = component as HmiComponentInstance
              if (instance.type === 'segmentedControl' && Array.isArray(instance.options)) {
                normalizeSegmentedInteractions(instance)
              }
              if (instance.type === 'text') {
                normalizeTextComponent(instance)
              }
              return instance
            })
          : [],
      } satisfies HmiPageInstance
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

  return {
    id: typeof candidate.id === 'string' && candidate.id ? candidate.id : crypto.randomUUID(),
    name: typeof candidate.name === 'string' && candidate.name ? candidate.name : `HMI Layers ${index + 1}`,
    createdAt: typeof candidate.createdAt === 'string' ? candidate.createdAt : now,
    updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : now,
    activePageId: activePage,
    pages: documentPages,
    canvasScale: Math.min(Math.max(Number(candidate.canvasScale) || 1, 0.25), 3),
    canvasPanX: Number(candidate.canvasPanX) || 0,
    canvasPanY: Number(candidate.canvasPanY) || 0,
    canvasBackground: normalizeCanvasBackground(candidate.canvasBackground),
    nextComponentIndex: Math.max(Number(candidate.nextComponentIndex) || 1, 1),
    nextFrameIndex: Math.max(Number(candidate.nextFrameIndex) || 1, 1),
    nextPageIndex: Math.max(Number(candidate.nextPageIndex) || documentPages.length + 1, documentPages.length + 1),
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

function upsertSavedDocument(document: HmiSavedDocument) {
  const normalizedDocument = normalizeSavedDocument(document, savedDocuments.length) ?? document
  savedDocuments = [
    normalizedDocument,
    ...savedDocuments.filter((item) => item.id !== normalizedDocument.id),
  ].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  return normalizedDocument
}

function currentDocumentSnapshot(document: HmiSavedDocument): HmiSavedDocument {
  return {
    ...document,
    activePageId,
    pages: clonePages(pages),
    canvasScale,
    canvasPanX,
    canvasPanY,
    canvasBackground,
    nextComponentIndex,
    nextFrameIndex,
    nextPageIndex,
    updatedAt: new Date().toISOString(),
  }
}

function saveActiveDocument() {
  if (isApplyingRemoteDocument) return
  if (!canEditDocument()) return

  const document = activeDocument()
  if (!document) return

  if (documentSaveTimer !== null) {
    window.clearTimeout(documentSaveTimer)
    documentSaveTimer = null
  }
  const snapshot = currentDocumentSnapshot(document)
  Object.assign(document, snapshot)
  upsertSavedDocument(document)

  if (collaborationSession && collaborationDoc && collaborationSnapshot) {
    collaborationDoc.transact(() => {
      collaborationSnapshot?.set('snapshot', cloneDocument(snapshot))
    }, LOCAL_COLLAB_ORIGIN)
  }

  saveDocumentList()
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
  canvasScale = Math.min(Math.max(Number(document.canvasScale) || 1, 0.25), 3)
  canvasPanX = Number(document.canvasPanX) || 0
  canvasPanY = Number(document.canvasPanY) || 0
  canvasBackground = normalizeCanvasBackground(document.canvasBackground)
  nextComponentIndex = Math.max(Number(document.nextComponentIndex) || 1, 1)
  nextFrameIndex = Math.max(Number(document.nextFrameIndex) || 1, 1)
  nextPageIndex = Math.max(Number(document.nextPageIndex) || pages.length + 1, pages.length + 1)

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
            let interactionAttrs = ''
            if (isValidPrototypeInteraction(interaction) && interaction) {
              interactionAttrs = ` data-prototype-trigger="${interaction.trigger}" data-jump-page-id="${escapeHtml(interaction.pageId)}" data-jump-frame-id="${escapeHtml(interaction.frameId)}"`
            }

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
  return componentInstances.find((instance) => instance.id === selection.id) ?? null
}

function selectedFrame() {
  const selection = selectionTarget
  if (!selection || selection.kind !== 'frame') return null
  return frameInstances.find((instance) => instance.id === selection.id) ?? null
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
  selectionTarget = { kind, id }
  selectedTargetKeys = new Set([targetKey(kind, id)])
  updateLocalEditingPresence()
}

function setSelection(keys: string[]) {
  selectedTargetKeys = new Set(keys)
  selectionTarget = parseTargetKey(keys[0] ?? '') ?? null
  updateLocalEditingPresence()
}

function switchPage(pageId: string) {
  const page = pages.find((item) => item.id === pageId)
  if (!page) return

  closePageContextMenu()
  activePageId = page.id
  frameInstances = page.frames
  componentInstances = page.components
  clearSelection()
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

function frameContainsPoint(frame: HmiFrameInstance, x: number, y: number) {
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
    [...frameInstances]
      .reverse()
      .find((frame) => frameContainsPoint(frame, center.x, center.y)) ?? null
  )
}

function frameAtCanvasPoint(x: number, y: number) {
  return [...frameInstances].reverse().find((frame) => frameContainsPoint(frame, x, y)) ?? null
}

function syncComponentFrameMembership(component: HmiComponentInstance) {
  const targetFrame = frameAtComponentCenter(component)
  component.frameId = targetFrame?.id ?? null
  return targetFrame
}

function componentClipStyle(component: HmiComponentInstance) {
  if (!component.frameId) return ''
  const frame = frameInstances.find((item) => item.id === component.frameId)
  if (!frame) return ''

  const top = Math.max(0, frame.y - component.y)
  const left = Math.max(0, frame.x - component.x)
  const right = Math.max(0, component.x + component.width - (frame.x + frame.width))
  const bottom = Math.max(0, component.y + component.height - (frame.y + frame.height))

  if (top === 0 && right === 0 && bottom === 0 && left === 0) return ''
  return `clip-path: inset(${top}px ${right}px ${bottom}px ${left}px);`
}

function moveFrameTo(frame: HmiFrameInstance, nextX: number, nextY: number) {
  const dx = nextX - frame.x
  const dy = nextY - frame.y

  frame.x = nextX
  frame.y = nextY

  componentInstances.forEach((component) => {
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
      const overlaps = frameInstances.some((frame) => rectsOverlap(candidate, frame, 48))
      if (!overlaps) return { x: candidate.x, y: candidate.y }
    }
  }

  const rightMost = frameInstances.reduce((right, frame) => Math.max(right, frame.x + frame.width), base.x)
  return { x: snapToGrid(rightMost + 96), y: base.y }
}

function findOpenComponentPosition(
  width: number,
  height: number,
  frame?: HmiFrameInstance | null,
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
  const siblings = componentInstances.filter((component) =>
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

  const frames = frameInstances.filter((frame) => selectedFrameIds.includes(frame.id))
  const components = componentInstances.filter(
    (component) =>
      selectedComponentIds.includes(component.id) &&
      (!component.frameId || !selectedFrameIds.includes(component.frameId))
  )

  return [...frames, ...components]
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
    ...frameInstances.map((frame) => ({ kind: 'frame' as const, ...frame })),
    ...componentInstances.map((component) => ({ kind: 'component' as const, ...component })),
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

function updateCanvasScale(nextScale: number) {
  canvasScale = Math.min(Math.max(nextScale, 0.25), 3)
  updateCanvasTransform()
}

function updateCanvasAppearance() {
  document.documentElement.style.setProperty('--canvas-bg', normalizeCanvasBackground(canvasBackground))
}

function zoomCanvasAt(nextScale: number, clientX?: number, clientY?: number) {
  const oldScale = canvasScale
  const next = Math.min(Math.max(nextScale, 0.25), 3)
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

function updateCanvasTransform() {
  document.documentElement.style.setProperty('--canvas-scale', String(canvasScale))
  document.documentElement.style.setProperty('--canvas-pan-x', `${canvasPanX}px`)
  document.documentElement.style.setProperty('--canvas-pan-y', `${canvasPanY}px`)

  const zoomValue = document.getElementById('zoomValue')
  if (zoomValue) zoomValue.textContent = `${Math.round(canvasScale * 100)}%`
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

function updateRenderedObjectNode(object: HmiCanvasObject) {
  const kind = 'fill' in object ? 'frame' : 'component'
  const selector = kind === 'frame' ? `[data-frame-id="${object.id}"]` : `[data-id="${object.id}"]`
  const node = document.querySelector<HTMLElement>(selector)
  if (!node) return

  node.style.left = `${object.x}px`
  node.style.top = `${object.y}px`
  node.style.width = `${object.width}px`
  node.style.height = `${object.height}px`
  if (kind === 'component') {
    node.style.clipPath = componentClipStyle(object as HmiComponentInstance).match(/clip-path: ([^;]+);/)?.[1] ?? ''
  }
}

function updateRenderedObjects(objects: HmiCanvasObject[]) {
  objects.forEach(updateRenderedObjectNode)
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

function renderLayerPanel() {
  const itemCount = document.getElementById('itemCount')
  const layerRows = document.getElementById('layerRows')
  const pageRows = document.getElementById('pageRows')
  if (!itemCount || !layerRows || !pageRows) return

  const documentName = document.getElementById('editorDocumentName')
  const currentDocument = activeDocument()
  if (documentName) documentName.textContent = currentDocument?.name ?? 'Layers'

  pageRows.innerHTML = pages
    .map(
      (page) => `
        <div class="page-item${page.id === activePageId ? ' is-active' : ''}" role="button" tabindex="0" data-page-id="${page.id}">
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

  const totalItems = frameInstances.length + componentInstances.length
  itemCount.textContent = `${totalItems} items`

  if (totalItems === 0) {
    layerRows.innerHTML = '<div class="empty-layer">空画板，等待放置组件</div>'
    return
  }

  const frameRows = frameInstances
    .map((frame) => {
      const childRows = componentInstances
        .filter((component) => component.frameId === frame.id)
        .map(
          (component) => `
            <div class="layer-item is-child${isSelected('component', component.id) ? ' is-active' : ''}" role="button" tabindex="0" data-layer-kind="component" data-layer-id="${component.id}">
              <span class="layer-icon">◇</span>
              <span class="layer-name">${escapeHtml(component.name)}</span>
            </div>
          `
        )
        .join('')

      return `
        <div class="layer-item${isSelected('frame', frame.id) ? ' is-active' : ''}" role="button" tabindex="0" data-layer-kind="frame" data-layer-id="${frame.id}">
          <span class="layer-icon">▣</span>
          <span class="layer-name">${escapeHtml(frame.name)}</span>
        </div>
        ${childRows}
      `
    })
    .join('')

  const componentRows = componentInstances
    .filter((instance) => !instance.frameId)
    .map(
      (instance) => `
        <div class="layer-item${isSelected('component', instance.id) ? ' is-active' : ''}" role="button" tabindex="0" data-layer-kind="component" data-layer-id="${instance.id}">
          <span class="layer-icon">◇</span>
          <span class="layer-name">${escapeHtml(instance.name)}</span>
        </div>
      `
    )
    .join('')

  layerRows.innerHTML = `${frameRows}${componentRows}`

  layerRows.querySelectorAll<HTMLElement>('[data-layer-id]').forEach((row) => {
    row.addEventListener('click', (event) => {
      if (event.detail > 1) return
      const kind = row.dataset.layerKind === 'frame' ? 'frame' : 'component'
      scheduleLayerClick(() => {
        selectOnly(kind, row.dataset.layerId ?? '')
        renderAll()
      })
    })
    row.addEventListener('dblclick', (event) => {
      cancelLayerClick()
      beginRenameLayer(event, row)
    })
    row.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return
      const kind = row.dataset.layerKind === 'frame' ? 'frame' : 'component'
      selectOnly(kind, row.dataset.layerId ?? '')
      renderAll()
    })
  })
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
  closePageContextMenu()

  if (wasActivePage) {
    const nextPage = pages[Math.min(pageIndex, pages.length - 1)]
    switchPage(nextPage.id)
    return
  }

  renderAll()
}

function beginRenameLayer(event: Event, row: HTMLElement) {
  event.preventDefault()
  event.stopPropagation()

  const kind = row.dataset.layerKind === 'frame' ? 'frame' : 'component'
  const id = row.dataset.layerId ?? ''
  const target =
    kind === 'frame'
      ? frameInstances.find((frame) => frame.id === id)
      : componentInstances.find((component) => component.id === id)
  const nameNode = row.querySelector<HTMLElement>('.layer-name')
  if (!target || !nameNode) return

  mountRenameInput(row, nameNode, target.name, (name) => {
    target.name = name
  })
}

function deleteSelectedTargets() {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const selectedKeys = Array.from(selectedTargetKeys)
  const selectedFrameIds = selectedKeys
    .map(parseTargetKey)
    .filter((target): target is Exclude<SelectionTarget, null> => !!target && target.kind === 'frame')
    .map((target) => target.id)
  const selectedComponentIds = selectedKeys
    .map(parseTargetKey)
    .filter((target): target is Exclude<SelectionTarget, null> => !!target && target.kind === 'component')
    .map((target) => target.id)

  for (let frameIndex = frameInstances.length - 1; frameIndex >= 0; frameIndex -= 1) {
    if (selectedFrameIds.includes(frameInstances[frameIndex].id)) {
      frameInstances.splice(frameIndex, 1)
    }
  }

  for (let componentIndex = componentInstances.length - 1; componentIndex >= 0; componentIndex -= 1) {
    const component = componentInstances[componentIndex]
    if (selectedComponentIds.includes(component.id) || (component.frameId && selectedFrameIds.includes(component.frameId))) {
      componentInstances.splice(componentIndex, 1)
    }
  }

  clearSelection()
  renderAll()
}

function componentFallbackName(instance: HmiComponentInstance) {
  if (instance.type === 'segmentedControl') return '未命名分段选择器'
  if (instance.type === 'text') return '未命名文本'
  return '未命名 HTML 组件'
}

function renderInspector() {
  const inspector = document.getElementById('inspectorContent')
  if (!inspector) return

  const frame = selectedFrame()
  const instance = selectedComponent()
  const readOnlyBanner = isReadOnlySession()
    ? '<div class="read-only-banner">当前账号为只读权限：可以查看、缩放和打开预览，不能修改画布内容。</div>'
    : ''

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
          <button class="secondary-button" id="fitSelection" type="button">居中查看所选</button>
          <button class="danger-button" id="deleteSelection" type="button">删除所选对象</button>
        </div>
      </section>
    `
    document.getElementById('fitSelection')?.addEventListener('click', fitViewToSelectionOrAll)
    document.getElementById('deleteSelection')?.addEventListener('click', deleteSelectedTargets)
    return
  }

  if (!frame && !instance) {
    inspector.innerHTML = `
      ${readOnlyBanner}
      <section class="section-card">
        <div class="section-head">
          <div class="section-title">Canvas</div>
        </div>
        <div class="stack">
          <label class="field">
            <span class="field-label">背景色</span>
            <input class="field-input" id="canvasBackground" value="${escapeHtml(canvasBackground)}" />
          </label>
        </div>
      </section>
    `
    bindInspectorField('canvasBackground', (value) => {
      canvasBackground = normalizeCanvasBackground(value)
      updateCanvasAppearance()
    })
    return
  }

  if (frame) {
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
          <label class="field">
            <span class="field-label">背景色</span>
            <input class="field-input" id="frameFill" value="${escapeHtml(normalizeFrameFill(frame.fill))}" />
          </label>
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
    document.getElementById('openPreviewFromFrame')?.addEventListener('click', openPreviewWindow)
    document.getElementById('duplicateFrame')?.addEventListener('click', () => {
      const placement = findOpenFramePosition(frame.width, frame.height, {
        x: frame.x + 48,
        y: frame.y + 48,
      })
      const dx = placement.x - frame.x
      const dy = placement.y - frame.y
      const childCopies = componentInstances
        .filter((component) => component.frameId === frame.id)
        .map((component) => ({
          ...component,
          id: crypto.randomUUID(),
          frameId: '',
          name: `${component.name} Copy`,
          x: component.x + dx,
          y: component.y + dy,
        }))
      const copy: HmiFrameInstance = {
        ...frame,
        id: crypto.randomUUID(),
        name: `${frame.name} Copy`,
        x: placement.x,
        y: placement.y,
      }
      childCopies.forEach((component) => {
        component.frameId = copy.id
      })
      frameInstances.push(copy)
      componentInstances.push(...childCopies)
      selectOnly('frame', copy.id)
      renderAll()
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
    ? frameInstances.find((frameInstance) => frameInstance.id === instance.frameId) ?? null
    : null
  const xValue = parentFrame ? instance.x - parentFrame.x : instance.x
  const yValue = parentFrame ? instance.y - parentFrame.y : instance.y
  const positionScope = parentFrame ? `相对 ${parentFrame.name}` : '画布坐标'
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
      <p class="hint">点击每个选项右侧的 +，可设置预览模式下的点击跳转。</p>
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
      <label class="field">
        <span class="field-label">颜色</span>
        <input class="field-input" id="propTextColor" value="${escapeHtml(instance.color)}" />
      </label>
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
            <input class="field-input" id="propWidth" type="number" min="120" value="${Math.round(instance.width)}" />
          </label>
          <label class="field">
            <span class="field-label">高度</span>
            <input class="field-input" id="propHeight" type="number" min="44" value="${Math.round(instance.height)}" />
          </label>
        </div>
        ${componentSettings}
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
    instance.width = Math.max(Number(value) || 120, 120)
    if (instance.type === 'text') {
      if (instance.textResizeMode === 'autoWidth') instance.textResizeMode = 'fixed'
      applyTextAutoSize(instance)
    }
  })
  bindInspectorField('propHeight', (value) => {
    instance.height = Math.max(Number(value) || 44, 44)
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
        saveActiveDocument()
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
  } else {
    bindInspectorField('propHtml', (value) => {
      instance.html = normalizePastedHtml(value)
    })
  }

  document.getElementById('fitComponent')?.addEventListener('click', fitViewToSelectionOrAll)
  document.getElementById('openPreviewFromInspector')?.addEventListener('click', openPreviewWindow)
  document.getElementById('duplicateComponent')?.addEventListener('click', () => {
    const parent = instance.frameId
      ? frameInstances.find((frameInstance) => frameInstance.id === instance.frameId) ?? null
      : null
    const placement = findOpenComponentPosition(instance.width, instance.height, parent, {
      x: instance.x + 28,
      y: instance.y + 28,
    })
    const copy: HmiComponentInstance = {
      ...instance,
      id: crypto.randomUUID(),
      name: `${instance.name} Copy`,
      x: placement.x,
      y: placement.y,
    }
    syncComponentFrameMembership(copy)
    componentInstances.push(copy)
    selectOnly('component', copy.id)
    renderAll()
  })
  document.getElementById('deleteComponent')?.addEventListener('click', () => {
    const index = componentInstances.findIndex((item) => item.id === instance.id)
    if (index >= 0) componentInstances.splice(index, 1)
    clearSelection()
    renderAll()
  })
}

function bindInspectorField(id: string, apply: (value: string) => void) {
  const field = document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null
  if (!field) return

  field.addEventListener('input', () => {
    if (!canEditDocument()) return
    apply(field.value)
    const component = selectedComponent()
    if (component) syncComponentFrameMembership(component)
    renderFrameLayer()
    renderComponentLayer()
    renderLayerPanel()
    saveActiveDocument()
  })
}

function renderAll() {
  closePageContextMenu()
  renderFrameLayer()
  renderComponentLayer()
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
    '#savePrototypeInteractionButton',
    '#clearPrototypeInteractionButton',
    '[data-option-interaction-index]',
  ]

  document.querySelectorAll<HTMLButtonElement>(mutationSelectors.join(',')).forEach((button) => {
    button.disabled = readOnly
    button.title = readOnly ? '当前账号为只读权限' : ''
  })

  document
    .querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
      '#inspectorContent input, #inspectorContent textarea, #inspectorContent select'
    )
    .forEach((field) => {
      field.disabled = readOnly
    })
}

function allCanvasObjects() {
  return [...frameInstances, ...componentInstances]
}

function currentSelectionObjects() {
  return Array.from(selectedTargetKeys)
    .map(parseTargetKey)
    .map((target) => {
      if (!target) return null
      return target.kind === 'frame'
        ? frameInstances.find((frame) => frame.id === target.id) ?? null
        : componentInstances.find((component) => component.id === target.id) ?? null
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
    2,
    Math.max(
      0.25,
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
  const title = document.getElementById('prototypeInteractionDialogTitle')
  const dialog = document.getElementById('prototypeInteractionDialog')
  const componentPageId =
    pages.find((page) => page.frames.some((frame) => frame.id === instance.frameId))?.id ?? activePageId
  const selectedPageId = currentInteraction?.pageId ?? componentPageId

  if (title) title.textContent = `设置“${instance.options[optionIndex]}”交互`
  if (triggerSelect) triggerSelect.value = 'click'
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

  updatePrototypeInteractionFrameOptions(currentInteraction?.frameId)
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
  const pageSelect = document.getElementById('prototypeInteractionPage') as HTMLSelectElement | null
  const frameSelect = document.getElementById('prototypeInteractionFrame') as HTMLSelectElement | null
  if (!instance || !pageSelect || !frameSelect || !frameSelect.value) {
    frameSelect?.focus()
    return
  }

  const interactions = normalizeSegmentedInteractions(instance)
  interactions[prototypeInteractionTarget.optionIndex] = {
    trigger: 'click',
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
  componentInstances.push(instance)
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
  componentInstances.push(instance)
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
  componentInstances.push(instance)
  selectOnly('component', instance.id)
  renderAll()
}

function setActiveEditorTool(tool: 'select' | 'text') {
  activeEditorTool = tool
  document.body.classList.toggle('is-text-tool', activeEditorTool === 'text')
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
  const instance = componentInstances.find(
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

function addTextComponentAt(point?: { x: number; y: number }) {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const width = 240
  const height = 64
  const targetFrame = point ? frameAtCanvasPoint(point.x, point.y) : selectedFrame()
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
    textResizeMode: 'autoWidth',
  }

  applyTextAutoSize(instance)
  syncComponentFrameMembership(instance)
  if (targetFrame && !instance.frameId) instance.frameId = targetFrame.id
  componentInstances.push(instance)
  setActiveEditorTool('select')
  startTextEditing(instance, true)
  saveActiveDocument()
}

function addFrame() {
  if (!canEditDocument()) {
    showReadOnlyNotice()
    return
  }

  const placement = findOpenFramePosition(720, 480)
  const frame: HmiFrameInstance = {
    id: crypto.randomUUID(),
    name: `Frame ${nextFrameIndex++}`,
    x: placement.x,
    y: placement.y,
    width: 720,
    height: 480,
    fill: DEFAULT_FRAME_FILL,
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
      saveActiveDocument()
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

      const wasAlreadySelected = isSelected('component', instance.id)
      if (!wasAlreadySelected) selectOnly('component', instance.id)
      frame.classList.add('is-selected')
      renderLayerPanel()
      renderInspector()
      if (wasAlreadySelected && selectedTargetKeys.size > 1) {
        startSelectionDrag(event)
      } else {
        startComponentPointerInteraction(event, instance)
      }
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

      const wasAlreadySelected = isSelected('frame', frame.id)
      if (!wasAlreadySelected) selectOnly('frame', frame.id)
      if (target.closest('.hmi-frame-label')) {
        renderAll()
        if (wasAlreadySelected && selectedTargetKeys.size > 1) {
          startSelectionDrag(event)
        } else {
          startDrag(event, frame)
        }
        return
      }

      renderAll()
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

function startSelectionDrag(event: PointerEvent) {
  if (!canEditDocument()) return
  event.preventDefault()
  event.stopPropagation()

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

  frameInstances.forEach((frame) => {
    if (!draggedIds.has(targetKey('frame', frame.id))) return
    componentInstances.forEach((component) => {
      if (component.frameId === frame.id) draggedIds.add(targetKey('component', component.id))
    })
  })

  const move = (moveEvent: PointerEvent) => {
    const rawDx = (moveEvent.clientX - startX) / canvasScale
    const rawDy = (moveEvent.clientY - startY) / canvasScale
    const snapped = snapDeltaForBounds(originBounds, rawDx, rawDy, draggedIds)

    origins.forEach((origin) => {
      if (origin.kind === 'frame') {
        const frame = frameInstances.find((item) => item.id === origin.id)
        if (!frame) return
        moveFrameTo(frame, origin.x + snapped.dx, origin.y + snapped.dy)
        return
      }

      const component = componentInstances.find((item) => item.id === origin.id)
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
      ...componentInstances.filter((component) => component.frameId && draggedFrameIds.includes(component.frameId)),
    ])
  }

  const up = () => {
    origins.forEach((origin) => {
      if (origin.kind !== 'component') return
      const component = componentInstances.find((item) => item.id === origin.id)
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

function startDrag(event: PointerEvent, instance: HmiCanvasObject) {
  if (!canEditDocument()) return
  event.preventDefault()
  updateLocalEditingPresence(`正在移动 ${canvasObjectLabel(instance)}`)
  const startX = event.clientX
  const startY = event.clientY
  const originX = instance.x
  const originY = instance.y
  const originBounds = getObjectBounds([instance])
  const draggedIds = new Set([targetKey('fill' in instance ? 'frame' : 'component', instance.id)])
  if ('fill' in instance) {
    componentInstances.forEach((component) => {
      if (component.frameId === instance.id) draggedIds.add(targetKey('component', component.id))
    })
  }
  const childOrigins =
    'fill' in instance
      ? componentInstances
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
        const child = componentInstances.find((component) => component.id === origin.id)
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
      .map((origin) => componentInstances.find((component) => component.id === origin.id))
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
  const minWidth = !('fill' in instance) ? 40 : 240
  const minHeight = !('fill' in instance) ? 32 : 160

  const move = (moveEvent: PointerEvent) => {
    const dx = (moveEvent.clientX - startX) / canvasScale
    const dy = (moveEvent.clientY - startY) / canvasScale

    if (edge === 'right' || edge === 'top-right' || edge === 'bottom-right') {
      instance.width = Math.max(minWidth, Math.round(origin.width + dx))
    }

    if (edge === 'bottom' || edge === 'bottom-right' || edge === 'bottom-left') {
      instance.height = Math.max(minHeight, Math.round(origin.height + dy))
    }

    if (edge === 'left' || edge === 'top-left' || edge === 'bottom-left') {
      const nextWidth = Math.max(minWidth, Math.round(origin.width - dx))
      instance.x = Math.round(origin.x + origin.width - nextWidth)
      instance.width = nextWidth
    }

    if (edge === 'top' || edge === 'top-left' || edge === 'top-right') {
      const nextHeight = Math.max(minHeight, Math.round(origin.height - dy))
      instance.y = Math.round(origin.y + origin.height - nextHeight)
      instance.height = nextHeight
    }

    if (!('fill' in instance)) {
      activeDropFrameId = syncComponentFrameMembership(instance)?.id ?? null
    }
    updateRenderedObjectNode(instance)
  }

  const up = () => {
    if (!('fill' in instance)) {
      syncComponentFrameMembership(instance)
      activeDropFrameId = null
    }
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
      renderAll()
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
    renderFrameLayer()
    renderComponentLayer()
    renderLayerPanel()
    renderInspector()
  }

  const finishMarquee = () => {
    marquee?.removeAttribute('style')
    if (!moved) {
      clearSelection()
      renderAll()
    } else {
      renderAll()
    }
    window.removeEventListener('pointermove', updateMarquee)
    window.removeEventListener('pointerup', finishMarquee)
  }

  window.addEventListener('pointermove', updateMarquee)
  window.addEventListener('pointerup', finishMarquee)
}

function previewStyles() {
  return `
    html, body {
      width: 100%;
      height: 100%;
      margin: 0;
      background: #0f1116;
      overflow: hidden;
      font-family: Inter, "PingFang SC", "SF Pro Display", sans-serif;
    }

    .preview-shell {
      width: 100%;
      height: 100%;
      display: grid;
      place-items: center;
      padding: 40px;
      overflow: auto;
    }

    .preview-screen {
      position: relative;
      overflow: hidden;
      box-shadow: 0 32px 90px rgba(0, 0, 0, 0.42);
    }

    .preview-screen[hidden] {
      display: none;
    }

    .preview-stage {
      position: relative;
      width: 1440px;
      height: 960px;
      background:
        linear-gradient(rgba(47, 71, 112, 0.08) 1px, transparent 1px),
        linear-gradient(90deg, rgba(47, 71, 112, 0.08) 1px, transparent 1px),
        #eef1f6;
      background-size: 24px 24px, 24px 24px, auto;
    }

    .preview-component {
      position: absolute;
      user-select: none;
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
  const frame = selectedFrame()
  if (frame) return frame

  const component = selectedComponent()
  if (component) return frameForComponent(component) ?? frameInstances[0] ?? null

  return frameInstances[0] ?? null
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
        <section
          class="preview-screen"
          data-page-id="${escapeHtml(page.id)}"
          data-frame-id="${escapeHtml(frame.id)}"
          style="width: ${frame.width}px; height: ${frame.height}px; background: ${frame.fill};"
          ${activePreviewFrame?.id === frame.id ? '' : 'hidden'}
        >
          ${componentsHtml}
        </section>
      `
    })
    .join('')

  const previewContent = activePreviewFrame
    ? `
      <main class="preview-shell">
        ${previewScreensHtml}
      </main>
    `
    : `
      <main class="preview-shell">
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

          function showPreviewFrame(frameId) {
            const screens = Array.from(document.querySelectorAll('.preview-screen'))
            const target = screens.find((screen) => screen.dataset.frameId === frameId)
            if (!target) return
            screens.forEach((screen) => {
              screen.hidden = screen !== target
            })
            syncPreviewSegmentedSlider(document)
          }
          document.querySelectorAll('.hmi-segmented-control').forEach((control) => {
            control.addEventListener('click', (event) => {
              const item = event.target.closest('.hmi-segment-item')
              if (!item) return
              control.dataset.selectedIndex = item.dataset.index || '0'
              syncPreviewSegmentedSlider(document)
              createPreviewRipple(event, item)
              if (item.dataset.prototypeTrigger === 'click' && item.dataset.jumpFrameId) {
                window.setTimeout(() => showPreviewFrame(item.dataset.jumpFrameId), 120)
              }
            })
          })
          window.addEventListener('load', () => syncPreviewSegmentedSlider(document))
          window.addEventListener('resize', () => syncPreviewSegmentedSlider(document))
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
  document.getElementById('zoomOutButton')?.addEventListener('click', () => zoomFromViewportCenter(-0.1))
  document.getElementById('zoomInButton')?.addEventListener('click', () => zoomFromViewportCenter(0.1))

  const viewport = document.getElementById('canvasViewport')
  const htmlComponentDialog = document.getElementById('htmlComponentDialog')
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
    if (target.closest('.hmi-component-frame')) return
    if (editingTextComponentId) commitTextEditing()

    if (event.button === 1 || isSpacePressed) {
      startViewportPan(event)
      return
    }

    if (activeEditorTool === 'text') {
      if (event.button !== 0) return
      event.preventDefault()
      event.stopPropagation()
      addTextComponentAt(screenToCanvas(event.clientX, event.clientY))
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
        const direction = event.deltaY > 0 ? -0.08 : 0.08
        zoomCanvasAt(canvasScale + direction, event.clientX, event.clientY)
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
      closePrototypeInteractionDialog()
      setActiveEditorTool('select')
      return
    }

    if (target?.closest('input, textarea, select, [contenteditable="true"]')) return

    if (!event.metaKey && !event.ctrlKey && !event.altKey && event.key.toLowerCase() === 't') {
      event.preventDefault()
      if (!canEditDocument()) {
        showReadOnlyNotice()
        return
      }
      setActiveEditorTool('text')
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
        ...frameInstances.map((frame) => targetKey('frame', frame.id)),
        ...componentInstances.map((component) => targetKey('component', component.id)),
      ])
      renderAll()
      return
    }

    if ((event.metaKey || event.ctrlKey) && event.key === '0') {
      event.preventDefault()
      fitViewToObjects(allCanvasObjects())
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

function zoomFromViewportCenter(delta: number) {
  const viewport = document.getElementById('canvasViewport')
  const rect = viewport?.getBoundingClientRect()
  if (!rect) {
    zoomCanvasAt(canvasScale + delta)
    return
  }

  zoomCanvasAt(canvasScale + delta, rect.left + rect.width / 2, rect.top + rect.height / 2)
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
