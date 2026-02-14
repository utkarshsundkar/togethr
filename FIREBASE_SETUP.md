# Firebase Setup Guide for Study Together Feature

## Prerequisites
- Google account
- React Native Firebase packages (already installed)

## Step-by-Step Setup

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name: `pomodoro-study-together` (or your choice)
4. Disable Google Analytics (optional)
5. Click "Create project"

### 2. Enable Realtime Database

1. In Firebase Console, click "Realtime Database" in the left menu
2. Click "Create Database"
3. Choose location (closest to your users)
4. Start in **Test mode** for development
   ```json
   {
     "rules": {
       ".read": true,
       ".write": true
     }
   }
   ```
5. Click "Enable"

⚠️ **Important**: For production, update rules to:
```json
{
  "rules": {
    "rooms": {
      "$roomCode": {
        ".read": true,
        ".write": true,
        ".indexOn": ["createdAt"]
      }
    }
  }
}
```

### 3. Add Android App

1. In Firebase Console, click the Android icon
2. Enter package name: `com.pomodorofocus` (check `android/app/build.gradle`)
3. Download `google-services.json`
4. Place it in: `android/app/google-services.json`

### 4. Add iOS App (if building for iOS)

1. In Firebase Console, click the iOS icon
2. Enter bundle ID: `org.reactjs.native.example.pomodorofocus` (check `ios/pomodorofocus.xcodeproj`)
3. Download `GoogleService-Info.plist`
4. Place it in: `ios/GoogleService-Info.plist`
5. Open Xcode and drag the file into the project

### 5. Rebuild the App

```bash
# Android
cd android
./gradlew clean
cd ..
npm run android

# iOS (if applicable)
cd ios
pod install
cd ..
npm run ios
```

## Testing Between Platforms (iOS Simulator ↔ Android Emulator)

YES! You can test between platforms because Firebase syncs via the cloud.

### Setup Required:
1. **Android Emulator**: Needs `google-services.json` in `android/app/` (Done via `FIREBASE_SETUP.md`)
2. **iOS Simulator**: Needs `GoogleService-Info.plist` added to the Xcode project 
   - Open `ios/PomodoroFocus.xcworkspace` in Xcode
   - Drag `GoogleService-Info.plist` into the file navigator (left sidebar)
   - Ensure "Copy items if needed" is checked
   - Select "Create groups"
   - Select "PomodoroFocus" target

### How to Test:
1. Launch Android Emulator: `npm run android`
2. Launch iOS Simulator: `npm run ios` (in a new terminal tab)
3. Ensure both simulators have internet access (try opening a webpage in Safari/Chrome)
4. Create a room on one device (e.g., Android gives code "ABC123")
5. Join that room on the other device (iOS enters "ABC123")
6. Start the session! 🚀

## Troubleshooting

### "Room not found" error
- Make sure the room creator's device is connected to internet
- Check Firebase Console → Realtime Database to see if room was created
- Verify database rules allow read/write

### Timers not syncing
- Check internet connection on both devices
- Open Firebase Console → Realtime Database and watch data update in real-time
- Check React Native logs for errors: `npx react-native log-android` or `npx react-native log-ios`

### Build errors
- Make sure `google-services.json` is in `android/app/`
- Run `cd android && ./gradlew clean && cd ..`
- Rebuild: `npm run android`

## Security Notes

🔒 **For Production**:
1. Update database rules to restrict access
2. Add authentication (Firebase Auth)
3. Implement room expiration (auto-delete after 24 hours)
4. Add rate limiting

## Features Enabled

✅ Real-time timer synchronization
✅ Room creation with unique codes
✅ Join existing rooms
✅ Partner status updates
✅ Automatic cleanup on disconnect
✅ Cross-device support

## Next Steps

- Add Firebase Authentication for user accounts
- Implement chat between study partners
- Add session history tracking
- Create leaderboards for focus time
