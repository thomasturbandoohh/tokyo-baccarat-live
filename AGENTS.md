<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- **Backend is the owner's own Supabase project, deployed on Vercel.** Never enable Lovable Cloud. Why: the owner chose this hosting.
- **No demo or mock mode.** Without `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` the app only shows the "Conexão pendente" notice. Why: the owner rejected a demo mode.
- **Database changes are applied to the connected Supabase project with the migration tool, and `supabase/sql/001_bacbo_tokyo.sql` is updated in the same change** so it stays a complete, re-runnable install script. Why: the owner must be able to rebuild the database from one file.
- **Profile photos live in the private `avatars` bucket; `profiles.avatar_url` stores the object path** and the backend seam turns it into a signed URL. Why: photos must not be readable without signing in.
- **No Supabase Edge Functions.** Server logic is TanStack server code: `src/lib/*.functions.ts`, `src/lib/robot/*.server.ts` and `src/routes/api/public/robot-tick.ts`. Why: the platform blocks edge function folders on this stack.
- **No server-side secrets.** The server uses only the publishable key; privileged work goes through `security definer` SQL functions guarded by the admin role or the worker secret stored in the database. Why: the owner configures nothing but two public env vars.
- **All UI data access goes through `getBackend()` (`src/lib/backend/`)**, called only in the browser. Why: the session lives in the device, and one seam keeps Supabase calls out of components.
- **Robot rules are pure code in `src/lib/robot/` (`engine.ts`, `process.ts`, `phase.ts`)** with tests in `src/test/robot-rules.test.ts`. Pattern names never leave the server. Why: the strategy must not be revealed and the rules must stay testable.
- **Images the app serves are real files in `src/assets/`**, not Lovable asset pointers. Why: asset pointer URLs only resolve on Lovable hosting, not on Vercel.
- **Emoji shown in the UI render through `<Emoji>`** (Apple-style images). Why: they must look the same on Android.
- **Robots without a signal source are listed in `ROBOTS_WITH_TABLE` (`src/lib/backend/types.ts`)** and forced unavailable in `listRobots`. Why: a robot with no table must never look available, whatever the database flag says.
- **Vercel needs no `NITRO_PRESET`**: outside the Lovable sandbox Nitro auto-detects Vercel. Why: verified by building with `VERCEL=1`; the sandbox always pins the Cloudflare preset.
- **The chosen robot lives in `src/lib/chosen-robot.ts` (device storage) and is cleared on sign-out**; `/robos` redirects to it while it is available. Why: the owner wants the robot picked once per session.
- **The history map size and ordering live in `src/lib/history.ts`**, tested in `src/test/history-map.test.ts`. Why: the "last N entries, newest pushes the oldest out" rule must stay testable.
- **The scheduler address (`worker_config.worker_url`) is only ever set from a public origin, filtered by `publicSiteOrigin` (`src/lib/backend/site-origin.ts`)**; preview and local origins send null and the database keeps the saved one. Why: the Supabase scheduler gets 401 from the login-gated preview, which left the table "connecting" forever.
- **Robot display names come from `ROBOT_LABELS` (`src/lib/backend/types.ts`), applied in `listRobots`**; the database slug stays unchanged. Why: the owner renamed Mega Sic Bac to Aviador without touching the database.
- **The only loading indicator while the app or a page loads is `PageLoader` (`src/components/Brand.tsx`), a small spinning ring**, never a top bar, skeleton blocks or the dice. Why: the owner asked to remove each of those.
