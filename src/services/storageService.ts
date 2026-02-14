import AsyncStorage from '@react-native-async-storage/async-storage';

export interface PomodoroSession {
    id: string;
    startTime: number;
    endTime: number;
    duration: number; // in seconds
    completed: boolean;
    type: 'focus' | 'break';
}

const SESSIONS_KEY = '@pomodoro_sessions';

class StorageService {
    /**
     * Save a completed Pomodoro session
     */
    async saveSession(session: Omit<PomodoroSession, 'id'>): Promise<void> {
        try {
            const sessions = await this.getSessions();
            const newSession: PomodoroSession = {
                ...session,
                id: Date.now().toString(),
            };
            sessions.push(newSession);
            await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
        } catch (error) {
            console.error('Error saving session:', error);
        }
    }

    /**
     * Get all sessions
     */
    async getSessions(): Promise<PomodoroSession[]> {
        try {
            const data = await AsyncStorage.getItem(SESSIONS_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error getting sessions:', error);
            return [];
        }
    }

    /**
     * Get sessions for a specific date range
     */
    async getSessionsInRange(startDate: Date, endDate: Date): Promise<PomodoroSession[]> {
        const sessions = await this.getSessions();
        return sessions.filter(
            (session) =>
                session.startTime >= startDate.getTime() &&
                session.startTime <= endDate.getTime()
        );
    }

    /**
     * Get today's focus time in seconds
     */
    async getTodayFocusTime(): Promise<number> {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const sessions = await this.getSessionsInRange(today, tomorrow);
        return sessions
            .filter((s) => s.type === 'focus' && s.completed)
            .reduce((total, s) => total + s.duration, 0);
    }

    /**
     * Get this week's focus time in seconds
     */
    async getWeekFocusTime(): Promise<number> {
        const today = new Date();
        const dayOfWeek = today.getDay();
        const monday = new Date(today);
        monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
        monday.setHours(0, 0, 0, 0);

        const nextMonday = new Date(monday);
        nextMonday.setDate(monday.getDate() + 7);

        const sessions = await this.getSessionsInRange(monday, nextMonday);
        return sessions
            .filter((s) => s.type === 'focus' && s.completed)
            .reduce((total, s) => total + s.duration, 0);
    }

    /**
     * Get daily average for the last 7 days
     */
    async getDailyAverage(): Promise<number> {
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setDate(today.getDate() - 6);
        sevenDaysAgo.setHours(0, 0, 0, 0);

        const sessions = await this.getSessionsInRange(sevenDaysAgo, today);
        const totalTime = sessions
            .filter((s) => s.type === 'focus' && s.completed)
            .reduce((total, s) => total + s.duration, 0);

        return totalTime / 7;
    }

    /**
     * Get chart data for the last 7 days
     */
    async getWeekChartData(): Promise<Array<{ day: string; hours: number; color: string }>> {
        const colors = ['#4CAF50', '#FF9800', '#FFC107', '#2196F3', '#FFC107', '#FF5722', '#00BCD4'];
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const today = new Date();
        const result = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            date.setHours(0, 0, 0, 0);
            const nextDay = new Date(date);
            nextDay.setDate(date.getDate() + 1);

            const sessions = await this.getSessionsInRange(date, nextDay);
            const totalSeconds = sessions
                .filter((s) => s.type === 'focus' && s.completed)
                .reduce((total, s) => total + s.duration, 0);

            result.push({
                day: days[date.getDay()],
                hours: totalSeconds / 3600,
                color: colors[date.getDay()],
            });
        }

        return result;
    }

    /**
     * Get total completed Pomodoros
     */
    async getTotalPomodoros(): Promise<number> {
        const sessions = await this.getSessions();
        return sessions.filter((s) => s.type === 'focus' && s.completed).length;
    }

    /**
     * Get total focus hours
     */
    async getTotalFocusHours(): Promise<number> {
        const sessions = await this.getSessions();
        const totalSeconds = sessions
            .filter((s) => s.type === 'focus' && s.completed)
            .reduce((total, s) => total + s.duration, 0);
        return totalSeconds / 3600;
    }

    /**
     * Get current streak in days
     */
    async getCurrentStreak(): Promise<number> {
        const sessions = await this.getSessions();
        const focusSessions = sessions.filter(s => s.type === 'focus' && s.completed);

        if (focusSessions.length === 0) return 0;

        // Get unique dates
        const uniqueDates = new Set<string>();
        focusSessions.forEach(s => {
            const date = new Date(s.startTime);
            const dateStr = date.toISOString().split('T')[0];
            uniqueDates.add(dateStr);
        });

        const sortedDates = Array.from(uniqueDates).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

        if (sortedDates.length === 0) return 0;

        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

        // Check if streak is active (activity today or yesterday)
        if (sortedDates[0] !== today && sortedDates[0] !== yesterday) {
            return 0;
        }

        let streak = 0;
        let currentDate = new Date(sortedDates[0]);

        // If the latest activity is today, start counting. 
        // If it's yesterday, also start counting (streak represents consecutive days up to now).
        // We iterate through sorted dates and check continuity.

        // Actually, simpler logic:
        // Iterate backwards from today (or yesterday if today is empty) and check existence.

        const startCheckDate = sortedDates.includes(today) ? new Date(today) : new Date(yesterday);

        // Loop backwards to count streak
        while (true) {
            const dateStr = startCheckDate.toISOString().split('T')[0];
            if (uniqueDates.has(dateStr)) {
                streak++;
                startCheckDate.setDate(startCheckDate.getDate() - 1);
            } else {
                break;
            }
        }

        return streak;
    }

    async clearAllSessions(): Promise<void> {
        try {
            await AsyncStorage.removeItem(SESSIONS_KEY);
        } catch (error) {
            console.error('Error clearing sessions:', error);
        }
    }

}

export default new StorageService();
