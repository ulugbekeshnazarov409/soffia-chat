import { View, StyleSheet, Pressable, BackHandler } from 'react-native';
import { useEffect, useCallback } from 'react';
import { Slot } from 'expo-router';
import { useTheme } from '@/components/ThemeProvider';
import { useUIStore } from '@/store/ui';
import { Sidebar } from '@/components/sidebar/Sidebar';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

const SIDEBAR_WIDTH = 300;
const EDGE_SWIPE_WIDTH = 30;

export default function AppLayout() {
  const { colors } = useTheme();
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const translateX = useSharedValue(-SIDEBAR_WIDTH);
  const overlayOpacity = useSharedValue(0);
  const contextWidth = useSharedValue(SIDEBAR_WIDTH);

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, [setSidebarOpen]);

  useEffect(() => {
    translateX.value = withSpring(sidebarOpen ? 0 : -SIDEBAR_WIDTH, {
      damping: 20,
      stiffness: 200,
      mass: 0.8,
    });
    overlayOpacity.value = withSpring(sidebarOpen ? 1 : 0, {
      damping: 20,
      stiffness: 200,
    });
  }, [sidebarOpen, translateX, overlayOpacity]);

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

  const panGesture = Gesture.Pan()
    .activeOffsetX(10)
    .onStart(() => {
      contextWidth.value = translateX.value;
    })
    .onUpdate((event) => {
      const newValue = contextWidth.value + event.translationX;
      translateX.value = Math.max(-SIDEBAR_WIDTH, Math.min(0, newValue));
      overlayOpacity.value = Math.max(0, Math.min(1, (translateX.value + SIDEBAR_WIDTH) / SIDEBAR_WIDTH));
    })
    .onEnd((event) => {
      const shouldOpen = event.velocityX > 500 || translateX.value > -SIDEBAR_WIDTH / 2;
      if (shouldOpen) {
        translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
        overlayOpacity.value = withSpring(1, { damping: 20, stiffness: 200 });
        runOnJS(setSidebarOpen)(true);
      } else {
        translateX.value = withSpring(-SIDEBAR_WIDTH, { damping: 20, stiffness: 200 });
        overlayOpacity.value = withSpring(0, { damping: 20, stiffness: 200 });
        runOnJS(setSidebarOpen)(false);
      }
    });

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const sidebarStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <Slot />
      
      <GestureDetector gesture={panGesture}>
        <View style={styles.gestureArea} />
      </GestureDetector>

      <Animated.View
        style={[styles.overlay, overlayStyle]}
        pointerEvents={sidebarOpen ? 'auto' : 'none'}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={closeSidebar} />
      </Animated.View>

      <Animated.View style={[styles.sidebar, { width: SIDEBAR_WIDTH, backgroundColor: colors.bgSecondary }, sidebarStyle]}>
        <Sidebar />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gestureArea: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: EDGE_SWIPE_WIDTH,
    zIndex: 100,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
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
