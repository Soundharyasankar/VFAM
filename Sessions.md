# Sessions Module — Developer Guide

This document explains how the **Sessions** feature in the mobile app is built and how its pieces fit together so a new developer can work on it confidently.

---
## 1) Purpose & Scope
- Present upcoming and past live learning sessions, let users preview details, join live, or ask questions ahead of time.
- Persist sessions and their Q&A in Supabase (`sessions`, `sessions_questions` tables).
- Provide live/placeholder video and “Ask Now” experiences inside the same navigation flow.

---
## 2) Related File & Folder Map
```
src/
├─ screens/
│  └─ Sessions/
│     ├─ SessionsScreen.tsx          # Stack wrapper + SessionsHome list UI
│     ├─ SessionsScreen.styles.ts    # Legacy styles (not referenced by current screen)
│     ├─ SessionDetailsScreen.tsx    # Detail view for a single session
│     ├─ LiveSessionScreen.tsx       # Placeholder live session surface
│     ├─ AskNowScreen.tsx            # Session Q&A (Supabase-backed)
│     └─ Sessions.tsx                # Empty placeholder (no exports)
├─ navigation/
│  ├─ SessionsTabNavigator.tsx       # Bottom-tab shell; hosts Sessions stack
│  └─ TabNavigatorSessions.tsx       # Empty placeholder (unused)
├─ hooks/
│  └─ Sessions/useSessions.ts        # Supabase fetch/normalize sessions
├─ types/
│  ├─ sessions.ts                    # Session model + stack params
│  └─ index.ts                       # Re-exports sessions types
├─ components/
│  ├─ Sessions/SessionCard.tsx       # Card used in session lists
│  ├─ SessionCard.tsx                # Duplicate of above (unused copy)
│  ├─ SessionBanner.tsx              # Promo banner (not mounted in current screens)
│  ├─ AskQuestionModal.tsx           # Enroll/ask modal invoked from list
│  ├─ QuestionInput.tsx              # Text area + submit for questions
│  ├─ QuestionItem.tsx               # Single question row with like action
│  └─ QuestionList.tsx               # FlatList wrapper + empty/loading states
├─ services/
│  └─ supabaseClient.ts              # Supabase client + logging helper
├─ api/
│  └─ index.ts                       # Shared Supabase helpers; re-exports logger
└─ App.tsx                           # Root navigator; registers Sessions + AskNow
```

---
## 3) Screen & Navigator Responsibilities
| Screen / Navigator | Path | Purpose | Navigates to / receives from | Key dependencies |
| --- | --- | --- | --- | --- |
| `SessionsTabNavigator` | `src/navigation/SessionsTabNavigator.tsx` | Hosts bottom tabs; defaults to Sessions tab. | Shows `SessionsScreen` (sessions tab) or `SavedNotesNavigator` (notes tab). | `BottomTabBar`, React state. |
| `SessionsScreen` (stack) | `src/screens/Sessions/SessionsScreen.tsx` | Declares a stack (`SessionsHome`, `SessionDetails`, `LiveSession`) with header hidden. | Downstream: `SessionDetails`, `LiveSession`, `AskNow` (via navigation props). | `@react-navigation/native-stack`, `SessionCard`, `AskQuestionModal`, `useSessions`. |
| `SessionsHome` (component inside `SessionsScreen`) | same file | Fetches sessions, derives status (ENROLL/JOIN/ENDED), renders upcoming/past lists, opens Ask modal or Live. | Navigates to `LiveSession` and `AskNow`. | `useSessions`, `FlatList`, modal. |
| `SessionDetailsScreen` | `src/screens/Sessions/SessionDetailsScreen.tsx` | Shows selected session info and CTA to join live. | Navigates to `LiveSession`. Receives `session` param. | Stack props typed by `SessionsStackParamList`. |
| `LiveSessionScreen` | `src/screens/Sessions/LiveSessionScreen.tsx` | Placeholder live video surface with Back CTA. | Returns via `navigation.goBack()`. Receives `session`. | Tailwind-style classNames, safe area. |
| `AskNowScreen` | `src/screens/Sessions/AskNowScreen.tsx` | Supabase-backed Q&A for a session; list + compose + likes. | Receives `session_id` / `question_id` / `question` / `startTime` params. | Supabase, `QuestionInput`, `QuestionList`, `QuestionItem`. |
| `VideoCallScreen` | `src/screens/VideoCallScreen.tsx` | WebRTC camera/mic demo; reachable from root stack `VideoCall`. | Back to previous screen. | `react-native-webrtc`. |
| Root Stack | `App.tsx` | Registers `SessionsHome` (tab shell), `VideoCall`, `AskNow`. Loads icon font and logs Supabase config on start. | Entry point of app. | `NavigationContainer`, `SafeAreaProvider`. |

