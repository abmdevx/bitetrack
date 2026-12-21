<p align="center">
  <img src="assets/images/logo/bitetrack-mark.svg" alt="BiteTrack logo" width="150" />
</p>

<h1 align="center">BiteTrack</h1>

<p align="center">
  A calm, good-looking meal diary for your phone — log what you eat, see your day at a glance, and keep a streak going.
</p>

<p align="center">
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white" />
  <img alt="React Native 0.88" src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black" />
  <img alt="TypeScript 6.0" src="https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white" />
  <img alt="Expo Router 58" src="https://img.shields.io/badge/Expo%20Router-58-4D6A52" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Backend%20%26%20Database-3FCF8E?logo=supabase&logoColor=white" />
  <img alt="Status" src="https://img.shields.io/badge/status-in%20development-E48A4B" />
</p>

---

## ✨ Overview

**BiteTrack** is a mobile meal tracker built with **React Native, Expo and TypeScript**. It has a warm cream, sage green and soft orange look, and is designed to feel calm and quick to use.

The app uses **Supabase for email/password authentication and meal data**. Expo Router guards keep signed-out and signed-in routes separate, and React Context keeps the UI connected to the live auth and meal state.

## 🍽️ Features

- **Home dashboard** — "Today's table" showing breakfast, lunch and dinner at a glance, quick stats, and your most recent meals
- **Meal diary** — meals grouped by day, with search, category filter chips and delete-with-confirmation
- **Add / edit meals** — name, category (Breakfast, Lunch, Dinner, Snack), date, time, photo (camera or library) and optional notes
- **Meal reminders** — optional one-time local notifications for future meals, with tap-through to meal details
- **Meal details** — hero photo, full meal information, edit and delete
- **Profile & stats** — editable display name, meals per category, days tracked and tracking streak
- **Appearance** — System, Light and Dark themes, with System selected by default
- **Authentication** — sign up, email confirmation support, sign in, persisted sessions and sign out
- **Supabase integration** — user-specific meal records, loading and error states with retry, and live sign-in/sign-out route protection
- **Connectivity feedback** — an app-wide offline banner, plus a clear message when signing in without internet
- **Polish** — loading skeletons, empty states, confirmation dialogs, toasts and bottom-sheet pickers

> **Meal photos:** photos are uploaded to the private Supabase `meal-images` bucket. The meal record stores only the storage path; the app generates temporary signed URLs to display images.
>
> **Offline behavior:** BiteTrack does not currently cache meals locally or queue meal changes for later sync. Loading, adding, editing and deleting meals require an internet connection.

## 🧰 Tech Stack

