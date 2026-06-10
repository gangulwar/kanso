import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { OnboardingScreen } from '../features/onboarding/OnboardingScreen';
import { BuildingPlanScreen } from '../features/onboarding/BuildingPlanScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { RoadmapScreen } from '../features/roadmap/RoadmapScreen';
import { ProgressScreen } from '../features/progress/ProgressScreen';
import { SkillDetailScreen } from '../features/skill/SkillDetailScreen';
import { AchievementToast } from '../components/AchievementToast';
import { colors } from '../theme';

export type RootStackParamList = {
  Onboarding: undefined;
  BuildingPlan: undefined;
  Main: undefined;
  SkillDetail: { skillId: string };
};

type TabParamList = {
  Home: undefined;
  Path: undefined;
  Progress: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TAB_ICONS: Record<keyof TabParamList, string> = {
  Home: '🏠',
  Path: '🗺️',
  Progress: '⭐',
};

function TabIcon({ name, focused }: { name: keyof TabParamList; focused: boolean }) {
  return (
    <Text style={[styles.tabIcon, focused ? styles.tabIconActive : styles.tabIconInactive]}>
      {TAB_ICONS[name]}
    </Text>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
      })}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Path" component={RoadmapScreen} />
      <Tab.Screen name="Progress" component={ProgressScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabIcon: { fontSize: 18 },
  tabIconActive: { opacity: 1 },
  tabIconInactive: { opacity: 0.5 },
});

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bg,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    primary: colors.accent,
  },
};

export function RootNavigator() {
  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="BuildingPlan" component={BuildingPlanScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen
          name="SkillDetail"
          component={SkillDetailScreen}
          options={{
            headerShown: true,
            headerTitle: '',
            headerBackTitle: 'Back',
            headerTintColor: colors.text,
            headerStyle: { backgroundColor: colors.bg },
            animation: 'slide_from_right',
          }}
        />
      </Stack.Navigator>
      <AchievementToast />
    </NavigationContainer>
  );
}
