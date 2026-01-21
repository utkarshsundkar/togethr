import React, { useState, useEffect, useRef } from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    View,
    Image,
    TouchableOpacity,
    Alert,
    Animated,
    StatusBar,
    Dimensions,
    Easing,
    ScrollView,
    TextInput,
    Modal,
    PanResponder,
} from 'react-native';
import Svg, { Circle, G, Defs, LinearGradient, Stop } from 'react-native-svg';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FullScreenFocus from './FullScreenFocus';

const { width, height } = Dimensions.get('window');

// Responsive size constants (based on standard 375px width screen)
const RESPONSIVE_SIZES = {
    // Timer sizes
    timerSize: width * 0.667, // ~250px on 375px screen
    timerRadius: width * 0.307, // ~115px radius
    timerKnobSize: width * 0.032, // ~12px

    // Mascot sizes
    mascotSize: width * 0.587, // ~220px

    // Modal coral sizes
    coralPreviewSize: width * 0.32, // ~120px
    completionCoralSize: width * 0.747, // ~280px

    // Font sizes (responsive)
    titleFontSize: width * 0.091, // ~34px
    subtitleFontSize: width * 0.043, // ~16px
    timerFontSize: width * 0.171, // ~64px
    cardTitleFontSize: width * 0.048, // ~18px

    // Spacing
    cardPadding: width * 0.064, // ~24px
    cardMargin: width * 0.053, // ~20px
    borderRadius: width * 0.064, // ~24px
};


// Premium Color Palette
// Premium Color Palette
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
    glass: 'rgba(255, 255, 255, 0.9)',
    shadow: 'rgba(0, 0, 0, 0.05)',
};

// Quotes for Completion
const COMPLETION_QUOTES = [
    "Well done! Your mascot is happy.",
    "Focus complete! Awesome work.",
    "You did it! Another coral collected.",
    "Great session! Keep it up.",
    "Productivity level: Expert!",
];


