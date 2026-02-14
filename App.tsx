import React, { useState, useEffect } from 'react';
import { StatusBar, Modal } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HomeScreen from './src/screens/HomeScreen';
import FocusScreen from './src/screens/FocusScreen';
import StudyTogetherScreen from './src/screens/StudyTogetherScreen';
import SharedFocusScreen from './src/screens/SharedFocusScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import './src/config/firebase'; // Ensure Firebase is initialized

const App = () => {
  const [showFocus, setShowFocus] = useState(false);
  const [showStudyTogether, setShowStudyTogether] = useState(false);
  const [showSharedFocus, setShowSharedFocus] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionData, setSessionData] = useState({
    roomCode: '',
    userName: 'You',
    partnerName: 'Friend',
    isHost: true
  });

  // Check for saved user name on app launch
  useEffect(() => {
    const checkUserName = async () => {
      try {
        const savedName = await AsyncStorage.getItem('userName');
        setUserName(savedName);
      } catch (error) {
        console.error('Error loading user name:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkUserName();
  }, []);

  const handleWelcomeComplete = (name: string) => {
    setUserName(name);
  };

  const handleStartSession = (roomCode: string, userName?: string, partnerName?: string, isHost?: boolean) => {
    setSessionData({
      roomCode,
      userName: userName || 'You',
      partnerName: partnerName || 'Friend',
      isHost: isHost !== undefined ? isHost : true
    });
    setShowStudyTogether(false);
    setShowSharedFocus(true);
  };

  const [lastRefresh, setLastRefresh] = useState(Date.now());

  const handleCloseFocus = () => {
    setShowFocus(false);
    setLastRefresh(Date.now());
  };

  // Show loading or welcome screen
  if (isLoading) {
    return null; // Or a loading spinner
  }

  if (!userName) {
    return <WelcomeScreen onComplete={handleWelcomeComplete} />;
  }

  return (
    <>
      <StatusBar barStyle="dark-content" />
      <HomeScreen
        onStartPomodoro={() => setShowFocus(true)}
        onStudyTogether={() => setShowStudyTogether(true)}
        lastRefresh={lastRefresh}
        userName={userName}
      />
      <Modal
        visible={showFocus}
        animationType="slide"
        onRequestClose={handleCloseFocus}
      >
        <FocusScreen onClose={handleCloseFocus} />
      </Modal>
      <Modal
        visible={showStudyTogether}
        animationType="slide"
        onRequestClose={() => setShowStudyTogether(false)}
      >
        <StudyTogetherScreen
          onClose={() => setShowStudyTogether(false)}
          onStartSession={handleStartSession}
        />
      </Modal>
      <Modal
        visible={showSharedFocus}
        animationType="slide"
        onRequestClose={() => setShowSharedFocus(false)}
      >
        <SharedFocusScreen
          onClose={() => setShowSharedFocus(false)}
          roomCode={sessionData.roomCode}
          userName={sessionData.userName}
          partnerName={sessionData.partnerName}
          isHost={sessionData.isHost}
        />
      </Modal>
    </>
  );
};

export default App;
