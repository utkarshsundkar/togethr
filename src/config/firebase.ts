import database from '@react-native-firebase/database';
import { Platform } from 'react-native';
import firebase from '@react-native-firebase/app';

// The credentials you pasted earlier
const credentials = Platform.select({
    android: {
        appId: '1:763724914398:android:e6c8bde4e0fe03f8b72c4f', // From google-services.json
        apiKey: 'AIzaSyDI97jGpgnOyNNGZXs58T65LgPs0eCwPTc',
        projectId: 'pomodoro-91d35',
        databaseURL: 'https://pomodoro-91d35-default-rtdb.firebaseio.com',
        storageBucket: 'pomodoro-91d35.firebasestorage.app',
        messagingSenderId: '763724914398',
    },
    ios: {
        appId: '1:763724914398:ios:50ef4e44736965cfb72c4f', // From GoogleService-Info.plist
        apiKey: 'AIzaSyBKqqCRH3uymm6yu8Upaxdtc92kCvdIjYU',
        projectId: 'pomodoro-91d35',
        databaseURL: 'https://pomodoro-91d35-default-rtdb.firebaseio.com',
        storageBucket: 'pomodoro-91d35.firebasestorage.app',
        messagingSenderId: '763724914398',
    },
});

// Initialize if not already initialized
if (firebase.apps.length === 0 && credentials) {
    try {
        firebase.initializeApp(credentials);
        console.log('Firebase Manually Initialized!');
    } catch (e) {
        console.error('Firebase manual init error:', e);
    }
}

export const firebaseConfig = credentials;
