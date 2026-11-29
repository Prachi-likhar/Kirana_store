import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { apiRequest } from '../../api/client';
import { formatPaiseToINR } from '../../lib/format';
import { Card } from '../../components/ui/Card';

interface PnlData {
  revenue: { amountPaise: number };
  cogs: { amountPaise: number };
  grossProfit: { amountPaise: number };
  expenses: { amountPaise: number };
  salaries: { amountPaise: number };
  netProfit: { amountPaise: number };
}

export function FinancePage() {
  const { data } = useQuery({
    queryKey: ['finance-pnl'],
    queryFn: () => apiRequest<PnlData>('/finance/pnl'),
  });

  const pnl = data?.data;
  const chartData = pnl
    ? [
        { name: 'Revenue', rupees: pnl.revenue.amountPaise / 100 },
        { name: 'COGS', rupees: pnl.cogs.amountPaise / 100 },
        { name: 'Expenses', rupees: pnl.expenses.amountPaise / 100 },
        { name: 'Salaries', rupees: pnl.salaries.amountPaise / 100 },
        { name: 'Net Profit', rupees: pnl.netProfit.amountPaise / 100 },
      ]
    : [];

  return (
    <div className="space-y-4">
      <Card title="Profit & Loss (Actual)">
        {pnl ? (
          <div className="space-y-2 text-base">
            <div className="flex justify-between">
              <span>Revenue</span>
              <span className="font-bold">{formatPaiseToINR(pnl.revenue.amountPaise)}</span>
            </div>
            <div className="flex justify-between">
              <span>COGS</span>
              <span>{formatPaiseToINR(pnl.cogs.amountPaise)}</span>
            </div>
            <div className="flex justify-between border-t pt-2">
              <span className="font-semibold">Gross Profit</span>
              <span className="font-bold">{formatPaiseToINR(pnl.grossProfit.amountPaise)}</span>
            </div>
            <div className="flex justify-between">
              <span>Expenses</span>
              <span>{formatPaiseToINR(pnl.expenses.amountPaise)}</span>
            </div>
            <div className="flex justify-between">
              <span>Salaries</span>
              <span>{formatPaiseToINR(pnl.salaries.amountPaise)}</span>
            </div>
            <div className="flex justify-between border-t pt-2 text-lg">
              <span className="font-bold">Net Profit</span>
              <span className="font-bold text-brand-700">
                {formatPaiseToINR(pnl.netProfit.amountPaise)}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Loading P&L...</p>
        )}
      </Card>

      {chartData.length > 0 && (
        <Card title="Financial Breakdown (INR)">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="rupees" fill="#0f766e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}
    </div>
  );
}
