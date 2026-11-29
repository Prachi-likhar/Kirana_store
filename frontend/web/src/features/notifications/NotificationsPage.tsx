import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

interface NotificationItem {
  id: string;
  type: string;
  titleKey: string;
  payload: Record<string, unknown>;
  readAt: string | null;
  createdAt: string;
}

export function NotificationsPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => apiRequest<NotificationItem[]>('/notifications'),
  });

  async function markRead(id: string) {
    await apiRequest(`/notifications/${id}/read`, { method: 'PATCH' });
    await queryClient.invalidateQueries({ queryKey: ['notifications'] });
  }

  return (
    <Card title="Alerts & Notifications">
      {data?.data?.length ? (
        <div className="divide-y divide-slate-100">
          {data.data.map((n) => (
            <div key={n.id} className="flex items-center justify-between gap-2 py-3">
              <div>
                <div className="font-bold text-slate-900">{n.type}</div>
                <div className="text-sm text-slate-600">{JSON.stringify(n.payload)}</div>
              </div>
              {!n.readAt && (
                <Button variant="secondary" onClick={() => markRead(n.id)}>
                  Mark Read
                </Button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No alerts right now.</p>
      )}
    </Card>
  );
}
