# MySurveyBook - Setup Guide

## 📋 Prerequisites

- **Node.js**: >= 22.11.0
- **npm** or **yarn**
- **React Native CLI** (not Expo)
- **Xcode** (for iOS development on macOS)
- **Android Studio** (for Android development)

## 🚀 Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. iOS Setup (macOS only)

```bash
cd ios
pod install
cd ..
```

### 3. Run the Application

#### For iOS:
```bash
npm run ios
```

#### For Android:
```bash
npm run android
```

#### Start Metro Bundler:
```bash
npm start
```

## 🔧 Development Commands

```bash
# Start Metro bundler
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android

# Run linter
npm run lint

# Run tests
npm test
```

## 📱 Platform-Specific Setup

### iOS Configuration

1. Open `ios/MySurveyBook.xcworkspace` in Xcode
2. Select your development team
3. Choose a simulator or connected device
4. Build and run

### Android Configuration

1. Open Android Studio
2. Open the `android` folder
3. Wait for Gradle sync
4. Run on emulator or connected device

## 🛠️ Troubleshooting

### Metro Bundler Issues
```bash
# Clear cache and restart
npm start -- --reset-cache
```

### iOS Build Issues
```bash
cd ios
pod deintegrate
pod install
cd ..
```

### Android Build Issues
```bash
cd android
./gradlew clean
cd ..
```

### MMKV Installation Issues
MMKV is a native module. If you encounter issues:
1. Rebuild the app completely
2. For iOS: `cd ios && pod install`
3. For Android: Sync Gradle files

## 🎨 Customization

### Theme Colors
Edit `src/core/theme/colors.ts` to customize the color scheme.

### Typography
Edit `src/core/theme/typography.ts` to adjust font sizes and weights.

### Spacing
Edit `src/core/theme/spacing.ts` to modify spacing values.

## 📦 Adding New Features

1. Create a new folder in `src/features/`
2. Follow the existing structure:
   - `screens/` - Screen components
   - `components/` - Feature-specific components
   - `store/` - State management
   - `types/` - TypeScript types
   - `utils/` - Utility functions

## 🔐 Environment Variables

Create a `.env` file in the root directory for environment-specific configurations:

```env
# Example
API_URL=https://api.example.com
```

## 📝 Code Style

This project uses:
- **ESLint** for code linting
- **Prettier** for code formatting
- **TypeScript** for type safety

Run linter before committing:
```bash
npm run lint
```

## 🚢 Building for Production

### iOS
1. Open Xcode
2. Select "Generic iOS Device"
3. Product → Archive
4. Follow App Store submission process

### Android
```bash
cd android
./gradlew assembleRelease
```

The APK will be in `android/app/build/outputs/apk/release/`

## 📚 Additional Resources

- [React Native Documentation](https://reactnative.dev/)
- [React Navigation](https://reactnavigation.org/)
- [MMKV Documentation](https://github.com/mrousavy/react-native-mmkv)
- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [FlashList Documentation](https://shopify.github.io/flash-list/)
