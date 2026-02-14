import React from 'react';
import { View, TouchableOpacity, StyleSheet, Dimensions, Text } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface CustomTabBarProps {
    state: any;
    descriptors: any;
    navigation: any;
}

const CustomTabBar = ({ state, descriptors, navigation }: CustomTabBarProps) => {
    // Check if the current route should hide the tab bar
    const currentRoute = state.routes[state.index];
    const { options } = descriptors[currentRoute.key];

    if (options.tabBarStyle?.display === 'none') {
        return null;
    }

    return (
        <View style={styles.container}>
            <View style={styles.tabBar}>
                {/* Tab Buttons */}
                <View style={styles.tabsContainer}>
                    {state.routes.map((route: any, index: number) => {
                        const { options } = descriptors[route.key];
                        const isFocused = state.index === index;

                        const onPress = () => {
                            const event = navigation.emit({
                                type: 'tabPress',
                                target: route.key,
                                canPreventDefault: true,
                            });

                            if (!isFocused && !event.defaultPrevented) {
                                navigation.navigate(route.name);
                            }
                        };

                        let iconName = '';
                        if (route.name === 'Home') {
                            iconName = isFocused ? 'home' : 'home-outline';
                        } else if (route.name === 'Focus') {
                            iconName = isFocused ? 'timer' : 'timer-outline';
                        }

                        return (
                            <TouchableOpacity
                                key={route.key}
                                onPress={onPress}
                                style={[
                                    styles.tab,
                                    isFocused && styles.activeTab,
                                ]}
                            >
                                {isFocused ? (
                                    <>
                                        <View style={styles.iconBackground}>
                                            <Ionicons name={iconName} size={20} color="#FFFFFF" />
                                        </View>
                                        <Text style={styles.activeLabel}>{route.name}</Text>
                                    </>
                                ) : (
                                    <Ionicons name={iconName} size={24} color="#8E8E93" />
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 30,
        left: (SCREEN_WIDTH - 280) / 2,
        width: 280,
    },
    tabBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#3A3A3C',
        borderRadius: 38,
        height: 76,
        paddingHorizontal: 10,
        paddingVertical: 10,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 6,
        },
        shadowOpacity: 0.35,
        shadowRadius: 10,
        elevation: 10,
    },
    tabsContainer: {
        flex: 1,
        flexDirection: 'row',
        gap: 2,
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 28,
    },
    activeTab: {
        backgroundColor: '#FFFFFF',
        flexDirection: 'row',
        paddingHorizontal: 18,
    },
    iconBackground: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#8A7AFF',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    activeLabel: {
        fontSize: 17,
        fontWeight: '600',
        color: '#1C1C1E',
    },
});

export default CustomTabBar;
