# Chat App

A React Native mobile app for real-time chat, featuring email-based authentication, conversations, messaging with media, and WebSocket (SignalR) for live updates. Works on iOS and Android.

## Features

- **Authentication**: Email sign-in with OTP verification; JWT access token stored securely (react-native-encrypted-storage)
- **Profile**: View and edit profile (fullname, phone, avatar); avatar and file upload via API
- **Chat list**: List conversations with pagination and search; unread count badge; online users list
- **Chat detail**: Send and receive text and media messages; infinite scroll for message history; real-time updates via WebSocket
- **Real-time**: SignalR connection for presence (user connection) and message events (message received, message seen); automatic query invalidation on events
- **File upload**: Pick images from gallery and upload to backend; media in messages

## Technology Stack

- **Framework**: React Native 0.77
- **Language**: TypeScript
- **Navigation**: React Navigation (stack + bottom tabs)
- **State / Data**: TanStack React Query, Zustand (access token)
- **Forms**: React Hook Form, Zod (validation)
- **HTTP**: Axios (base URL, `accessToken` header, 401 clear token)
- **Real-time**: Microsoft SignalR (@microsoft/signalr)
- **UI**: NativeWind (Tailwind CSS), Lucide React Native, custom components (Button, Input, Card, Dialog, etc.)
- **Other**: react-native-image-picker, react-native-flash-message, react-native-bootsplash, react-native-keyboard-controller

## Getting Started

### Prerequisites

- **Node.js** 18 or later
- **npm**
- **iOS**: Xcode, CocoaPods, iOS Simulator or device
- **Android**: Android Studio, Android SDK, emulator or device

### Installation

1. **Clone the repository:**

   ```bash
   git clone <repository-url>
   cd chat_app
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure API and WebSocket URLs:**

   Edit `src/constants/index.ts` and set your backend base URL and WebSocket URL:

   ```ts
   export const API_URL = 'http://YOUR_HOST:3000/api/v1';
   export const WEBSOCKET_URL = 'http://YOUR_HOST:3000/websocket/v1';
   export const RESOURCES_CLIENT_URL = `${API_URL}/file/client`;
   ```

4. **iOS only – install CocoaPods dependencies:**

   ```bash
   cd ios && bundle exec pod install && cd ..
   ```

   If you don’t have Bundler yet:

   ```bash
   bundle install
   cd ios && bundle exec pod install && cd ..
   ```

5. **Start Metro:**

   ```bash
   npm start
   ```

6. **Run the app:**

   In a new terminal:

   **iOS:**

   ```bash
   npm run ios
   ```

   **Android:**

   ```bash
   npm run android
   ```

## Usage

- **Development**: Run `npm start`, then `npm run ios` or `npm run android`. Use Fast Refresh for code changes; reload from dev menu if needed.
- **Production**: Build release from Xcode (iOS) or Android Studio / `./gradlew` (Android).

### Scripts

| Command           | Description                    |
| ----------------- | ------------------------------ |
| `npm start`       | Start Metro bundler            |
| `npm run ios`     | Run on iOS simulator/device    |
| `npm run android` | Run on Android emulator/device |
| `npm run pod`     | Run `npx pod-install` (iOS)    |

## Project Structure

```
chat_app/
├── src/
│   ├── apis/                    # API clients
│   │   ├── instance.ts          # Axios instance (baseURL, accessToken header, 401 handling)
│   │   ├── user/
│   │   │   ├── auth/            # sign-in, verify-sign-in
│   │   │   └── profile/        # getProfile, updateProfile
│   │   ├── conversation/       # online-users, load, list, get, messages, createMessage
│   │   └── file/               # uploadFiles
│   ├── components/              # Reusable UI (Button, Input, Card, Dialog, Header, etc.)
│   │   ├── primitives/         # Portal, Slot, Switch, Dialog primitives
│   │   └── icons/
│   ├── constants/               # API_URL, WEBSOCKET_URL, theme, image constants
│   ├── hooks/                   # useAccessToken, useColorScheme, etc.
│   ├── screens/
│   │   ├── auth/               # SignIn, VerifySignIn
│   │   ├── chat/               # ChatHome (list), ChatDetail, ChatListItem
│   │   ├── profile/            # Profile
│   │   └── screens.tsx         # Root navigator, tabs, WebSocket connection
│   ├── types/                   # API types, navigation, result
│   ├── utils/                   # formatTime, file helpers, toast, addQueryParams
│   └── websockets/              # SignalR connection, events (connect, userConnection, messageReceived, messageSeen)
├── assets/                      # Boot splash, logos
├── android/                     # Android native project
├── ios/                         # iOS native project
├── App.tsx                      # App root (QueryClient, Theme, Navigation, FlashMessage)
├── app.json
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## Configuration

### API and WebSocket

Set in `src/constants/index.ts`:

| Constant               | Description                            |
| ---------------------- | -------------------------------------- |
| `API_URL`              | Backend REST base (e.g. `/api/v1`)     |
| `WEBSOCKET_URL`        | SignalR hub URL (e.g. `/websocket/v1`) |
| `RESOURCES_CLIENT_URL` | Base URL for file/avatar resources     |

### Auth

- Protected API requests send the JWT in the `accessToken` header (see `src/apis/instance.ts`).
- Token is stored with `react-native-encrypted-storage` and restored on app launch; 401 responses clear the token and redirect to auth.

## License

This project is licensed under the MIT License.
