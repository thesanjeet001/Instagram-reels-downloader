import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { WebView } from 'react-native-webview';

const DEFAULT_BACKEND = 'https://instagram-reels-downloader-chi-one.vercel.app';
const TOKEN_KEY = 'rd_session_token';
const BACKEND_KEY = 'rd_backend_url';

type Preview = {
  reel: { shortcode: string; canonicalUrl: string; embedUrl: string; providerName: string };
  download: { available: boolean; downloadUrl?: string; demo?: boolean };
};

function normalizeBackend(raw: string): string {
  return raw.trim().replace(/\/+$/, '');
}

export default function App() {
  const [backend, setBackend] = useState(DEFAULT_BACKEND);
  const [token, setToken] = useState<string | null>(null);
  const [loginRequired, setLoginRequired] = useState(false);
  const [ready, setReady] = useState(false);

  const [url, setUrl] = useState('');
  const [password, setPassword] = useState('');
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [googleOpen, setGoogleOpen] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const storedBackend = await SecureStore.getItemAsync(BACKEND_KEY);
      if (storedBackend) setBackend(normalizeBackend(storedBackend));
      const storedToken = await SecureStore.getItemAsync(TOKEN_KEY);
      if (storedToken) setToken(storedToken);
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (!ready) return;
    checkStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, backend, token]);

  async function checkStatus() {
    try {
      const res = await fetch(`${backend}/api/auth/status`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        setError(`Server returned ${res.status}. Check the backend URL.`);
        return;
      }
      const data = await res.json();
      setLoginRequired(!!data.loginRequired && !data.signedIn);
      if (data.signedIn === false && token) {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
        setToken(null);
      }
    } catch {
      setError('Could not reach the server. Check the backend URL and your connection.');
    }
  }

  async function handleLogin() {
    if (!password.trim()) {
      setError('Enter the access password.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`${backend}/api/auth/login`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json',
          'x-client': 'mobile',
        },
        body: JSON.stringify({ password: password.trim() }),
      });
      let data: any = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }
      if (!res.ok || !data?.ok) {
        setError(data?.error?.message ?? `Sign-in failed (HTTP ${res.status}).`);
        return;
      }
      if (!data.sessionToken) {
        setError(
          'Sign-in succeeded but the server did not return a session token. ' +
            'The deployed site may be out of date — redeploy the latest code from GitHub.',
        );
        return;
      }
      await SecureStore.setItemAsync(TOKEN_KEY, data.sessionToken);
      setToken(data.sessionToken);
      setLoginRequired(false);
      setPassword('');
    } catch {
      setError('Network error. Try again.');
    } finally {
      setBusy(false);
    }
  }

  function openGoogle() {
    setError(null);
    setGoogleOpen(true);
  }

  async function handleGoogleMessage(event: { nativeEvent: { data: string } }) {
    let msg: any = null;
    try {
      msg = JSON.parse(event.nativeEvent.data);
    } catch {
      return;
    }
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'error') {
      setGoogleOpen(false);
      setError(msg.message || 'Google sign-in did not complete. Please try again.');
      return;
    }
    if (msg.type !== 'token' || typeof msg.idToken !== 'string' || !msg.idToken) return;

    setGoogleBusy(true);
    try {
      const res = await fetch(`${backend}/api/auth/google`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json',
          'x-client': 'mobile',
        },
        body: JSON.stringify({ idToken: msg.idToken }),
      });
      let data: any = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }
      if (!res.ok || !data?.ok) {
        setError(data?.error?.message ?? `Google sign-in failed (HTTP ${res.status}).`);
        setGoogleOpen(false);
        return;
      }
      if (!data.sessionToken) {
        setError(
          'Google sign-in succeeded but the server did not return a session token. ' +
            'The deployed site may be out of date — redeploy the latest code from GitHub.',
        );
        setGoogleOpen(false);
        return;
      }
      await SecureStore.setItemAsync(TOKEN_KEY, data.sessionToken);
      setToken(data.sessionToken);
      setLoginRequired(false);
      setGoogleOpen(false);
    } catch {
      setError('Network error during Google sign-in. Try again.');
      setGoogleOpen(false);
    } finally {
      setGoogleBusy(false);
    }
  }

  async function handlePreview() {
    if (!url.trim()) {
      setError('Paste an Instagram Reel link.');
      return;
    }
    setBusy(true);
    setError(null);
    setPreview(null);
    try {
      const res = await fetch(`${backend}/api/preview`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ url: url.trim() }),
      });
      let data: any = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }
      if (!res.ok || !data?.ok) {
        if (res.status === 401) {
          setError('Your session expired. Sign in again.');
          await SecureStore.deleteItemAsync(TOKEN_KEY);
          setToken(null);
          setLoginRequired(true);
        } else {
          setError(data?.error?.message ?? `Preview failed (HTTP ${res.status}).`);
        }
        return;
      }
      setPreview(data);
    } catch {
      setError('Network error. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDownload() {
    if (!preview?.download?.available || !preview.download.downloadUrl) return;
    const cacheDir = FileSystem.cacheDirectory;
    if (!cacheDir) {
      setError('This device has no writable cache directory.');
      return;
    }
    setDownloading(true);
    setError(null);
    try {
      const fullUrl = `${backend}${preview.download.downloadUrl}`;
      const fileUri = `${cacheDir}instagram-reel-${preview.reel.shortcode}.mp4`;
      const result = await FileSystem.downloadAsync(fullUrl, fileUri, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (result.status !== 200) {
        setError(`Download failed (HTTP ${result.status}). Try again.`);
        return;
      }
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(result.uri, {
          mimeType: 'video/mp4',
          dialogTitle: 'Save Reel',
        });
      } else {
        Alert.alert('Saved', `File saved to ${result.uri}`);
      }
    } catch (e) {
      setError('Download failed. Try again.');
    } finally {
      setDownloading(false);
    }
  }

  async function handleLogout() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setToken(null);
    setPreview(null);
    setLoginRequired(true);
  }

  async function saveBackend() {
    const normalized = normalizeBackend(backend);
    setBackend(normalized);
    await SecureStore.setItemAsync(BACKEND_KEY, normalized);
    Alert.alert('Saved', 'Backend URL updated.');
    checkStatus();
  }

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Reel Downloader</Text>
        <Text style={styles.subtitle}>Preview and download Reels you are authorized to save.</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Backend URL</Text>
          <TextInput
            style={styles.input}
            value={backend}
            onChangeText={setBackend}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
          <Pressable style={styles.secondaryBtn} onPress={saveBackend}>
            <Text style={styles.secondaryBtnText}>Save URL</Text>
          </Pressable>
        </View>

        {loginRequired ? (
          <View style={styles.card}>
            <Text style={styles.label}>Access password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="Enter the site access password"
            />
            <Pressable style={styles.primaryBtn} onPress={handleLogin} disabled={busy}>
              {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>Sign in</Text>}
            </Pressable>
            <Pressable style={styles.googleBtn} onPress={openGoogle} disabled={busy || googleBusy}>
              {googleBusy ? <ActivityIndicator color="#5b21b6" /> : <Text style={styles.googleBtnText}>Continue with Google</Text>}
            </Pressable>
          </View>
        ) : token ? (
          <Pressable style={styles.linkBtn} onPress={handleLogout}>
            <Text style={styles.linkBtnText}>Sign out</Text>
          </Pressable>
        ) : null}

        <View style={styles.card}>
          <Text style={styles.label}>Reel link</Text>
          <TextInput
            style={styles.input}
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="https://www.instagram.com/reel/..."
          />
          <Pressable style={styles.primaryBtn} onPress={handlePreview} disabled={busy}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>Preview</Text>}
          </Pressable>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {preview ? (
          <View style={styles.card}>
            <Text style={styles.label}>Shortcode: {preview.reel.shortcode}</Text>
            <View style={styles.webviewWrap}>
              <WebView
                source={{ uri: preview.reel.embedUrl }}
                style={styles.webview}
                allowsInlineMediaPlayback
                javaScriptEnabled
                domStorageEnabled
                originWhitelist={['https://*']}
              />
            </View>
            {preview.download.available ? (
              <Pressable style={styles.primaryBtn} onPress={handleDownload} disabled={downloading}>
                {downloading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.primaryBtnText}>
                    {preview.download.demo ? 'Download sample clip' : 'Download MP4'}
                  </Text>
                )}
              </Pressable>
            ) : (
              <Text style={styles.muted}>
                Preview is available, but a downloadable video file could not be provided. Only download media you own or have permission to save.
              </Text>
            )}
          </View>
        ) : null}

        <Text style={styles.footer}>
          This app uses your own backend. Only download media you own or have permission to save.
        </Text>
      </ScrollView>

      <Modal visible={googleOpen} animationType="slide" onRequestClose={() => setGoogleOpen(false)}>
        <View style={styles.modalRoot}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Sign in with Google</Text>
            <Pressable onPress={() => setGoogleOpen(false)} style={styles.modalClose}>
              <Text style={styles.modalCloseText}>Close</Text>
            </Pressable>
          </View>
          <WebView
            source={{ uri: `${backend}/mobile-google-auth.html` }}
            style={styles.modalWebview}
            onMessage={handleGoogleMessage}
            javaScriptEnabled
            domStorageEnabled
            originWhitelist={['https://*']}
          />
          {googleBusy ? (
            <View style={styles.modalOverlay}>
              <ActivityIndicator size="large" color="#5b21b6" />
            </View>
          ) : null}
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fafafa' },
  scroll: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '800', color: '#1a1a2e', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#555', marginBottom: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  label: { fontSize: 13, fontWeight: '600', color: '#333', marginBottom: 6 },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  primaryBtn: {
    backgroundColor: '#5b21b6',
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  secondaryBtn: {
    backgroundColor: '#eee',
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryBtnText: { color: '#333', fontWeight: '600', fontSize: 13 },
  linkBtn: { alignSelf: 'flex-end', marginBottom: 12 },
  linkBtnText: { color: '#5b21b6', fontWeight: '600' },
  error: { color: '#b91c1c', marginBottom: 12, fontSize: 14 },
  muted: { color: '#666', fontSize: 13, lineHeight: 18, marginTop: 8 },
  webviewWrap: { height: 260, borderRadius: 8, overflow: 'hidden', marginBottom: 12 },
  webview: { flex: 1 },
  footer: { fontSize: 11, color: '#888', marginTop: 16, textAlign: 'center' },
  googleBtn: {
    marginTop: 10,
    backgroundColor: '#fff',
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
  },
  googleBtnText: { color: '#333', fontWeight: '600', fontSize: 15 },
  modalRoot: { flex: 1, backgroundColor: '#fafafa' },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
    backgroundColor: '#fff',
  },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a2e' },
  modalClose: { paddingHorizontal: 8, paddingVertical: 4 },
  modalCloseText: { color: '#5b21b6', fontWeight: '600', fontSize: 14 },
  modalWebview: { flex: 1 },
  modalOverlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
});