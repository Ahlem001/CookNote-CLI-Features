import { MMKV } from 'react-native-mmkv';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';
const mmkv = new MMKV({ id: 'cooknote' });
const adapter: StateStorage = {
  getItem: key => mmkv.getString(key) ?? null,
  setItem: (key, value) => mmkv.set(key, value),
  removeItem: key => mmkv.delete(key),
};
export const storage = <T>() => createJSONStorage<T>(() => adapter);
