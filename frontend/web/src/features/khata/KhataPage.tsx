import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import type { Customer } from '../../api/types';
import { formatPaiseToINR } from '../../lib/format';
import { Card } from '../../components/ui/Card';

export function KhataPage() {
  const { data } = useQuery({
    queryKey: ['customers'],
    queryFn: () => apiRequest<Customer[]>('/customers'),
  });

  return (
    <Card title="Customer Khata (Receivables)">
      {data?.data?.length ? (
        <div className="divide-y divide-slate-100">
          {data.data.map((c) => (
            <div key={c.id} className="flex items-center justify-between py-3">
              <div>
                <div className="font-bold text-slate-900">{c.name}</div>
                <div className="text-sm text-slate-500">
                  {c.phone ? `•••• ${c.phoneLast4 || c.phone.slice(-4)}` : 'No phone'}
                </div>
              </div>
              <div className="font-bold text-slate-900">
                {formatPaiseToINR(c.balancePaise ?? 0)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No customers recorded yet.</p>
      )}
    </Card>
  );
}
