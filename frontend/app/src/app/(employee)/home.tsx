import { Redirect } from 'expo-router';
import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../auth/AuthProvider';
import { formatPaiseToINR } from '../../lib/format';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { FloatingMic } from '../../voice/FloatingMic';

export default function EmployeeHomeScreen() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();

  if (!user) return <Redirect href="/(auth)/login" />;

  const { data: salary } = useQuery({
    queryKey: ['me-salary'],
    queryFn: () =>
      apiRequest<Array<{ id: string; periodMonth: string; netPaise: number }>>('/me/salary'),
  });

  const { data: balance } = useQuery({
    queryKey: ['me-leave-balance'],
    queryFn: () => apiRequest<{ paidTotal: string; paidUsed: string }>('/me/leave-balance'),
  });

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.container}>
        <Card title={`Welcome, ${user.name}`}>
          <Text style={styles.sub}>
            Leave Used: {balance?.data?.paidUsed ?? '0'} / {balance?.data?.paidTotal ?? '0'}
          </Text>
        </Card>

        <Card title="My Salary Slips">
          {salary?.data?.length ? (
            salary.data.map((s) => (
              <View key={s.id} style={styles.row}>
                <Text style={styles.sub}>{s.periodMonth}</Text>
                <Text style={styles.amount}>{formatPaiseToINR(s.netPaise)}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.sub}>No salary payments recorded yet.</Text>
          )}
        </Card>

        <Button title={t('common.logout')} variant="danger" onPress={logout} />
      </ScrollView>
      <FloatingMic />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f8fafc' },
  container: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  sub: { fontSize: 16, color: '#334155' },
  amount: { fontSize: 16, fontWeight: '700', color: '#0f766e' },
});
