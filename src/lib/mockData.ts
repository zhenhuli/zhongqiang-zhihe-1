import { User, Note, Tag } from "./types";

const globalStore = global as typeof global & {
  mockUsers: User[];
  mockNotes: Note[];
  mockTags: Tag[];
  mockDataInitialized: boolean;
};

export const mockUsers: User[] = globalStore.mockUsers || [];
export const mockNotes: Note[] = globalStore.mockNotes || [];
export const mockTags: Tag[] = globalStore.mockTags || [];

if (typeof window === 'undefined') {
  if (!globalStore.mockUsers) globalStore.mockUsers = mockUsers;
  if (!globalStore.mockNotes) globalStore.mockNotes = mockNotes;
  if (!globalStore.mockTags) globalStore.mockTags = mockTags;
}

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

export const findUserByPhone = (phone: string): User | undefined => {
  return mockUsers.find(user => user.phone === phone);
};

export const createUser = (phone: string, password: string): User => {
  const user: User = {
    id: generateId(),
    phone,
    password,
    createdAt: new Date(),
  };
  mockUsers.push(user);
  return user;
};

export const getNotesByUserId = (userId: string): Note[] => {
  return mockNotes.filter(note => note.userId === userId).sort((a, b) => 
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
};

export const getNoteById = (noteId: string): Note | undefined => {
  return mockNotes.find(note => note.id === noteId);
};

export const createNote = (userId: string, title: string, content: string, tags: string[] = []): Note => {
  const now = new Date();
  const note: Note = {
    id: generateId(),
    userId,
    title,
    content,
    tags,
    createdAt: now,
    updatedAt: now,
  };
  mockNotes.push(note);
  return note;
};

export const updateNote = (noteId: string, title: string, content: string, tags?: string[]): Note | undefined => {
  const index = mockNotes.findIndex(note => note.id === noteId);
  if (index !== -1) {
    mockNotes[index] = {
      ...mockNotes[index],
      title,
      content,
      ...(tags !== undefined && { tags }),
      updatedAt: new Date(),
    };
    return mockNotes[index];
  }
  return undefined;
};

export const deleteNote = (noteId: string): boolean => {
  const index = mockNotes.findIndex(note => note.id === noteId);
  if (index !== -1) {
    mockNotes.splice(index, 1);
    return true;
  }
  return false;
};

export const getTagsByUserId = (userId: string): Tag[] => {
  return mockTags.filter(tag => tag.userId === userId);
};

export const getTagById = (tagId: string): Tag | undefined => {
  return mockTags.find(tag => tag.id === tagId);
};

export const getTagByName = (userId: string, name: string): Tag | undefined => {
  return mockTags.find(tag => tag.userId === userId && tag.name.toLowerCase() === name.toLowerCase());
};

export const createTag = (userId: string, name: string, color?: string): Tag => {
  const existingTag = getTagByName(userId, name);
  if (existingTag) {
    return existingTag;
  }

  const colors = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
    '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
  ];

  const tag: Tag = {
    id: generateId(),
    userId,
    name,
    color: color || colors[Math.floor(Math.random() * colors.length)],
    createdAt: new Date(),
  };
  mockTags.push(tag);
  return tag;
};

export const deleteTag = (tagId: string): boolean => {
  const index = mockTags.findIndex(tag => tag.id === tagId);
  if (index !== -1) {
    const tag = mockTags[index];
    mockNotes.forEach(note => {
      if (note.userId === tag.userId) {
        note.tags = note.tags.filter(t => t !== tag.id);
      }
    });
    mockTags.splice(index, 1);
    return true;
  }
  return false;
};

// 初始化一些测试数据
const seedData = () => {
  if (globalStore.mockDataInitialized) return;
  
  // 创建测试用户
  const testUser = createUser("13800138000", "123456");
  
  // 创建测试标签
  const tag1 = createTag(testUser.id, "学习笔记");
  const tag2 = createTag(testUser.id, "前端开发");
  const tag3 = createTag(testUser.id, "工作记录");
  const tag4 = createTag(testUser.id, "灵感");
  const tag5 = createTag(testUser.id, "重要");
  
  // 创建一些测试笔记
  const notes = [
    { title: "欢迎使用笔记应用", content: "<p>这是您的第一条笔记。</p><p>您可以在这里记录任何想法和信息。</p><p><strong>支持富文本编辑！</strong></p>", tags: [tag4.id] },
    { title: "Next.js 学习笔记", content: "<h2>Next.js 简介</h2><p>Next.js 是一个强大的 React 框架，支持：</p><ul><li>服务端渲染 (SSR)</li><li>静态生成 (SSG)</li><li>增量静态再生成 (ISR)</li></ul>", tags: [tag1.id, tag2.id] },
    { title: "TypeScript 最佳实践", content: "<h2>为什么使用 TypeScript？</h2><p>使用 TypeScript 可以：</p><ol><li>提高代码的可维护性</li><li>增强开发效率</li><li>减少运行时错误</li></ol>", tags: [tag1.id, tag2.id, tag5.id] },
    { title: "Tailwind CSS 使用技巧", content: "<p>Tailwind CSS 是一个实用优先的 CSS 框架，让您可以快速构建美观的界面。</p><p><em>使用原子化 CSS，无需编写自定义样式！</em></p>", tags: [tag1.id, tag2.id] },
    { title: "React Hooks 深度解析", content: "<h2>常用 Hooks</h2><p><strong>useState</strong> - 管理组件状态</p><p><strong>useEffect</strong> - 处理副作用</p><p><strong>useContext</strong> - 使用上下文</p><p><strong>useCallback</strong> - 缓存函数</p>", tags: [tag1.id, tag2.id] },
    { title: "前端性能优化", content: "<p>代码分割、懒加载、缓存策略等都是优化前端性能的重要方法。</p>", tags: [tag2.id, tag5.id] },
    { title: "JavaScript 异步编程", content: "<p>Promise、async/await 是现代 JavaScript 异步编程的核心概念。</p>", tags: [tag1.id, tag2.id] },
    { title: "CSS Grid 布局", content: "<p>CSS Grid 是一个强大的二维布局系统，适合创建复杂的页面布局。</p>", tags: [tag1.id, tag2.id] },
    { title: "响应式设计", content: "<p>移动优先的设计理念让网站在各种设备上都能提供良好的用户体验。</p>", tags: [tag1.id, tag2.id] },
    { title: "前端安全", content: "<p>XSS、CSRF、CSP 等都是前端开发中需要关注的安全问题。</p>", tags: [tag2.id, tag5.id] },
  ];
  
  // 再添加一些重复的笔记来测试虚拟列表
  for (let i = 0; i < 50; i++) {
    const tagIndex = i % 5;
    const tagIds = tagIndex === 0 ? [tag3.id] : 
                    tagIndex === 1 ? [tag3.id, tag5.id] :
                    tagIndex === 2 ? [tag4.id] :
                    tagIndex === 3 ? [tag1.id] : [tag2.id];
    
    notes.push({
      title: `笔记 ${i + 11}: ${['项目规划', '会议记录', '学习总结', '灵感记录', '待办事项'][i % 5]}`,
      content: `<p>这是第 ${i + 11} 条笔记的内容。</p><p>这里可以记录一些重要的信息，比如会议摘要、学习笔记、项目进展等等。</p>`,
      tags: tagIds
    });
  }
  
  notes.forEach(note => {
    createNote(testUser.id, note.title, note.content, note.tags);
  });
  
  globalStore.mockDataInitialized = true;
  console.log("测试数据已初始化");
};

// 只在服务端执行时初始化数据
if (typeof window === 'undefined') {
  seedData();
}
