import api from '../../api/axios';

export const fetchTables = async () => (await api.get('/tables')).data.data;
export const createTable = (payload) => api.post('/tables', payload);
export const updateTable = (id, payload) => api.put(`/tables/${id}`, payload);
export const removeTable = (id) => api.delete(`/tables/${id}`);

const emitWithAck = (socket, event, tableId) =>
  new Promise((resolve, reject) => {
    if (!socket) return reject(new Error('Socket not connected.'));
    socket.timeout(5000).emit(event, tableId, (err, response) => {
      if (err) return reject(new Error('Server did not respond'));
      if (!response?.success) return reject(new Error(response?.error || 'Request failed'));
      resolve(response);
    });
  });

export const emitLockTable = (socket, tableId) => emitWithAck(socket, 'lock:table', tableId);
