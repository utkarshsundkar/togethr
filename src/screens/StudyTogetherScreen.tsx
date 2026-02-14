import React, { useState } from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    TextInput,
    ScrollView,
    Platform,
    Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface StudyTogetherScreenProps {
    onClose: () => void;
    onStartSession: (roomCode: string, userName?: string, partnerName?: string, isHost?: boolean) => void;
}

const COLORS = {
    background: '#F4F4F8',
    surface: '#FFFFFF',
    primary: '#7B61FF',
    secondary: '#D0C9FF',
    textDark: '#1C1C1E',
    textLight: '#8E8E93',
};

const StudyTogetherScreen = ({ onClose, onStartSession }: StudyTogetherScreenProps) => {
    const [mode, setMode] = useState<'menu' | 'create' | 'join'>('menu');
    const [roomCode, setRoomCode] = useState('');
    const [friendName, setFriendName] = useState('');

    const generateRoomCode = () => {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    };

    const handleCreateRoom = () => {
        const code = generateRoomCode();
        setRoomCode(code);
        setMode('create');
    };

    const handleJoinRoom = () => {
        setMode('join');
    };

    const renderMenu = () => (
        <View style={styles.menuContainer}>
            <View style={{ marginBottom: 20, width: 80, height: 80, borderRadius: 40, backgroundColor: '#F0EFFF', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="people" size={40} color={COLORS.primary} />
            </View>
            <Text style={styles.title}>Study Together</Text>
            <Text style={styles.subtitle}>
                Connect with a friend and stay focused together
            </Text>

            <View style={styles.optionsContainer}>
                <TouchableOpacity
                    style={styles.optionCard}
                    onPress={handleCreateRoom}
                    activeOpacity={0.8}
                >
                    <View style={[styles.iconCircle, { backgroundColor: '#F0EFFF' }]}>
                        <Ionicons name="add" size={32} color={COLORS.primary} />
                    </View>
                    <View style={styles.textContainer}>
                        <Text style={styles.optionTitle}>Create Room</Text>
                        <Text style={styles.optionDescription}>
                            Start a new study session and invite a friend
                        </Text>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.optionCard}
                    onPress={handleJoinRoom}
                    activeOpacity={0.8}
                >
                    <View style={[styles.iconCircle, { backgroundColor: '#EBF9FF' }]}>
                        <Ionicons name="enter-outline" size={32} color="#007AFF" />
                    </View>
                    <View style={styles.textContainer}>
                        <Text style={styles.optionTitle}>Join Room</Text>
                        <Text style={styles.optionDescription}>
                            Enter a room code to join your friend
                        </Text>
                    </View>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderCreateRoom = () => (
        <View style={styles.menuContainer}>
            <Text style={styles.title}>Room Created</Text>
            <Text style={styles.subtitle}>
                Share this code with your friend
            </Text>

            <View style={styles.codeContainer}>
                <Text style={styles.roomCode}>{roomCode}</Text>
            </View>

            <Text style={styles.instructionText}>
                Your friend can join by entering this code
            </Text>

            <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => {
                    onStartSession(roomCode, 'You', 'Friend', true);
                }}
            >
                <Text style={styles.primaryButtonText}>Start Session</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => setMode('menu')}
            >
                <Text style={styles.secondaryButtonText}>Back</Text>
            </TouchableOpacity>
        </View>
    );

    const renderJoinRoom = () => (
        <View style={styles.menuContainer}>
            <Text style={styles.title}>Join Room</Text>
            <Text style={styles.subtitle}>
                Enter the room code from your friend
            </Text>

            <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Room Code</Text>
                <TextInput
                    style={styles.input}
                    value={roomCode}
                    onChangeText={setRoomCode}
                    placeholder="Enter 6-digit code"
                    placeholderTextColor={COLORS.textLight}
                    autoCapitalize="characters"
                    maxLength={6}
                />
            </View>

            <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Your Name</Text>
                <TextInput
                    style={styles.input}
                    value={friendName}
                    onChangeText={setFriendName}
                    placeholder="Enter your name"
                    placeholderTextColor={COLORS.textLight}
                />
            </View>

            <TouchableOpacity
                style={[
                    styles.primaryButton,
                    (!roomCode || !friendName) && styles.primaryButtonDisabled,
                ]}
                onPress={() => {
                    if (roomCode && friendName) {
                        onStartSession(roomCode, friendName, 'Partner', false);
                    }
                }}
                disabled={!roomCode || !friendName}
            >
                <Text style={styles.primaryButtonText}>Join Session</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => setMode('menu')}
            >
                <Text style={styles.secondaryButtonText}>Back</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                    <Ionicons name="close" size={28} color={COLORS.textDark} />
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {mode === 'menu' && renderMenu()}
                {mode === 'create' && renderCreateRoom()}
                {mode === 'join' && renderJoinRoom()}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'android' ? 40 : 10,
        paddingBottom: 10,
        alignItems: 'flex-end',
    },
    closeButton: {
        padding: 4,
    },
    scrollView: {
        flex: 1,
    },
    content: {
        paddingHorizontal: 20,
        paddingBottom: 40,
        flexGrow: 1,
        justifyContent: 'center',
    },
    menuContainer: {
        alignItems: 'center',
        paddingTop: 20,
    },
    title: {
        fontSize: 32,
        fontFamily: 'Neuton-Bold',
        color: COLORS.textDark,
        marginBottom: 8,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textLight,
        fontFamily: 'Neuton-Regular',
        textAlign: 'center',
        marginBottom: 20, // Reduced from 40
        paddingHorizontal: 20,
    },
    optionsContainer: {
        width: '100%',
        gap: 16,
    },
    optionCard: {
        width: '100%',
        backgroundColor: COLORS.surface,
        borderRadius: 24,
        padding: 24, // Generous padding
        flexDirection: 'row',
        alignItems: 'center', // Center vertically
        // Softer, more modern shadow
        shadowColor: '#6C5CE7',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 20,
        elevation: 4,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.6)',
    },
    textContainer: {
        flex: 1,
        marginLeft: 20, // More space between icon and text
        justifyContent: 'center',
    },
    iconCircle: {
        width: 64, // Slightly larger
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    optionTitle: {
        fontSize: 20,
        fontFamily: 'Neuton-Bold',
        color: COLORS.textDark,
        marginBottom: 6,
        letterSpacing: 0.3,
    },
    optionDescription: {
        fontSize: 15, // Slightly larger for readability
        color: COLORS.textLight,
        lineHeight: 22,
        fontFamily: 'Neuton-Regular',
        maxWidth: '95%', // prevent text hitting edge hard
    },
    codeContainer: {
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        paddingVertical: 16, // Reduced from 24
        paddingHorizontal: 40,
        marginVertical: 16, // Reduced from 24
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    roomCode: {
        fontSize: 48,
        fontFamily: 'Neuton-Bold',
        color: COLORS.primary,
        letterSpacing: 6,
        textAlign: 'center',
    },
    instructionText: {
        fontSize: 14,
        color: COLORS.textLight,
        textAlign: 'center',
        marginBottom: 24, // Reduced from 32
    },
    inputContainer: {
        width: '100%',
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.textDark,
        marginBottom: 8,
    },
    input: {
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        paddingVertical: 18,
        paddingHorizontal: 20,
        fontSize: 18,
        color: COLORS.textDark,
        borderWidth: 1,
        borderColor: '#E8E8ED',
    },
    primaryButton: {
        width: '100%',
        backgroundColor: COLORS.primary,
        borderRadius: 27,
        height: 54,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    primaryButtonDisabled: {
        opacity: 0.5,
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'Neuton-Bold',
    },
    secondaryButton: {
        width: '100%',
        backgroundColor: 'transparent',
        borderRadius: 27,
        height: 54,
        alignItems: 'center',
        justifyContent: 'center',
    },
    secondaryButtonText: {
        color: COLORS.textLight,
        fontSize: 16,
        fontFamily: 'Neuton-Regular',
    },
});

export default StudyTogetherScreen;
