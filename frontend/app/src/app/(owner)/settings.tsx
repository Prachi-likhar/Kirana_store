import { ScrollView, View, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { apiRequest } from '../../api/client';
import type { LanguageCode } from '../../api/types';
import { useAuth } from '../../auth/AuthProvider';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

const LANGS: Array<{ code: LanguageCode; label: string }> = [
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'hinglish', label: 'Hinglish' },
  { code: 'en', label: 'English' },
  { code: 'mr', label: 'मराठी' },
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు' },
];

export default function SettingsScreen() {
  const { i18n, t } = useTranslation();
  const { user, logout, refreshProfile } = useAuth();

  async function selectLanguage(code: LanguageCode) {
    await i18n.changeLanguage(code);
    await apiRequest('/me/language', {
      method: 'PATCH',
      body: JSON.stringify({ language: code }),
    });
    await refreshProfile();
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card title="Language / भाषा">
        <View style={styles.grid}>
          {LANGS.map((l) => (
            <Button
              key={l.code}
              title={l.label}
              variant={user?.language === l.code ? 'primary' : 'secondary'}
              onPress={() => selectLanguage(l.code)}
            />
          ))}
        </View>
      </Card>

      <Button title={t('common.logout')} variant="danger" onPress={logout} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  grid: { gap: 8 },
});
