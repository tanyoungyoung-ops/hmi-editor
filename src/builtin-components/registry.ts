import segmentedControlHtml from './segmented-control/component.html?raw'
import segmentedControlManifest from './segmented-control/manifest.json'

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

export const builtinComponentDefinitions: BuiltinComponentDefinition[] = [segmentedControl]
