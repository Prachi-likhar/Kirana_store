import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import { formatPaiseToINR } from '../../lib/format';
import { Card } from '../../components/ui/Card';

interface ReorderSuggestion {
  productId: string;
  name: string;
  unit: string;
  stockQty: string;
  suggestedOrderQty: string;
}

interface Mover {
  productId: string;
  name: string;
  unit: string;
  totalQtySold: string;
  revenuePaise: number;
}

export function InsightsPage() {
  const { data: reorder } = useQuery({
    queryKey: ['insights-reorder'],
    queryFn: () => apiRequest<ReorderSuggestion[]>('/insights/reorder'),
  });

  const { data: movers } = useQuery({
    queryKey: ['insights-movers'],
    queryFn: () => apiRequest<Mover[]>('/insights/movers'),
  });

  return (
    <div className="space-y-4">
      <Card title="Reorder Suggestions (Estimate)">
        {reorder?.data?.length ? (
          <div className="divide-y divide-slate-100">
            {reorder.data.map((r) => (
              <div key={r.productId} className="flex justify-between py-2">
                <span>{r.name}</span>
                <span className="font-bold text-amber-700">
                  Order {r.suggestedOrderQty} {r.unit}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No reorder suggestions right now.</p>
        )}
      </Card>

      <Card title="Top Movers (Last 30 Days - Actual)">
        {movers?.data?.length ? (
          <div className="divide-y divide-slate-100">
            {movers.data.map((m) => (
              <div key={m.productId} className="flex justify-between py-2">
                <span>
                  {m.name} ({m.totalQtySold} {m.unit})
                </span>
                <span className="font-bold">{formatPaiseToINR(m.revenuePaise)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">Not enough sales yet.</p>
        )}
      </Card>
    </div>
  );
}
