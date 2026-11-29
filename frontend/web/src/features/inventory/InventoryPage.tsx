import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, X } from 'lucide-react';
import { apiRequest } from '../../api/client';
import type { Product } from '../../api/types';
import { useAuth } from '../../auth/AuthProvider';
import { formatPaiseToINR, formatQty } from '../../lib/format';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ErrorBanner } from '../../components/ui/ErrorBanner';

export function InventoryPage() {
  const { shop } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const defaultUnits = shop?.profile?.defaultUnits || ['pcs', 'kg', 'gm', 'litre', 'packet', 'box', 'strip'];
  const [name, setName] = useState('');
  const [unit, setUnit] = useState(defaultUnits[0] || 'pcs');
  const [sellPriceRupees, setSellPriceRupees] = useState('');
  const [costPriceRupees, setCostPriceRupees] = useState('');
  const [initialStock, setInitialStock] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const { data } = useQuery({
    queryKey: ['products', search],
    queryFn: () =>
      search.trim()
        ? apiRequest<Product[]>(`/products/search?q=${encodeURIComponent(search.trim())}`)
        : apiRequest<Product[]>('/products'),
  });

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const sellPaise = Math.round((Number.parseFloat(sellPriceRupees) || 0) * 100);
      const costPaise = Math.round((Number.parseFloat(costPriceRupees) || 0) * 100);
      const res = await apiRequest<Product>('/products', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          unit,
          sellPricePaise: sellPaise,
          mrpPaise: sellPaise,
          costPricePaise: costPaise,
        }),
      });

      const qty = Number.parseFloat(initialStock);
      if (qty > 0) {
        await apiRequest('/stock/in', {
          method: 'POST',
          body: JSON.stringify({
            productId: res.data.id,
            qty: String(qty),
            unitCostPaise: costPaise,
          }),
        });
      }

      setName('');
      setSellPriceRupees('');
      setCostPriceRupees('');
      setInitialStock('');
      setShowAdd(false);
      await queryClient.invalidateQueries({ queryKey: ['products'] });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create product');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products / aliases..."
          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 text-base"
        />
        <Button onClick={() => setShowAdd((v) => !v)} variant={showAdd ? 'secondary' : 'primary'}>
          {showAdd ? <X className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
          {showAdd ? 'Close' : 'Add Product'}
        </Button>
      </div>

      {showAdd && (
        <Card title="Add New Product">
          <ErrorBanner message={error} />
          <form onSubmit={handleCreateProduct} className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Product name (e.g. Maggi, Dolo 650)"
              className="rounded-xl border border-slate-300 px-3 text-base sm:col-span-2"
            />
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 text-base"
            >
              {defaultUnits.map((u) => (
                <option key={u} value={u}>
                  Unit: {u}
                </option>
              ))}
            </select>
            <input
              type="number"
              step="0.01"
              min="0"
              value={sellPriceRupees}
              onChange={(e) => setSellPriceRupees(e.target.value)}
              placeholder="Sell Price (₹)"
              className="rounded-xl border border-slate-300 px-3 text-base"
            />
            <input
              type="number"
              step="0.01"
              min="0"
              value={costPriceRupees}
              onChange={(e) => setCostPriceRupees(e.target.value)}
              placeholder="Cost Price (₹)"
              className="rounded-xl border border-slate-300 px-3 text-base"
            />
            <input
              type="number"
              step="0.001"
              min="0"
              value={initialStock}
              onChange={(e) => setInitialStock(e.target.value)}
              placeholder="Opening Stock Qty (optional)"
              className="rounded-xl border border-slate-300 px-3 text-base"
            />
            <Button type="submit" disabled={saving} className="sm:col-span-2">
              {saving ? 'Saving...' : 'Save Product'}
            </Button>
          </form>
        </Card>
      )}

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
