import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import { formatPaiseToINR } from '../../lib/format';
import { Card } from '../../components/ui/Card';

interface Expense {
  id: string;
  category: string;
  amountPaise: number;
  expenseDate: string;
  paidMode: string;
  note?: string | null;
}

export function ExpensesPage() {
  const { data } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => apiRequest<Expense[]>('/expenses'),
  });

  return (
    <Card title="Business Expenses">
      {data?.data?.length ? (
        <div className="divide-y divide-slate-100">
          {data.data.map((e) => (
            <div key={e.id} className="flex items-center justify-between py-3">
              <div>
                <div className="font-bold text-slate-900 capitalize">{e.category}</div>
                <div className="text-sm text-slate-500">
                  {e.expenseDate} · {e.paidMode.toUpperCase()} {e.note ? `· ${e.note}` : ''}
                </div>
              </div>
              <div className="font-bold text-red-600">{formatPaiseToINR(e.amountPaise)}</div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No expenses logged yet.</p>
      )}
    </Card>
  );
}