Notes: `src/screens/Sessions/Sessions.tsx` and `src/navigation/TabNavigatorSessions.tsx` are empty placeholders; safe to ignore until implemented. The duplicate `src/components/SessionCard.tsx` mirrors `components/Sessions/SessionCard.tsx`—only the latter is imported by screens.  

---
## 4) Navigation & Routing Flow
- **Root (`App.tsx`)**: `NavigationContainer` → `NativeStack` with routes `SessionsHome` (renders `SessionsTabNavigator`), `VideoCall`, `AskNow`.
- **Bottom tab shell**: `SessionsTabNavigator` holds local state `activeTab`. `session` tab shows `SessionsScreen`; `notes` tab loads `SavedNotesNavigator` (outside this module).
- **Sessions stack**: Declared in `SessionsScreen.tsx` with `headerShown: false`. Routes:
  - `SessionsHome`: the list UI (component inside same file).
  - `SessionDetails`: pushed from cards (currently not used directly in UI but wired).
  - `LiveSession`: opened from card CTA or details CTA.
- **Ask Now modal route**: `SessionsHome` opens `AskNow` via `navigation.navigate("AskNow", { session_id, question, upvote_count, startTime })`. Root stack handles the screen; back button uses `navigation.goBack()`.
- **Params typing**: `SessionsStackParamList` in `src/types/sessions.ts` defines all params; reused across screens via `NativeStackScreenProps`/`RouteProp`/`useNavigation`.

---
## 5) Data, State & API Flow
- **Fetching sessions** (`useSessions`):
  - On mount, calls `supabase.from("sessions").select("*").order("created_at", { ascending: false })`.
  - Normalizes DB rows to `Session` shape (id, title, instructor_name → instructor, subject, session_date, start_time, duration, status/mode, thumbnail, enrolled_count).
  - Exposes `{ sessions, loading }` state.
- **Session status derivation** (`SessionsHome`):
  - Parses date/startTime combos to build `startDateTime` + `endDateTime` (duration hours; string or number).
  - Status rules: missing times → `ENROLL`; before start → `ENROLL`; after end → `ENDED`; otherwise `JOIN` (live).
  - Derived collections: `upcomingSessions` (ENROLL/JOIN), `previousSessions` (ENDED).
- **Q&A data** (`AskNowScreen`):
  - Uses `session_id` (or fallback ids) from route params.
  - `fetchQuestions` reads `sessions_questions` filtered by `session_id`, ordered by `upvote_count`. Normalizes fields and sorts desc.
  - `handleSubmit` validates text + session_id, inserts into `sessions_questions`, prepends sorted list, shows alerts on failure/success.
  - Local `liked` map mutates `upvote_count` optimistically in UI (no Supabase update).
- **State holders**: Extensive `useState` for text, loading flags, modal visibility, timers (status refresh every second in SessionCard & SessionsHome).
- **Context/Hooks**: No global context; all state is screen-local except `useSessions` hook.

