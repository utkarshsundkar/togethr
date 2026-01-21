import React, { useState, useEffect, useRef } from 'react';
import {
    SafeAreaView,
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    Alert,
    Dimensions,
    Animated,
    Easing,
    Image, // Added Image
} from 'react-native';
import Svg, { Circle, G, Defs, LinearGradient, Stop, Path } from 'react-native-svg';
import Ionicons from 'react-native-vector-icons/Ionicons';

const { width, height } = Dimensions.get('window');

// Responsive size constants (based on standard 375px width screen)
const RESPONSIVE_SIZES = {
    // Full screen timer
    timerSize: width * 0.853, // ~320px on 375px screen
    timerRadius: width * 0.347, // ~130px radius

    // Mascot
    mascotSize: width * 0.747, // ~280px

    // Font sizes
    timerFontSize: width * 0.171, // ~64px
    labelFontSize: width * 0.048, // ~18px
};

const COLORS = {
    primary: '#8A7AFF',   // Primary Accent (Background)
    white: '#FFFFFF',
    textLight: 'rgba(255, 255, 255, 0.7)', // Keep light for dark bg
    gold: '#34C759',      // Success Green
    orange: '#FFA500',    // Fire effect
};

const AnimatedG = Animated.createAnimatedComponent(G);

interface FullScreenFocusProps {
    visible: boolean;
    onClose: () => void;
    timeLeft: number;
    initialTime: number;
    isActive: boolean;
    onToggle: () => void;
    isBreakMode?: boolean;
}

const FullScreenFocus = ({ visible, onClose, timeLeft, initialTime, isActive, onToggle, isBreakMode = false }: FullScreenFocusProps) => {
    // Animation Refs - Always called
    const spinValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            // Main Rotation Loop
            Animated.loop(
                Animated.timing(spinValue, {
                    toValue: 1,
                    duration: 8000,
                    easing: Easing.linear,
                    useNativeDriver: false,
                })
            ).start();
        } else {
            spinValue.setValue(0);
        }
    }, [visible, spinValue]);

    // Interpolations - Always defined
    const spin = spinValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 360]
    });

    const spinReverse = spinValue.interpolate({
        inputRange: [0, 1],
        outputRange: [360, 0]
    });

    const handleBackPress = () => {
        Alert.alert(
            "Exit Focus Mode?",
            "Are you sure you want to leave focus mode?",
            [
                { text: "No", style: "cancel" },
                { text: "Yes", onPress: onClose }
            ]
        );
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const progress = timeLeft / initialTime;

    // Size Constants
    const size = RESPONSIVE_SIZES.timerSize;
    const r = RESPONSIVE_SIZES.timerRadius;
    const cx = size / 2;
    const cy = size / 2;

    // Knob Position
    const angle = (Math.PI / 2) + (progress * 2 * Math.PI);
    const knobX = cx + r * Math.cos(angle);
    const knobY = cy + r * Math.sin(angle);

    if (!visible) return null;

    return (
        <View style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
                        {/* Using Unicode Arrow for reliability */}
                        <Text style={{ fontSize: 32, color: COLORS.white, fontWeight: 'bold' }}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Focus++</Text>
                    <View style={{ width: 28 }} />
                </View>

                {/* Mascot Image */}
                <View style={styles.mascotContainer}>
                    <Image
                        source={require('../assets/mascot.png')}
                        style={{ width: RESPONSIVE_SIZES.mascotSize, height: RESPONSIVE_SIZES.mascotSize }}
                        resizeMode="contain"
                    />
                </View>

                {/* Dr. Strange Portal Timer */}
                <View style={styles.timerContainer}>
                    <Svg width={size} height={size}>
                        <Defs>
                            <LinearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="0">
                                <Stop offset="0" stopColor="#FFD700" stopOpacity="1" />
                                <Stop offset="0.5" stopColor="#FFA500" stopOpacity="1" />
                                <Stop offset="1" stopColor="#FF4500" stopOpacity="1" />
                            </LinearGradient>
                        </Defs>

                        {/* 1. Base Thin Ring (Static, faint) */}
                        <Circle
                            cx={cx}
                            cy={cy}
                            r={r}
                            stroke="#FF8C00"
                            strokeWidth="1"
                            strokeOpacity="0.2"
                            fill="transparent"
                        />

                        {/* 2. Rotating Fire Portal (Outer) */}
                        <AnimatedG origin={`${cx}, ${cy}`} rotation={spin}>
                            {/* Dashed chaotic ring */}
                            <Circle
                                cx={cx}
                                cy={cy}
                                r={r + 5}
                                stroke="#FFD700"
                                strokeWidth="1"
                                strokeDasharray="5, 15, 2, 8"
                                strokeOpacity="0.8"
                                fill="transparent"
                            />
                            {/* Second layer offset */}
                            <Circle
                                cx={cx}
                                cy={cy}
                                r={r + 2}
                                stroke="#FFA500"
                                strokeWidth="0.5"
                                strokeDasharray="10, 5, 20, 2"
                                strokeOpacity="0.6"
                                fill="transparent"
                            />
                        </AnimatedG>

                        {/* 3. Rotating Fire Portal (Inner, Counter) */}
                        <AnimatedG origin={`${cx}, ${cy}`} rotation={spinReverse}>
                            <Circle
                                cx={cx}
                                cy={cy}
                                r={r - 5}
                                stroke="#FF4500" // Red-Orange
                                strokeWidth="1"
                                strokeDasharray="3, 10, 1, 5"
                                strokeOpacity="0.7"
                                fill="transparent"
                            />
                        </AnimatedG>

                        {/* 4. Progress Thread (Thin Golden Line) */}
                        <G rotation="90" origin={`${cx}, ${cy}`}>
                            <Circle
                                cx={cx}
                                cy={cy}
                                r={r}
                                stroke="url(#goldGrad)"
                                strokeWidth="2"
                                fill="transparent"
                                strokeDasharray={2 * Math.PI * r}
                                strokeDashoffset={2 * Math.PI * r * (1 - progress)}
                                strokeLinecap="round"
                            />
                        </G>

                        {/* 5. Simple Small Dot Knob */}
                        <G x={knobX} y={knobY}>
                            <Circle r="4" fill="#FFFFFF" />
                            <Circle r="6" fill="#FFD700" opacity="0.6" />
                        </G>
                    </Svg>

                    <View style={styles.timerTextContainer}>
                        <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
                        <Text style={styles.timerLabel}>{isBreakMode ? 'Break Time ☕' : 'Focusing...'}</Text>
                    </View>
                </View>

            </SafeAreaView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: COLORS.primary,
        zIndex: 1000,
    },
    safeArea: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 10,
    },
    backButton: {
        padding: 8,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: COLORS.white,
    },
    mascotContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    mascotPlaceholder: {
        // Can be simpler now that we have image
        justifyContent: 'center',
        alignItems: 'center',
    },
    mascotText: {
        color: COLORS.textLight,
        fontWeight: '500',
    },
    timerContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 80,
    },
    timerTextContainer: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
    },
    timerText: {
        fontSize: RESPONSIVE_SIZES.timerFontSize,
        fontWeight: '800',
        color: COLORS.white,
        fontVariant: ['tabular-nums'],
    },
    timerLabel: {
        fontSize: RESPONSIVE_SIZES.labelFontSize,
        color: COLORS.textLight,
        marginTop: 8,
    }
});

export default FullScreenFocus;
