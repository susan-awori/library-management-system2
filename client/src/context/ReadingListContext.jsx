import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { api } from '../api/client';

const ReadingListContext = createContext(null);

export function ReadingListProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!user) {
      setItems([]);
      setError('');
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setItems(await api.get('/reading-list'));
      setError('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load your reading list');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const add = async (bookId) => {
    const item = await api.post(`/reading-list/${encodeURIComponent(bookId)}`);
    setItems((current) => [item, ...current]);
    return item;
  };

  const remove = async (bookId) => {
    await api.delete(`/reading-list/${encodeURIComponent(bookId)}`);
    setItems((current) => current.filter((item) => item.bookId !== bookId));
  };

  const value = useMemo(
    () => ({ items, loading, error, refresh, add, remove }),
    [items, loading, error, refresh]
  );
  return <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>;
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used inside ReadingListProvider');
  }
  return context;
}
