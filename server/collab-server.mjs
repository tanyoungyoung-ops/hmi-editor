import cors from 'cors'
import express from 'express'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as Y from 'yjs'
import { Server } from '@hocuspocus/server'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_FILE = resolve(__dirname, '../data/collab-db.json')
const DIST_DIR = resolve(__dirname, '../dist')
const API_PORT = Number(process.env.PORT || process.env.HMI_API_PORT || 8788)

const seedUsers = [
  {
    id: 'admin',
    name: '团队管理员',
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    color: '#0d99ff',
    disabled: false,
  },
  {
    id: 'designer-01',
    name: '设计师 01',
    username: 'designer1',
    password: '123456',
    role: 'editor',
    color: '#7c3aed',
    disabled: false,
  },
  {
    id: 'designer-02',
    name: '设计师 02',
    username: 'designer2',
    password: '123456',
    role: 'editor',
    color: '#16a34a',
    disabled: false,
  },
  {
    id: 'outsourcing-01',
    name: '外包协作 01',
    username: 'outsourcing1',
    password: '123456',
    role: 'editor',
    color: '#f59e0b',
    disabled: false,
  },
]

let db = await loadDb()

function now() {
  return new Date().toISOString()
}

function createDefaultPage(name = 'Page 1') {
  return {
    id: crypto.randomUUID(),
    name,
    frames: [],
    components: [],
  }
}

function createBlankDocument(name = `HMI Layers ${db.documents.length + 1}`) {
  const page = createDefaultPage()
  const timestamp = now()

  return {
    id: crypto.randomUUID(),
    name,
    createdAt: timestamp,
    updatedAt: timestamp,
    activePageId: page.id,
    pages: [page],
    canvasScale: 1,
    canvasPanX: 0,
    canvasPanY: 0,
    nextComponentIndex: 1,
    nextFrameIndex: 1,
    nextPageIndex: 2,
    yState: null,
  }
}

function publicUser(user) {
  if (!user) return null
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
    color: user.color,
    disabled: Boolean(user.disabled),
  }
}

function publicDocument(document) {
  const { yState, ...publicDoc } = document
  return publicDoc
}

function normalizeHtmlComponentDefinition(value, fallbackName = 'HTML 组件') {
  if (!value || typeof value !== 'object') return null

  const html = String(value.html || '').trim()
  if (!html) return null

  return {
    id: typeof value.id === 'string' && value.id.trim() ? value.id.trim() : crypto.randomUUID(),
    name: typeof value.name === 'string' && value.name.trim() ? value.name.trim() : fallbackName,
    html,
    width: Math.max(Number(value.width) || 320, 40),
    height: Math.max(Number(value.height) || 120, 32),
    createdAt: typeof value.createdAt === 'string' ? value.createdAt : now(),
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : now(),
    ownerId: typeof value.ownerId === 'string' ? value.ownerId : null,
  }
}

function publicHtmlComponentDefinition(definition) {
  if (!definition) return null
  const { ownerId, ...publicDefinition } = definition
  return publicDefinition
}

function normalizeDb(input) {
  const users = Array.isArray(input?.users) && input.users.length > 0 ? input.users : seedUsers
  const documents = Array.isArray(input?.documents) ? input.documents : []
  const componentLibrary = Array.isArray(input?.componentLibrary)
    ? input.componentLibrary
        .map((item, index) => normalizeHtmlComponentDefinition(item, `HTML 组件 ${index + 1}`))
        .filter(Boolean)
    : []
  const sessions = input?.sessions && typeof input.sessions === 'object' ? input.sessions : {}

  return {
    version: 1,
    users,
    sessions,
    documents,
    componentLibrary,
  }
}

async function loadDb() {
  try {
    const raw = await readFile(DATA_FILE, 'utf8')
    return normalizeDb(JSON.parse(raw))
  } catch {
    const initialDb = normalizeDb({ users: seedUsers, sessions: {}, documents: [] })
    await saveDb(initialDb)
    return initialDb
  }
}

async function saveDb(nextDb = db) {
  await mkdir(dirname(DATA_FILE), { recursive: true })
  await writeFile(DATA_FILE, JSON.stringify(nextDb, null, 2))
}

function authTokenFromRequest(request) {
  const header = request.headers.authorization || ''
  if (header.startsWith('Bearer ')) return header.slice('Bearer '.length)
  return ''
}

function sessionFromToken(token) {
  const session = db.sessions[token]
  if (!session) return null
  const user = db.users.find((item) => item.id === session.userId && !item.disabled)
  if (!user) return null
  return { session, user }
}

function roleFromValue(value) {
  if (value === 'admin') return 'admin'
  if (value === 'viewer') return 'viewer'
  return 'editor'
}

function canEditDocuments(user) {
  return user.role === 'admin' || user.role === 'editor'
}