| Area | Tools |
| --- | --- |
| Framework | React Native 0.88, React 19.3, Expo SDK 58 |
| Language | TypeScript 6.0 |
| Navigation | Expo Router 58 (file-based routing, bottom tabs, modal route, protected routes) |
| State | React Context API (`AuthContext`, `MealContext`, `NetworkStatusContext`, `ThemeContext`, `ToastContext`) |
| Backend | Supabase Auth, Postgres and Storage |
| Media | `expo-image`, `expo-image-picker`, `expo-file-system` |
| Notifications | `expo-notifications` for device-local meal reminders |
| Connectivity | `expo-network` for internet reachability status |
| UI | `@expo/vector-icons`, `react-native-keyboard-controller`, `react-native-reanimated`, `react-native-gesture-handler`, `react-native-safe-area-context` |
| Local preferences | `expo-sqlite` localStorage on phones, the browser's `localStorage` on web |
| Tooling | ESLint 9, `eslint-config-expo` 58, React Compiler and typed routes |

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS) and npm
- A [Supabase](https://supabase.com/) project
- The **Expo Go** app on your phone, *or* an Android emulator / iOS simulator

### Install and run

```bash
# 1. Install dependencies
npm install

# 2. Create a local environment file
cp .env.example .env.local        # Windows Command Prompt: copy .env.example .env.local

# 3. Start the dev server
npx expo start
```

### Configure Supabase

1. Create a project on [supabase.com](https://supabase.com/).
2. Open **SQL Editor**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and run it (see [Database setup](#-database-setup)).
3. Copy the project URL and **publishable** key (Dashboard → **Connect**) into `.env.local`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxxxxxxxxxx
```

Use the project's **publishable** key only. Never put a Supabase secret or `service_role` key in a public Expo app.

4. During development you can turn off **Authentication → Sign In / Providers → Email → Confirm email** so new accounts can sign in immediately. Turn it back on before releasing the app. The sign-up screen already handles both settings.

Then choose how to open the app:

- 📱 **Phone** — scan the QR code with Expo Go (phone and computer on the same Wi-Fi)
- 🌐 **Browser** — press `w`
- 🤖 **Android emulator** — press `a`
- 🍎 **iOS simulator** — press `i` (macOS only)

If the app looks stale after changing `app.json`, an asset or `.env.local`, restart with a cleared cache:

```bash
npx expo start -c
```

### Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Start the Expo dev server |
| `npm run android` | Start and open on Android |
| `npm run ios` | Start and open on iOS |
| `npm run web` | Start and open in the browser |
| `npm run lint` | Lint the project |

> **Note:** the BiteTrack home-screen icon and splash screen only show up in a real build (`npx expo run:android`, `npx expo run:ios` or an EAS build). Expo Go always shows its own icon.

> **Meal reminders:** reminders are stored and scheduled on the current iOS or Android device; they are not synced between devices and are canceled when signing out. The configured BiteTrack notification logo requires a native build. Reminders are not available on web.

## 🗄️ Database setup

[`supabase/schema.sql`](supabase/schema.sql) creates everything the app needs in one run:

| Object | Purpose |
| --- | --- |
| `profiles` table | One row per user with a `display_name`, created automatically by a trigger on sign-up |
| `meals` table | `id`, `user_id` (defaults to the signed-in user), `name`, `type`, `eaten_on`, `eaten_at`, `notes`, `image_path`, `created_at`, `updated_at` |
| Row Level Security | Each user can only read and change their own profile, meals and photos |
| Grants | Only the `authenticated` role can use the tables. Nothing is exposed to anonymous visitors |
| Triggers | Create a profile on sign-up, and keep `meals.updated_at` fresh |
| `meal-images` bucket | Private storage for meal photos, with files kept in a folder named after the user's id |

## 🗂️ Project Structure

Application code lives in `src/`. The `@/` import alias points to `src/`, so `@/components` means `src/components`.

```text
BiteTrack/
├── src/
│   ├── app/                    # Expo Router: routes only (thin files that re-export a screen)
│   │   ├── _layout.tsx         #   Providers, route guard and root Stack
│   │   ├── (auth)/             #   Sign-in and sign-up routes
│   │   ├── (tabs)/             #   Bottom tabs: _layout, index, diary, profile
│   │   ├── meal/[id].tsx       #   Meal details route
│   │   └── meal-form.tsx       #   Add / edit meal route (modal)
│   ├── screens/                # The actual screen UI, grouped by feature
│   │   ├── auth/               #   SignInScreen, SignUpScreen
│   │   ├── home/               #   HomeScreen
│   │   ├── diary/              #   DiaryScreen
│   │   ├── profile/            #   ProfileScreen
│   │   └── meals/              #   MealDetailScreen, MealFormScreen
│   ├── components/             # Reusable UI (import everything from "@/components")
│   │   ├── auth/               #   AuthLayout, AuthFooterLink
│   │   ├── common/             #   BottomSheet, ConfirmDialog
│   │   ├── home/               #   TodayTable
│   │   ├── navigation/         #   TabBarIcon
│   │   ├── skeletons/          #   Loading placeholders
│   │   └── index.ts            #   Barrel file
│   ├── contexts/               # AuthContext, MealContext, NetworkStatusContext, ThemeContext, ToastContext
│   ├── hooks/                  # Feature hooks, including useTheme and useThemedStyles
│   ├── config/                 # Theme, meal categories, Supabase client and storage setup
│   ├── services/               # authService, mealService, mealReminderService and Supabase error mapping
│   ├── types/                  # TypeScript types
│   └── utils/                  # ApiError, ApiResponse, asyncHandler, validation, date, meal and user helpers
├── supabase/schema.sql         # Database schema, security rules and storage bucket
├── assets/images/              # App icons, splash, favicons
├── assets/images/logo/         # Editable logo sources (SVG) and lockup
├── app.json                    # Expo configuration
└── .env.example                # Environment variable template
```

> **Why `src/app` has such small files:** Expo Router turns every file inside `src/app` into a route, so the folder is kept for navigation only. Each route file is one line that re-exports a screen from `src/screens`, which keeps the structure close to a classic `screens/` + `components/` layout.

## 🎨 Design System

All design tokens live in [`src/config/theme.ts`](src/config/theme.ts), with coordinated light and dark palettes. In Profile, choose **System**, **Light**, or **Dark**; System follows the device appearance and is the default. The selection is persisted locally on the device. Shared components and screens read runtime tokens through `useTheme()` so surfaces, text, controls, navigation, and status bar follow the selected appearance. Headlines and big numbers use a serif display font; body text uses the system font.

| Role | Colour |
| --- | --- |
| Cream (background) | `#F6F0E4` |
| Surface (cards) | `#FFFCF6` |
| Ink (text) | `#26302A` |
| Sage (primary) | `#4D6A52` |
| Sage deep | `#34493A` |
| Orange (accent) | `#E48A4B` |

## 🕰️ Logo

The BiteTrack mark is a **plate that doubles as a clock**: the fork is the hour hand, the spoon is the minute hand, and the three orange dots mark breakfast, lunch and dinner. Source files live in [`assets/images/logo/`](assets/images/logo) — the full icon, a square variant, the mark on its own, and a horizontal lockup.

## 🔌 Data and Authentication

`AuthContext` owns the Supabase session and keeps it synced with auth changes. `MealProvider` loads only the signed-in user's meals and clears the in-memory list on sign-out.

The UI uses hooks instead of talking to Supabase directly:

- `useAuth()` provides session, user, loading state and auth actions.
- `useMeals()` provides meals, loading/error state, refresh and meal mutations.
- `useNetworkStatus()` exposes the shared internet reachability state used by the app-wide offline banner and sign-in feedback.
- `src/services/authService.ts` and `src/services/mealService.ts` own every Supabase call.

Route protection uses Expo Router's `Stack.Protected` in `src/app/_layout.tsx`: signed-out users can only reach the `(auth)` screens, and signed-in users can only reach the app. The splash screen stays visible until the saved session has been checked.

### Offline behavior

`NetworkStatusProvider` uses `expo-network` to monitor internet reachability. When the device is offline, the root layout shows a banner on every screen. Sign-in also checks connectivity before submitting credentials; other requests show their normal network error if they cannot reach Supabase.

Meal records are fetched from Supabase into app memory and are not persisted locally. If connectivity is lost, already loaded meals may remain visible during the current app session, but they are not available after restarting offline. Meal changes are not queued for later synchronization.

### Error handling

Services never throw. Every function returns an `ApiResponse`, either `{ success: true, data }` or `{ success: false, message }`, so screens can simply check `response.success` and show `response.message`.

- `ApiError` carries a message that is safe to show to users.
- `asyncHandler` wraps a service function and turns anything it throws into a failed response. Unknown errors become a generic message and are logged in development.
- `supabaseErrors.ts` translates Supabase auth and database error codes into plain-language messages.

## 🗺️ Roadmap

- Release checklist: turn on email confirmation and set the confirm-link redirect, then make a production build with EAS
- Automated tests for the services and utilities
- Calorie / nutrition tracking
- Daily reminders for each meal
- Weekly insights and charts
- Dark mode