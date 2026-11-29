import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import { Card } from '../../components/ui/Card';

interface Employee {
  id: string;
  name: string;
  phone: string;
  joinedOn: string;
}

export function EmployeesPage() {
  const { data } = useQuery({
    queryKey: ['employees'],
    queryFn: () => apiRequest<Employee[]>('/employees'),
  });

  return (
    <Card title="Staff & Employees">
      {data?.data?.length ? (
        <div className="divide-y divide-slate-100">
          {data.data.map((e) => (
            <div key={e.id} className="flex items-center justify-between py-3">
              <div>
                <div className="font-bold text-slate-900">{e.name}</div>
                <div className="text-sm text-slate-500">{e.phone}</div>
              </div>
              <div className="text-sm text-slate-600">Joined: {e.joinedOn}</div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No employees added yet.</p>
      )}
    </Card>
  );
}
