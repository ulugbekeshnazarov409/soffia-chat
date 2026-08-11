import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { ThemeProvider, useTheme } from '@/components/ThemeProvider';
import { ToastContainer } from '@/components/ui/Feedback';
import { db } from '@/lib/instant';
import { useEnsureProfile, usePreferencesSync } from '@/hooks/useProfile';

function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = db.useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    const inAuth = segments[0] === '(auth)';
    if (!user && !inAuth) {
      router.replace('/(auth)/welcome');
    } else if (user && inAuth) {
      router.replace('/(app)/(chat)');
    }
  }, [user, isLoading, segments, router]);

  return <>{children}</>;
}

function ProfileInit() {
  useEnsureProfile();
  usePreferencesSync();
  return null;
}

function AppShell() {
  const { colors } = useTheme();

  return (
    <GestureHandlerRootView style={[styles.root, { backgroundColor: colors.bg }]}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <AuthGate>
          <ProfileInit />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(app)" />
          </Stack>
          <ToastContainer />
        </AuthGate>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
