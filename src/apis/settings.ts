import request from '@/lib/request';
import type { ApiData } from '@/types/helpers';

type SettingsInfoRes = ApiData<'/api/admin/settings/info'>;

export type SettingsInfoResponse = SettingsInfoRes;

export const fetchSettingsInfo = () => {
  return request.get<SettingsInfoResponse>('/api/admin/settings/info', {
    showErrorToast: true
  });
};

export const clearDashboardCache = () => {
  return request.delete<void>('/api/admin/settings/cache', {
    showSuccessToast: true,
    showErrorToast: true
  });
};
