# ARCHITECTURE.md — Soffia AI Mobile

## Current State Analysis

✅ **Good:**
- Expo Router structure (app/) is correct
- Component organization by feature (chat, sidebar, ui)
- Services separated (ai, chat, haptics, secure, storage)
- Hooks organized by feature
- Design tokens in constants/theme.ts
- i18n separated into languages

⚠️ **Problems:**
- Duplicate i18n files (src/i18n/en.ts AND src/i18n/locales/en.ts) — need cleanup
- lib/db.ts is outside src/ — should move to src/lib/db.ts
- Missing utils/ directory for helpers
- Missing features/ directory for feature-specific logic
- Components too scattered across root src/components/
- No animations/ directory for shared Reanimated animation utilities
- No screens/ directory for route screen components
- No assets/design-tokens for centralized design values

---

## Recommended Structure

```
soffia-chat/
├── app/                           (Expo Router - file-based routes)
│   ├── _layout.tsx                (root shell, auth gate, theme provider)
│   ├── (auth)/                    (unauthenticated routes)
│   │   ├── _layout.tsx
│   │   ├── welcome.tsx
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── forgot-password.tsx
│   │
│   └── (app)/                     (authenticated routes)
│       ├── _layout.tsx            (app shell with sidebar + slot)
│       │
│       ├── (chat)/                (chat routes)
│       │   ├── _layout.tsx
│       │   ├── index.tsx          (conversation list)
│       │   └── chat/[id].tsx      (thread view)
│       │
│       ├── (profile)/             (profile + settings)
│       │   ├── _layout.tsx
│       │   ├── profile/
│       │   │   ├── index.tsx
│       │   │   ├── settings.tsx
│       │   │   ├── appearance.tsx
│       │   │   ├── language.tsx
│       │   │   └── subscription.tsx
│       │   └── library/
│       │       ├── index.tsx
│       │       └── [id].tsx
│       │
│       └── (tools)/               (academic tool creation)
│           ├── _layout.tsx
│           └── create/[kind].tsx  (course-work, presentation, etc.)
│
├── src/
│   ├── animations/                (Reanimated + gesture utilities)
│   │   ├── sidebar.ts
│   │   ├── composer.ts
│   │   ├── transitions.ts
│   │   └── index.ts
│   │
│   ├── components/                (React Native components)
│   │   ├── ui/                    (design system - reusable)
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Avatar.tsx
│   │   │   ├── IconButton.tsx
│   │   │   ├── BottomSheet.tsx
│   │   │   ├── Skeleton.tsx
│   │   │   ├── Feedback.tsx
│   │   │   └── index.ts           (barrel export)
│   │   │
│   │   ├── chat/                  (chat-specific)
│   │   │   ├── ChatHeader.tsx
│   │   │   ├── ChatInput.tsx       (composer)
│   │   │   ├── ChatComposer/      (composer subcomponents)
│   │   │   │   ├── Composer.tsx
│   │   │   │   ├── AttachmentBar.tsx
│   │   │   │   └── VoiceInput.tsx
│   │   │   ├── MessageBubble.tsx
│   │   │   ├── MessageList.tsx
│   │   │   ├── MessageActions.tsx
│   │   │   ├── TypingIndicator.tsx
│   │   │   ├── ToolChip.tsx
│   │   │   ├── QuickPrompts.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── sidebar/               (sidebar + navigation)
│   │   │   ├── Sidebar.tsx
│   │   │   ├── SidebarHeader.tsx
│   │   │   ├── SidebarSearch.tsx
│   │   │   ├── ConversationList.tsx
│   │   │   ├── ConversationItem.tsx
│   │   │   ├── AcademicTools.tsx
│   │   │   ├── ProfileSection.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── academic/              (academic tools - shared cards)
│   │   │   ├── CourseWorkCard.tsx
│   │   │   ├── PresentationCard.tsx
│   │   │   ├── QuizCard.tsx
│   │   │   ├── ResearchCard.tsx
│   │   │   ├── ThesisCard.tsx
│   │   │   ├── AbstractCard.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── library/               (library + saved work)
│   │   │   ├── LibraryList.tsx
│   │   │   ├── LibraryItem.tsx
│   │   │   ├── DocumentCard.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── games/                 (game UI components)
│   │   │   ├── GameCard.tsx
│   │   │   ├── GameScoreBoard.tsx
│   │   │   ├── GameTimer.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── auth/                  (auth-specific components)
│   │   │   ├── AuthForm.tsx
│   │   │   ├── PasswordInput.tsx
│   │   │   ├── SocialAuth.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── ThemeProvider.tsx      (root provider)
│   │   └── index.ts               (barrel export for all components)
│   │
│   ├── config/                    (configuration)
│   │   ├── app.ts                 (app constants - Instant ID, etc.)
│   │   ├── api.ts                 (AI API configuration)
│   │   └── index.ts
│   │
│   ├── constants/                 (static constants)
│   │   ├── theme.ts               (design tokens: colors, spacing, etc.)
│   │   ├── models.ts              (LLM models)
│   │   ├── plans.ts               (subscription plans)
│   │   ├── tools.ts               (academic tool definitions)
│   │   └── index.ts
│   │
│   ├── features/                  (feature-specific business logic)
│   │   ├── chat/
│   │   │   ├── hooks/
│   │   │   │   ├── useChat.ts
│   │   │   │   ├── useChatStream.ts
│   │   │   │   └── useMessageActions.ts
│   │   │   ├── services/
│   │   │   │   └── chatService.ts (moved from src/services/)
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── auth/
│   │   │   ├── hooks/
│   │   │   │   ├── useAuth.ts
│   │   │   │   └── useAuthForm.ts
│   │   │   ├── services/
│   │   │   │   └── authService.ts
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── academic/
│   │   │   ├── hooks/
│   │   │   │   └── useAcademicTools.ts
│   │   │   ├── services/
│   │   │   │   └── academicService.ts
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── library/
│   │   │   ├── hooks/
│   │   │   │   └── useLibrary.ts
│   │   │   ├── services/
│   │   │   │   └── libraryService.ts
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   │
│   │   └── profile/
│   │       ├── hooks/
│   │       │   └── useProfile.ts  (moved from src/hooks/)
│   │       ├── services/
│   │       │   └── profileService.ts
│   │       ├── types.ts
│   │       └── index.ts
│   │
│   ├── hooks/                     (shared, cross-feature hooks)
│   │   ├── useTheme.ts
│   │   ├── useOffline.ts
│   │   ├── useKeyboard.ts         (new)
│   │   ├── useBottomSheet.ts      (new)
│   │   └── index.ts
│   │
│   ├── i18n/                      (internationalization)
│   │   ├── index.ts               (t() function)
│   │   ├── en.ts                  (English strings)
│   │   ├── ru.ts                  (Russian strings)
│   │   ├── uz.ts                  (Uzbek strings)
│   │   └── useTranslation.ts      (hook)
│   │
│   ├── lib/                       (utilities & helpers)
│   │   ├── db.ts                  (moved from root lib/)
│   │   ├── instant.ts             (InstantDB schema + types)
│   │   ├── text.ts                (text utilities)
│   │   ├── time.ts                (date/time utilities)
│   │   ├── validation.ts          (form validation)
│   │   ├── permissions.ts         (permission checks)
│   │   └── index.ts
│   │
│   ├── screens/                   (route screen wrappers — if routes get complex)
│   │   ├── ChatScreen.tsx
│   │   ├── LibraryScreen.tsx
│   │   └── index.ts
│   │   (optional: use if route handlers get too large)
│   │
│   ├── services/                  (cross-feature services)
│   │   ├── ai.ts                  (AI streaming)
│   │   ├── haptics.ts             (haptic feedback)
│   │   ├── secure.ts              (secure storage)
│   │   ├── storage.ts             (local storage)
│   │   ├── analytics.ts           (analytics — if added)
│   │   └── index.ts
│   │
│   ├── store/                     (Zustand stores — UI state only)
│   │   ├── ui.ts                  (sidebar, modal, bottom sheet state)
│   │   ├── composer.ts            (composer input state — if complex)
│   │   ├── preferences.ts         (theme, language — synced with InstantDB)
│   │   └── index.ts
│   │
│   ├── types/                     (TypeScript types)
│   │   ├── index.ts               (main exports)
│   │   ├── api.ts                 (API types)
│   │   ├── models.ts              (domain models)
│   │   ├── ui.ts                  (UI state types)
│   │   └── errors.ts              (error types)
│   │
│   ├── utils/                     (utility functions)
│   │   ├── color.ts               (color utilities)
│   │   ├── formatting.ts          (number, date formatting)
│   │   ├── error.ts               (error handling, reporting)
│   │   ├── logger.ts              (logging)
│   │   └── index.ts
│   │
│   └── index.ts                   (barrel exports)
│
├── assets/
│   ├── fonts/
│   │   └── Inter-*.ttf
│   │
│   ├── images/
│   │   ├── logos/
│   │   └── icons/
│   │
│   └── design-tokens/             (centralized design system)
│       ├── colors.json
│       ├── spacing.json
│       ├── typography.json
│       └── README.md
│
├── .expo/                         (Expo cache - gitignored)
├── android/                       (Android prebuild - gitignored)
├── node_modules/                 (gitignored)
│
├── app.json                       (Expo config)
├── babel.config.js
├── eslint.config.js
├── metro.config.js
├── tsconfig.json
├── package.json
├── package-lock.json
├── bun.lock
│
├── instant.schema.ts              (InstantDB schema)
├── instant.perms.ts               (InstantDB permissions)
│
├── .env
├── .env.example
├── .gitignore
├── .vscode/
│
├── CLAUDE.md                      (product requirements)
├── DESIGN.md                      (design system)
├── ARCHITECTURE.md                (this file)
└── README.md
```

