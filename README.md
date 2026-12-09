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
  <img alt="Status" src="https://img.shields.io/badge/status-UI%20phase-E48A4B" />
</p>

---

## ✨ Overview

**BiteTrack** is a mobile meal tracker built with **React Native, Expo and TypeScript**. It has a warm cream, sage green and soft orange look, and is designed to feel calm and quick to use.

Everything currently runs on **local mock data and React Context** — there is no backend yet. The data layer is isolated in a single place, so plugging in a real database (e.g. Supabase) later won't require touching the screens.

## 🍽️ Features

- **Home dashboard** — "Today's table" showing breakfast, lunch and dinner at a glance, quick stats, and your most recent meals
- **Meal diary** — meals grouped by day, with search, category filter chips and delete-with-confirmation
- **Add / edit meals** — name, category (Breakfast, Lunch, Dinner, Snack), date, time, photo (camera or library) and optional notes
- **Meal details** — hero photo, full meal information, edit and delete
- **Profile & stats** — editable display name, meals per category, days tracked, tracking streak, and options to clear all meals or restore the sample data
- **Polish** — loading skeletons, empty states, confirmation dialogs, toasts, haptics and bottom-sheet pickers

## 🧰 Tech Stack

| Area | Tools |
| --- | --- |
| Framework | React Native 0.88, React 19.3, Expo SDK 58 |
| Language | TypeScript 6.0 |
| Navigation | Expo Router 58 (file-based routing, bottom tabs, modal route) |
| State | React Context API (`MealContext`, `ToastContext`) |
| Media | `expo-image`, `expo-image-picker` |
| UI | `@expo/vector-icons`, `react-native-reanimated`, `react-native-gesture-handler`, `react-native-safe-area-context` |
| Tooling | ESLint 9, `eslint-config-expo` 58, React Compiler and typed routes enabled |

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS) and npm
- The **Expo Go** app on your phone, *or* an Android emulator / iOS simulator

### Install and run

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npx expo start
```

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

```text
app/
├── _layout.tsx            # Providers + root Stack
├── (tabs)/
│   ├── _layout.tsx        # Bottom tab bar
│   ├── index.tsx          # Home dashboard
│   ├── diary.tsx          # Meal diary
│   └── profile.tsx        # Profile & stats
├── meal/[id].tsx          # Meal details
└── meal-form.tsx          # Add / edit meal (modal)

components/                # Reusable UI (Card, Header, MealItem, pickers, sheets…)
constants/                 # Theme tokens and meal category metadata
context/                   # MealContext and ToastContext
data/mockMeals.ts          # Local mock data
hooks/  types/  utils/
assets/images/             # App icons, splash, favicons
assets/images/logo/        # Editable logo sources (SVG) and lockup
```

## 🎨 Design System

All design tokens live in [`constants/theme.ts`](constants/theme.ts): a warm cream surface palette, sage green as the primary colour, and orange used sparingly as an accent. Headlines and big numbers use a serif display font; body text uses the system font.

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

## 🔌 Preparing for a Backend (Supabase)

`MealContext` is the **only** place that owns meal data. To connect a real backend:

1. Replace `fetchMockMeals` with a real query.
2. Replace the bodies of `addMeal`, `updateMeal` and `deleteMeal` with real mutations.
3. Leave the screens as they are — they only talk to the context.

## 🗺️ Roadmap

- Supabase integration (auth + meals + image storage)
- Calorie / nutrition tracking
- Daily reminders for each meal
- Weekly insights and charts
- Dark mode