---
## 6) Components (props, behavior, reuse)
| Component | Path | Props | Behavior / Notes | Reuse tips |
| --- | --- | --- | --- | --- |
| `SessionCard` | `src/components/Sessions/SessionCard.tsx` | `session`, `onPress`, `onEnroll`, `onJoin`, `isPastSession?` | Renders thumbnail, title, date/time; computes status (UPCOMING/LIVE/ENDED). CTA text changes: "Ask Questions" → calls `onEnroll`; "Join Now" → `onJoin`; "Session Ended" disabled. Updates status every second. | Use for any session list; pass `isPastSession` to force ENDED state. |
| `AskQuestionModal` | `src/components/AskQuestionModal.tsx` | `visible`, `onClose`, `onConfirm` | Animated modal explaining session timing; auto-transitions to preview after 1h, triggers `onConfirm`. | Reusable for “pre-session prompt” flows; adjust schedule helpers for real data. |
| `QuestionInput` | `src/components/QuestionInput.tsx` | `questionText`, `onChangeText`, `onSubmit`, `loading`, `disabled` | Multiline input with submit button + loader/disabled states. | Generic compose widget; swap placeholder/labels as needed. |
| `QuestionItem` | `src/components/QuestionItem.tsx` | `question`, `liked`, `onLike` | Shows author placeholder, relative time, upvote count with like toggle. | Plug into any FlatList of questions/comments; extend to persist likes. |
| `QuestionList` | `src/components/QuestionList.tsx` | `questions`, `loading`, `refreshing`, `onRefresh`, `renderItem` | FlatList wrapper providing pull-to-refresh, loading and empty states. | Feed with any `QuestionType[]`; customize `renderItem` for different row layouts. |
| `SessionBanner` | `src/components/SessionBanner.tsx` | `onPress` | Gradient CTA to “Explore Sessions”. Not currently mounted. | Place at top of home screen for marketing hero. |

---
## 7) Screens — Logic & Interactions
**SessionsHome (`SessionsScreen.tsx`)**
- Renders two horizontally scrolling `FlatList`s (upcoming, previous).
- Card press handlers:
  - Card press → `openAskNow(session)` navigates to Ask Now with session context.
  - CTA in card → `handleAskQuestions` opens `AskQuestionModal`; confirm navigates to Ask Now.
  - Join CTA → `handleJoin` navigates to `LiveSession` with `session` param.
- Maintains live clock to recalc statuses every second; cleans interval on unmount.

**SessionDetailsScreen**
- Simple detail view with back button, metadata, description copy, and “Join Live Session” button → `LiveSession` with same session payload.

**LiveSessionScreen**
- Placeholder video surface; no real media yet. Back CTA returns to previous screen. ClassName styling implies NativeWind/Tailwind usage.

**AskNowScreen**
- Header shows session question text + formatted start time (Intl formatting fallback).
- `QuestionInput` captures text; submit triggers Supabase insert with validation and optimistic list update.
- List supports pull-to-refresh (`refreshing` + `onRefresh`), like toggles (local only), and loading/empty states.
- Back button only appears if navigation stack can go back.

**VideoCallScreen** (ancillary to sessions)
- Demonstrates `react-native-webrtc` stream; toggles mic/camera by enabling/disabling tracks; “Leave” goes back.

---
## 8) Data Models & Types
- `Session` interface (`src/types/sessions.ts`): id, title, instructor, subject?, date, startTime?, duration (number|text), status?, mode?, imageUrl?, enrolledCount?.
- `SessionsStackParamList`: typed params for `SessionsHome`, `SessionDetails`, `LiveSession`, `VideoCall`, `AskNow`. Shared across screens via `NativeStackScreenProps`/`RouteProp`/`NavigationProp`.
- `QuestionType` (`QuestionItem.tsx`): id, session_id, question, upvote_count, created_at.

---
## 9) Backend / API Integration
- **Supabase client** (`services/supabaseClient.ts`): `createClient(SUPABASE_URL, SUPABASE_KEY)`; relies on env vars; `logSupabaseConnection` logs whether keys are set (called in `App.tsx` and `AskNowScreen`).
- **Sessions query**: table `sessions` must expose at least `id`, `title`, `instructor_name`, `session_date`, `start_time`, `duration`, `status`, `tumbnail_url`, `enrolled_count`, `created_at`.
- **Questions query**: table `sessions_questions` queried by `session_id`; fields used: `id`, `session_id`, `question`, `upvote_count`, `created_at`.
- **Write path**: `AskNowScreen` inserts new question with `{ session_id, question, upvote_count: 0 }`; expects RLS to allow insert for current user/anon depending on policy.
- **No network caching**; all fetches are on-mount or manual refresh; errors logged to console and optionally alerted to user.

