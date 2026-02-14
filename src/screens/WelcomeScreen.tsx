import React, { useState } from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    Keyboard,
    TouchableWithoutFeedback,
    Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const COLORS = {
    background: '#F5F7FA', // Very light cool gray
    primary: '#6C5CE7',
    textDark: '#1A1C1E',
    textLight: '#7D858A',
    white: '#FFFFFF',
    shadow: 'rgba(0,0,0,0.05)',
};

interface WelcomeScreenProps {
    onComplete: (name: string) => void;
}

const WelcomeScreen = ({ onComplete }: WelcomeScreenProps) => {
    const [name, setName] = useState('');

    const handleContinue = async () => {
        const trimmedName = name.trim();
        if (!trimmedName) return;

        try {
            await AsyncStorage.setItem('userName', trimmedName);
            onComplete(trimmedName);
        } catch (err) {
            console.error('Error saving name:', err);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={styles.content}>

                        {/* Icon Container */}
                        <View style={styles.iconContainer}>
                            <Image
                                source={require('../assets/logo/2.png')}
                                style={styles.logoImage}
                                resizeMode="cover"
                            />
                        </View>

                        {/* Text Content */}
                        <Text style={styles.title}>Hi there! 👋</Text>
                        <Text style={styles.subtitle}>
                            I'm your new focus buddy. What should I call you?
                        </Text>

                        {/* Input Field */}
                        <TextInput
                            style={styles.input}
                            value={name}
                            onChangeText={setName}
                            placeholder="Enter your name"
                            placeholderTextColor="#BDC3C7"
                            autoCapitalize="words"
                            autoCorrect={false}
                            maxLength={30}
                        />

                        {/* Button */}
                        <TouchableOpacity
                            style={[
                                styles.button,
                                !name.trim() && styles.buttonDisabled
                            ]}
                            onPress={handleContinue}
                            disabled={!name.trim()}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.buttonText}>Get Started</Text>
                        </TouchableOpacity>

                    </View>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    keyboardView: {
        flex: 1,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 32,
        marginBottom: 50, // Move content slightly up slightly to accommodate keyboard
    },
    iconContainer: {
        width: 120,
        height: 120,
        backgroundColor: COLORS.white,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 32,
        shadowColor: '#6C5CE7',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
        elevation: 8,
    },
    logoImage: {
        width: '100%',
        height: '100%',
        borderRadius: 40,
    },
    title: {
        fontSize: 32,
        fontFamily: 'Neuton-Bold',
        color: COLORS.textDark,
        marginBottom: 12,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        fontFamily: 'Neuton-Regular',
        color: COLORS.textLight,
        textAlign: 'center',
        marginBottom: 40,
        lineHeight: 24,
    },
    input: {
        width: '100%',
        backgroundColor: COLORS.white,
        borderRadius: 16,
        paddingVertical: 18,
        paddingHorizontal: 24,
        fontSize: 18,
        fontFamily: 'Neuton-Regular',
        color: COLORS.textDark,
        marginBottom: 20,
        textAlign: 'center',
        // Soft shadow for input
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    button: {
        width: '100%',
        backgroundColor: COLORS.primary,
        borderRadius: 16,
        paddingVertical: 18,
        alignItems: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 4,
    },
    buttonDisabled: {
        opacity: 0.5,
        shadowOpacity: 0.1,
    },
    buttonText: {
        fontSize: 18,
        fontFamily: 'Neuton-Bold',
        color: COLORS.white,
    },
});

export default WelcomeScreen;
