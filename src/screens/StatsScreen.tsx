import React from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    View,
    ScrollView,
    Dimensions,
    Image,
    TouchableOpacity,
    StatusBar,
    Platform
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const { width } = Dimensions.get('window');

// Data matching the image
const STATS_DATA = {
    totalPomodoros: 3020,
    totalFocusHours: 1540,
    todayFocus: "6h 35m",
    thisWeekFocus: "40h 27m",
    dailyAvg: "7h 35m",
};

const CHART_DATA = [
    { day: 'Mon', value: 0.4, color: '#4CAF50' },   // Green
    { day: 'Tue', value: 0.5, color: '#FF9800' },   // Orange
    { day: 'Wed', value: 0.7, color: '#FFC107' },   // Yellow
    { day: 'Thu', value: 0.6, color: '#2196F3' },   // Blue
    { day: 'Fri', value: 0.8, color: '#FFC107' },   // Yellow
    { day: 'Sat', value: 0.5, color: '#FF5722' },   // Deep Orange
    { day: 'Sun', value: 0.6, color: '#00BCD4' },   // Cyan
];

const ACTIVITY_DATA = [
    { id: '1', title: 'Reading', time: '3h 14m', color: '#4CAF50' },
    { id: '2', title: 'Deep Work', time: '2h 30m', color: '#FF5722' },
    { id: '3', title: 'Housework', time: '1h', color: '#FFC107' },
    { id: '4', title: 'Vibe Design', time: '40m', color: '#2196F3' },
];

const COLORS = {
    background: '#F2F2F7', // iOS System Gray 6
    surface: '#FFFFFF',
    textDark: '#000000',
    textLight: '#8E8E93',
    primary: '#FF3B30', // Red/Pinkish for Pomodoro icon or accents if needed
    accent: '#007AFF',
};

