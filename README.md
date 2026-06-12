# HMI Editor

HMI component editor and collaborative prototype workspace.

## Local Run

```bash
pnpm install
pnpm build
pnpm start
```

Open `http://localhost:8788`.

Seed accounts:

- `admin` / `admin123`
- `designer1` / `123456`
- `designer2` / `123456`
- `outsourcing1` / `123456`

## Render Deploy

Use this repository as a Render Web Service.

- Build Command: `corepack enable && pnpm install --frozen-lockfile && pnpm build`
- Start Command: `pnpm start`
- Environment: `NODE_VERSION=20.19.0`

The app uses one public port for the editor UI, REST API, and WebSocket collaboration.

## Team Component Library

When logged in to the team workspace, custom pasted HTML components are saved to the collaboration server.

- Editors and admins can add, import, delete, and refresh team HTML components.
- Viewers can use the shared component library in read-only mode.
- Existing canvas instances keep their embedded HTML even if the source library component is removed later.
