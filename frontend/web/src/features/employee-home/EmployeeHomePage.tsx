import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import { formatPaiseToINR } from '../../lib/format';
import { Card } from '../../components/ui/Card';

export function EmployeeHomePage() {
  const { data: salary } = useQuery({
    queryKey: ['me-salary'],
    queryFn: () =>
      apiRequest<Array<{ id: string; periodMonth: string; netPaise: number; paidOn: string }>>(
        '/me/salary',
      ),
  });

  const { data: balance } = useQuery({
    queryKey: ['me-leave-balance'],
    queryFn: () =>
      apiRequest<{ paidTotal: string; paidUsed: string }>('/me/leave-balance'),
  });

  return (
    <div className="space-y-4">
      <Card title="My Leave Balance">
        {balance?.data ? (
          <p className="text-base">
            Used: <strong>{balance.data.paidUsed}</strong> / Total:{' '}
            <strong>{balance.data.paidTotal}</strong>
          </p>
        ) : (
          <p className="text-sm text-slate-500">Loading...</p>
        )}
      </Card>

      <Card title="My Salary Slips">
        {salary?.data?.length ? (
          <div className="divide-y divide-slate-100">
            {salary.data.map((s) => (
              <div key={s.id} className="flex justify-between py-2">
                <span>{s.periodMonth}</span>
                <span className="font-bold text-emerald-700">{formatPaiseToINR(s.netPaise)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No salary payments recorded yet.</p>
        )}
      </Card>
    </div>
  );
}
