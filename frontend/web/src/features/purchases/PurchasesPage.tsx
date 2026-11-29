import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import { formatPaiseToINR } from '../../lib/format';
import { Card } from '../../components/ui/Card';

interface Purchase {
  id: string;
  purchaseDate: string;
  totalPaise: number;
  paidPaise: number;
  status: string;
}

export function PurchasesPage() {
  const { data } = useQuery({
    queryKey: ['purchases'],
    queryFn: () => apiRequest<Purchase[]>('/purchases'),
  });

  return (
    <Card title="Stock Purchases">
      {data?.data?.length ? (
        <div className="divide-y divide-slate-100">
          {data.data.map((p) => (
            <div key={p.id} className="flex items-center justify-between py-3">
              <div>
                <div className="font-bold text-slate-900">{p.purchaseDate}</div>
                <div className="text-sm text-slate-500 uppercase">{p.status}</div>
              </div>
              <div className="text-right">
                <div className="font-bold text-slate-900">{formatPaiseToINR(p.totalPaise)}</div>
                <div className="text-xs text-slate-500">Paid: {formatPaiseToINR(p.paidPaise)}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No purchases recorded yet.</p>
      )}
    </Card>
  );
}
