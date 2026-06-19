import React, { useEffect, useState } from 'react';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Map, Star } from 'lucide-react-native';
import { WelcomeScreen } from '../features/onboarding/WelcomeScreen';
import { OnboardingScreen } from '../features/onboarding/OnboardingScreen';
import { BuildingPlanScreen } from '../features/onboarding/BuildingPlanScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { RoadmapScreen } from '../features/roadmap/RoadmapScreen';
import { ProgressScreen } from '../features/progress/ProgressScreen';
import { SkillDetailScreen } from '../features/skill/SkillDetailScreen';
import { ResourceViewerScreen } from '../features/skill/ResourceViewerScreen';
import { AchievementToast } from '../components/AchievementToast';
import { Confetti } from '../components/Confetti';
import { useAppStore } from '../store/useAppStore';
import { colors } from '../theme';

export type RootStackParamList = {
  Welcome: undefined;
  Onboarding: undefined;
  BuildingPlan: undefined;
  Main: undefined;
  SkillDetail: { skillId: string };
  ResourceViewer: { skillId: string; resourceId: string; resourceKind: 'video' | 'guide'; resourceTitle: string };
};

type TabParamList = {
  Home: undefined;
  Path: undefined;
  Progress: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TAB_ICONS = { Home, Path: Map, Progress: Star } as const;

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const Icon = TAB_ICONS[route.name];
        return {
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textFaint,
          tabBarLabelStyle: { fontWeight: '600' },
          tabBarIcon: ({ color }) => <Icon size={20} color={color} />,
        };
      }}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Path" component={RoadmapScreen} />
      <Tab.Screen name="Progress" component={ProgressScreen} />
    </Tab.Navigator>
  );
}

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    primary: colors.accent,
  },
};

export function RootNavigator() {
  const celebration = useAppStore(s => s.celebration);
  const plan = useAppStore(s => s.plan);
  const [hydrated, setHydrated] = useState(useAppStore.persist.hasHydrated());

  useEffect(() => useAppStore.persist.onFinishHydration(() => setHydrated(true)), []);

  if (!hydrated) return null;

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator
        initialRouteName={plan ? 'Main' : 'Welcome'}
        screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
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
            headerShadowVisible: false,
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="ResourceViewer"
          component={ResourceViewerScreen}
          options={({ route }) => ({
            headerShown: true,
            headerTitle: route.params.resourceTitle,
            headerBackTitle: 'Back',
            headerTintColor: colors.text,
            headerStyle: { backgroundColor: colors.bg },
            headerShadowVisible: false,
            animation: 'slide_from_right',
          })}
        />
      </Stack.Navigator>
      <Confetti trigger={celebration} />
      <AchievementToast />
    </NavigationContainer>
  );
}
