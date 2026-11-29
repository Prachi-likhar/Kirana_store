import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import { formatPaiseToINR } from '../../lib/format';
import { Card } from '../../components/ui/Card';

interface FinanceSummary {
  revenue: { amountPaise: number };
  netProfit: { amountPaise: number };
  receivablesTotal: { amountPaise: number };
  payablesTotal: { amountPaise: number };
}

export default function DashboardScreen() {
  const { data: summary } = useQuery({
    queryKey: ['finance-summary'],
    queryFn: () => apiRequest<FinanceSummary>('/finance/summary'),
  });

  const { data: lowStock } = useQuery({
    queryKey: ['stock-low'],
    queryFn: () => apiRequest<Array<{ id: string; name: string; stockQty: string; unit: string }>>('/stock/low'),
  });

  const s = summary?.data;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card title="Business Snapshot (Actual)">
        <View style={styles.metricRow}>
          <Text style={styles.label}>Revenue</Text>
          <Text style={styles.value}>{s ? formatPaiseToINR(s.revenue.amountPaise) : '—'}</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.label}>Net Profit</Text>
          <Text style={styles.value}>{s ? formatPaiseToINR(s.netProfit.amountPaise) : '—'}</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.label}>Khata Receivables</Text>
          <Text style={styles.value}>{s ? formatPaiseToINR(s.receivablesTotal.amountPaise) : '—'}</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.label}>Supplier Payables</Text>
          <Text style={styles.value}>{s ? formatPaiseToINR(s.payablesTotal.amountPaise) : '—'}</Text>
        </View>
      </Card>

      <Card title="Low Stock Alerts">
        {lowStock?.data?.length ? (
          lowStock.data.map((item) => (
            <View key={item.id} style={styles.metricRow}>
              <Text style={styles.label}>{item.name}</Text>
              <Text style={styles.danger}>
                {item.stockQty} {item.unit}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.muted}>All stock levels are healthy.</Text>
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  metricRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  label: { fontSize: 16, color: '#334155' },
  value: { fontSize: 17, fontWeight: '700', color: '#0f172a' },
  danger: { fontSize: 16, fontWeight: '700', color: '#dc2626' },
  muted: { color: '#64748b', fontSize: 15 },
});
