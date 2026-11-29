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

export function SalesPage() {
  const { data } = useQuery({
    queryKey: ['sales'],
    queryFn: () => apiRequest<Sale[]>('/sales'),
  });

  return (
    <Card title="Recent Sales">
      {data?.data?.length ? (
        <div className="divide-y divide-slate-100">
          {data.data.map((s) => (
            <div key={s.id} className="flex items-center justify-between py-3">
              <div>
                <div className="font-bold text-slate-900">{s.saleDate}</div>
                <div className="text-sm text-slate-500 uppercase">
                  {s.paymentMode} · {s.status}
                </div>
              </div>
              <div className="font-bold text-brand-700">{formatPaiseToINR(s.totalPaise)}</div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No sales recorded yet. Use the mic to log a sale!</p>
      )}
    </Card>
  );
}
