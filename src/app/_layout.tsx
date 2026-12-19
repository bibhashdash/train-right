import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { SettingsProvider } from '@/settings/SettingsProvider';
import { DATABASE_NAME, migrateDatabase } from '@/storage/database';
import { SQLiteProvider } from 'expo-sqlite';
import { WorkoutProvider } from '@/workouts/WorkoutProvider';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDatabase}>
        <SettingsProvider>
          <WorkoutProvider>
            <AnimatedSplashOverlay />
            <AppTabs />
          </WorkoutProvider>
        </SettingsProvider>
      </SQLiteProvider>
    </ThemeProvider>
  );
}
