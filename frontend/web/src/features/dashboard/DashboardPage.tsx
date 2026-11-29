import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import { formatPaiseToINR } from '../../lib/format';
import { BigNumber } from '../../components/ui/BigNumber';
import { Card } from '../../components/ui/Card';

interface FinanceSummary {
  revenue: { amountPaise: number; kind: string };
  netProfit: { amountPaise: number; kind: string };
  receivablesTotal: { amountPaise: number; kind: string };
  payablesTotal: { amountPaise: number; kind: string };
}

export function DashboardPage() {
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
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <BigNumber
          label="Revenue (Actual)"
          value={s ? formatPaiseToINR(s.revenue.amountPaise) : '—'}
        />
        <BigNumber
          label="Net Profit (Actual)"
          value={s ? formatPaiseToINR(s.netProfit.amountPaise) : '—'}
          tone={s && s.netProfit.amountPaise >= 0 ? 'positive' : 'danger'}
        />
        <BigNumber
          label="Khata Receivables"
          value={s ? formatPaiseToINR(s.receivablesTotal.amountPaise) : '—'}
        />
        <BigNumber
          label="Supplier Payables"
          value={s ? formatPaiseToINR(s.payablesTotal.amountPaise) : '—'}
        />
      </div>

      <Card title="Low Stock Alerts">
        {lowStock?.data?.length ? (
          <ul className="divide-y divide-slate-100">
            {lowStock.data.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-2 text-base">
                <span className="font-medium text-slate-800">{item.name}</span>
                <span className="font-bold text-red-600">
                  {item.stockQty} {item.unit}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">All stock levels are healthy.</p>
        )}
      </Card>
    </div>
  );
}