const StatsScreen = () => {
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greetingText}>Welcome</Text>
                        <Text style={styles.nameText}>Sumaiya</Text>
                    </View>
                    <View style={styles.avatarContainer}>
                        <Image
                            source={require('../assets/mascot.png')} // Using mascot as avatar placeholder
                            style={styles.avatar}
                            resizeMode="cover"
                        />
                    </View>
                </View>

                {/* Summary Card */}
                <View style={styles.summaryCard}>
                    <View style={styles.summaryItem}>
                        <Text style={styles.summaryLabel}>Total Pomodors</Text>
                        <View style={styles.summaryValueContainer}>
                            <Ionicons name="rose-outline" size={24} color="#D32F2F" style={{ marginRight: 8 }} />
                            <Text style={styles.summaryValue}>{STATS_DATA.totalPomodoros}</Text>
                        </View>
                    </View>
                    <View style={styles.separator} />
                    <View style={styles.summaryItem}>
                        <Text style={styles.summaryLabel}>Total Focus</Text>
                        <View style={styles.summaryValueContainer}>
                            <Text style={styles.summaryValue}>{STATS_DATA.totalFocusHours}</Text>
                            <Text style={styles.summaryUnit}>h</Text>
                        </View>
                    </View>
                </View>

                <Text style={styles.sectionTitle}>Focus Trends</Text>

                {/* Trends Card */}
                <View style={styles.trendsCard}>
                    <View style={styles.trendsHeader}>
                        <View style={styles.trendItem}>
                            <Text style={styles.trendLabel}>Today Focus</Text>
                            <Text style={styles.trendValue}>{STATS_DATA.todayFocus.replace('h', '')}<Text style={styles.trendUnit}>h</Text> {STATS_DATA.todayFocus.split(' ')[1].replace('m', '')}<Text style={styles.trendUnit}>m</Text></Text>
                        </View>
                        <View style={styles.trendItemRight}>
                            <Text style={styles.trendLabel}>This Week</Text>
                            <Text style={styles.trendValue}>{STATS_DATA.thisWeekFocus.replace('h', '')}<Text style={styles.trendUnit}>h</Text> {STATS_DATA.thisWeekFocus.split(' ')[1].replace('m', '')}<Text style={styles.trendUnit}>m</Text></Text>
                        </View>
                    </View>

                    <View style={styles.dailyAvgContainer}>
                        <Text style={styles.trendLabel}>Daily Avg</Text>
                        <Text style={styles.trendValue}>{STATS_DATA.dailyAvg.replace('h', '')}<Text style={styles.trendUnit}>h</Text> {STATS_DATA.dailyAvg.split(' ')[1].replace('m', '')}<Text style={styles.trendUnit}>m</Text></Text>
                    </View>

                    {/* Bar Chart */}
                    <View style={styles.chartContainer}>
                        {CHART_DATA.map((item, index) => (
                            <View key={index} style={styles.barWrapper}>
                                <View style={[styles.bar, { height: item.value * 60, backgroundColor: item.color }]} />
                                {/* Optional: Day labels if needed, though image doesn't show them explicitly, it implies structure */}
                            </View>
                        ))}
                    </View>
                </View>

                {/* Activity List */}
                <View style={styles.activityList}>
                    {ACTIVITY_DATA.map((item) => (
                        <View key={item.id} style={styles.activityCard}>
                            <Text style={styles.activityTitle}>{item.title}</Text>
                            <View style={styles.activityRight}>
                                <Text style={styles.activityTime}>{item.time}</Text>
                                <View style={[styles.colorIndicator, { backgroundColor: item.color }]} />
                            </View>
                        </View>
                    ))}
                </View>

                {/* Show All Button */}
                <TouchableOpacity style={styles.showAllButton}>
                    <Text style={styles.showAllButtonText}>Show All</Text>
                </TouchableOpacity>

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollView: {
        flex: 1,
    },
    content: {
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'android' ? 40 : 10,
        paddingBottom: 100, // Space for tab bar
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
        marginTop: 10,
    },
    greetingText: {
        fontSize: 18,
        color: '#8E8E93',
        fontWeight: '400',
    },
    nameText: {
        fontSize: 32,
        fontWeight: '700',
        color: COLORS.textDark,
        marginTop: 2,
    },
    avatarContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#FFEB3B', // Yellow background like image
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    avatar: {
        width: 40,
        height: 40,
    },
    summaryCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 24,
        padding: 24,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    summaryItem: {
        flex: 1,
        alignItems: 'flex-start',
    },
    separator: {
        width: 1,
        height: '80%',
        backgroundColor: '#E5E5EA',
        marginHorizontal: 16,
    },
    summaryLabel: {
        fontSize: 13, // Slightly smaller
        color: '#8E8E93',
        marginBottom: 8,
        fontWeight: '500',
    },
    summaryValueContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    summaryValue: {
        fontSize: 24,
        fontWeight: '700',
        color: COLORS.textDark,
    },
    summaryUnit: {
        fontSize: 14,
        color: COLORS.textDark,
        marginLeft: 2,
        fontWeight: '600',
        marginTop: 6,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.textDark,
        marginBottom: 16,
    },
    trendsCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 24,
        padding: 24,
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    trendsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    trendItem: {
        alignItems: 'flex-start',
    },
    trendItemRight: {
        alignItems: 'flex-start', // Align left for consistency or right if needed
    },
    trendLabel: {
        fontSize: 13,
        color: '#8E8E93',
        marginBottom: 4,
        fontWeight: '500',
    },
    trendValue: {
        fontSize: 22,
        fontWeight: '700',
        color: COLORS.textDark,
    },
    trendUnit: {
        fontSize: 14,
        fontWeight: '500',
        color: COLORS.textDark, // Same color as value
    },
    dailyAvgContainer: {
        marginTop: 4,
        marginBottom: 20,
    },
    chartContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        height: 80,
        paddingTop: 10,
        paddingHorizontal: 10, // Indent chart slightly
    },
    barWrapper: {
        alignItems: 'center',
        justifyContent: 'flex-end',
        height: '100%',
        width: 8, // Thin bars
    },
    bar: {
        width: 6,
        borderRadius: 3,
    },
    activityList: {
        marginBottom: 24,
    },
    activityCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        paddingVertical: 18,
        paddingHorizontal: 20,
        marginBottom: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
        elevation: 1,
    },
    activityTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.textDark,
    },
    activityRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    activityTime: {
        fontSize: 14,
        color: '#8E8E93',
        marginRight: 12,
    },
    colorIndicator: {
        width: 4,
        height: 16,
        borderRadius: 2,
    },
    showAllButton: {
        backgroundColor: '#000000',
        borderRadius: 20,
        paddingVertical: 16,
        alignItems: 'center',
        marginBottom: 20,
    },
    showAllButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default StatsScreen;
