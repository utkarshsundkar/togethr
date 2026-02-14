/**
 * Firebase Real-Time Sync Service for Study Together
 * Syncs timer states between study partners in real-time
 */

import database from '@react-native-firebase/database';
import auth from '@react-native-firebase/auth';

type RoomData = {
    timeLeft: number;
    isActive: boolean;
    userName: string;
    lastUpdate: number;
};

type RoomState = {
    host: RoomData;
    guest?: RoomData;
};

class FirebaseSyncService {
    private userRole: 'host' | 'guest' = 'host';
    private currentRoomCode: string = '';

    private authPromise: Promise<void> | null = null;

    constructor() {
        // Enable offline persistence
        database().setPersistenceEnabled(true);

        // Silently sign in anonymously to allow secure DB access
        this.authPromise = this.signInAnonymously();
    }

    private async signInAnonymously(): Promise<void> {
        try {
            const user = auth().currentUser;
            if (!user) {
                await auth().signInAnonymously();
                console.log('Anonymous sign-in successful');
            }
        } catch (error) {
            console.error('Anonymous auth failed:', error);
        }
    }

    private async waitForAuth() {
        if (this.authPromise) {
            await this.authPromise;
        }
    }

    /**
     * Monitor network connection status
     */
    monitorConnection(callback: (connected: boolean) => void): () => void {
        const connectedRef = database().ref('.info/connected');
        const listener = connectedRef.on('value', (snapshot) => {
            callback(!!snapshot.val());
        });
        return () => connectedRef.off('value', listener);
    }

    /**
     * Create a new study room
     */
    async createRoom(roomCode: string, userName: string): Promise<void> {
        await this.waitForAuth();
        this.currentRoomCode = roomCode;
        this.userRole = 'host';

        const roomRef = database().ref(`rooms/${roomCode}`);

        await roomRef.set({
            host: {
                timeLeft: 25 * 60,
                isActive: false,
                userName,
                lastUpdate: database.ServerValue.TIMESTAMP,
            },
            createdAt: database.ServerValue.TIMESTAMP,
        });
    }

    /**
     * Join an existing study room
     */
    async joinRoom(roomCode: string, userName: string): Promise<boolean> {
        await this.waitForAuth();
        this.currentRoomCode = roomCode;
        this.userRole = 'guest';

        const roomRef = database().ref(`rooms/${roomCode}`);

        try {
            const snapshot = await roomRef.once('value');

            if (!snapshot.exists()) {
                return false; // Room doesn't exist
            }

            // Add guest to the room
            await roomRef.child('guest').set({
                timeLeft: 25 * 60,
                isActive: false,
                userName,
                lastUpdate: database.ServerValue.TIMESTAMP,
            });

            return true;
        } catch (error) {
            console.error('Error joining room:', error);
            return false;
        }
    }

    /**
     * Update current user's timer state
     */
    async updateUserState(
        roomCode: string,
        isHost: boolean,
        timeLeft: number,
        isActive: boolean
    ): Promise<void> {
        await this.waitForAuth();
        const role = isHost ? 'host' : 'guest';
        const userRef = database().ref(`rooms/${roomCode}/${role}`);

        await userRef.update({
            timeLeft,
            isActive,
            lastUpdate: database.ServerValue.TIMESTAMP,
        });
    }

    /**
     * Subscribe to room updates
     */
    subscribeToRoom(
        roomCode: string,
        callback: (data: RoomState) => void
    ): () => void {
        const roomRef = database().ref(`rooms/${roomCode}`);

        const listener = roomRef.on('value', (snapshot) => {
            const data = snapshot.val();
            if (data) {
                callback(data as RoomState);
            }
        });

        // Return unsubscribe function
        return () => {
            roomRef.off('value', listener);
        };
    }

    /**
     * Check if room exists
     */
    async roomExists(roomCode: string): Promise<boolean> {
        const roomRef = database().ref(`rooms/${roomCode}`);
        const snapshot = await roomRef.once('value');
        return snapshot.exists();
    }

    /**
     * Leave the current room
     */
    async leaveRoom(roomCode: string, isHost: boolean): Promise<void> {
        if (isHost) {
            // If host leaves, delete the entire room
            await database().ref(`rooms/${roomCode}`).remove();
        } else {
            // If guest leaves, just remove guest data
            await database().ref(`rooms/${roomCode}/guest`).remove();
        }
    }

    /**
     * Clean up old rooms (optional - can be called periodically)
     */
    async cleanupOldRooms(): Promise<void> {
        const roomsRef = database().ref('rooms');
        const snapshot = await roomsRef.once('value');
        const rooms = snapshot.val();

        if (!rooms) return;

        const now = Date.now();
        const ONE_HOUR = 60 * 60 * 1000;

        Object.keys(rooms).forEach(async (roomCode) => {
            const room = rooms[roomCode];
            const createdAt = room.createdAt || 0;

            // Delete rooms older than 1 hour
            if (now - createdAt > ONE_HOUR) {
                await database().ref(`rooms/${roomCode}`).remove();
            }
        });
    }
}

// Singleton instance
export const firebaseSyncService = new FirebaseSyncService();
