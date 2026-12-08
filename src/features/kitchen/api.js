import api from '../../api/axios';

export const fetchActiveKots = async () => (await api.get('/kots/active')).data.data;

export const patchKotStatus = ({ kotId, status }) =>
  api.patch(`/kots/${kotId}/status`, { status });

export const patchItemStatus = ({ kotId, itemId, status }) =>
  api.patch(`/kots/${kotId}/items/${itemId}/status`, { status });
