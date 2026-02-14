import React, { useState, useEffect, useRef } from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    Dimensions,
    Platform,
    Alert,
    PanResponder,
    Animated,
    TextInput,
} from 'react-native';
import Svg, { Circle, G, Defs, LinearGradient as SvgLinearGradient, Stop, Line } from 'react-native-svg';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { firebaseSyncService as syncService } from '../services/firebaseSyncService';
import storageService from '../services/storageService';

const { width } = Dimensions.get('window');

const RESPONSIVE_SIZES = {
    timerSize: width * 0.85,
    timerRadius: width * 0.35,
    timerFontSize: width * 0.22,
};

const COLORS = {
    background: '#FAFBFC',
    surface: '#FFFFFF',
    primary: '#6C5CE7',
    primaryLight: '#A29BFE',
    accent: '#00D2D3',
    textDark: '#2D3436',
    textLight: '#636E72',
    cardBg: '#FFFFFF',
    shadow: 'rgba(108, 92, 231, 0.15)',
};

interface SharedFocusScreenProps {
    onClose: () => void;
    roomCode: string;
    userName?: string;
    partnerName?: string;
    isHost?: boolean;
}

const SharedFocusScreen = ({
    onClose,
    roomCode,
    userName = 'You',
    partnerName = 'Friend',
    isHost = true
}: SharedFocusScreenProps) => {
    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [timerActive, setTimerActive] = useState(false);
    const [partnerTimeLeft, setPartnerTimeLeft] = useState(25 * 60);
    const [partnerActive, setPartnerActive] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [partnerNameState, setPartnerName] = useState(partnerName);
    const [initialTime, setInitialTime] = useState(25 * 60);
    const [isEditing, setIsEditing] = useState(false);
    const [inputStr, setInputStr] = useState('');

    const MAX_TIME = 120 * 60;
    const MIN_TIME = 60;

    const timeLeftRef = useRef(timeLeft);
    const timerActiveRef = useRef(timerActive);

    useEffect(() => {
        timeLeftRef.current = timeLeft;
        timerActiveRef.current = timerActive;
    }, [timeLeft, timerActive]);

    const handleGesture = (evt: any) => {
        if (timerActiveRef.current || !isHost) return;

        const { locationY } = evt.nativeEvent;
        const sliderHeight = 300;
        const clampedY = Math.max(0, Math.min(locationY, sliderHeight));
        const ratio = 1 - (clampedY / sliderHeight); // Inverted: top = max, bottom = min

        let seconds = Math.round(ratio * MAX_TIME);
        seconds = Math.max(MIN_TIME, Math.min(seconds, MAX_TIME));
        seconds = Math.round(seconds / 60) * 60;

        setTimeLeft(seconds);
        setInitialTime(seconds);
    };

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => !timerActiveRef.current && isHost,
            onMoveShouldSetPanResponder: () => !timerActiveRef.current && isHost,
            onPanResponderGrant: (evt) => handleGesture(evt),
            onPanResponderMove: (evt) => handleGesture(evt),
            onPanResponderRelease: () => { },
        })
    ).current;

    const handleTimeChange = (text: string) => {
        setInputStr(text);
    };

    const handleEndEditing = () => {
        setIsEditing(false);
        const mins = parseInt(inputStr, 10);
        if (!isNaN(mins) && mins > 0 && mins <= 120) {
            const newTime = mins * 60;
            setTimeLeft(newTime);
            setInitialTime(newTime);
        }
    };

    const handleStartEditing = () => {
        if (!timerActive && isHost) {
            setIsEditing(true);
            setInputStr(Math.floor(timeLeft / 60).toString());
        }
    };

    // Monitor connection
    useEffect(() => {
        const unsubscribe = syncService.monitorConnection(setIsConnected);
        return () => unsubscribe();
    }, []);

    // Initialize room or join room
    useEffect(() => {
        const initRoom = async () => {
            try {
                if (isHost) {
                    await syncService.createRoom(roomCode, userName);
                } else {
                    const joined = await syncService.joinRoom(roomCode, userName);
                    if (!joined) {
                        Alert.alert('Error', 'Room not found!');
                        onClose();
                        return;
                    }
                }

                // Subscribe to room updates
                const unsubscribe = syncService.subscribeToRoom(roomCode, (roomState) => {
                    const partnerData = isHost ? roomState.guest : roomState.host;
                    if (partnerData) {
                        setPartnerTimeLeft(partnerData.timeLeft);
                        setPartnerActive(partnerData.isActive);
                        setPartnerName(partnerData.userName);

                        // --- AUTO SYNC LOGIC ---
                        if (!isHost) {
                            // I AM GUEST: strictly follow the Host
                            if (timerActive !== partnerData.isActive) {
                                console.log(`[GUEST] Syncing: ${timerActive} -> ${partnerData.isActive}`);
                                setTimerActive(partnerData.isActive);
                            }

                            const diff = Math.abs(timeLeft - partnerData.timeLeft);
                            if (diff > 1 || (!partnerData.isActive && diff > 0)) {
                                setTimeLeft(partnerData.timeLeft);
                            }
                        } else {
                            // I AM HOST: I control the timer
                            console.log(`[HOST] Partner: active=${partnerData.isActive}`);
                        }
                    }
                });

                return unsubscribe;
            } catch (error) {
                console.error('Error initializing room:', error);
                Alert.alert('Error', 'Failed to connect to room');
                onClose();
                return () => { }; // Return a no-op function in case of error
            }
        };

        let unsubscribe: (() => void) | undefined;

        initRoom().then((unsub) => {
            unsubscribe = unsub;
        });

        return () => {
            if (unsubscribe) {
                unsubscribe();
            }
            // Clean up room on unmount
            syncService.leaveRoom(roomCode, isHost).catch(console.error);
        };
    }, [roomCode, isHost, userName, onClose]);

    // Update sync service when our timer changes
    useEffect(() => {
        // We sync regardless of connection state (Firebase handles offline queueing)
        // Also ensure we don't spam if nothing changed significantly
        syncService.updateUserState(roomCode, isHost, timeLeft, timerActive)
            .catch(err => console.error("Sync failed:", err));
    }, [timeLeft, timerActive, roomCode, isHost]);

    // Local timer countdown
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (timerActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => {
                    const newValue = Math.max(0, prev - 1);
                    if (newValue === 0) {
                        // Timer finished!
                        setTimerActive(false);
                        storageService.saveSession({
                            startTime: Date.now() - 25 * 60 * 1000,
                            endTime: Date.now(),
                            duration: 25 * 60,
                            completed: true,
                            type: 'focus',
                        });
                    }
                    return newValue;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [timerActive, timeLeft]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const toggleTimer = () => {
        setTimerActive(!timerActive);
    };

    const resetTimer = () => {
        setTimeLeft(25 * 60);
        setTimerActive(false);
    };

    const progress = 1 - timeLeft / initialTime;
    const partnerProgress = 1 - partnerTimeLeft / initialTime; // Relative to host setting

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity
                        onPress={onClose}
                        style={{
                            width: 44,
                            height: 44,
                            borderRadius: 22,
                            backgroundColor: '#FFFFFF',
                            alignItems: 'center',
                            justifyContent: 'center',
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.05,
                            shadowRadius: 4,
                            elevation: 2
                        }}
                    >
                        <Ionicons name="chevron-back" size={24} color={COLORS.textDark} />
                    </TouchableOpacity>
                    <View style={{ marginLeft: 16 }}>
                        <Text style={styles.headerTitle}>Study Together</Text>
                        <View style={styles.roomStatusContainer}>
                            <View style={[styles.connectionDot, isConnected ? styles.connected : styles.disconnected]} />
                            <Text style={styles.roomCodeText}>Room: {roomCode}</Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Partner Status */}
            <View style={styles.partnerContainer}>
                <View style={styles.partnerCard}>
                    <View style={styles.partnerAvatar}>
                        <Text style={styles.partnerAvatarText}>
                            {partnerName.charAt(0).toUpperCase()}
                        </Text>
                    </View>
                    <View style={styles.partnerInfo}>
                        <Text style={styles.partnerName}>{partnerNameState}</Text>
                        <View style={styles.partnerStatus}>
                            <View style={[styles.statusDot, partnerActive && styles.statusDotActive]} />
                            <Text style={styles.partnerStatusText}>
                                {partnerActive ? 'Focusing' : 'Idle'}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Main Timer */}
            <View style={styles.timerContainer}>
                <Text style={styles.yourLabel}>Your Timer</Text>

                {/* Tick Timer Input */}
                <View style={styles.timeInputContainer}>
                    <View style={styles.tickTimerContainer}>
                        <Svg width={300} height={300} viewBox="0 0 300 300">
                            {/* Render Ticks */}
                            {Array.from({ length: 48 }).map((_, i) => {
                                const angle = (i * 360) / 48; // 360 degrees / 48 ticks
                                const isActive = i / 48 < (1 - progress); // Active based on progress (inverted for countdown)
                                const radius = 120;
                                const tickLength = 20;

                                // Calculate start and end points for lines
                                const x1 = 150 + radius * Math.cos((angle - 90) * (Math.PI / 180));
                                const y1 = 150 + radius * Math.sin((angle - 90) * (Math.PI / 180));
                                const x2 = 150 + (radius + tickLength) * Math.cos((angle - 90) * (Math.PI / 180));
                                const y2 = 150 + (radius + tickLength) * Math.sin((angle - 90) * (Math.PI / 180));

                                return (
                                    <Line
                                        key={i}
                                        x1={x1}
                                        y1={y1}
                                        x2={x2}
                                        y2={y2}
                                        stroke={isActive ? COLORS.primary : '#E0E0E0'}
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                    />
                                );
                            })}
                        </Svg>

                        {/* Center Display Overlay */}
                        <View style={styles.centerOverlay}>
                            <Text style={styles.timerLabel}>REMAINING</Text>

                            <TouchableOpacity
                                onPress={() => {
                                    if (!timerActive && isHost) {
                                        setIsEditing(true);
                                        setInputStr(Math.floor(timeLeft / 60).toString());
                                    }
                                }}
                                activeOpacity={0.7}
                            >
                                {isEditing ? (
                                    <View style={styles.editingContainer}>
                                        <TextInput
                                            style={styles.timeInput}
                                            value={inputStr}
                                            onChangeText={handleTimeChange}
                                            onBlur={handleEndEditing}
                                            keyboardType="numeric"
                                            autoFocus
                                            selectTextOnFocus
                                            placeholder="00"
                                            placeholderTextColor={COLORS.textLight}
                                        />
                                    </View>
                                ) : (
                                    <Text style={styles.timeDisplayText}>{formatTime(timeLeft)}</Text>
                                )}
                            </TouchableOpacity>

                            <Text style={styles.subStatusText}>
                                {timerActive ? 'Focusing...' : isHost ? 'Tap to Edit' : 'Waiting...'}
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={styles.controlsRow}>
                    <TouchableOpacity style={styles.playPauseBtn} onPress={toggleTimer}>
                        <Ionicons
                            name={timerActive ? "pause" : "play"}
                            size={40}
                            color="#FFF"
                            style={{ marginLeft: timerActive ? 0 : 6 }}
                        />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Motivation Message */}
            <View style={styles.motivationContainer}>
                <Text style={styles.motivationText}>
                    {timerActive && partnerActive
                        ? "🔥 Both focusing! Keep it up!"
                        : timerActive
                            ? "You're focusing! Waiting for partner..."
                            : partnerActive
                                ? `${partnerName} is focusing! Join them!`
                                : "Start focusing together!"}
                </Text>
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
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'android' ? 40 : 10,
        paddingBottom: 10,
    },
    closeButton: {
        padding: 4,
    },
    headerCenter: {
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontFamily: 'Neuton-Bold',
        color: COLORS.textDark,
    },
    roomStatusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
    },
    connectionDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 6,
    },
    connected: {
        backgroundColor: '#00D2D3',
        shadowColor: '#00D2D3',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 3,
    },
    disconnected: {
        backgroundColor: '#FF6B6B',
    },
    roomCodeText: {
        fontSize: 12,
        color: COLORS.textLight,
        fontFamily: 'Neuton-Bold',
    },
    partnerContainer: {
        paddingHorizontal: 20,
        marginTop: 20,
    },
    partnerCard: {
        backgroundColor: COLORS.cardBg,
        borderRadius: 24,
        padding: 20,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 4,
        borderWidth: 1,
        borderColor: 'rgba(108, 92, 231, 0.08)',
    },
    partnerAvatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 3,
    },
    partnerAvatarText: {
        fontSize: 24,
        fontFamily: 'Neuton-Bold',
        color: '#FFF',
        textShadowColor: 'rgba(0,0,0,0.1)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    partnerInfo: {
        flex: 1,
    },
    partnerName: {
        fontSize: 18,
        fontFamily: 'Neuton-Bold',
        color: COLORS.textDark,
        marginBottom: 6,
        letterSpacing: 0.3,
    },
    partnerStatus: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.textLight,
        marginRight: 8,
    },
    statusDotActive: {
        backgroundColor: '#00D2D3',
        shadowColor: '#00D2D3',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 4,
    },
    partnerTime: {
        fontSize: 14,
        color: COLORS.textLight,
        fontFamily: 'Neuton-Regular',
    },
    partnerStatusText: {
        fontSize: 14,
        color: COLORS.textLight,
        fontFamily: 'Neuton-Regular',
    },
    timerContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    yourLabel: {
        fontSize: 13,
        fontFamily: 'Neuton-Bold',
        color: COLORS.textLight,
        marginBottom: 32,
        textTransform: 'uppercase',
        letterSpacing: 2,
        opacity: 0.7,
    },
    timeInputContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    tickTimerContainer: {
        width: 300,
        height: 300,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    centerOverlay: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
        width: 180,
        height: 180,
    },
    timerLabel: {
        fontSize: 14,
        fontFamily: 'Neuton-Bold',
        color: COLORS.textLight,
        marginBottom: 8,
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    timeDisplayText: {
        fontSize: 56,
        fontFamily: 'Neuton-Bold',
        color: COLORS.textDark,
        letterSpacing: -1,
        textAlign: 'center',
    },
    editingContainer: {
        alignItems: 'center',
        minWidth: 120,
    },
    timeInput: {
        fontSize: 56,
        fontFamily: 'Neuton-Bold',
        color: COLORS.primary,
        letterSpacing: -1,
        textAlign: 'center',
        padding: 0,
    },
    subStatusText: {
        fontSize: 14,
        fontFamily: 'Neuton-Regular',
        color: COLORS.textLight,
        marginTop: 8,
    },
    timerCircleContainer: {
        width: RESPONSIVE_SIZES.timerSize,
        height: RESPONSIVE_SIZES.timerSize,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 32,
    },
    timerTextContainer: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
    },
    timerText: {
        fontSize: RESPONSIVE_SIZES.timerFontSize,
        fontFamily: 'Neuton-Regular',
        color: COLORS.textDark,
        letterSpacing: -1,
        textAlign: 'center',
    },
    timerStatus: {
        fontSize: 18,
        color: COLORS.textLight,
        fontFamily: 'Neuton-Regular',
        marginTop: 4,
    },
    controlsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 32,
        marginTop: 24,
    },
    controlBtn: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    playPauseBtn: {
        width: 88,
        height: 88,
        borderRadius: 44,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.4,
        shadowRadius: 20,
        elevation: 10,
    },
    motivationContainer: {
        paddingHorizontal: 20,
        paddingBottom: 50,
        alignItems: 'center',
    },
    motivationText: {
        fontSize: 17,
        fontFamily: 'Neuton-Regular',
        color: COLORS.primary,
        textAlign: 'center',
        letterSpacing: 0.2,
        lineHeight: 24,
    },
});

export default SharedFocusScreen;
