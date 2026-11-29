import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import { formatPaiseToINR } from '../../lib/format';
import { Card } from '../../components/ui/Card';

interface PnlData {
  revenue: { amountPaise: number };
  cogs: { amountPaise: number };
  grossProfit: { amountPaise: number };
  expenses: { amountPaise: number };
  salaries: { amountPaise: number };
  netProfit: { amountPaise: number };
}

export default function FinanceScreen() {
  const { data } = useQuery({
    queryKey: ['finance-pnl'],
    queryFn: () => apiRequest<PnlData>('/finance/pnl'),
  });
  const pnl = data?.data;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card title="Profit & Loss (Actual)">
        {pnl ? (
          <>
            <View style={styles.row}>
              <Text style={styles.label}>Revenue</Text>
              <Text style={styles.val}>{formatPaiseToINR(pnl.revenue.amountPaise)}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>COGS</Text>
              <Text style={styles.val}>{formatPaiseToINR(pnl.cogs.amountPaise)}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Expenses</Text>
              <Text style={styles.val}>{formatPaiseToINR(pnl.expenses.amountPaise)}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Salaries</Text>
              <Text style={styles.val}>{formatPaiseToINR(pnl.salaries.amountPaise)}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.netLabel}>Net Profit</Text>
              <Text style={styles.netVal}>{formatPaiseToINR(pnl.netProfit.amountPaise)}</Text>
            </View>
          </>
        ) : (
          <Text style={styles.label}>Loading P&L...</Text>
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  label: { fontSize: 16, color: '#334155' },
  val: { fontSize: 16, fontWeight: '600', color: '#0f172a' },
  netLabel: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  netVal: { fontSize: 18, fontWeight: '700', color: '#0f766e' },
});