function requireDocumentEditor(request, response, next) {
  if (!canEditDocuments(request.user)) {
    response.status(403).json({ error: 'READ_ONLY' })
    return
  }

  next()
}

function requireSession(request, response, next) {
  const resolved = sessionFromToken(authTokenFromRequest(request))
  if (!resolved) {
    response.status(401).json({ error: 'UNAUTHORIZED' })
    return
  }

  request.user = resolved.user
  next()
}

function documentIdFromRoom(documentName) {
  return documentName.startsWith('doc:') ? documentName.slice(4) : documentName
}

const app = express()
app.use(cors())
app.use(express.json({ limit: '10mb' }))

app.get('/api/health', (_request, response) => {
  response.json({ ok: true, apiPort: API_PORT, wsPort: API_PORT })
})

app.post('/api/login', async (request, response) => {
  const username = String(request.body?.username || '').trim()
  const password = String(request.body?.password || '')
  const user = db.users.find(
    (item) => item.username === username && item.password === password && !item.disabled
  )

  if (!user) {
    response.status(401).json({ error: 'INVALID_CREDENTIALS' })
    return
  }

  const token = crypto.randomUUID()
  db.sessions[token] = {
    token,
    userId: user.id,
    createdAt: now(),
  }
  await saveDb()

  response.json({ token, user: publicUser(user) })
})

app.get('/api/session', requireSession, (request, response) => {
  response.json({ user: publicUser(request.user) })
})

app.post('/api/logout', requireSession, async (request, response) => {
  const token = authTokenFromRequest(request)
  delete db.sessions[token]
  await saveDb()
  response.json({ ok: true })
})

app.get('/api/users', requireSession, (request, response) => {
  if (request.user.role !== 'admin') {
    response.status(403).json({ error: 'FORBIDDEN' })
    return
  }

  response.json({ users: db.users.map(publicUser) })
})

app.post('/api/users', requireSession, async (request, response) => {
  if (request.user.role !== 'admin') {
    response.status(403).json({ error: 'FORBIDDEN' })
    return
  }

  const username = String(request.body?.username || '').trim()
  const name = String(request.body?.name || username).trim()
  const password = String(request.body?.password || '').trim()
  const role = roleFromValue(request.body?.role)

  if (!username || !password) {
    response.status(400).json({ error: 'USERNAME_AND_PASSWORD_REQUIRED' })
    return
  }

  if (db.users.some((user) => user.username === username)) {
    response.status(409).json({ error: 'USERNAME_EXISTS' })
    return
  }

  const user = {
    id: crypto.randomUUID(),
    name,
    username,
    password,
    role,
    color: request.body?.color || '#0d99ff',
    disabled: false,
  }

  db.users.push(user)
  await saveDb()
  response.json({ user: publicUser(user) })
})

app.patch('/api/users/:id', requireSession, async (request, response) => {
  if (request.user.role !== 'admin') {
    response.status(403).json({ error: 'FORBIDDEN' })
    return
  }

  const user = db.users.find((item) => item.id === request.params.id)
  if (!user) {
    response.status(404).json({ error: 'NOT_FOUND' })
    return
  }

  const nextRole = request.body?.role === undefined ? user.role : roleFromValue(request.body.role)
  const nextDisabled = request.body?.disabled === undefined ? Boolean(user.disabled) : Boolean(request.body.disabled)
  const enabledAdmins = db.users.filter((item) => !item.disabled && item.role === 'admin')

  if (user.id === request.user.id && nextDisabled) {
    response.status(400).json({ error: 'CANNOT_DISABLE_SELF' })
    return
  }

  if (user.role === 'admin' && enabledAdmins.length <= 1 && (nextRole !== 'admin' || nextDisabled)) {
    response.status(400).json({ error: 'LAST_ADMIN_REQUIRED' })
    return
  }

  const name = String(request.body?.name ?? user.name).trim()
  const password = request.body?.password === undefined ? '' : String(request.body.password || '').trim()

  if (name) user.name = name
  user.role = nextRole
  user.disabled = nextDisabled
  if (password) user.password = password

  Object.keys(db.sessions).forEach((token) => {
    if (db.sessions[token]?.userId === user.id && user.disabled) delete db.sessions[token]
  })

  await saveDb()
  response.json({ user: publicUser(user) })
})

app.get('/api/documents', requireSession, (_request, response) => {
  response.json({
    documents: db.documents.map(publicDocument).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  })
})

app.post('/api/documents', requireSession, requireDocumentEditor, async (request, response) => {
  const name = String(request.body?.name || '').trim() || undefined
  const document = createBlankDocument(name)
  document.ownerId = request.user.id
  db.documents.unshift(document)
  await saveDb()
  response.json({ document: publicDocument(document) })
})