const HomeScreen = () => {
    const [timeLeft, setTimeLeft] = useState(25 * 60); // Default 25 minutes
    const [timerActive, setTimerActive] = useState(false);
    const [initialTime, setInitialTime] = useState(25 * 60);
    const [isEditing, setIsEditing] = useState(false);
    const [inputStr, setInputStr] = useState('');
    const [showStartModal, setShowStartModal] = useState(false);
    const [showFullScreen, setShowFullScreen] = useState(false);
    const [selectedBreakTime, setSelectedBreakTime] = useState(5); // Default 5 minutes
    const [sessionBlocks, setSessionBlocks] = useState<Array<{ type: 'focus' | 'break', duration: number }>>([]);
    const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
    const [isBreakMode, setIsBreakMode] = useState(false);
    const [showInfoModal, setShowInfoModal] = useState(false);

    const QUOTES = [
        "Dream big, work hard, stay focused.",
        "Your potential is endless.",
        "Make each day your masterpiece.",
        "Focus on the goal, not the obstacle.",
        "Small steps lead to big changes.",
        "Believe you can and you're halfway there.",
        "Consistency is the key to success.",
        "Success is a journey, not a destination.",
        "Keep pushing forward.",
        "You are capable of amazing things."
    ];

    // Simple daily rotation based on day of month
    const quoteIndex = new Date().getDate() % QUOTES.length;
    const dailyQuote = QUOTES[quoteIndex];

    // Animation Values
    const scaleAnim = useRef(new Animated.Value(1)).current;

    // Calculate Pomodoro session blocks
    const calculateSessionBlocks = (focusMinutes: number, breakMinutes: number) => {
        const focusSeconds = focusMinutes * 60;
        const breakSeconds = breakMinutes * 60;

        // For sessions 25 minutes or less, no breaks
        if (focusMinutes <= 25) {
            return [{ type: 'focus' as const, duration: focusSeconds }];
        }

        // For longer sessions, use the FULL focus time as one block, then add a break
        // This gives: [Full Focus Time] -> [Break]
        const blocks: Array<{ type: 'focus' | 'break', duration: number }> = [];
        blocks.push({ type: 'focus', duration: focusSeconds });
        blocks.push({ type: 'break', duration: breakSeconds });

        return blocks;
    };

    // Get available break options based on focus duration
    const getAvailableBreakOptions = (focusMinutes: number): number[] => {
        if (focusMinutes <= 10) return [2];
        if (focusMinutes <= 30) return [2, 5];
        if (focusMinutes <= 60) return [2, 5, 10];
        if (focusMinutes <= 90) return [2, 5, 10, 15];
        return [2, 5, 10, 15, 20]; // 100-120 minutes
    };

    // Auto-adjust selected break time when focus time changes
    useEffect(() => {
        const focusMinutes = Math.floor(initialTime / 60);
        const availableOptions = getAvailableBreakOptions(focusMinutes);

        // If current selection is not in available options, pick the closest valid one
        if (!availableOptions.includes(selectedBreakTime)) {
            const closest = availableOptions[availableOptions.length - 1];
            setSelectedBreakTime(closest);
        }
    }, [initialTime]);


    const [showCompletionModal, setShowCompletionModal] = useState(false);
    const [completionQuote, setCompletionQuote] = useState("");

    // Timer Logic with Block Transitions
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (timerActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0 && timerActive) {
            // Current block completed
            const nextBlockIndex = currentBlockIndex + 1;

            if (nextBlockIndex < sessionBlocks.length) {
                // Move to next block (break or next focus)
                const nextBlock = sessionBlocks[nextBlockIndex];
                setCurrentBlockIndex(nextBlockIndex);
                setTimeLeft(nextBlock.duration);
                setIsBreakMode(nextBlock.type === 'break');

                // Alert user when break starts
                if (nextBlock.type === 'break') {
                    Alert.alert('Break Time! ☕', 'Time for a break. Relax and recharge!', [{ text: 'OK' }]);
                }
                // Timer stays active, continues to next block
            } else {
                // All blocks completed - show completion reward
                setTimerActive(false);
                setIsBreakMode(false);

                const randomQuote = COMPLETION_QUOTES[Math.floor(Math.random() * COMPLETION_QUOTES.length)];
                setCompletionQuote(randomQuote);
                setShowCompletionModal(true);

                // Auto close after 3 seconds and reset
                setTimeout(() => {
                    setShowCompletionModal(false);
                    setTimeLeft(initialTime);
                    setSessionBlocks([]);
                    setCurrentBlockIndex(0);
                }, 3000);
            }
        }
        return () => clearInterval(interval);
    }, [timerActive, timeLeft, currentBlockIndex, sessionBlocks]);

    const MAX_TIME = 120 * 60; // 120 mins
    const MIN_TIME = 10 * 60;  // 10 mins

    // Track refs for PanResponder to avoid stale closures
    const timeLeftRef = useRef(timeLeft);
    const timerActiveRef = useRef(timerActive);

    useEffect(() => {
        timeLeftRef.current = timeLeft;
        timerActiveRef.current = timerActive;
    }, [timeLeft, timerActive]);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,
            onPanResponderGrant: (evt) => handleGesture(evt),
            onPanResponderMove: (evt) => handleGesture(evt),
        })
    ).current;

    const handleGesture = (evt: any) => {
        if (timerActiveRef.current) return; // Use Ref to check active state!

        const { locationX, locationY } = evt.nativeEvent;
        const x = locationX - 125;
        const y = locationY - 125;

        // Calculate Angle in Radians (0 to 2PI)
        // atan2(y, x). y down is positive.
        // Bottom (90deg) is start.
        // We want angle coverage relative to Bottom.
        // theta is -PI to PI.
        let theta = Math.atan2(y, x);

        // Convert to [0, 2PI] relative to PI/2 (Bottom)
        // At Bottom: x=0, y=115 -> atan2(1,0) = PI/2.
        // We want this to be 0 or 2PI.
        // At Left: x=-115, y=0 -> PI. Distance from PI/2 is PI/2.
        // We want normalizedTheta to increase CW.
        // My previous deduction: Screen Y-Down -> Angle increases CW.
        // So simple atan2 should work, just shifted.

        // Let's normalize so Bottom is 0.
        // raw theta: -PI to PI.
        // target: 0 to 2PI starting at Bottom.
        // Bottom = PI/2.
        // theta - PI/2.
        // If < 0, + 2PI.
        let normalized = theta - (Math.PI / 2);
        if (normalized < 0) normalized += 2 * Math.PI;

        // Ratio 0 to 1
        const ratio = normalized / (2 * Math.PI);

        // Calculate Seconds
        let seconds = Math.round(ratio * MAX_TIME);

        // Hysteresis / Anti-Wrap Logic
        const prevSeconds = timeLeftRef.current;
        const THRESHOLD = MAX_TIME * 0.25; // 25% boundary check

        // If we are high (> 75%) and jump to low (< 25%), assume wrap-around -> clamp to MAX
        if (prevSeconds > (MAX_TIME - THRESHOLD) && seconds < THRESHOLD) {
            seconds = MAX_TIME;
        }
        // If we are low (< 25%) and jump to high (> 75%), assume wrap-around -> clamp to MIN
        else if (prevSeconds < (MIN_TIME + THRESHOLD) && seconds > (MAX_TIME - THRESHOLD)) {
            seconds = MIN_TIME;
        }

        // Clamp final value
        seconds = Math.max(MIN_TIME, Math.min(seconds, MAX_TIME));

        // Snap to nearest 60s
        seconds = Math.round(seconds / 60) * 60;

        setTimeLeft(seconds);
        setInitialTime(seconds); // Sync them so we stay in "Setup Mode"
    };

    // Derived State for Visuals
    const isSetupMode = !timerActive && timeLeft === initialTime;
    const displayProgress = isSetupMode
        ? timeLeft / MAX_TIME
        : timeLeft / initialTime;

    const toggleTimer = () => {
        // Alert.alert("Debug", "Toggle Timer Clicked"); // Debugging
        if (timerActive) {
            setTimerActive(false);
        } else {
            setShowStartModal(true);
        }
    };

    const handleContinue = () => {
        // Alert.alert("Debug", "Continue Clicked");
        setShowStartModal(false);
        setTimerActive(true);
    };

    const resetTimer = () => {
        setTimerActive(false);
        setTimeLeft(initialTime);
    };

    const skipForward = () => {
        setTimeLeft((prev) => Math.max(0, prev - 10)); // Reduces time by 10 seconds (skips forward)
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins < 10 ? '0' : ''}${mins}.${secs < 10 ? '0' : ''}${secs}`;
    };

    const handleTimeChange = (text: string) => {
        setInputStr(text);
    };

    const handleEndEditing = () => {
        setIsEditing(false);
        // Parse input: "25" or "25.30"
        // Replace : with . just in case
        const cleanText = inputStr.replace(':', '.').replace(',', '.');
        const parts = cleanText.split('.');

        let mins = 0;
        let secs = 0;

        if (parts.length >= 1) {
            mins = parseInt(parts[0], 10);
            if (isNaN(mins)) mins = 0;
        }
        if (parts.length >= 2) {
            secs = parseInt(parts[1], 10);
            if (isNaN(secs)) secs = 0;
            // Handle if user typed "30" as 30 seconds? No, usually MM.SS
            // If secs > 59, maybe add to mins?
        }

        const newTime = (mins * 60) + secs;
        if (newTime > 0) {
            setTimeLeft(newTime);
            setInitialTime(newTime);
        } else {
            // Revert or do nothing
        }
    };

    const handleStartEditing = () => {
        if (!timerActive) {
            setIsEditing(true);
            setInputStr(formatTime(timeLeft));
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Pomodoro Focus</Text>
                <Text style={styles.subtitle}>{dailyQuote}</Text>
            </View>

            {/* Main Content */}
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* Mascot Card */}
                <View style={styles.mascotCard}>
                    <View style={styles.speechBubble}>
                        <Text style={styles.speechText}>Ready to Focus! 🍅</Text>
                    </View>
                    <View style={styles.mascotPlaceholder}>
                        <Image
                            source={require('../assets/mascot.png')}
                            style={{ width: RESPONSIVE_SIZES.mascotSize, height: RESPONSIVE_SIZES.mascotSize }}
                            resizeMode="contain"
                        />
                    </View>
                </View>

                {/* Focus Timer Card */}
                <View style={styles.timerCard}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>Focus Progress</Text>
                        <TouchableOpacity onPress={() => setShowInfoModal(true)}>
                            <Text style={{ fontSize: 22, color: COLORS.textDark }}>ⓘ</Text>
                        </TouchableOpacity>
                    </View>

                    <View
                        style={{ width: RESPONSIVE_SIZES.timerSize, height: RESPONSIVE_SIZES.timerSize, justifyContent: 'center', alignItems: 'center', marginBottom: 30 }}
                        {...panResponder.panHandlers}
                    >
                        <Svg width={RESPONSIVE_SIZES.timerSize} height={RESPONSIVE_SIZES.timerSize}>
                            <Defs>
                                <LinearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
                                    <Stop offset="0" stopColor={COLORS.primary} stopOpacity="1" />
                                    <Stop offset="1" stopColor={COLORS.secondary} stopOpacity="1" />
                                </LinearGradient>
                            </Defs>

                            {/* Track Circle */}
                            <Circle
                                cx={RESPONSIVE_SIZES.timerSize / 2}
                                cy={RESPONSIVE_SIZES.timerSize / 2}
                                r={RESPONSIVE_SIZES.timerRadius}
                                stroke="#E0E0E0"
                                strokeWidth="15"
                                fill="transparent"
                            />
                            {/* Progress Circle */}
                            {/* 
                                Logic:
                                - Setup Mode (!timerActive && timeLeft===initialTime): Scale is 120 mins.
                                - Active Mode: Scale is initialTime (Duration).
                            */}
                            <G rotation="90" origin={`${RESPONSIVE_SIZES.timerSize / 2}, ${RESPONSIVE_SIZES.timerSize / 2}`}>
                                <Circle
                                    cx={RESPONSIVE_SIZES.timerSize / 2}
                                    cy={RESPONSIVE_SIZES.timerSize / 2}
                                    r={RESPONSIVE_SIZES.timerRadius}
                                    stroke="url(#grad)"
                                    strokeWidth="15"
                                    fill="transparent"
                                    strokeDasharray={2 * Math.PI * RESPONSIVE_SIZES.timerRadius}
                                    strokeDashoffset={2 * Math.PI * RESPONSIVE_SIZES.timerRadius * (1 - displayProgress)}
                                    strokeLinecap="round"
                                />
                            </G>
                            {/* Knob */}
                            <Circle
                                cx={RESPONSIVE_SIZES.timerSize / 2 + RESPONSIVE_SIZES.timerRadius * Math.cos((Math.PI / 2) + (displayProgress * 2 * Math.PI))}
                                cy={RESPONSIVE_SIZES.timerSize / 2 + RESPONSIVE_SIZES.timerRadius * Math.sin((Math.PI / 2) + (displayProgress * 2 * Math.PI))}
                                r={RESPONSIVE_SIZES.timerKnobSize}
                                fill="white"
                                stroke={COLORS.primary}
                                strokeWidth="4"
                            />
                        </Svg>
                        <View style={{ position: 'absolute', justifyContent: 'center', alignItems: 'center', pointerEvents: 'none' }}>
                            <TextInput
                                style={[styles.timerLargeText, { minWidth: 150, textAlign: 'center' }]}
                                value={isEditing ? inputStr : formatTime(timeLeft)}
                                onChangeText={handleTimeChange}
                                onFocus={handleStartEditing}
                                onBlur={handleEndEditing}
                                editable={!timerActive}
                                keyboardType="numeric"
                                returnKeyType="done"
                                maxLength={5}
                            />
                            <Text style={styles.timerStatusText}>
                                {timerActive
                                    ? (isBreakMode ? 'Break Time ☕' : 'Focus Mode 🎯')
                                    : 'Drag to Set'}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.focusLabelContainer}>
                        <Text style={styles.focusLabelText}>Stay focused for {Math.floor(initialTime / 60)} min</Text>
                    </View>

                    <View style={styles.controlsRow}>
                        <TouchableOpacity style={styles.controlBtn} onPress={resetTimer}>
                            <Text style={{ fontSize: 26, color: COLORS.textDark, fontWeight: 'bold' }}>↻</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.playPauseBtn} onPress={toggleTimer}>
                            <Text style={{ fontSize: 32, color: COLORS.white, marginLeft: timerActive ? 0 : 4 }}>
                                {timerActive ? 'II' : '▶'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.controlBtn} onPress={skipForward}>
                            <Text style={{ fontSize: 24, color: COLORS.textDark }}>⏭</Text>
                        </TouchableOpacity>
                    </View>
                </View>


            </ScrollView>

            {/* Info Modal - Smart Focus Sessions */}
            <Modal
                visible={showInfoModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowInfoModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={{
                            fontSize: 20,
                            fontWeight: '700',
                            color: COLORS.textDark,
                            marginBottom: 16,
                            textAlign: 'center',
                        }}>
                            Smart Focus Sessions
                        </Text>

                        <Text style={{
                            fontSize: 15,
                            color: COLORS.textDark,
                            lineHeight: 22,
                            marginBottom: 12,
                        }}>
                            This app helps you stay focused using the Pomodoro method.
                        </Text>

                        <Text style={{
                            fontSize: 15,
                            color: COLORS.textDark,
                            lineHeight: 22,
                            marginBottom: 12,
                        }}>
                            Your focus time is split into sessions with breaks added automatically.
                        </Text>

                        <Text style={{
                            fontSize: 15,
                            color: COLORS.textDark,
                            lineHeight: 22,
                            marginBottom: 20,
                        }}>
                            Just set the time and focus — we'll handle the rest.
                        </Text>

                        <TouchableOpacity
                            style={styles.modalMainButton}
                            onPress={() => setShowInfoModal(false)}
                        >
                            <Text style={styles.modalMainButtonText}>Got it!</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Start Popup Modal */}
            <Modal
                visible={showStartModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowStartModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        {/* Coral Reward Preview - Dynamic based on duration */}
                        <Image
                            source={
                                Math.floor(initialTime / 60) < 20
                                    ? require('../assets/yellow_coral.png')
                                    : Math.floor(initialTime / 60) < 50
                                        ? require('../assets/pink_coral.png')
                                        : Math.floor(initialTime / 60) < 90
                                            ? require('../assets/lavender_coral.png')
                                            : require('../assets/red_coral.png')
                            }
                            style={{
                                width: RESPONSIVE_SIZES.coralPreviewSize,
                                height: RESPONSIVE_SIZES.coralPreviewSize,
                                marginBottom: 16,
                                transform: [{
                                    scale: (Math.floor(initialTime / 60) >= 50 && Math.floor(initialTime / 60) < 90) ? 1 : 1.4
                                }]
                            }}
                            resizeMode="contain"
                        />
                        <Text style={{
                            fontSize: 16,
                            color: COLORS.textDark,
                            textAlign: 'center',
                            marginBottom: 16,
                            fontWeight: '600'
                        }}>
                            Complete your focus session to feed your mascot! 🌸
                        </Text>

                        {/* Break Time Selector */}
                        <View style={styles.breakTimeSelector}>
                            <Text style={styles.breakTimeLabel}>Break Time</Text>
                            <View style={styles.breakTimeOptions}>
                                {getAvailableBreakOptions(Math.floor(initialTime / 60)).map((minutes) => (
                                    <TouchableOpacity
                                        key={minutes}
                                        style={[
                                            styles.breakTimeOption,
                                            selectedBreakTime === minutes && styles.breakTimeOptionActive
                                        ]}
                                        onPress={() => setSelectedBreakTime(minutes)}
                                    >
                                        <Text style={[
                                            styles.breakTimeOptionText,
                                            selectedBreakTime === minutes && styles.breakTimeOptionTextActive
                                        ]}>
                                            {minutes}m
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* UX Note for Multiple Breaks */}
                            {(() => {
                                const focusMinutes = Math.floor(initialTime / 60);
                                const numBlocks = Math.ceil(focusMinutes / 25);
                                const numBreaks = numBlocks > 1 ? numBlocks - 1 : 0;

                                if (numBreaks > 1) {
                                    return (
                                        <Text style={styles.breakNote}>
                                            {numBreaks} × {selectedBreakTime}min breaks will be added between focus sessions
                                        </Text>
                                    );
                                }
                                return null;
                            })()}
                        </View>

                        <TouchableOpacity style={styles.modalMainButton} onPress={() => {
                            // Calculate session blocks based on focus time and selected break time
                            const focusMinutes = Math.floor(initialTime / 60);
                            const blocks = calculateSessionBlocks(focusMinutes, selectedBreakTime);

                            setSessionBlocks(blocks);
                            setCurrentBlockIndex(0);
                            // Use initialTime instead of blocks[0].duration to preserve user's selected time
                            setTimeLeft(initialTime);
                            setIsBreakMode(false);

                            setShowStartModal(false);
                            setTimerActive(true);
                            setShowFullScreen(true);
                        }}>
                            <Text style={styles.modalMainButtonText}>Start Focus Session</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.modalCloseButton} onPress={() => setShowStartModal(false)}>
                            <Text style={{ color: COLORS.textLight }}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Completion Reward Modal (Sticker Overlay) */}
            <Modal
                visible={showCompletionModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowCompletionModal(false)}
            >
                <View style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: 'rgba(255, 255, 255, 0.8)', // Lighter, dreamier background
                }}>
                    <Animated.View style={{
                        alignItems: 'center',
                        justifyContent: 'center',
                        transform: [{ scale: scaleAnim }], // Use the existing scaleAnim for pop effect
                        padding: 30,
                    }}>
                        {/* Sparkles / Confetti decoration (Text-based for simplicity & performance) */}
                        <Text style={{ position: 'absolute', top: -40, left: -20, fontSize: 40 }}>✨</Text>
                        <Text style={{ position: 'absolute', top: 20, right: -40, fontSize: 30 }}>🎉</Text>
                        <Text style={{ position: 'absolute', bottom: -10, left: -30, fontSize: 30 }}>✨</Text>
                        <Text style={{ position: 'absolute', bottom: 40, right: -20, fontSize: 40 }}>🎊</Text>
                        <Text style={{ position: 'absolute', top: -50, right: 30, fontSize: 24 }}>✨</Text>

                        <Image
                            source={
                                Math.floor(initialTime / 60) < 20
                                    ? require('../assets/yellow_coral.png')
                                    : Math.floor(initialTime / 60) < 50
                                        ? require('../assets/pink_coral.png')
                                        : Math.floor(initialTime / 60) < 90
                                            ? require('../assets/lavender_coral.png')
                                            : require('../assets/red_coral.png')
                            }
                            style={{
                                width: RESPONSIVE_SIZES.completionCoralSize,
                                height: RESPONSIVE_SIZES.completionCoralSize,
                                marginBottom: 20,
                                shadowColor: COLORS.primary,
                                shadowOffset: { width: 0, height: 10 },
                                shadowOpacity: 0.3,
                                shadowRadius: 20,
                                transform: [{
                                    scale: (Math.floor(initialTime / 60) >= 50 && Math.floor(initialTime / 60) < 90) ? 1 : 1.4
                                }]
                            }}
                            resizeMode="contain"
                        />
                        <Text style={{
                            fontSize: 32,
                            fontWeight: '800',
                            color: COLORS.primary,
                            textAlign: 'center',
                            marginBottom: 8,
                            letterSpacing: 0.5,
                        }}>
                            CONGRATULATIONS!
                        </Text>
                        <Text style={{
                            fontSize: 18,
                            fontWeight: '600',
                            color: COLORS.textDark,
                            textAlign: 'center',
                            marginBottom: 4,
                        }}>
                            You fed your mascot!
                        </Text>
                        <Text style={{
                            fontSize: 15,
                            fontStyle: 'italic',
                            color: COLORS.textLight,
                            textAlign: 'center',
                            marginTop: 10,
                            maxWidth: 260,
                        }}>
                            "{completionQuote}"
                        </Text>
                    </Animated.View>
                </View>
            </Modal>

            {/* Full Screen Mode - Wrapped in Modal for Restriction */}
            <Modal
                visible={showFullScreen}
                animationType="fade"
                onRequestClose={() => {
                    // Prevent hardware back button from closing immediately
                    // User must use the on-screen back button to confirm exit
                }}
            >
                <FullScreenFocus
                    visible={showFullScreen}
                    onClose={() => {
                        setShowFullScreen(false);
                        // User confirmed exit, so maybe stop timer?
                        // "confirm to leave focus mode" implies aborting.
                        setTimerActive(false);
                    }}
                    timeLeft={timeLeft}
                    initialTime={initialTime}
                    isActive={timerActive}
                    onToggle={toggleTimer}
                    isBreakMode={isBreakMode}
                />
            </Modal>
        </SafeAreaView >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 10,
    },
    title: {
        fontSize: RESPONSIVE_SIZES.titleFontSize,
        fontWeight: '800',
        color: COLORS.textDark,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: RESPONSIVE_SIZES.subtitleFontSize,
        color: COLORS.textLight,
        marginTop: 4,
    },
    scrollView: {
        flex: 1,
        width: '100%',
    },
    content: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 20,
        alignItems: 'center',
        paddingBottom: 110,
    },
    card: {
        width: '100%',
        backgroundColor: COLORS.surface,
        borderRadius: 24,
        padding: 24,
        marginBottom: 20,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
        elevation: 2,
    },
    cardTitle: {
        fontSize: RESPONSIVE_SIZES.cardTitleFontSize,
        fontWeight: '700',
        color: COLORS.textDark,
        marginBottom: 16,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginBottom: 16,
    },
    bigNumber: {
        fontSize: 48,
        fontWeight: '800',
        color: COLORS.primary,
    },
    unit: {
        fontSize: 18,
        fontWeight: '500',
        color: COLORS.textLight,
        marginLeft: 8,
    },
    addButton: {
        backgroundColor: COLORS.primary,
        paddingVertical: 14,
        borderRadius: 16,
        alignItems: 'center',
    },
    addButtonText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '600',
    },
    presetContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    presetButton: {
        flex: 1,
        backgroundColor: '#E1F5FE',
        paddingVertical: 14,
        marginHorizontal: 5,
        borderRadius: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(92, 201, 250, 0.2)',
    },
    presetText: {
        color: COLORS.primary,
        fontWeight: '700',
        fontSize: 16,
    },
    timerContainer: {
        alignItems: 'center',
        paddingVertical: 10,
    },
    timerText: {
        fontSize: 36,
        fontWeight: '700',
        color: COLORS.textDark,
        fontVariant: ['tabular-nums'],
    },
    timerLabel: {
        fontSize: 14,
        color: COLORS.textLight,
        marginBottom: 16,
    },
    cancelButton: {
        paddingVertical: 8,
        paddingHorizontal: 20,
    },

    cancelButtonText: {
        color: COLORS.textLight,
        fontWeight: '600',
        fontSize: 14,
    },
    mascotCard: {
        width: '100%',
        backgroundColor: COLORS.surface,
        borderRadius: 24,
        padding: 24,
        alignItems: 'center',
        marginBottom: 24,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    speechBubble: {
        backgroundColor: '#E1F5FE',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginBottom: 16,
    },
    speechText: {
        color: COLORS.primary,
        fontWeight: '600',
        fontSize: 14,
    },
    timerCard: {
        width: '100%',
        backgroundColor: COLORS.surface,
        borderRadius: 30,
        padding: 24,
        marginBottom: 24,
        alignItems: 'center',
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.1,
        shadowRadius: 24,
        elevation: 4,
    },
    cardHeader: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
    },
    progressCircle: {
        width: 250,
        height: 250,
        borderRadius: 125,
        borderWidth: 15,
        borderColor: '#E0E0E0',
        borderTopColor: COLORS.primary, // Simulate progress
        borderRightColor: COLORS.primary, // Simulate progress
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30,
        transform: [{ rotate: '-45deg' }]
    },
    innerCircle: {
        width: 200,
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
        transform: [{ rotate: '45deg' }] // Counter rotate text
    },
    timerLargeText: {
        fontSize: RESPONSIVE_SIZES.timerFontSize,
        fontWeight: '700',
        color: COLORS.textDark,
        fontVariant: ['tabular-nums'],
    },
    timerStatusText: {
        fontSize: 16,
        color: COLORS.textLight,
        marginTop: 8,
        fontWeight: '500',
    },
    focusLabelContainer: {
        backgroundColor: '#F5F5F5',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        marginBottom: 30,
    },
    focusLabelText: {
        color: COLORS.textDark,
        fontWeight: '600',
        fontSize: 14,
    },
    controlsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 30,
    },
    controlBtn: {
        padding: 12,
        backgroundColor: '#F5F5F5',
        borderRadius: 50,
    },
    playPauseBtn: {
        width: 72,
        height: 72,
        backgroundColor: COLORS.textDark, // Image shows dark button
        borderRadius: 36,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 5,
    },
    mascotPlaceholder: {
        width: 220,
        height: 220,
        // backgroundColor: '#F0F4F8', // Optional: visualize the empty space
        borderRadius: 110,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    modalContent: {
        width: '100%',
        backgroundColor: COLORS.surface,
        borderRadius: 24,
        padding: 24,
        alignItems: 'center',
    },
    modalMainButton: {
        width: '100%',
        backgroundColor: COLORS.primary,
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        marginBottom: 16,
    },
    modalMainButtonText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '700',
    },
    modalSecondaryButton: {
        width: '100%',
        backgroundColor: '#F0F4F8',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        marginBottom: 16,
    },
    modalSecondaryButtonText: {
        color: COLORS.textDark,
        fontSize: 16,
        fontWeight: '600',
    },
    modalCloseButton: {
        padding: 10,
    },
    breakTimeSelector: {
        width: '100%',
        marginBottom: 20,
    },
    breakTimeLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.textLight,
        marginBottom: 10,
        textAlign: 'center',
    },
    breakTimeOptions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 8,
    },
    breakTimeOption: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 8,
        backgroundColor: COLORS.white,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: 'transparent',
        alignItems: 'center',
    },
    breakTimeOptionActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    breakTimeOptionText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.textDark,
    },
    breakTimeOptionTextActive: {
        color: COLORS.white,
    },
    breakNote: {
        fontSize: 12,
        color: COLORS.textLight,
        textAlign: 'center',
        marginTop: 10,
        fontStyle: 'italic',
        lineHeight: 16,
    }
});

export default HomeScreen;
