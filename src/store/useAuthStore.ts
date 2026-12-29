import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createHash, randomUUID } from 'react-native-quick-crypto';
import { storage } from './storage';
import type { Status, User } from '@/types';
import { validEmail } from '@/utils/validators';
type State = { users: User[]; userId: string | null; status: Status; error: string };
type Actions = { register(name: string, email: string, password: string): Promise<void>; login(email: string, password: string): Promise<void>; logout(): void; clearError(): void };
const hashPassword = (salt: string, password: string) => createHash('sha256').update(salt + ':' + password).digest('hex');
export const useAuthStore = create<State & Actions>()(persist((set, get) => ({
  users: [], userId: null, status: 'idle', error: '',
  async register(name, email, password) {
    if (get().status === 'loading') return;
    set({ status: 'loading', error: '' });
    try {
      const normalized = email.trim().toLowerCase();
      if (!name.trim() || !validEmail(normalized) || password.length < 8) throw new Error('Vérifiez les champs');
      if (get().users.some(user => user.email === normalized)) throw new Error('Cet email est déjà utilisé');
      const salt = randomUUID();
      const hash = await hashPassword(salt, password);
      const user = { id: randomUUID(), name: name.trim(), email: normalized, salt, hash };
      set(state => ({ users: [...state.users, user], userId: user.id, status: 'success' }));
    } catch (error) { set({ status: 'error', error: error instanceof Error ? error.message : 'Inscription impossible' }); }
  },
  async login(email, password) {
    if (get().status === 'loading') return;
    set({ status: 'loading', error: '' });
    try {
      const user = get().users.find(item => item.email === email.trim().toLowerCase());
      if (!user || await hashPassword(user.salt, password) !== user.hash) throw new Error();
      set({ userId: user.id, status: 'success' });
    } catch { set({ status: 'error', error: 'Identifiants incorrects' }); }
  },
  logout: () => set({ userId: null, status: 'idle', error: '' }),
  clearError: () => { if (get().status !== 'loading') set({ error: '' }); },
}), { name: 'auth', storage: storage(), partialize: ({ users, userId }) => ({ users, userId }) }));