app.get('/api/documents/:id', requireSession, (request, response) => {
  const document = db.documents.find((item) => item.id === request.params.id)
  if (!document) {
    response.status(404).json({ error: 'NOT_FOUND' })
    return
  }

  response.json({ document: publicDocument(document) })
})

app.delete('/api/documents/:id', requireSession, requireDocumentEditor, async (request, response) => {
  const document = db.documents.find((item) => item.id === request.params.id)
  if (!document) {
    response.status(404).json({ error: 'NOT_FOUND' })
    return
  }

  if (request.user.role !== 'admin' && document.ownerId !== request.user.id) {
    response.status(403).json({ error: 'FORBIDDEN' })
    return
  }

  db.documents = db.documents.filter((item) => item.id !== request.params.id)
  await saveDb()
  response.json({ ok: true })
})

app.get('/api/component-library', requireSession, (_request, response) => {
  response.json({
    components: db.componentLibrary.map(publicHtmlComponentDefinition).filter(Boolean),
  })
})

app.post('/api/component-library', requireSession, requireDocumentEditor, async (request, response) => {
  const definition = normalizeHtmlComponentDefinition(request.body, `HTML 组件 ${db.componentLibrary.length + 1}`)
  if (!definition) {
    response.status(400).json({ error: 'INVALID_COMPONENT' })
    return
  }

  definition.id = crypto.randomUUID()
  definition.ownerId = request.user.id
  definition.createdAt = now()
  definition.updatedAt = definition.createdAt
  db.componentLibrary.unshift(definition)
  await saveDb()
  response.json({ component: publicHtmlComponentDefinition(definition) })
})

app.delete('/api/component-library/:id', requireSession, requireDocumentEditor, async (request, response) => {
  const definition = db.componentLibrary.find((item) => item.id === request.params.id)
  if (!definition) {
    response.status(404).json({ error: 'NOT_FOUND' })
    return
  }

  db.componentLibrary = db.componentLibrary.filter((item) => item.id !== request.params.id)
  await saveDb()
  response.json({ ok: true })
})

app.use(express.static(DIST_DIR))

app.use(async (request, response, next) => {
  if (request.method !== 'GET' || request.path.startsWith('/api/')) {
    next()
    return
  }

  if (request.path.startsWith('/assets/')) {
    next()
    return
  }

  try {
    response.type('html').send(await readFile(resolve(DIST_DIR, 'index.html'), 'utf8'))
  } catch {
    response.status(404).send('Frontend build not found. Run pnpm build first.')
  }
})

app.use((request, response) => {
  if (request.path.startsWith('/api/')) {
    response.status(404).json({ error: 'NOT_FOUND' })
    return
  }

  response.status(404).send('Not found')
})

function handleExpressRequest(request, response) {
  return new Promise((resolve) => {
    const done = () => resolve()
    response.once('finish', done)
    response.once('close', done)
    app(request, response)
  })
}

const collabServer = new Server({
  port: API_PORT,
  address: '0.0.0.0',
  name: 'hmi-collab',
  quiet: false,
  debounce: 250,
  maxDebounce: 1200,
  async onRequest({ request, response }) {
    await handleExpressRequest(request, response)
    throw null
  },
  async onAuthenticate({ token, documentName, connectionConfig }) {
    const resolved = sessionFromToken(token)
    if (!resolved) throw new Error('Unauthorized')

    const documentId = documentIdFromRoom(documentName)
    const document = db.documents.find((item) => item.id === documentId)
    if (!document) throw new Error('Document not found')

    connectionConfig.readOnly = resolved.user.role === 'viewer'

    return {
      user: publicUser(resolved.user),
      scope: connectionConfig.readOnly ? 'readonly' : 'read-write',
    }
  },
  async onLoadDocument({ document, documentName }) {
    const documentId = documentIdFromRoom(documentName)
    const record = db.documents.find((item) => item.id === documentId)
    if (!record) return

    if (record.yState) {
      Y.applyUpdate(document, Buffer.from(record.yState, 'base64'))
      return
    }

    document.getMap('hmi').set('snapshot', publicDocument(record))
  },
  async onStoreDocument({ document, documentName }) {
    const documentId = documentIdFromRoom(documentName)
    const record = db.documents.find((item) => item.id === documentId)
    if (!record) return

    const snapshot = document.getMap('hmi').get('snapshot')
    if (snapshot && typeof snapshot === 'object') {
      Object.assign(record, publicDocument(snapshot))
    }

    record.id = documentId
    record.updatedAt = now()
    record.yState = Buffer.from(Y.encodeStateAsUpdate(document)).toString('base64')
    await saveDb()
  },
})

await collabServer.listen(API_PORT, () => {
  console.log(`HMI editor, API and collaboration server listening on http://127.0.0.1:${API_PORT}/`)
  console.log('Seed accounts: admin/admin123, designer1/123456, designer2/123456, outsourcing1/123456')
})
