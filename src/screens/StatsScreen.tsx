import React, { useState } from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    View,
    ScrollView,
    Dimensions,
    Image,
    FlatList,
    TouchableOpacity,
    Alert
} from 'react-native';

const { width, height } = Dimensions.get('window');

// Responsive size constants (based on standard 375px width screen)
const RESPONSIVE_SIZES = {
    // Header coral collection
    coralCollectionWidth: width * 0.8, // ~300px on 375px screen
    coralCollectionHeight: width * 0.533, // ~200px (maintaining aspect ratio)

    // Coral icons in list
    coralIconSize: width * 0.085, // ~32px

    // Font sizes
    headerTitleFontSize: width * 0.064, // ~24px
    headerNumberFontSize: width * 0.107, // ~40px
};

// User Defined Palette (Final)
const COLORS = {
    background: '#F2F0F7',
    surface: '#EAEAFA',    // Surface/Card
    primary: '#8A7AFF',    // Primary Accent
    secondary: '#C9C4F5',  // Secondary Accent
    success: '#34C759',    // Success
    textDark: '#1C1C1E',   // Primary Text
    textLight: '#6D6D72',  // Secondary Text
    white: '#FFFFFF',
    shadow: 'rgba(0, 0, 0, 0.05)',
};

// Helper function to get coral image based on duration
const getCoralImage = (durationMinutes: number) => {
    if (durationMinutes < 20) {
        return require('../assets/yellow_coral.png');
    } else if (durationMinutes < 50) {
        return require('../assets/pink_coral.png');
    } else if (durationMinutes < 90) {
        return require('../assets/lavender_coral.png');
    } else {
        return require('../assets/red_coral.png');
    }
};

// Helper function to get day name
const getDayName = (dateStr: string) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const date = new Date(dateStr);
    return days[date.getDay()];
};

// Mock Data with session durations (in minutes)
const MOCK_DATA = [
    {
        id: '1',
        day: '27',
        month: 'Today',
        date: '2026-01-27',
        sessions: [
            { duration: 15, id: 's1' },
            { duration: 25, id: 's2' },
            { duration: 60, id: 's3' },
            { duration: 30, id: 's4' }
        ]
    },
    {
        id: '2',
        day: '26',
        month: 'Jan',
        date: '2026-01-26',
        sessions: [
            { duration: 50, id: 's5' }
        ]
    },
    {
        id: '3',
        day: '22',
        month: 'Jan',
        date: '2026-01-22',
        sessions: [
            { duration: 15, id: 's6' },
            { duration: 25, id: 's7' },
            { duration: 40, id: 's8' }
        ]
    },
    {
        id: '4',
        day: '20',
        month: 'Jan',
        date: '2026-01-20',
        sessions: [
            { duration: 10, id: 's9' },
            { duration: 15, id: 's10' },
            { duration: 25, id: 's11' },
            { duration: 30, id: 's12' },
            { duration: 45, id: 's13' },
            { duration: 60, id: 's14' }
        ]
    },
    {
        id: '5',
        day: '12',
        month: 'Jan',
        date: '2026-01-12',
        sessions: [
            { duration: 25, id: 's15' },
            { duration: 30, id: 's16' }
        ]
    },
    {
        id: '6',
        day: '02',
        month: 'Jan',
        date: '2026-01-02',
        sessions: [
            { duration: 50, id: 's17' }
        ]
    },
    {
        id: '7',
        day: '01',
        month: 'Jan',
        date: '2026-01-01',
        sessions: [
            { duration: 15, id: 's18' },
            { duration: 25, id: 's19' },
            { duration: 60, id: 's20' }
        ]
    },
];

const StatsScreen = () => {
    // Calculate total sessions
    const totalCorals = MOCK_DATA.reduce((acc, item) => acc + item.sessions.length, 0);

    const handleCoralPress = (session: any, dayInfo: any) => {
        const dayName = getDayName(dayInfo.date);
        Alert.alert(
            'Session Details',
            `Day: ${dayName}\nDuration: ${session.duration} minutes`,
            [{ text: 'OK' }]
        );
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.row}>
            {/* Date Column */}
            <View style={styles.dateColumn}>
                <Text style={styles.dayText}>{item.day}</Text>
                <Text style={styles.monthText}>{item.month}</Text>
            </View>

            {/* Corals Grid */}
            <View style={styles.coralsGrid}>
                {item.sessions.map((session: any) => (
                    <TouchableOpacity
                        key={session.id}
                        onPress={() => handleCoralPress(session, item)}
                        activeOpacity={0.7}
                    >
                        <Image
                            source={getCoralImage(session.duration)}
                            style={styles.coralIcon}
                            resizeMode="contain"
                        />
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Header Section */}
            <View style={styles.header}>
                <View style={styles.headerContent}>
                    <Text style={styles.headerTitle}>
                        Have <Text style={{ fontSize: RESPONSIVE_SIZES.headerNumberFontSize, color: COLORS.textDark }}>{totalCorals}</Text> corals
                    </Text>
                    {/* Coral Collection Display */}
                    <Image
                        source={require('../assets/coral_collection.png')}
                        style={styles.headerMascot}
                        resizeMode="contain"
                    />
                </View>
            </View>

            {/* List Section - White Card Appearance */}
            <View style={styles.listContainer}>
                <FlatList
                    data={MOCK_DATA}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingTop: 50,
        paddingHorizontal: 24,
        paddingBottom: 50,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    headerTitle: {
        fontSize: RESPONSIVE_SIZES.headerTitleFontSize,
        fontWeight: '600',
        color: COLORS.textLight,
        flex: 1,
    },
    coralCollectionContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    coralImageWrapper: {
        alignItems: 'center',
        marginTop: 20,
        paddingRight: 40,
    },
    headerMascot: {
        width: RESPONSIVE_SIZES.coralCollectionWidth,
        height: RESPONSIVE_SIZES.coralCollectionHeight,
        marginRight: -50,
    },
    listContainer: {
        flex: 1,
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingTop: 30,
        paddingHorizontal: 24,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 10,
    },
    listContent: {
        paddingBottom: 100, // Space for TabBar
    },
    row: {
        flexDirection: 'row',
        marginBottom: 32, // Spacing between rows
        alignItems: 'flex-start',
    },
    dateColumn: {
        width: 50,
        alignItems: 'center',
        marginRight: 20,
    },
    dayText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.textLight,
        marginBottom: 2,
    },
    monthText: {
        fontSize: 12,
        color: '#A0A0A5', // Lighter grey for month
        fontWeight: '500',
    },
    coralsGrid: {
        flex: 1,
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12, // Gap between items
        paddingTop: 4, // Align vaguely with the day number
    },
    coralIcon: {
        width: RESPONSIVE_SIZES.coralIconSize,
        height: RESPONSIVE_SIZES.coralIconSize,
    }
});

export default StatsScreen;
