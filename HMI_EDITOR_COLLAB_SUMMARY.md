# HMI Editor Collaboration Summary

Date: 2026-06-12

## Current Stage

BlockSuite-based HMI editor prototype is now in a first-stage team collaboration mode. It keeps the Figma-like product direction: workspace home, Layers documents, Pages, Frames, canvas editing, reusable HTML component library, preview mode, and basic realtime collaboration.

## Implemented

- Frontend app path: `/Users/tan/Documents/虚拟镜像制作/blocksuite-app`.
- Main editor file: `src/main.ts`.
- Collaboration server: `server/collab-server.mjs`.
- Local JSON DB: `data/collab-db.json`.
- Dev app URL: `http://127.0.0.1:5173/`.
- API server: `http://127.0.0.1:8788`.
- WebSocket server: `ws://127.0.0.1:8789`.
- Added Yjs + Hocuspocus collaboration for document snapshots.
- Added team login and session storage.
- Added team document list on workspace home.
- Added save/load for Pages, Frames, Components, canvas scale and pan.
- Added admin member management UI on workspace home.
- Admin can create subaccounts from the frontend.
- Team users are currently stored in JSON DB.
- Verified browser state: collaborative document opens with `在线 · 1人`.
- Verified persisted test document contains `Frame 1` in server DB.

## Seed Accounts

- `admin / admin123`
- `designer1 / 123456`
- `designer2 / 123456`
- `outsourcing1 / 123456`

## Test Document

- Name: `多人协作测试 Layers`
- URL: `http://127.0.0.1:5173/?doc=61140fea-ccea-4be0-935a-409fab10bfa2`
- Contains: `Page 1`, `Frame 1`

## Run Commands

```bash
cd /Users/tan/Documents/虚拟镜像制作/blocksuite-app
pnpm dev --host 127.0.0.1
pnpm collab
pnpm build
```

## Verification

- `pnpm build` passes.
- `GET /api/health` returns ok.
- Admin login works.
- Team home shows members and documents.
- Member management modal opens.
- Collaborative document status shows online.

## Known Limitations

- Passwords are currently plaintext in JSON DB.
- JSON DB is only suitable for internal demo and first-stage testing.
- No account disable/edit-password UI yet.
- No document-level permission UI yet.
- Realtime cursor/avatar positions are not implemented yet.
- Multi-user conflict handling is snapshot-level, not fine-grained per-object yet.
- Deployment config is not finalized.

## Recommended Next Step

Build the first real collaboration polish layer: user avatar cursors, active editors list, account disable/change-password, document permissions, and safer password hashing before any external deployment.
