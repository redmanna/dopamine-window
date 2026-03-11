import { Tabs } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { Home, BrainCircuit, Users, Sparkles } from 'lucide-react-native';

import { HapticTab } from '@/components/haptic-tab';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme() ?? 'dark';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#A855F7', // Vibrant purple for active
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          backgroundColor: '#0F172A',
          borderTopWidth: 0,
          elevation: 0,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarBackground: () => (
            <View style={{ flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.9)' }} />
        )
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Planner',
          tabBarIcon: ({ color }) => <Home size={28} color={color} />,
        }}
      />
      <Tabs.Screen
        name="brain-dump"
        options={{
          title: 'Brain Dump',
          tabBarIcon: ({ color }) => <BrainCircuit size={28} color={color} />,
        }}
      />
      <Tabs.Screen
        name="body-doubling"
        options={{
          title: 'Co-Work',
          tabBarIcon: ({ color }) => <Users size={28} color={color} />,
        }}
      />
      <Tabs.Screen
        name="subscription"
        options={{
          title: 'Premium',
          tabBarIcon: ({ color }) => <Sparkles size={28} color={color} />,
        }}
      />
    </Tabs>
  );
}
