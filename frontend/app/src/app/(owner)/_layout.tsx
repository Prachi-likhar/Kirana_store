import { Redirect, Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../auth/AuthProvider';
import { FloatingMic } from '../../voice/FloatingMic';

export default function OwnerLayout() {
  const { t } = useTranslation();
  const { user } = useAuth();

  if (!user) return <Redirect href="/(auth)/login" />;
  if (user.role === 'employee') return <Redirect href="/(employee)/home" />;

  return (
    <View style={styles.root}>
      <View style={styles.tabs}>
        <Tabs screenOptions={{ headerTitleStyle: { fontWeight: '700' }, tabBarStyle: { height: 60 } }}>
          <Tabs.Screen name="index" options={{ title: t('nav.dashboard') }} />
          <Tabs.Screen name="inventory" options={{ title: t('nav.inventory') }} />
          <Tabs.Screen name="sales" options={{ title: t('nav.sales') }} />
          <Tabs.Screen name="khata" options={{ title: t('nav.khata') }} />
          <Tabs.Screen name="finance" options={{ title: t('nav.finance') }} />
          <Tabs.Screen name="more" options={{ title: 'More' }} />
          <Tabs.Screen name="settings" options={{ title: t('nav.settings') }} />
        </Tabs>
      </View>
      <FloatingMic />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f8fafc' },
  tabs: { flex: 1 },
});
