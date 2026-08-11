import { View, StyleSheet, Pressable, BackHandler } from 'react-native';
import { useEffect, useCallback } from 'react';
import { Slot } from 'expo-router';
import { useTheme } from '@/components/ThemeProvider';
import { useUIStore } from '@/store/ui';
import { Sidebar } from '@/components/sidebar/Sidebar';

const SIDEBAR_WIDTH = 300;

export default function AppLayout() {
  const { colors } = useTheme();
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, [setSidebarOpen]);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (sidebarOpen) {
        closeSidebar();
        return true;
      }
      return false;
    });
    return () => backHandler.remove();
  }, [sidebarOpen, closeSidebar]);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <Slot />

      {sidebarOpen && (
        <Pressable
          style={[styles.overlay, { backgroundColor: colors.overlay }]}
          onPress={closeSidebar}
        />
      )}

      {sidebarOpen && (
        <View style={[styles.sidebar, { width: SIDEBAR_WIDTH, backgroundColor: colors.bgSecondary }]}>
          <Sidebar />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 40,
  },
  sidebar: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    zIndex: 50,
  },
});
