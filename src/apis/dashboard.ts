import request from '@/lib/request';
import type { ApiData } from '@/types/helpers';

type DashboardStatsRes = ApiData<'/api/admin/dashboard/stats'>;

export type DashboardStatsResponse = DashboardStatsRes;

const fetchDashboardStats = () => {
  return request.get<DashboardStatsResponse>('/api/admin/dashboard/stats', {
    showErrorToast: true
  });
};

export { fetchDashboardStats };
