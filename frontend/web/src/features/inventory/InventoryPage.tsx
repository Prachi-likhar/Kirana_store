import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import type { Product } from '../../api/types';
import { formatPaiseToINR, formatQty } from '../../lib/format';
import { Card } from '../../components/ui/Card';

export function InventoryPage() {
  const [search, setSearch] = useState('');

  const { data } = useQuery({
    queryKey: ['products', search],
    queryFn: () =>
      search.trim()
        ? apiRequest<Product[]>(`/products/search?q=${encodeURIComponent(search.trim())}`)
        : apiRequest<Product[]>('/products'),
  });

  return (
    <div className="space-y-4">
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search products / aliases..."
        className="w-full rounded-xl border border-slate-300 bg-white px-4 text-base"
      />

      <Card title="Products & Stock">
        {data?.data?.length ? (
          <div className="divide-y divide-slate-100">
            {data.data.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="font-bold text-slate-900">{p.name}</div>
                  <div className="text-sm text-slate-500">
                    Sell: {formatPaiseToINR(p.sellPricePaise)} / {p.unit}
                  </div>
                </div>
                <div className="text-right font-semibold text-brand-700">
                  {formatQty(p.stockQty ?? '0', p.unit)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No products found.</p>
        )}
      </Card>
    </div>
  );
}
