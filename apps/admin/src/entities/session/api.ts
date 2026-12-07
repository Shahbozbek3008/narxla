import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/query-keys';

export const useSession = () => useQuery({ queryKey: queryKeys.session, queryFn: () => adminApi.auth.me(), staleTime: Infinity });

export function useSignIn() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: adminApi.auth.login,
    onSuccess: (session) => client.setQueryData(queryKeys.session, session),
  });
}

export function useSignOut() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: adminApi.auth.logout,
    onSettled: () => {
      client.clear();
      client.setQueryData(queryKeys.session, null);
    },
  });
}
