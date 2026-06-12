# HMI Editor Collaboration Summary

Date: 2026-06-12

## Current Stage

BlockSuite-based HMI editor prototype is now in a first-stage team collaboration mode. It keeps the Figma-like product direction: workspace home, Layers documents, Pages, Frames, canvas editing, reusable HTML component library, preview mode, and basic realtime collaboration.

## Implemented

- Frontend app path: `/Users/tan/Documents/虚拟镜像制作/blocksuite-app`.
- Main editor file: `src/main.ts`.
- Collaboration server: `server/collab-server.mjs`.
- Local JSON DB: `data/collab-db.json`.
- Dev app URL: `http://127.0.0.1:8788/`.
- App/API/WebSocket server: `http://127.0.0.1:8788`.
- Added Yjs + Hocuspocus collaboration for document snapshots.
- Added team login and session storage.
- Added team document list on workspace home.
- Added save/load for Pages, Frames, Components, canvas scale and pan.
- Added admin member management UI on workspace home.
- Added shared team HTML component library API and frontend sync.
- Added realtime collaborator cursors, avatar dock, and active editing labels.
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
pnpm build
pnpm start
```

## Verification

- `pnpm build` passes.
- `GET /api/health` returns ok.
- Admin login works.
- Team home shows members and documents.
- Member management modal opens.
- Collaborative document status shows online.
- Team component library create/list/delete API passes.

## Known Limitations

- Passwords are currently plaintext in JSON DB.
- JSON DB is only suitable for internal demo and first-stage testing.
- No document-level permission UI yet.
- Multi-user conflict handling is snapshot-level, not fine-grained per-object yet.
- Team component library refresh is manual for already-open editor sessions.

## Recommended Next Step

Build the next collaboration stability layer: document-level permissions, safer password hashing, object-level conflict handling, and automatic team component library refresh.
