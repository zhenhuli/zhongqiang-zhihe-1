import { useState, useRef, useEffect } from 'react';
import { Tag } from '@/lib/types';
import { TagDisplay } from './Tag';

interface TagSelectorProps {
  allTags: Tag[];
  selectedTagIds: string[];
  onTagsChange: (tagIds: string[]) => void;
  onCreateTag: (name: string) => Promise<Tag | null>;
}

export const TagSelector: React.FC<TagSelectorProps> = ({
  allTags,
  selectedTagIds,
  onTagsChange,
  onCreateTag,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedTags = allTags.filter(tag => selectedTagIds.includes(tag.id));
  
  const filteredTags = allTags.filter(tag => {
    const isSelected = selectedTagIds.includes(tag.id);
    const matchesSearch = !searchTerm || 
      tag.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch && !isSelected;
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const toggleTag = (tagId: string) => {
    if (selectedTagIds.includes(tagId)) {
      onTagsChange(selectedTagIds.filter(id => id !== tagId));
    } else {
      onTagsChange([...selectedTagIds, tagId]);
    }
  };

  const handleCreateTag = async () => {
    const name = newTagName.trim();
    if (!name || isCreating) return;

    setIsCreating(true);
    try {
      const tag = await onCreateTag(name);
      if (tag && !selectedTagIds.includes(tag.id)) {
        onTagsChange([...selectedTagIds, tag.id]);
      }
      setNewTagName('');
      setSearchTerm('');
    } finally {
      setIsCreating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (newTagName.trim()) {
        handleCreateTag();
      }
    }
  };

  const getContrastColor = (hexColor: string): string => {
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 128 ? '#374151' : '#ffffff';
  };

  return (
    <div className="space-y-3" ref={containerRef}>
      <label className="block text-sm font-medium text-gray-700">
        标签
      </label>
      
      <div className="flex flex-wrap gap-2 mb-2">
        {selectedTags.length > 0 ? (
          selectedTags.map(tag => (
            <TagDisplay
              key={tag.id}
              tag={tag}
              size="md"
              removable
              onRemove={() => toggleTag(tag.id)}
            />
          ))
        ) : (
          <span className="text-sm text-gray-400">暂无标签，点击下方添加</span>
        )}
      </div>

      {isOpen ? (
        <div className="border border-gray-200 rounded-xl overflow-hidden shadow-soft">
          <div className="p-3 border-b border-gray-100">
            <input
              ref={inputRef}
              type="text"
              value={searchTerm || newTagName}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setNewTagName(e.target.value);
              }}
              onKeyDown={handleKeyDown}
              placeholder="搜索或创建标签..."
              className="w-full px-3 py-2 text-sm bg-gray-50 border-0 rounded-lg focus:bg-white focus:ring-2 focus:ring-primary-500 transition-all"
            />
          </div>
          
          {filteredTags.length > 0 && (
            <div className="max-h-48 overflow-y-auto p-2">
              {filteredTags.map(tag => {
                const textColor = getContrastColor(tag.color);
                return (
                  <button
                    key={tag.id}
                    onClick={() => toggleTag(tag.id)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors text-left"
                  >
                    <span
                      className="w-4 h-4 rounded-full flex-shrink-0"
                      style={{ backgroundColor: tag.color }}
                    />
                    <span className="text-sm text-gray-700">{tag.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {newTagName.trim() && !allTags.some(t => t.name.toLowerCase() === newTagName.trim().toLowerCase()) && (
            <button
              onClick={handleCreateTag}
              disabled={isCreating}
              className="w-full flex items-center gap-2 px-3 py-3 text-sm text-primary-600 hover:bg-primary-50 transition-colors border-t border-gray-100"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              {isCreating ? '创建中...' : `创建标签 "${newTagName.trim()}"`}
            </button>
          )}

          <button
            onClick={() => {
              setIsOpen(false);
              setSearchTerm('');
            }}
            className="w-full py-3 text-sm text-gray-500 hover:bg-gray-50 transition-colors border-t border-gray-100"
          >
            取消
          </button>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm text-primary-600 bg-primary-50 rounded-xl hover:bg-primary-100 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          添加标签
        </button>
      )}
    </div>
  );
};
