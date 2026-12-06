import Constants from 'expo-constants';
import { StatusBar } from 'expo-status-bar';
import * as Updates from 'expo-updates';
import { useState } from 'react';
import './global.css';

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { getDeviceInfo } from './modules/device-info';

// Values can't change while the app runs, so read them once.
const device = getDeviceInfo();

// Bump this string and push to see an over-the-air update arrive.
const RELEASE_NOTE = 'Hello from RNDevOps';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value} selectable>
        {value}
      </Text>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ReleaseScreen />
    </SafeAreaProvider>
  );
}

function ReleaseScreen() {
  const {
    currentlyRunning,
    isUpdateAvailable,
    isUpdatePending,
    isChecking,
    isDownloading,
    checkError,
  } = Updates.useUpdates();
  const [message, setMessage] = useState<string | null>(null);
  const [buttonText, setButtonText] = useState<string>('Press Me')

  const busy = isChecking || isDownloading;

  async function checkForUpdate() {
    setMessage(null);
    if (!Updates.isEnabled) {
      setMessage('Updates are off in development. Use a preview or production build.');
      return;
    }
    try {
      const result = await Updates.checkForUpdateAsync();
      if (result.isAvailable) {
        await Updates.fetchUpdateAsync();
      } else {
        setMessage('You are on the latest update.');
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    }
  }

  function changeTextPressed() {
    if (buttonText == 'Press Me'){
      setButtonText('I have been pressed')
    }
    else {
      setButtonText('Press Me')
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>RNDevOps</Text>
        <Text style={styles.note}>{RELEASE_NOTE}</Text>
        <Text className="text-4xl font-bold text-red-500">Text from native wind</Text>
        <Text className="text-4xl font-bold text-red-500">Text from native wind</Text>
        <View style={styles.card}>
          <Row label="App version" value={Constants.expoConfig?.version ?? 'unknown'} />
          <Row
            label="Native build (DeviceInfo module)"
            value={`${device.appVersion} (${device.buildNumber})`}
          />
          <Row
            label="Device"
            value={`${device.model} · ${device.systemName} ${device.systemVersion}`}
          />
          <Row label="Channel" value={currentlyRunning.channel ?? 'none (dev)'} />
          <Row label="Runtime version" value={currentlyRunning.runtimeVersion ?? 'none (dev)'} />
          <Row
            label="Running"
            value={
              currentlyRunning.isEmbeddedLaunch
                ? 'Embedded bundle (from the build)'
                : `OTA update ${currentlyRunning.updateId ?? ''}`
            }
          />
          <Row
            label="Published"
            value={currentlyRunning.createdAt ? currentlyRunning.createdAt.toLocaleString() : '—'}
          />
        </View>
        <Pressable
            style={[styles.button, busy && styles.buttonDisabled]}
            onPress={changeTextPressed}
            disabled={busy}
          >
            <Text style={styles.buttonText}>
              {buttonText}
            </Text>
          </Pressable>

        {isUpdatePending ? (
          <Pressable style={styles.button} onPress={() => Updates.reloadAsync()}>
            <Text style={styles.buttonText}>Restart to apply update</Text>
          </Pressable>
        ) : (
          <Pressable
            style={[styles.button, busy && styles.buttonDisabled]}
            onPress={checkForUpdate}
            disabled={busy}
          >
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                {isUpdateAvailable ? 'Download update' : 'Check for update'}
              </Text>
            )}
          </Pressable>
        )}

        {(message || checkError) && (
          <Text style={styles.message}>{message ?? checkError?.message}</Text>
        )}
      </ScrollView>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f6f7f9' },
  container: { padding: 24, gap: 16 },
  title: { fontSize: 28, fontWeight: '700', color: '#111' },
  note: { fontSize: 16, color: '#444' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#d9dce1',
  },
  row: { gap: 2 },
  label: { fontSize: 12, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5 },
  value: { fontSize: 15, color: '#111' },
  button: {
    backgroundColor: '#1f6feb',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  message: { color: '#444', textAlign: 'center' },
});
