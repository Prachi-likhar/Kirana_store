import { useState } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../auth/AuthProvider';
import type { BusinessType } from '../../api/types';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

const BUSINESS_TYPES: BusinessType[] = ['general', 'kirana', 'retail', 'wholesale', 'pharmacy', 'apparel', 'electronics', 'hardware', 'services'];

export default function LoginScreen() {
  const { t } = useTranslation();
  const { login, registerShop } = useAuth();
  const router = useRouter();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [businessType, setBusinessType] = useState<BusinessType>('general');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit() {
    setError(null);
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(phone, pin);
      } else {
        await registerShop({ shopName, ownerName, phone, pin, businessType, language: 'hi' });
      }
      router.replace('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card title={t('appTitle')}>
        <View style={styles.row}>
          <View style={styles.flex1}>
            <Button
              title={t('auth.login')}
              variant={mode === 'login' ? 'primary' : 'secondary'}
              onPress={() => setMode('login')}
            />
          </View>
          <View style={styles.flex1}>
            <Button
              title={t('auth.register')}
              variant={mode === 'register' ? 'primary' : 'secondary'}
              onPress={() => setMode('register')}
            />
          </View>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {mode === 'register' ? (
          <>
            <TextInput
              value={shopName}
              onChangeText={setShopName}
              placeholder={t('auth.shopName')}
              style={styles.input}
            />
            <TextInput
              value={ownerName}
              onChangeText={setOwnerName}
              placeholder={t('auth.ownerName')}
              style={styles.input}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
              {BUSINESS_TYPES.map((bt) => (
                <View key={bt} style={styles.chipWrap}>
                  <Button
                    title={bt.toUpperCase()}
                    variant={businessType === bt ? 'primary' : 'secondary'}
                    onPress={() => setBusinessType(bt)}
                  />
                </View>
              ))}
            </ScrollView>
          </>
        ) : null}

        <TextInput
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder={t('auth.phone')}
          style={styles.input}
        />
        <TextInput
          value={pin}
          onChangeText={setPin}
          keyboardType="number-pad"
          secureTextEntry
          placeholder={t('auth.pin')}
          style={styles.input}
        />

        <Button
          title={busy ? t('common.loading') : mode === 'login' ? t('auth.login') : t('auth.register')}
          onPress={handleSubmit}
          disabled={busy}
        />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 16, backgroundColor: '#f8fafc' },
  row: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  flex1: { flex: 1 },
  input: {
    minHeight: 56,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#ffffff',
  },
  chipRow: { marginBottom: 12 },
  chipWrap: { marginRight: 8 },
  error: { color: '#dc2626', marginBottom: 10, fontWeight: '600' },
});
