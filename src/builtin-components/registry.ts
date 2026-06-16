import segmentedControlHtml from './segmented-control/component.html?raw'
import segmentedControlManifest from './segmented-control/manifest.json'
import globalModalHtml from './global-modal/component.html?raw'
import globalModalManifest from './global-modal/manifest.json'
import overlayQuickPanelHtml from './overlay-quick-panel/component.html?raw'
import overlayQuickPanelManifest from './overlay-quick-panel/manifest.json'
import primaryButtonHtml from './primary-button/component.html?raw'
import primaryButtonManifest from './primary-button/manifest.json'
import settingRowHtml from './setting-row/component.html?raw'
import settingRowManifest from './setting-row/manifest.json'
import statusPillHtml from './status-pill/component.html?raw'
import statusPillManifest from './status-pill/manifest.json'
import systemBottomDockHtml from './system-bottom-dock/component.html?raw'
import systemBottomDockManifest from './system-bottom-dock/manifest.json'
import systemStatusBarHtml from './system-status-bar/component.html?raw'
import systemStatusBarManifest from './system-status-bar/manifest.json'

export type BuiltinComponentKind = 'segmentedControl' | 'htmlComponent'

export type BuiltinComponentDefinition = {
  id: string
  name: string
  category: string
  kind: BuiltinComponentKind
  width: number
  height: number
  html: string
  badge?: string
  description?: string
  defaultOptions?: string[]
  defaultSelectedIndex?: number
  previewOptions?: string[]
  previewSelectedIndex?: number
}

const segmentedControlMetadata = segmentedControlManifest as Omit<BuiltinComponentDefinition, 'html'>

const segmentedControl = {
  ...segmentedControlMetadata,
  html: segmentedControlHtml,
} satisfies BuiltinComponentDefinition

const statusPillMetadata = statusPillManifest as Omit<BuiltinComponentDefinition, 'html'>

const statusPill = {
  ...statusPillMetadata,
  html: statusPillHtml,
} satisfies BuiltinComponentDefinition

const settingRowMetadata = settingRowManifest as Omit<BuiltinComponentDefinition, 'html'>

const settingRow = {
  ...settingRowMetadata,
  html: settingRowHtml,
} satisfies BuiltinComponentDefinition

const primaryButtonMetadata = primaryButtonManifest as Omit<BuiltinComponentDefinition, 'html'>

const primaryButton = {
  ...primaryButtonMetadata,
  html: primaryButtonHtml,
} satisfies BuiltinComponentDefinition

const systemStatusBarMetadata = systemStatusBarManifest as Omit<BuiltinComponentDefinition, 'html'>

const systemStatusBar = {
  ...systemStatusBarMetadata,
  html: systemStatusBarHtml,
} satisfies BuiltinComponentDefinition

const systemBottomDockMetadata = systemBottomDockManifest as Omit<BuiltinComponentDefinition, 'html'>

const systemBottomDock = {
  ...systemBottomDockMetadata,
  html: systemBottomDockHtml,
} satisfies BuiltinComponentDefinition

const globalModalMetadata = globalModalManifest as Omit<BuiltinComponentDefinition, 'html'>

const globalModal = {
  ...globalModalMetadata,
  html: globalModalHtml,
} satisfies BuiltinComponentDefinition

const overlayQuickPanelMetadata = overlayQuickPanelManifest as Omit<BuiltinComponentDefinition, 'html'>

const overlayQuickPanel = {
  ...overlayQuickPanelMetadata,
  html: overlayQuickPanelHtml,
} satisfies BuiltinComponentDefinition

export const builtinComponentDefinitions: BuiltinComponentDefinition[] = [
  segmentedControl,
  statusPill,
  settingRow,
  primaryButton,
  systemStatusBar,
  systemBottomDock,
  globalModal,
  overlayQuickPanel,
]
