import { useAuthStore } from '@/store/useAuthStore';
export function useUserId() {
  const id = useAuthStore(state => state.userId);
  if (!id) throw new Error('Session privée requise');
  return id;
}
