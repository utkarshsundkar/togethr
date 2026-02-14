/**
 * Simple sync service for Study Together feature
 * This is a mock implementation that simulates real-time sync
 * In production, replace with Firebase, Socket.io, or similar
 */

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

class SyncService {
    private rooms: Map<string, RoomState> = new Map();
    private listeners: Map<string, Set<(data: RoomState) => void>> = new Map();

    createRoom(roomCode: string, userName: string): void {
        this.rooms.set(roomCode, {
            host: {
                timeLeft: 25 * 60,
                isActive: false,
                userName,
                lastUpdate: Date.now(),
            },
        });
    }

    joinRoom(roomCode: string, userName: string): boolean {
        const room = this.rooms.get(roomCode);
        if (!room) {
            return false;
        }

        room.guest = {
            timeLeft: 25 * 60,
            isActive: false,
            userName,
            lastUpdate: Date.now(),
        };

        this.notifyListeners(roomCode);
        return true;
    }

    updateUserState(
        roomCode: string,
        isHost: boolean,
        timeLeft: number,
        isActive: boolean
    ): void {
        const room = this.rooms.get(roomCode);
        if (!room) return;

        const userData = isHost ? room.host : room.guest;
        if (!userData) return;

        userData.timeLeft = timeLeft;
        userData.isActive = isActive;
        userData.lastUpdate = Date.now();

        this.notifyListeners(roomCode);
    }

    subscribeToRoom(
        roomCode: string,
        callback: (data: RoomState) => void
    ): () => void {
        if (!this.listeners.has(roomCode)) {
            this.listeners.set(roomCode, new Set());
        }

        this.listeners.get(roomCode)!.add(callback);

        // Send initial data
        const room = this.rooms.get(roomCode);
        if (room) {
            callback(room);
        }

        // Return unsubscribe function
        return () => {
            const roomListeners = this.listeners.get(roomCode);
            if (roomListeners) {
                roomListeners.delete(callback);
            }
        };
    }

    private notifyListeners(roomCode: string): void {
        const room = this.rooms.get(roomCode);
        const listeners = this.listeners.get(roomCode);

        if (room && listeners) {
            listeners.forEach((callback) => callback(room));
        }
    }

    getRoomState(roomCode: string): RoomState | undefined {
        return this.rooms.get(roomCode);
    }

    roomExists(roomCode: string): boolean {
        return this.rooms.has(roomCode);
    }
}

// Singleton instance
export const syncService = new SyncService();
