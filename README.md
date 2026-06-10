# 💰 Expense Tracker

A feature-rich mobile expense tracker built with **React Native (Expo v56)** and **Firebase Firestore**.

---

## ⚡ Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Firebase *(required before first run)*

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project (or use an existing one)
3. Add a **Web App** to the project
4. Copy your config object and paste it into **`src/lib/firebaseConfig.ts`**:

```ts
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_AUTH_DOMAIN',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_STORAGE_BUCKET',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_APP_ID',
};
```

5. In Firestore → **Rules**, set the following (for development):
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

### 3. Start the app

```bash
npx expo start
```

Scan the QR code with **Expo Go** on your phone, or press `a` for Android emulator / `i` for iOS simulator.

---

## ✨ Features

| Feature | Details |
|---|---|
| **Add Expense** | Title, Amount (₨ PKR), Category, Date, Notes |
| **View Expenses** | Sorted by date, search by title, filter by category |
| **Edit & Delete** | Tap any card to edit; delete with confirmation |
| **Summary** | Total spent, pie chart (by category), bar chart (7-day), breakdown list |
| **Validation** | Required fields, positive amounts only |
| **Dark Mode** | Dark-first design with indigo-violet accent |
| **Animations** | Reanimated v4 layout animations + spring press effects |
| **Charts** | Donut pie chart + bar chart via `react-native-gifted-charts` |

### Categories
Food · Transport · Utilities · Shopping · Health · Entertainment · Other

---

## 🏗 Architecture

```
src/
├── app/                    # Expo Router screens
│   ├── (tabs)/             # Bottom tab group
│   │   ├── expenses.tsx    # Expense list + search + filters
│   │   ├── add.tsx         # Add expense form
│   │   └── summary.tsx     # Charts & breakdown
│   └── expense/[id].tsx    # Edit expense modal
├── components/             # Reusable UI components
│   ├── ExpenseCard.tsx
│   ├── CategoryBadge.tsx
│   ├── CategoryPicker.tsx
│   ├── FormInput.tsx
│   └── EmptyState.tsx
├── context/
│   └── ExpensesContext.tsx # Global state (useReducer + Firestore)
├── lib/
│   ├── firebaseConfig.ts   # Firebase initialization
│   └── expensesService.ts  # Firestore CRUD
├── types/
│   └── expense.ts          # Type definitions + category config
└── constants/
    └── theme.ts            # Design tokens (colors, spacing, radius)
```

---

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Framework | Expo SDK 56, React Native 0.85 |
| Navigation | Expo Router v3 (Stack + Tabs) |
| Backend | Firebase Firestore |
| State | React Context + `useReducer` |
| Charts | `react-native-gifted-charts` + `react-native-svg` |
| Animations | `react-native-reanimated` v4 |
| Icons | `@expo/vector-icons` (Ionicons) |
| TypeScript | Strict mode |