---

## Key Principles

### 1. Feature-Driven Organization
- `features/` contains feature-specific business logic (hooks, services, types)
- Routes remain lightweight; they import from features
- Easier to scale: add new feature = add new feature folder

### 2. Component Layering
- **ui/** = Design system components (reusable everywhere)
- **chat/**, **sidebar/**, **academic/** = Feature-specific components
- Components are organized by the feature they serve, not by type

### 3. Services Separation
- **services/** = Cross-feature, reusable services (AI, haptics, storage)
- **features/*/services/** = Feature-specific business logic
- InstantDB queries live in feature hooks, not in services

### 4. Hooks Organization
- **hooks/** = Global, shared hooks (useTheme, useOffline, useKeyboard)
- **features/*/hooks/** = Feature-specific hooks (useChat, useProfile, etc.)

### 5. Store Management (Zustand)
- **store/ui.ts** = Sidebar open/close, modal state, bottom sheet state
- **store/preferences.ts** = Theme, language (synced with InstantDB)
- ❌ Do NOT store messages, conversations, documents — those are in InstantDB

### 6. Type Safety
- **types/** = Shared types
- **features/*/types.ts** = Feature-specific models
- Everything is typed; no `any` unless absolutely necessary

### 7. i18n Cleanup
- Remove duplicate locales: use **src/i18n/locales/** as primary
- Delete **src/i18n/en.ts**, **ru.ts**, **uz.ts** (root level)
- Keep **src/i18n/index.ts** as the entry point with t() function

### 8. Utilities
- **lib/** = Low-level utilities (text, time, validation, db operations)
- **utils/** = High-level formatting helpers (colors, error handling, logging)

---

## Migration Steps

### Phase 1: Cleanup (30 min)
1. Delete duplicate i18n files (src/i18n/en.ts, ru.ts, uz.ts)
2. Move lib/db.ts → src/lib/db.ts
3. Update all imports in affected files

### Phase 2: Create Folder Structure (15 min)
1. Create `src/features/` with subdirectories
2. Create `src/animations/`, `src/utils/`, `src/screens/`
3. Update `tsconfig.json` with path aliases

### Phase 3: Refactor Services → Features (45 min)
1. Move src/services/chat.ts → src/features/chat/services/
2. Move relevant hooks to features/
3. Update imports

### Phase 4: Refactor Components (60 min)
1. Reorganize components by feature
2. Create index.ts barrel exports in each category
3. Update all imports

### Phase 5: Create Missing Utilities (30 min)
1. Create src/utils/ with color, formatting, error utilities
2. Create src/animations/ with shared Reanimated utilities
3. Export from src/utils/index.ts and src/animations/index.ts

### Phase 6: Path Aliases (15 min)
1. Add path aliases to tsconfig.json:
   ```json
   {
     "compilerOptions": {
       "paths": {
         "@components/*": ["src/components/*"],
         "@features/*": ["src/features/*"],
         "@hooks/*": ["src/hooks/*"],
         "@lib/*": ["src/lib/*"],
         "@services/*": ["src/services/*"],
         "@store/*": ["src/store/*"],
         "@types/*": ["src/types/*"],
         "@utils/*": ["src/utils/*"],
         "@animations/*": ["src/animations/*"],
         "@i18n": ["src/i18n"],
         "@constants/*": ["src/constants/*"],
         "@config/*": ["src/config/*"]
       }
     }
   }
   ```

2. Update metro.config.js to support aliases:
   ```js
   const { getDefaultConfig } = require('expo/metro-config');
   
   const config = getDefaultConfig(__dirname);
   config.resolver.extraNodeModules = new Proxy({}, {
     get: (target, name) => path.join(__dirname, `node_modules/${name}`),
   });
   
   return config;
   ```

### Phase 7: Validation
1. Run `npx tsc --noEmit` (no errors)
2. Run `npm run lint` (no errors)
3. Run `npx expo-doctor` (no warnings)
4. Run `npx expo start -c` (test in emulator/device)

---

## Benefits

✅ **Scalability** — Adding new features is straightforward  
✅ **Maintainability** — Clear boundaries and organization  
✅ **Testability** — Feature modules can be tested independently  
✅ **Performance** — Easier tree-shaking with proper barrel exports  
✅ **Onboarding** — New developers understand structure immediately  
✅ **Refactoring** — Safe to move code between features  

---

## Immediate Action Items

1. ✋ **Stop** adding code to the root src/components/
2. ✋ **Stop** adding hooks to src/hooks/ unless they're truly global
3. ✋ **Stop** scattering services; consolidate by feature
4. ✅ **Start** using features/ for new business logic
5. ✅ **Start** organizing components by the feature they serve

---

## Next Steps

Ready to implement? I can:

1. **Create the folder structure** (no code changes)
2. **Move files** to their new locations (with import updates)
3. **Add path aliases** to tsconfig.json and metro.config.js
4. **Clean up** duplicate files (i18n, db.ts location)
5. **Validate** everything compiles and runs

Let me know if you want me to proceed. 🚀
