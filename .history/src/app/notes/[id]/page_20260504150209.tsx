'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth, useNotes } from '@/hooks/useAuth';
import { Note } from '@/lib/types';
import { LoadingSpinner, Toast, ConfirmDialog } from '@/components/Common';

export default function NoteEditPage() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' as const });
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [originalData, setOriginalData] = useState({ title: '', content: '' });

  const titleRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const params = useParams();
  const noteId = params.id as string;
  const isNewNote = noteId === 'new';

  const { user, loading: authLoading } = useAuth();
  const { fetchNote, createNote, updateNote, deleteNote } = useNotes();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
      return;
    }

    if (!isNewNote && user) {
      loadNote();
    } else if (isNewNote) {
      titleRef.current?.focus();
    }
  }, [user, authLoading, isNewNote, noteId, router]);

  useEffect(() => {
    setHasChanges(title !== originalData.title || content !== originalData.content);
  }, [title, content, originalData]);

  const loadNote = async () => {
    setIsLoading(true);
    try {
      const note = await fetchNote(noteId);
      if (note) {
        setTitle(note.title);
        setContent(note.content);
        setOriginalData({ title: note.title, content: note.content });
      } else {
        setToast({
          visible: true,
          message: '笔记不存在',
          type: 'error',
        });
        setTimeout(() => router.push('/notes'), 1000);
      }
    } catch (error) {
      setToast({
        visible: true,
        message: '加载失败',
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setToast({
        visible: true,
        message: '请输入标题',
        type: 'error',
      });
      return;
    }

    setIsSaving(true);
    try {
      const result = isNewNote
        ? await createNote(title.trim(), content)
        : await updateNote(noteId, title.trim(), content);

      if (result.success) {
        setOriginalData({ title: title.trim(), content });
        setHasChanges(false);
        setToast({
          visible: true,
          message: isNewNote ? '创建成功' : '保存成功',
          type: 'success',
        });
        if (isNewNote && result.note) {
          setTimeout(() => router.replace(`/notes/${result.note!.id}`), 500);
        }
      } else {
        setToast({
          visible: true,
          message: result.message,
          type: 'error',
        });
      }
    } catch (error) {
      setToast({
        visible: true,
        message: '保存失败，请稍后重试',
        type: 'error',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    const result = await deleteNote(noteId);
    setDeleteDialog(false);
    
    if (result.success) {
      setToast({
        visible: true,
        message: '删除成功',
        type: 'success',
      });
      setTimeout(() => router.push('/notes'), 500);
    } else {
      setToast({
        visible: true,
        message: result.message,
        type: 'error',
      });
    }
  };

  const handleBack = () => {
    if (hasChanges) {
      if (confirm('是否保存更改？')) {
        handleSave().then(() => router.push('/notes'));
      } else {
        router.push('/notes');
      }
    } else {
      router.push('/notes');
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col safe-top safe-bottom">
      <header className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-40">
        <div className="flex items-center justify-between">
          <button
            onClick={handleBack}
            className="p-2 -ml-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <div className="flex items-center gap-2">
            {hasChanges && (
              <span className="text-xs text-primary-500 font-medium bg-primary-50 px-2 py-1 rounded-full">
                已修改
              </span>
            )}
            {!isNewNote && (
              <button
                onClick={() => setDeleteDialog(true)}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={isSaving || !hasChanges}
              className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all btn-press ${
                isSaving || !hasChanges
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-primary-500 text-white hover:bg-primary-600 shadow-md'
              }`}
            >
              {isSaving ? '保存中...' : '保存'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="px-5 py-6">
          <input
            ref={titleRef}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="笔记标题"
            className="w-full text-2xl font-bold text-gray-900 placeholder-gray-300 border-0 focus:ring-0 p-0 bg-transparent"
          />
          
          <div className="mt-6">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="开始编写笔记内容..."
              className="w-full min-h-[calc(100vh-300px)] text-base leading-relaxed text-gray-700 placeholder-gray-300 border-0 focus:ring-0 p-0 bg-transparent resize-none"
            />
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-100 px-5 py-3">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>{content.length} 字符</span>
          {!isNewNote && (
            <span>
              最后编辑: {new Date().toLocaleDateString('zh-CN')}
            </span>
          )}
        </div>
      </footer>

      <ConfirmDialog
        isOpen={deleteDialog}
        title="确认删除"
        message="确定要删除这条笔记吗？此操作无法撤销。"
        confirmText="删除"
        cancelText="取消"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialog(false)}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.visible}
        onClose={() => setToast(prev => ({ ...prev, visible: false }))}
      />
    </div>
  );
}
