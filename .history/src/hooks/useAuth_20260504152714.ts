import { useState, useEffect, useCallback } from 'react';
import { Note, Tag } from '@/lib/types';

export interface User {
  id: string;
  phone: string;
}

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const response = await fetch('/api/auth');
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Check auth error:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (phone: string, password: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', phone, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setUser(data.user);
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.error };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: '登录失败，请稍后重试' };
    }
  };

  const register = async (phone: string, password: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'register', phone, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setUser(data.user);
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.error };
      }
    } catch (error) {
      console.error('Register error:', error);
      return { success: false, message: '注册失败，请稍后重试' };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await fetch('/api/auth', { method: 'DELETE' });
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return {
    user,
    loading,
    login,
    register,
    logout,
    checkAuth,
  };
};

export const useNotes = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNotes = useCallback(async (tagId?: string) => {
    setLoading(true);
    setError(null);

    try {
      const url = tagId ? `/api/notes?tagId=${tagId}` : '/api/notes';
      const response = await fetch(url);
      const data = await response.json();

      if (response.ok) {
        setNotes(data.notes || []);
      } else {
        setError(data.error || '获取笔记失败');
      }
    } catch (error) {
      console.error('Fetch notes error:', error);
      setError('获取笔记失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchNote = useCallback(async (id: string): Promise<Note | null> => {
    try {
      const response = await fetch(`/api/notes?id=${id}`);
      const data = await response.json();

      if (response.ok) {
        return data.note;
      } else {
        return null;
      }
    } catch (error) {
      console.error('Fetch note error:', error);
      return null;
    }
  }, []);

  const createNote = useCallback(async (title: string, content: string, tags: string[] = []): Promise<{ success: boolean; message: string; note?: Note }> => {
    try {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, tags }),
      });

      const data = await response.json();

      if (response.ok) {
        setNotes(prev => [data.note, ...prev]);
        return { success: true, message: data.message, note: data.note };
      } else {
        return { success: false, message: data.error };
      }
    } catch (error) {
      console.error('Create note error:', error);
      return { success: false, message: '创建笔记失败，请稍后重试' };
    }
  }, []);

  const updateNote = useCallback(async (id: string, title: string, content: string, tags?: string[]): Promise<{ success: boolean; message: string; note?: Note }> => {
    try {
      const response = await fetch('/api/notes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, title, content, tags }),
      });

      const data = await response.json();

      if (response.ok) {
        setNotes(prev => prev.map(note => note.id === id ? data.note : note));
        return { success: true, message: data.message, note: data.note };
      } else {
        return { success: false, message: data.error };
      }
    } catch (error) {
      console.error('Update note error:', error);
      return { success: false, message: '更新笔记失败，请稍后重试' };
    }
  }, []);

  const deleteNote = useCallback(async (id: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch(`/api/notes?id=${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (response.ok) {
        setNotes(prev => prev.filter(note => note.id !== id));
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.error };
      }
    } catch (error) {
      console.error('Delete note error:', error);
      return { success: false, message: '删除笔记失败，请稍后重试' };
    }
  }, []);

  return {
    notes,
    loading,
    error,
    fetchNotes,
    fetchNote,
    createNote,
    updateNote,
    deleteNote,
  };
};

export const useTags = () => {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchTags = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/tags');
      const data = await response.json();

      if (response.ok) {
        setTags(data.tags || []);
      }
    } catch (error) {
      console.error('Fetch tags error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const createTag = useCallback(async (name: string, color?: string): Promise<{ success: boolean; message: string; tag?: Tag }> => {
    try {
      const response = await fetch('/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, color }),
      });

      const data = await response.json();

      if (response.ok || response.status === 200) {
        const tagExists = tags.some(t => t.id === data.tag.id);
        if (!tagExists) {
          setTags(prev => [...prev, data.tag]);
        }
        return { success: true, message: data.message, tag: data.tag };
      } else {
        return { success: false, message: data.error };
      }
    } catch (error) {
      console.error('Create tag error:', error);
      return { success: false, message: '创建标签失败，请稍后重试' };
    }
  }, [tags]);

  const deleteTag = useCallback(async (id: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch(`/api/tags?id=${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (response.ok) {
        setTags(prev => prev.filter(tag => tag.id !== id));
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.error };
      }
    } catch (error) {
      console.error('Delete tag error:', error);
      return { success: false, message: '删除标签失败，请稍后重试' };
    }
  }, []);

  return {
    tags,
    loading,
    fetchTags,
    createTag,
    deleteTag,
  };
};
