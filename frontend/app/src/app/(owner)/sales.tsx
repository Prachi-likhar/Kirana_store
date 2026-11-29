import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import { formatPaiseToINR } from '../../lib/format';
import { Card } from '../../components/ui/Card';

interface Sale {
  id: string;
  saleDate: string;
  paymentMode: string;
  totalPaise: number;
  status: string;
}

export default function SalesScreen() {
  const { data } = useQuery({
    queryKey: ['sales'],
    queryFn: () => apiRequest<Sale[]>('/sales'),
  });

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card title="Recent Sales">
        {data?.data?.length ? (
          data.data.map((s) => (
            <View key={s.id} style={styles.row}>
              <View>
                <Text style={styles.date}>{s.saleDate}</Text>
                <Text style={styles.sub}>
                  {s.paymentMode.toUpperCase()} · {s.status}
                </Text>
              </View>
              <Text style={styles.amount}>{formatPaiseToINR(s.totalPaise)}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.sub}>No sales recorded yet.</Text>
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  date: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  sub: { fontSize: 14, color: '#64748b' },
  amount: { fontSize: 16, fontWeight: '700', color: '#0f766e' },
});
