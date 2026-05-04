import { Tag } from '@/lib/types';

interface TagDisplayProps {
  tag: Tag;
  size?: 'sm' | 'md';
  onClick?: () => void;
  onRemove?: () => void;
  removable?: boolean;
}

export const TagDisplay: React.FC<TagDisplayProps> = ({
  tag,
  size = 'md',
  onClick,
  onRemove,
  removable = false,
}) => {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  };

  const getContrastColor = (hexColor: string): string => {
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 128 ? '#374151' : '#ffffff';
  };

  const textColor = getContrastColor(tag.color);

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium transition-all ${
        onClick ? 'cursor-pointer hover:opacity-80' : ''
      } ${sizeClasses[size]}`}
      style={{ backgroundColor: tag.color, color: textColor }}
      onClick={onClick}
    >
      <span>{tag.name}</span>
      {removable && onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-1 hover:bg-black/20 rounded-full p-0.5 transition-colors"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </span>
  );
};

interface TagListProps {
  tags: Tag[];
  size?: 'sm' | 'md';
  onTagClick?: (tag: Tag) => void;
  selectedTagIds?: string[];
  onRemoveTag?: (tagId: string) => void;
  removable?: boolean;
}

export const TagList: React.FC<TagListProps> = ({
  tags,
  size = 'md',
  onTagClick,
  selectedTagIds = [],
  onRemoveTag,
  removable = false,
}) => {
  if (tags.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {tags.map(tag => (
        <TagDisplay
          key={tag.id}
          tag={tag}
          size={size}
          onClick={onTagClick ? () => onTagClick(tag) : undefined}
          onRemove={removable && onRemoveTag ? () => onRemoveTag(tag.id) : undefined}
          removable={removable}
        />
      ))}
    </div>
  );
};
