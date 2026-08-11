import * as SecureStore from 'expo-secure-store';

const KEYS = {
  aiApiKey: 'soffia.ai.apiKey',
  aiBaseUrl: 'soffia.ai.baseUrl',
  aiModels: 'soffia.ai.models',
  pendingName: 'soffia.auth.pendingName',
} as const;

export async function secureGet(key: keyof typeof KEYS): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(KEYS[key]);
  } catch {
    return null;
  }
}

export async function secureSet(key: keyof typeof KEYS, value: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(KEYS[key], value);
  } catch {
    // storage failure is non-fatal; caller may surface a toast
  }
}

export async function secureDelete(key: keyof typeof KEYS): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(KEYS[key]);
  } catch {
    // ignore
  }
}
