import { useState } from 'react';
import { ScrollView, Text, TextInput, View, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import { formatPaiseToINR, formatQty } from '../../lib/format';
import { Card } from '../../components/ui/Card';

interface Product {
  id: string;
  name: string;
  unit: string;
  sellPricePaise: number;
  stockQty?: string;
}

export default function InventoryScreen() {
  const [search, setSearch] = useState('');
  const { data } = useQuery({
    queryKey: ['products', search],
    queryFn: () =>
      search.trim()
        ? apiRequest<Product[]>(`/products/search?q=${encodeURIComponent(search.trim())}`)
        : apiRequest<Product[]>('/products'),
  });

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search products / aliases..."
        style={styles.input}
      />

      <Card title="Products & Stock">
        {data?.data?.length ? (
          data.data.map((p) => (
            <View key={p.id} style={styles.row}>
              <View>
                <Text style={styles.name}>{p.name}</Text>
                <Text style={styles.sub}>
                  {formatPaiseToINR(p.sellPricePaise)} / {p.unit}
                </Text>
              </View>
              <Text style={styles.stock}>{formatQty(p.stockQty ?? '0', p.unit)}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.sub}>No products found.</Text>
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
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
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  name: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  sub: { fontSize: 14, color: '#64748b' },
  stock: { fontSize: 16, fontWeight: '700', color: '#0f766e' },
});
