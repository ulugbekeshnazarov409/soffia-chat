import { Stack } from 'expo-router';

export default function ProfileLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="profile/index" />
      <Stack.Screen name="profile/settings" />
      <Stack.Screen name="profile/appearance" />
      <Stack.Screen name="profile/language" />
      <Stack.Screen name="profile/subscription" />
      <Stack.Screen name="library/index" />
      <Stack.Screen name="library/[id]" />
    </Stack>
  );
}
