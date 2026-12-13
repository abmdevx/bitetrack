 <p align="center">
  <img src="assets/images/logo/bitetrack-icon.svg" alt="BiteTrack logo" width="120" />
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
- **Meal details** — hero photo, full meal information, edit and delete
- **Profile & stats** — editable display name, meals per category, days tracked and tracking streak
- **Authentication** — sign up, email confirmation support, sign in, persisted sessions and sign out
- **Supabase integration** — user-specific meal records, loading and error states, and live sign-in/sign-out route protection
- **Polish** — loading skeletons, empty states, confirmation dialogs, toasts, haptics and bottom-sheet pickers

> **Photo storage status:** meal photos can be selected and previewed locally, but the image URI is not persisted to Supabase yet.

## 🧰 Tech Stack

| Area | Tools |
| --- | --- |
| Framework | React Native 0.88, React 19.3, Expo SDK 58 |
| Language | TypeScript 6.0 |
| Navigation | Expo Router 58 (file-based routing, bottom tabs, modal route) |
| State | React Context API (`AuthContext`, `MealContext`, `ToastContext`) |
| Backend | Supabase Auth and Supabase Postgres |
| Media | `expo-image`, `expo-image-picker` |
| UI | `@expo/vector-icons`, `react-native-reanimated`, `react-native-gesture-handler`, `react-native-safe-area-context` |
| Storage | Expo SQLite-backed web/local storage for auth sessions |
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
cp .env.example .env.local

# 3. Start the dev server
npx expo start
```

### Configure Supabase

Copy `.env.example` to `.env.local`, then set:

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxxxxxxxxxx
```

Use the project's **publishable** key only. Never put a Supabase secret or `service_role` key in a public Expo app.

The app expects a `meals` table with these columns:

| Column | Type |
| --- | --- |
| `id` | `uuid` |
| `user_id` | `uuid` |
| `name` | `text` |
| `type` | `text` |
| `eaten_on` | `date` |
| `eaten_at` | `time` |
| `notes` | `text`, nullable |

Enable Row Level Security and allow authenticated users to select, insert, update and delete only their own rows. The app also supports the Supabase email confirmation setting and reads the user's display name from the auth `display_name` metadata field.

Then choose how to open the app:

- 📱 **Phone** — scan the QR code with Expo Go (phone and computer on the same Wi-Fi)
- 🌐 **Browser** — press `w`
- 🤖 **Android emulator** — press `a`
- 🍎 **iOS simulator** — press `i` (macOS only)

If the app looks stale after changing `app.json` or any asset, restart with a cleared cache:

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

## 🗂️ Project Structure

Application code lives in `src/`. The `@/` import alias points to `src/`, so `@/components` means `src/components`.

```text
BiteTrack/
├── src/
│   ├── app/                    # Expo Router: routes only (thin files that re-export a screen)
│   │   ├── _layout.tsx         #   Providers + root Stack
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
│   │   ├── common/             #   BottomSheet, ConfirmDialog
│   │   ├── home/               #   TodayTable
│   │   ├── navigation/         #   TabBarIcon
│   │   ├── skeletons/          #   Loading placeholders
│   │   └── index.ts            #   Barrel file
│   ├── contexts/               # AuthContext, MealContext, ToastContext
│   ├── hooks/                  # Auth and meal hooks, navigation helpers
│   ├── config/                 # Theme, meal categories, Supabase and storage setup
│   ├── services/               # Supabase auth and meal services
│   ├── types/                  # TypeScript types
│   └── utils/                  # API responses, validation, date and meal helpers
├── assets/images/              # App icons, splash, favicons
├── assets/images/logo/         # Editable logo sources (SVG) and lockup
├── app.json                    # Expo configuration
└── .env.example                # Environment variable template
```

> **Why `src/app` has such small files:** Expo Router turns every file inside `src/app` into a route, so the folder is kept for navigation only. Each route file is one line that re-exports a screen from `src/screens`, which keeps the structure close to a classic `screens/` + `components/` layout.

## 🎨 Design System

All design tokens live in [`src/config/theme.ts`](src/config/theme.ts): a warm cream surface palette, sage green as the primary colour, and orange used sparingly as an accent. Headlines and big numbers use a serif display font; body text uses the system font.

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
- `src/services/authService.ts` and `src/services/mealService.ts` own Supabase calls.

## 🗺️ Roadmap

- Persist meal photos in Supabase Storage
- Calorie / nutrition tracking
- Daily reminders for each meal
- Weekly insights and charts
- Dark mode