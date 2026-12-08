import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiErrorMessage } from '../../shared/lib/errors';
import { qk } from '../../shared/lib/queryKeys';
import { createUser, fetchRoles, fetchUsers, patchUserStatus, removeUser, updateUser } from './api';

export const useUsers = () => useQuery({ queryKey: qk.users.list(), queryFn: fetchUsers });
export const useRoles = () => useQuery({ queryKey: qk.roles.all, queryFn: fetchRoles, staleTime: 5 * 60_000 });

/** vars: { id?, payload }. No id = create. */
export function useSaveUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => (id ? updateUser(id, payload) : createUser(payload)),
    onError: (err) => toast.error(apiErrorMessage(err, 'Error saving user')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.users.all }),
  });
}

/** Optimistic: the badge flips instantly and rolls back if the API fails. */
export function useToggleUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: patchUserStatus,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: qk.users.list() });
      const previous = queryClient.getQueryData(qk.users.list());
      queryClient.setQueryData(qk.users.list(), (prev) =>
        Array.isArray(prev) ? prev.map((u) => (u.id === id ? { ...u, is_active: u.is_active ? 0 : 1 } : u)) : prev
      );
      return { previous };
    },
    onError: (err, _id, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(qk.users.list(), ctx.previous);
      toast.error(apiErrorMessage(err, 'Error updating status'));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.users.all }),
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeUser,
    onError: (err) => toast.error(apiErrorMessage(err, 'Error deleting user')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.users.all }),
  });
}
