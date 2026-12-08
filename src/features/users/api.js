import api from '../../api/axios';

export const fetchUsers = async () => (await api.get('/users')).data.data;
export const fetchRoles = async () => (await api.get('/users/roles')).data.data;
export const createUser = (payload) => api.post('/users', payload);
export const updateUser = (id, payload) => api.put(`/users/${id}`, payload);
export const patchUserStatus = (id) => api.patch(`/users/${id}/toggle-status`);
export const removeUser = (id) => api.delete(`/users/${id}`);