---
## 10) Packages & Where They’re Used
- `@react-navigation/native`, `@react-navigation/native-stack`: All screen navigation (`App.tsx`, Sessions stack, AskNow navigation).
- `react-native-safe-area-context`: Safe area wrappers (`SessionsScreen`, `LiveSessionScreen`, `App.tsx`).
- `@supabase/supabase-js`: Data fetch/insert (`useSessions`, `AskNowScreen`). Needs `react-native-url-polyfill` shim (imported in `supabaseClient` and `App.tsx`).
- `react-native-vector-icons/MaterialCommunityIcons` & `MaterialIcons`: Icons in Session cards and question list; font is loaded on app start in `App.tsx`.
- `react-native-linear-gradient`: Gradient background in `SessionBanner`.
- `react-native-webrtc`: Video preview in `VideoCallScreen` (sessions live-call placeholder).
- `nativewind`: Used via `className` strings in `LiveSessionScreen` (Tailwind style runtime).
- Core RN libs (`FlatList`, `Animated`, etc.) drive UI/state.

---
## 11) Navigation & Event Flow Summary (at a glance)
1. App starts → root stack shows `SessionsTabNavigator` (Sessions tab active).
2. `SessionsHome` mounts → `useSessions` fetches data from Supabase → cards render.
3. User actions:
   - Tap card → opens Ask Now screen for that session.
   - Tap CTA “Ask Questions” → modal → confirm → Ask Now.
   - Tap CTA “Join Now” → `LiveSessionScreen` (live placeholder).
   - Tap “Join Live Session” on details → `LiveSessionScreen`.
4. In Ask Now:
   - Type + Submit → validation → Supabase insert → optimistic list update + alert.
   - Pull-to-refresh → re-fetch from Supabase.
   - Like icon → local upvote toggle (UI only).
5. Back navigation handled via stack (`goBack`) in Ask Now / Live / Details.

---
## 12) Setup & Configuration Notes
- Env vars required (Metro/env): `SUPABASE_URL`, `SUPABASE_KEY`. Without them, Supabase calls will fail; logs show “Not set” at startup.
- Ensure Supabase tables `sessions` and `sessions_questions` exist with matching columns; adjust mapping in `useSessions` and `AskNowScreen` if schema changes.
- Vector icons: `MaterialCommunityIcons.loadFont()` is awaited in `App.tsx` to prevent missing glyphs; keep this during app init.
- If enabling real video, replace LiveSession placeholder with actual meeting SDK or reuse `VideoCallScreen` with navigation route `VideoCall` (param `sessionId` available in stack types).
- Styles: `SessionsScreen.styles.ts` is currently unused; either delete or wire it before editing to avoid confusion.
- Duplicate files: prefer `src/components/Sessions/SessionCard.tsx`; the root-level `SessionCard.tsx` is redundant unless referenced elsewhere.

---
## 13) Running Locally (quick reminder)
- Install deps: `npm install`
- Start Metro: `npm start`
- Run Android: `npm run android`; iOS: `npm run ios` (macOS only)
- Provide `.env` (or equivalent) with Supabase keys before using Sessions/Ask Now flows.

---
## 14) Extension Ideas / TODOs
- Wire `SessionDetailsScreen` navigation from cards (currently not invoked).
- Persist likes/upvotes in Supabase instead of local-only toggles.
- Remove placeholder files (`Sessions.tsx`, `TabNavigatorSessions.tsx`) or implement them to avoid confusion.
- Replace LiveSession placeholder with real streaming/meeting integration and sync with `VideoCallScreen` route.
