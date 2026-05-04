import { User, Note } from "./types";

const globalStore = global as typeof global & {
  mockUsers: User[];
  mockNotes: Note[];
  mockDataInitialized: boolean;
};

export const mockUsers: User[] = globalStore.mockUsers || [];
export const mockNotes: Note[] = globalStore.mockNotes || [];

if (typeof window === 'undefined') {
  if (!globalStore.mockUsers) globalStore.mockUsers = mockUsers;
  if (!globalStore.mockNotes) globalStore.mockNotes = mockNotes;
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

export const createNote = (userId: string, title: string, content: string): Note => {
  const now = new Date();
  const note: Note = {
    id: generateId(),
    userId,
    title,
    content,
    createdAt: now,
    updatedAt: now,
  };
  mockNotes.push(note);
  return note;
};

export const updateNote = (noteId: string, title: string, content: string): Note | undefined => {
  const index = mockNotes.findIndex(note => note.id === noteId);
  if (index !== -1) {
    mockNotes[index] = {
      ...mockNotes[index],
      title,
      content,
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

// 初始化一些测试数据
const seedData = () => {
  if (globalStore.mockDataInitialized) return;
  
  // 创建测试用户
  const testUser = createUser("13800138000", "123456");
  
  // 创建一些测试笔记
  const notes = [
    { title: "欢迎使用笔记应用", content: "这是您的第一条笔记。您可以在这里记录任何想法和信息。" },
    { title: "Next.js 学习笔记", content: "Next.js 是一个强大的 React 框架，支持服务端渲染和静态生成。" },
    { title: "TypeScript 最佳实践", content: "使用 TypeScript 可以提高代码的可维护性和开发效率。" },
    { title: "Tailwind CSS 使用技巧", content: "Tailwind CSS 是一个实用优先的 CSS 框架，让您可以快速构建美观的界面。" },
    { title: "React Hooks 深度解析", content: "React Hooks 让您可以在函数组件中使用状态和其他 React 特性。" },
    { title: "前端性能优化", content: "代码分割、懒加载、缓存策略等都是优化前端性能的重要方法。" },
    { title: "JavaScript 异步编程", content: "Promise、async/await 是现代 JavaScript 异步编程的核心概念。" },
    { title: "CSS Grid 布局", content: "CSS Grid 是一个强大的二维布局系统，适合创建复杂的页面布局。" },
    { title: "响应式设计", content: "移动优先的设计理念让网站在各种设备上都能提供良好的用户体验。" },
    { title: "前端安全", content: "XSS、CSRF、CSP 等都是前端开发中需要关注的安全问题。" },
  ];
  
  // 再添加一些重复的笔记来测试虚拟列表
  for (let i = 0; i < 50; i++) {
    notes.push({
      title: `笔记 ${i + 11}: ${['项目规划', '会议记录', '学习总结', '灵感记录', '待办事项'][i % 5]}`,
      content: `这是第 ${i + 11} 条笔记的内容。\n\n这里可以记录一些重要的信息，比如会议摘要、学习笔记、项目进展等等。笔记的内容可以是任意长度的文本。`
    });
  }
  
  notes.forEach(note => {
    createNote(testUser.id, note.title, note.content);
  });
  
  globalStore.mockDataInitialized = true;
  console.log("测试数据已初始化");
};

// 只在服务端执行时初始化数据
if (typeof window === 'undefined') {
  seedData();
}
