import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import { formatPaiseToINR } from '../../lib/format';
import { Card } from '../../components/ui/Card';

interface Customer {
  id: string;
  name: string;
  phone?: string | null;
  phoneLast4?: string;
  balancePaise?: number;
}

export default function KhataScreen() {
  const { data } = useQuery({
    queryKey: ['customers'],
    queryFn: () => apiRequest<Customer[]>('/customers'),
  });

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card title="Customer Khata (Receivables)">
        {data?.data?.length ? (
          data.data.map((c) => (
            <View key={c.id} style={styles.row}>
              <View>
                <Text style={styles.name}>{c.name}</Text>
                <Text style={styles.sub}>
                  {c.phone ? `•••• ${c.phoneLast4 || c.phone.slice(-4)}` : 'No phone'}
                </Text>
              </View>
              <Text style={styles.balance}>{formatPaiseToINR(c.balancePaise ?? 0)}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.sub}>No customers recorded yet.</Text>
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  name: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  sub: { fontSize: 14, color: '#64748b' },
  balance: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
});
