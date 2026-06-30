import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';

import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

const queryClient = new QueryClient();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        value={
          colorScheme === 'dark'
            ? DarkTheme
            : DefaultTheme
        }
      >
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="login" />
          <Stack.Screen name="homepage" />
          <Stack.Screen name="operation" />
          <Stack.Screen name="projects" />
          <Stack.Screen name="fuelcoal" />
          <Stack.Screen name="fuelCombination" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="bunker" />
          <Stack.Screen name="modal" />
          <Stack.Screen name="material" />
          <Stack.Screen name="materialpr" />
          <Stack.Screen name="materialpo" />
          <Stack.Screen name="finance" />
          <Stack.Screen name="financePlant" />
        </Stack>

        <StatusBar style="light" />
      </ThemeProvider>
    </QueryClientProvider>
  );
}