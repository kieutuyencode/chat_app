import {create} from 'zustand';
import EncryptedStorage from 'react-native-encrypted-storage';

export const useAccessToken = create<{
  token: string | undefined | null;
  loadFromStorage: () => Promise<void>;
  setToken: (token: string | undefined | null) => Promise<void>;
  clear: () => Promise<void>;
}>((set, get) => ({
  token: undefined,
  loadFromStorage: async () => {
    try {
      const {setToken} = get();
      const token = await EncryptedStorage.getItem('token');

      await setToken(token);
    } catch (error) {
      console.log(error, 'loadFromStorage');
    }
  },
  setToken: async token => {
    set({token});
    if (token) {
      await EncryptedStorage.setItem('token', token);
    } else {
      await EncryptedStorage.removeItem('token');
    }
  },
  clear: async () => {
    const {setToken} = get();
    await setToken(null);
  },
}));
