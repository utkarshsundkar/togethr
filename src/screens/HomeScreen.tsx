import React, { useState, useEffect } from 'react';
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
    Platform,
    Modal
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Svg, { Rect, Text as SvgText, Line as SvgLine } from 'react-native-svg';
import storageService from '../services/storageService';

const { width } = Dimensions.get('window');

const CHART_MAX = 10; // max hours on y-axis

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

interface HomeScreenProps {
    onStartPomodoro?: () => void;
    onStudyTogether?: () => void;
    lastRefresh?: number;
    userName: string;
}

const HomeScreen = ({ onStartPomodoro, onStudyTogether, lastRefresh, userName }: HomeScreenProps) => {
    const [showActivity, setShowActivity] = useState(false);
    const [stats, setStats] = useState({
        totalPomodoros: 0,
        totalFocusHours: 0,
        todayFocus: "0h 0m",
        thisWeekFocus: "0h 0m",
        dailyAvg: "0h 0m",
        streak: 0,
    });
    const [chartData, setChartData] = useState<Array<{ day: string; hours: number; color: string }>>([]);

    useEffect(() => {
        loadStats();
    }, [lastRefresh]);

    const formatTime = (seconds: number): string => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        return `${hours}h ${minutes}m`;
    };

    const loadStats = async () => {
        const [todaySeconds, weekSeconds, avgSeconds, chartData, totalPomodoros, totalHours, currentStreak] = await Promise.all([
            storageService.getTodayFocusTime(),
            storageService.getWeekFocusTime(),
            storageService.getDailyAverage(),
            storageService.getWeekChartData(),
            storageService.getTotalPomodoros(),
            storageService.getTotalFocusHours(),
            storageService.getCurrentStreak(),
        ]);

        setStats({
            totalPomodoros,
            totalFocusHours: parseFloat(totalHours.toFixed(1)),
            todayFocus: formatTime(todaySeconds),
            thisWeekFocus: formatTime(weekSeconds),
            dailyAvg: formatTime(avgSeconds),
            streak: currentStreak,
        });
        setChartData(chartData);
    };




    const renderTrendItem = (label: string, timeStr: string, alignRight = false) => {
        const parts = timeStr.split(' ');
        const h = parts[0].replace('h', '');
        const m = parts.length > 1 ? parts[1].replace('m', '') : '0';

        return (
            <View style={[styles.trendItem, alignRight && { alignItems: 'flex-end' }]}>
                <Text style={styles.trendLabel}>{label}</Text>
                <Text style={styles.trendValue}>
                    {h}<Text style={styles.trendUnit}>h</Text>
                    {' '}
                    {m}<Text style={styles.trendUnit}>m</Text>
                </Text>
            </View>
        );
    };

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
                        <Text style={styles.nameText}>{userName}</Text>
                    </View>
                    <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: '#FFF2EB',
                        paddingHorizontal: 16,
                        paddingVertical: 8,
                        borderRadius: 20,
                        ...Platform.select({
                            ios: {
                                shadowColor: '#FF6B00',
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.15,
                                shadowRadius: 10,
                            },
                            android: {
                                borderWidth: 1,
                                borderColor: '#FFE0C2',
                                elevation: 0,
                            }
                        })
                    }}>
                        <Text style={{ fontSize: 18, includeFontPadding: false, textAlignVertical: 'center' }}>🔥</Text>
                        <Text style={{
                            marginLeft: 8,
                            fontSize: 16,
                            fontWeight: '800',
                            color: '#FF6B00',
                            letterSpacing: 0.5,
                            includeFontPadding: false
                        }}>
                            {stats.streak}
                        </Text>
                        <Text style={{
                            marginLeft: 4,
                            fontSize: 13,
                            fontWeight: '700',
                            color: '#FF9E66',
                            marginTop: Platform.OS === 'ios' ? 2 : 0,
                            letterSpacing: 0.5,
                            includeFontPadding: false
                        }}>
                            DAYS
                        </Text>
                    </View>

                </View>

                {/* Summary Card */}
                <View style={styles.summaryCard}>
                    <View style={styles.summaryItem}>
                        <Text style={styles.summaryLabel}>Total Pomodors</Text>
                        <View style={styles.summaryValueContainer}>
                            <Ionicons name="rose-outline" size={24} color="#D32F2F" style={{ marginRight: 8 }} />
                            <Text style={styles.summaryValue}>{stats.totalPomodoros}</Text>
                        </View>
                    </View>
                    <View style={styles.separator} />
                    <View style={styles.summaryItem}>
                        <Text style={styles.summaryLabel}>Total Focus</Text>
                        <View style={styles.summaryValueContainer}>
                            <Text style={styles.summaryValue}>{stats.totalFocusHours}</Text>
                            <Text style={styles.summaryUnit}>h</Text>
                        </View>
                    </View>
                </View>

                <Text style={styles.sectionTitle}>Focus Trends</Text>

                {/* Trends Card */}
                <View style={styles.trendsCard}>
                    <View style={styles.trendsHeader}>
                        {renderTrendItem("Today Focus", stats.todayFocus)}
                        {renderTrendItem("This Week", stats.thisWeekFocus, true)}
                    </View>

                    <View style={styles.dailyAvgContainer}>
                        {renderTrendItem("Daily Avg", stats.dailyAvg)}
                    </View>

                    {/* Bar Chart */}
                    {(() => {
                        const chartWidth = width - 80;
                        const chartHeight = 160;
                        const barCount = chartData.length > 0 ? chartData.length : 7;
                        const yAxisWidth = 35; // Increased space for labels
                        const xAxisHeight = 20;
                        const graphWidth = chartWidth - yAxisWidth;
                        const graphHeight = chartHeight - xAxisHeight;

                        const barWidth = 16;
                        const gap = (graphWidth - barCount * barWidth) / (barCount + 1);
                        const ySteps = [0, 2, 4, 6, 8];

                        return (
                            <View style={styles.chartContainer}>
                                <Svg width={chartWidth} height={chartHeight}>
                                    {/* Y-axis grid lines & labels */}
                                    {ySteps.map((val) => {
                                        const y = graphHeight - (val / CHART_MAX) * graphHeight;
                                        return (
                                            <React.Fragment key={`grid-${val}`}>
                                                <SvgLine
                                                    x1={yAxisWidth}
                                                    y1={y}
                                                    x2={chartWidth}
                                                    y2={y}
                                                    stroke="#E8E8ED"
                                                    strokeWidth={1}
                                                />
                                                <SvgText
                                                    x={yAxisWidth - 8}
                                                    y={y + 4}
                                                    fontSize={11}
                                                    fill="#8E8E93"
                                                    textAnchor="end"
                                                >
                                                    {val}h
                                                </SvgText>
                                            </React.Fragment>
                                        );
                                    })}

                                    {/* Bars */}
                                    {chartData.map((item, i) => {
                                        const barHeight = (item.hours / CHART_MAX) * graphHeight;
                                        const x = yAxisWidth + gap + (gap + barWidth) * i;
                                        const y = graphHeight - barHeight;
                                        return (
                                            <React.Fragment key={`bar-${i}`}>
                                                <Rect
                                                    x={x}
                                                    y={y}
                                                    width={barWidth}
                                                    height={barHeight}
                                                    rx={6}
                                                    ry={6}
                                                    fill={item.color}
                                                />
                                                {/* Day label */}
                                                <SvgText
                                                    x={x + barWidth / 2}
                                                    y={chartHeight - 2}
                                                    fontSize={11}
                                                    fill="#8E8E93"
                                                    textAnchor="middle"
                                                    fontWeight="500"
                                                >
                                                    {item.day}
                                                </SvgText>
                                            </React.Fragment>
                                        );
                                    })}
                                </Svg>
                            </View>
                        );
                    })()}
                </View>

                {/* Action Cards */}
                <View style={styles.actionCardsContainer}>
                    {/* Start Pomodoro Card */}
                    <TouchableOpacity
                        style={[styles.actionCard, styles.pomodoroCard]}
                        onPress={onStartPomodoro}
                        activeOpacity={0.9}
                    >
                        <View style={styles.cardIconContainer}>
                            <Ionicons name="timer-outline" size={28} color="#FFF" />
                        </View>
                        <View style={styles.cardContent}>
                            <Text style={styles.cardTitle}>Start Pomodoro</Text>
                            <Text style={styles.cardSubtitle}>25 min focus session</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.7)" />
                    </TouchableOpacity>

                    {/* Study Together Card */}
                    <TouchableOpacity
                        style={[styles.actionCard, styles.studyCard]}
                        onPress={onStudyTogether}
                        activeOpacity={0.9}
                    >
                        <View style={styles.cardIconContainer}>
                            <Ionicons name="people-outline" size={28} color="#FFF" />
                        </View>
                        <View style={styles.cardContent}>
                            <Text style={styles.cardTitle}>Study Together</Text>
                            <Text style={styles.cardSubtitle}>Sync with a friend</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.7)" />
                    </TouchableOpacity>


                </View>

            </ScrollView>

            {/* Activity Modal */}
            <Modal
                visible={showActivity}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowActivity(false)}
            >
                <View style={styles.activityModalOverlay}>
                    <View style={styles.activityModalContent}>
                        <View style={styles.activityModalHeader}>
                            <Text style={styles.activityModalTitle}>Activity</Text>
                            <TouchableOpacity onPress={() => setShowActivity(false)}>
                                <Text style={{ fontSize: 16, color: '#8E8E93', fontWeight: '600' }}>Done</Text>
                            </TouchableOpacity>
                        </View>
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
                </View>
            </Modal>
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
        fontFamily: 'Neuton-Regular',
    },
    nameText: {
        fontSize: 32,
        fontFamily: 'Neuton-Regular', // Softer look
        color: COLORS.textDark,
        marginTop: 2,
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
        fontFamily: 'Neuton-Regular', // Better for numbers
        color: COLORS.textDark,
    },
    summaryUnit: {
        fontSize: 14,
        color: COLORS.textDark,
        marginLeft: 2,
        fontWeight: '600',
        marginTop: 6,
    },
    chartTitle: {
        fontSize: 18,
        fontFamily: 'Neuton-Regular',
        color: COLORS.textDark,
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 20,
        fontFamily: 'Neuton-Bold',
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
        alignItems: 'center',
        marginTop: 16,
        paddingBottom: 4,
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
    actionCardsContainer: {
        gap: 16,
        marginBottom: 30,
    },
    actionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 6,
    },
    pomodoroCard: {
        backgroundColor: '#6366F1', // Indigo
    },
    studyCard: {
        backgroundColor: '#14B8A6', // Teal
    },
    showAllCard: {
        backgroundColor: '#1F2937', // Dark gray
    },
    cardIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    cardContent: {
        flex: 1,
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#FFFFFF',
        marginBottom: 4,
        letterSpacing: 0.2,
    },
    cardSubtitle: {
        fontSize: 13,
        fontWeight: '500',
        color: 'rgba(255,255,255,0.75)',
        letterSpacing: 0.1,
    },
    activityModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'flex-end',
    },
    activityModalContent: {
        backgroundColor: COLORS.background,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 40,
    },
    activityModalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    activityModalTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: COLORS.textDark,
    },
});

export default HomeScreen;
