import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import { formatPaiseToINR } from '../../lib/format';
import { Card } from '../../components/ui/Card';

export default function MoreScreen() {
  const { data: employees } = useQuery({
    queryKey: ['employees'],
    queryFn: () => apiRequest<Array<{ id: string; name: string; phone: string }>>('/employees'),
  });

  const { data: expenses } = useQuery({
    queryKey: ['expenses'],
    queryFn: () =>
      apiRequest<Array<{ id: string; category: string; amountPaise: number }>>('/expenses'),
  });

  const { data: notifications } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => apiRequest<Array<{ id: string; type: string }>>('/notifications'),
  });

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card title="Staff & Employees">
        {employees?.data?.length ? (
          employees.data.map((e) => (
            <View key={e.id} style={styles.row}>
              <Text style={styles.bold}>{e.name}</Text>
              <Text style={styles.sub}>{e.phone}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.sub}>No employees added yet.</Text>
        )}
      </Card>

      <Card title="Recent Expenses">
        {expenses?.data?.length ? (
          expenses.data.map((ex) => (
            <View key={ex.id} style={styles.row}>
              <Text style={styles.bold}>{ex.category}</Text>
              <Text style={styles.danger}>{formatPaiseToINR(ex.amountPaise)}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.sub}>No expenses logged yet.</Text>
        )}
      </Card>

      <Card title="Alerts">
        <Text style={styles.sub}>Active alerts: {notifications?.data?.length ?? 0}</Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  bold: { fontSize: 16, fontWeight: '600', color: '#0f172a' },
  sub: { fontSize: 15, color: '#64748b' },
  danger: { fontSize: 16, fontWeight: '700', color: '#dc2626' },
});
