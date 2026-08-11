# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Soffia AI — an Expo Router / React Native (0.81, RN new architecture) academic-assistant chat app, backed entirely by InstantDB (`@instantdb/react-native`) for data, auth, and realtime sync. There is no custom backend; the client talks to InstantDB directly and streams AI completions from an OpenAI-compatible endpoint via raw XHR/SSE.

## Commands

```bash
npm run start      # expo start (dev server, scan QR or press a/i/w)
npm run android     # expo run:android
npm run ios         # expo run:ios
npm run web          # expo start --web
npm run lint          # expo lint (eslint-config-expo flat config)
npx tsc --noEmit     # typecheck (no separate npm script; run directly)
```

There is no test runner configured in this repo (no jest/vitest in `package.json`, no test files).

### InstantDB schema/permissions workflow

`instant.schema.ts` and `instant.perms.ts` at the repo root are the CLI-facing source of truth:

```bash
npx instant-cli push schema --yes    # after editing instant.schema.ts
npx instant-cli push perms --yes     # after editing instant.perms.ts
npx instant-cli pull --yes            # pull remote schema/perms down
npx instant-cli query '{ conversations: {} }' --admin   # ad-hoc query from CLI
```

**`src/lib/instant.ts` duplicates the entity/link definitions from `instant.schema.ts`** (it calls `init({ appId, schema })` locally and re-exports typed entities). The root file has a comment reminding you to keep them in sync — when you change one, change the other. Field additions are additive; removed fields delete data server-side, so don't drop fields casually. New/filtered/ordered fields must be `.indexed()` in the schema or queries against them will error.

The Instant app id comes from `EXPO_PUBLIC_INSTANT_APP_ID` (see `.env` / `.env.example`, read via `src/config/app.ts`). `INSTANT_APP_ADMIN_TOKEN` is only for admin/CLI use, never bundled client-side.

## Architecture

### Routing (Expo Router, file-based)

- `app/_layout.tsx` — root: wraps everything in `ThemeProvider`, then an `AuthGate` that redirects based on `db.useAuth()` (`(auth)` group when signed out, `(app)/(chat)` when signed in), then mounts `ProfileInit` (ensures a `profiles` row exists post-signup and syncs theme/language prefs from it).
- `app/(auth)/` — welcome, login, register, forgot-password (unauthenticated stack).
- `app/(app)/_layout.tsx` — authenticated shell. Owns the swipeable sidebar (`react-native-reanimated` + `react-native-gesture-handler`: edge-swipe pan gesture, spring-animated `translateX`, backdrop) that overlays whatever `(app)` sub-route is active via `<Slot />`.
  - `(chat)/` — main conversation list (`index.tsx`) and thread view (`chat/[id].tsx`).
  - `(profile)/` — profile home, settings, appearance, language, subscription, and the saved-work library (`library/`).
  - `(tools)/create/[kind].tsx` — parameterized academic-tool form (course work, presentation, quiz, research paper, abstract, thesis); `kind` matches `ToolKind` in `src/types`.

### Data layer

- `instant.schema.ts` entities: `profiles` (1:1 with `$users`, holds plan/balance/language/onboarding), `conversations` → many `messages` → many `attachments`, `documents` (saved/library items), `usage` (per-day generation/message counters), `settings` (theme/notifications, 1:1 with profile). All ownership is enforced in `instant.perms.ts` via `data.ref(...)` chains back to `profile.id` — e.g. a message is only visible/writable if `auth.id in data.ref('conversation.profile.id')`.
- Reads go through hooks in `src/hooks/` (`useProfile`, `useConversation`, `useConversations`, `useDocuments`, `useTodayUsage`) that wrap `db.useQuery`.
- Writes/business logic live in `src/services/chat.ts` (create/rename/delete conversations, persist messages+attachments, bump usage counters, save tool output to the library) — components should call these instead of building `db.transact` calls inline.
- `src/services/ai.ts` streams chat completions itself (no SDK): builds SSE requests against an OpenAI-compatible `baseUrl`, parses `data:` chunks by hand, and reports typed `AIServiceError` (`network` | `auth` | `timeout` | `api`). API key/base URL/model overrides are stored via `expo-secure-store` (`src/services/secure.ts`), not in InstantDB — they're per-device, not per-user data.
- Ephemeral/ UI-only state (streaming text, staged attachments before send, toasts, sidebar open/close) lives in a Zustand store (`src/store/ui.ts`), not InstantDB — only persisted chat data goes through Instant.
- `src/store/preferences.ts` mirrors theme/language from the InstantDB `settings`/`profiles` rows into local Zustand state via `usePreferencesSync` (called once in the root layout); update preferences through `useProfileActions().updateSettings/updateProfile`, not by writing the store directly, or the InstantDB row and local state will drift.

### Assistant message conventions

Assistant replies can embed a structured "card" (e.g. tool results) as a fenced block: <code>```soffia:card ... ```</code>, extracted by `extractCard` in `src/lib/text.ts` and stored as JSON in the `messages.meta` column (parsed/stringified via `parseMeta`/`stringifyMeta`). `MessageMeta` in `src/types/index.ts` is the discriminated union for what `meta` can hold (`card`, `tool-request`, `tool-result`, `error`, `voice`) — check `meta.type` before trusting other fields.

### Theming & i18n

- Theme tokens (`darkColors`/`lightColors`, spacing/radius/typography scale) live in `src/constants/theme.ts`; consumed via `useTheme()` from `src/components/ThemeProvider.tsx` — plain React Context + StyleSheet, **not** NativeWind/Tailwind (those were removed; see deleted `tailwind.config.js`/`global.css`/`nativewind-env.d.ts` in git history — don't reintroduce className-based styling).
- i18n is a homegrown key→string lookup (`src/i18n/`, languages `uz` (default) / `ru` / `en`) via `t(key, fallback?)`, not `react-intl`/`i18next`. `src/i18n/en.ts`/`ru.ts`/`uz.ts` at the top level appear to be superseded by `src/i18n/locales/*` — check which one `src/i18n/index.ts` actually imports before adding new strings.

### Platform notes

- New RN architecture is enabled implicitly via Expo 54 + `react-native-worklets`/`react-native-reanimated` 4.x — gesture/animation code runs worklets on the UI thread (see the sidebar pan gesture in `app/(app)/_layout.tsx`).
- `android/` is an untracked, locally-generated prebuild directory (not committed) — don't hand-edit native files there expecting them to persist; change `app.json`/plugins instead and re-run prebuild.
