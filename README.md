# Expense Tracker

A cross-platform mobile application for personal expense management, built with **React Native**, **Expo**, and **Firebase Firestore**. The app enables users to log, categorise, search, and analyse their spending through an animated dark-themed interface with real-time cloud persistence.

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Prerequisites](#prerequisites)
5. [Installation](#installation)
6. [Firebase Setup](#firebase-setup)
7. [Running the App](#running-the-app)
8. [Project Structure](#project-structure)
9. [Architecture & Design Decisions](#architecture--design-decisions)
10. [Data Model](#data-model)
11. [Design System](#design-system)
12. [Available Scripts](#available-scripts)

---

## Overview

Expense Tracker is a fully functional mobile app that lets users record daily expenses, view them in a searchable and filterable list, edit or delete individual records, and explore spending patterns through an interactive summary dashboard. All data is persisted in Firebase Firestore and synchronised in real time.

The project is written entirely in **TypeScript** with strict mode enabled and follows a clean separation of concerns across screens, reusable components, a global context layer, and a thin service layer for Firestore operations.

---

## Features

### Core Functionality

| Feature | Detail |
|---|---|
| **Add Expense** | Title, amount (PKR ₨), category, date (date-picker), and optional notes |
| **Browse Expenses** | Chronologically sorted list with total spend and expense count in the header |
| **Search** | Real-time text search across expense titles |
| **Category Filter** | Horizontal scrollable filter chips — All, Food, Transport, Utilities, Shopping, Health, Entertainment, Other |
| **Edit Expense** | Full form pre-populated with existing values; accessible via expense card tap |
| **Delete Expense** | Confirmation alert before permanent deletion; available from the edit screen header |
| **Pull-to-Refresh** | Fetches latest Firestore data with a pull gesture |
| **Summary Dashboard** | Donut chart by category, 7-day bar chart, and per-category progress breakdown |

### User Experience

| Feature | Detail |
|---|---|
| **Form Validation** | Required field enforcement, positive-amount checks, inline error messages |
| **Animated List** | Spring-based fade-in animation for each expense card as it enters the viewport |
| **Input Focus Animation** | Animated border colour transition on form field focus/blur |
| **Dark Theme** | Deep dark background (`#0D0D1A`) with an indigo-violet accent (`#7C6FF7`) throughout |
| **Responsive Layout** | Safe-area aware, keyboard-avoiding views, platform-specific padding adjustments |

### Categories

Food · Transport · Utilities · Shopping · Health · Entertainment · Other

Each category has a unique icon (Ionicons), accent colour, and semi-transparent background token used consistently across the app.

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Runtime | React Native | 0.81.5 |
| Framework | Expo SDK | 54 |
| Language | TypeScript | ~5.9 |
| Navigation | Expo Router (file-based) | ~6.0 |
| Backend / Database | Firebase Firestore (Web SDK) | ^11.0 |
| State Management | React Context API + `useReducer` | — |
| Charts | react-native-gifted-charts | ^1.4 |
| Chart Primitives | react-native-svg | 15.12 |
| Animations | react-native-reanimated | ~4.1 |
| Gestures | react-native-gesture-handler | ~2.28 |
| Date Picker | @react-native-community/datetimepicker | 8.4.4 |
| Icons | @expo/vector-icons (Ionicons) | ^15.0 |
| Safe Area | react-native-safe-area-context | ~5.6 |

**Compiler flags enabled:**
- `typedRoutes: true` — fully typed Expo Router navigation (enforces route correctness at compile time)
- `reactCompiler: true` — React 19 compiler optimisations (automatic memoisation)
- `strict: true` — TypeScript strict mode

---

## Prerequisites

Ensure the following are installed before proceeding:

- **Node.js** 18 or later — [nodejs.org](https://nodejs.org)
- **npm** (bundled with Node.js)
- **Expo Go** app on your physical device — [Android](https://play.google.com/store/apps/details?id=host.exp.exponent) / [iOS](https://apps.apple.com/app/expo-go/id982107779)  
  _Or_ an Android emulator / iOS Simulator configured locally
- A **Firebase project** with Firestore enabled (see [Firebase Setup](#firebase-setup))

---

## Installation

```bash
# 1. Clone the repository
git clone <repository-url>
cd expense-tracker

# 2. Install dependencies
npm install
```

---

## Firebase Setup

The app uses Firebase Firestore as its database. Follow these steps to connect your own Firebase project:

### Step 1 — Create a Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** and follow the prompts
3. Once created, click **Add app → Web** (`</>`) and register the app with any nickname

### Step 2 — Copy your config

After registering, Firebase will display a config object. Copy it and paste it into `src/lib/firebaseConfig.ts`, replacing the placeholder values:

```ts
// src/lib/firebaseConfig.ts
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID',
};
```

### Step 3 — Enable Firestore

1. In the Firebase Console, go to **Build → Firestore Database**
2. Click **Create database**
3. Choose **Start in production mode** (you will set rules in the next step)
4. Select a geographic region closest to your users and click **Enable**

### Step 4 — Set security rules

For development, open **Firestore → Rules** and publish the following:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

> **Security note:** The rules above allow open read/write access and are intended for development only. Before deploying to production, replace them with rules that scope access to authenticated users, for example: `allow read, write: if request.auth != null;`

---

## Running the App

```bash
# Start the Expo development server
npx expo start

# Start with a cleared Metro bundler cache (recommended after dependency changes)
npx expo start --clear
```

Once the server is running:

| Target | Action |
|---|---|
| Physical device (Android/iOS) | Scan the QR code in the terminal with the **Expo Go** app |
| Android emulator | Press `a` in the terminal |
| iOS Simulator | Press `i` in the terminal |
| Web browser | Press `w` in the terminal |

---

## Project Structure

```
expense-tracker/
├── src/
│   ├── app/                              # All screens — Expo Router file-based routing
│   │   ├── _layout.tsx                   # Root Stack layout; wraps all screens in ExpensesProvider
│   │   ├── index.tsx                     # Entry point — redirects to /(tabs)/expenses
│   │   ├── (tabs)/                       # Bottom tab navigator group
│   │   │   ├── _layout.tsx               # Tab bar configuration (icons, labels, active tint)
│   │   │   ├── expenses.tsx              # Home screen: expense list, search, category filter
│   │   │   ├── add.tsx                   # Add expense form
│   │   │   └── summary.tsx              # Summary dashboard: pie chart, bar chart, breakdown
│   │   └── expense/
│   │       └── [id].tsx                  # Dynamic modal route: edit or delete a specific expense
│   │
│   ├── components/                       # Stateless, reusable UI components
│   │   ├── ExpenseCard.tsx               # Single expense row: icon, title, amount, date badge
│   │   ├── CategoryBadge.tsx             # Coloured pill displaying a category name and icon
│   │   ├── CategoryPicker.tsx            # Modal bottom sheet for selecting a category
│   │   ├── FormInput.tsx                 # Animated text input with label, icon slot, and error state
│   │   └── EmptyState.tsx               # Illustration + message shown when a list is empty
│   │
│   ├── context/
│   │   └── ExpensesContext.tsx           # Global state: expenses array, loading/error state, CRUD actions
│   │
│   ├── lib/
│   │   ├── firebaseConfig.ts             # Firebase app initialisation (guarded against hot-reload re-init)
│   │   └── expensesService.ts            # Firestore CRUD: addExpense, getExpenses, updateExpense, deleteExpense
│   │
│   ├── types/
│   │   └── expense.ts                    # Expense and Category TypeScript interfaces; CATEGORY_CONFIG map
│   │
│   └── constants/
│       └── theme.ts                      # Design tokens: AppColors, Radius, Shadow, Spacing, Fonts
│
├── assets/                               # App icons, splash screen images, fonts
├── app.json                              # Expo configuration (scheme, plugins, experiments)
├── babel.config.js                       # Babel preset for Expo
├── tsconfig.json                         # TypeScript config (strict, typedRoutes, path aliases)
├── eslint.config.js                      # ESLint flat config via expo preset
└── package.json
```

---

## Architecture & Design Decisions

### State Management — React Context + `useReducer`

Rather than introducing a third-party library (Redux, Zustand, Jotai), the app uses the React built-in `Context API` combined with `useReducer`. This is appropriate for an application of this scope:

- The reducer in `ExpensesContext.tsx` handles all state transitions (`ADD_EXPENSE`, `UPDATE_EXPENSE`, `DELETE_EXPENSE`, `SET_EXPENSES`, etc.) in a predictable, testable way
- All Firestore writes are optimistic — the UI state is updated immediately via `dispatch`, without waiting for a re-fetch, keeping the app feeling instant
- The context is provided at the root layout (`_layout.tsx`) so all screens share the same data without prop drilling

### Navigation — Expo Router (File-Based)

Expo Router maps the file system directly to routes, eliminating manual route registration. The structure used is:

- `(tabs)/` — a group that renders a shared bottom tab bar
- `expense/[id].tsx` — a dynamic segment accessed as a modal (`presentation: 'modal'`), keeping the navigation stack clean for the edit workflow

Typed routes (`typedRoutes: true`) mean that `router.push('/expense/123')` is type-checked at compile time, catching invalid routes before runtime.

### Data Layer — Firestore Service Pattern

All Firestore operations are isolated in `src/lib/expensesService.ts`. Screens and the context never import Firebase directly — they call the service functions. This separation means the data source can be swapped (e.g., to a REST API or local SQLite) without touching any screen code.

### Sorting

Expenses are sorted client-side on every state change using the `sortExpenses` helper in the reducer. The sort key is `date` descending, with `createdAt` as the tiebreaker. This avoids the need for a Firestore composite index on the `expenses` collection.

### Form Handling

Forms use local `useState` for each field rather than a form library. Validation runs on submit and field-change (for already-errored fields), clearing individual error messages as the user corrects them. This pattern is intentionally minimal and straightforward to follow.

---

## Data Model

All expenses are stored as documents in a single top-level Firestore collection named `expenses`.

### Expense Document Schema

```ts
interface Expense {
  id: string;        // Firestore auto-generated document ID
  title: string;     // Short description of the expense (required)
  amount: number;    // Positive decimal value in Pakistani Rupees (PKR)
  category: Category;// One of seven predefined categories (see below)
  date: string;      // ISO 8601 date string — "YYYY-MM-DD"
  notes?: string;    // Optional free-text notes (field omitted when blank)
  createdAt: string; // Full ISO timestamp set at creation time
}

type Category =
  | 'Food'
  | 'Transport'
  | 'Utilities'
  | 'Shopping'
  | 'Health'
  | 'Entertainment'
  | 'Other';
```

> **Note on `undefined` fields:** Firestore rejects documents containing `undefined` values. The `notes` field is therefore conditionally spread into the document object only when the user has entered a value — it is never explicitly set to `undefined`.

---

## Design System

All design tokens are centralised in `src/constants/theme.ts` and consumed across the app via the named `AppColors`, `Radius`, and `Shadow` exports. No inline colour literals appear in component files.

### Colour Palette

| Token | Hex | Role |
|---|---|---|
| `AppColors.bg` | `#0D0D1A` | Application background |
| `AppColors.surface` | `#141428` | Headers, navigation bars |
| `AppColors.card` | `#1A1A35` | Card and section backgrounds |
| `AppColors.border` | `#252540` | Dividers and input borders |
| `AppColors.accent` | `#7C6FF7` | Primary interactive elements, active states |
| `AppColors.accentLight` | `#A89CF7` | Gradient highlight for charts |
| `AppColors.accentGlow` | `rgba(124,111,247,0.15)` | Subtle tinted backgrounds |
| `AppColors.textPrimary` | `#EEEEFF` | Main readable text |
| `AppColors.textSecondary` | `#8080A0` | Labels, captions, subtitles |
| `AppColors.textMuted` | `#505070` | Placeholder text, disabled states |
| `AppColors.danger` | `#FF4D6D` | Errors, destructive actions |
| `AppColors.success` | `#4CAF86` | Positive confirmations |

### Border Radius Scale

| Token | Value | Usage |
|---|---|---|
| `Radius.sm` | 8px | Small elements (icon wrappers) |
| `Radius.md` | 14px | Inputs, selector rows |
| `Radius.lg` | 20px | Action buttons |
| `Radius.xl` | 24px | Large cards |
| `Radius.pill` | 100px | Filter chips, badges |

---

## Available Scripts

| Command | Description |
|---|---|
| `npm start` | Start the Expo development server |
| `npm run android` | Start and launch on a connected Android device or emulator |
| `npm run ios` | Start and launch on an iOS Simulator |
| `npm run web` | Start and open in the default web browser |
| `npm run lint` | Run ESLint using the Expo lint configuration |
| `npm run reset-project` | Scaffold reset script (removes generated Expo files) |
