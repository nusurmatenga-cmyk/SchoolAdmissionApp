// frontend/App.js
// Complete School Admission and Enrollment Management System (AEMS)
// Built with pure JavaScript, Expo, and a global Pink UI theme (Zero emojis)

import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  StatusBar,
  StyleSheet,
  ActivityIndicator,
  Text,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from './constants/theme';
import { Api, initApiConfig } from './services/api';

// Components
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import ServerSettingsModal from './components/ServerSettingsModal';

// Screens
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import ApplicantsScreen from './screens/ApplicantsScreen';
import ApplicantDetailsScreen from './screens/ApplicantDetailsScreen';
import AdmissionsScreen from './screens/AdmissionsScreen';
import AssessmentsScreen from './screens/AssessmentsScreen';
import PaymentsScreen from './screens/PaymentsScreen';
import EnrollmentScreen from './screens/EnrollmentScreen';
import WaitingListScreen from './screens/WaitingListScreen';
import ClassesScreen from './screens/ClassesScreen';
import IntakesScreen from './screens/IntakesScreen';
import UsersScreen from './screens/UsersScreen';
import AuditLogScreen from './screens/AuditLogScreen';
import MoreMenuScreen from './screens/MoreMenuScreen';
import StudentPortalScreen from './screens/StudentPortalScreen';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentTerm, setCurrentTerm] = useState(null);
  const [activeScreen, setActiveScreen] = useState('Dashboard');
  const [screenParams, setScreenParams] = useState({});
  const [initializing, setInitializing] = useState(true);
  const [settingsVisible, setSettingsVisible] = useState(false);

  // Initialize session and API base URL
  useEffect(() => {
    const bootstrap = async () => {
      await initApiConfig();
      try {
        const savedUser = await AsyncStorage.getItem('@aems_user');
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          setCurrentUser(parsedUser);
          if (parsedUser.role === 'Student') {
            setActiveScreen('StudentPortal');
          }
        }
      } catch (err) {
        console.warn('Session restore error:', err);
      }

      // Fetch current term for header
      try {
        const termRes = await Api.getCurrentTerm();
        if (termRes && termRes.success && termRes.data) {
          setCurrentTerm(termRes.data);
        }
      } catch (e) {
        console.warn('Current term error:', e);
      }

      setInitializing(false);
    };

    bootstrap();
  }, []);

  const handleLoginSuccess = async (user) => {
    setCurrentUser(user);
    await AsyncStorage.setItem('@aems_user', JSON.stringify(user));
    if (user.role === 'Student') {
      setActiveScreen('StudentPortal');
    } else {
      setActiveScreen('Dashboard');
    }
    setScreenParams({});

    // Refresh current term
    const termRes = await Api.getCurrentTerm();
    if (termRes && termRes.success && termRes.data) {
      setCurrentTerm(termRes.data);
    }
  };

  const handleLogout = async () => {
    setCurrentUser(null);
    await AsyncStorage.removeItem('@aems_user');
    setActiveScreen('Dashboard');
    setScreenParams({});
  };

  const navigateTo = (screenName, params = {}) => {
    setActiveScreen(screenName);
    setScreenParams(params);
  };

  if (initializing) {
    return (
      <View style={styles.splashContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.splashText}>Starting MAT AEMS...</Text>
      </View>
    );
  }

  // Not logged in: Show Login Screen
  if (!currentUser) {
    return (
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        <LoginScreen
          onLoginSuccess={handleLoginSuccess}
          onOpenSettings={() => setSettingsVisible(true)}
        />
        <ServerSettingsModal
          visible={settingsVisible}
          onClose={() => setSettingsVisible(false)}
        />
      </SafeAreaView>
    );
  }

  // Determine active tab for BottomNav
  let currentBottomTab = activeScreen;
  if (activeScreen === 'ApplicantDetails') currentBottomTab = 'Applicants';

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />

      {/* Top Header */}
      <Header
        user={currentUser}
        currentTerm={currentTerm}
        onLogout={handleLogout}
        onOpenSettings={() => setSettingsVisible(true)}
      />

      {/* Main Screen Content */}
      <View style={styles.screenContainer}>
        {activeScreen === 'StudentPortal' && (
          <StudentPortalScreen
            user={currentUser}
            onLogout={handleLogout}
            onNavigate={navigateTo}
          />
        )}

        {activeScreen === 'Dashboard' && (
          <DashboardScreen
            user={currentUser}
            onNavigate={navigateTo}
          />
        )}

        {activeScreen === 'Applicants' && (
          <ApplicantsScreen
            user={currentUser}
            onSelectApplicant={(id) => navigateTo('ApplicantDetails', { applicantId: id })}
            initialFilterStatus={screenParams?.filterStatus}
            openAddInitially={screenParams?.openAdd}
          />
        )}

        {activeScreen === 'ApplicantDetails' && (
          <ApplicantDetailsScreen
            applicantId={screenParams?.applicantId}
            user={currentUser}
            onBack={() => navigateTo('Applicants')}
            onRefreshList={() => {}}
          />
        )}

        {activeScreen === 'Admissions' && (
          <AdmissionsScreen
            user={currentUser}
            filterResponse={screenParams?.filterResponse}
            onSelectApplicant={(id) => navigateTo('ApplicantDetails', { applicantId: id })}
          />
        )}

        {activeScreen === 'Assessments' && (
          <AssessmentsScreen
            user={currentUser}
            onSelectApplicant={(id) => navigateTo('ApplicantDetails', { applicantId: id })}
          />
        )}

        {activeScreen === 'Payments' && (
          <PaymentsScreen
            user={currentUser}
            onSelectApplicant={(id) => navigateTo('ApplicantDetails', { applicantId: id })}
          />
        )}

        {activeScreen === 'Enrollment' && (
          <EnrollmentScreen
            user={currentUser}
            onSelectApplicant={(id) => navigateTo('ApplicantDetails', { applicantId: id })}
          />
        )}

        {activeScreen === 'WaitingList' && (
          <WaitingListScreen
            user={currentUser}
            onSelectApplicant={(id) => navigateTo('ApplicantDetails', { applicantId: id })}
          />
        )}

        {activeScreen === 'Classes' && (
          <ClassesScreen user={currentUser} />
        )}

        {activeScreen === 'Intakes' && (
          <IntakesScreen user={currentUser} />
        )}

        {activeScreen === 'Users' && (
          <UsersScreen currentUser={currentUser} />
        )}

        {activeScreen === 'AuditLog' && (
          <AuditLogScreen />
        )}

        {activeScreen === 'More' && (
          <MoreMenuScreen
            user={currentUser}
            onNavigate={navigateTo}
            onOpenSettings={() => setSettingsVisible(true)}
            onLogout={handleLogout}
          />
        )}
      </View>

      {/* Bottom Navigation Tab Bar */}
      <BottomNav
        activeTab={currentBottomTab}
        onSelectTab={(tabKey) => {
          if (tabKey === 'More') {
            setActiveScreen('More');
          } else {
            setActiveScreen(tabKey);
          }
          setScreenParams({});
        }}
        userRole={currentUser?.role}
      />

      {/* Server IP Settings Dialog */}
      <ServerSettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  splashContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  screenContainer: {
    flex: 1,
  },
});
