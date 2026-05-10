import { Song, Playlist, PlayHistory } from "@/types";

const sampleSongs: Song[] = [
  {
    id: "1",
    title: "夜曲",
    artist: "周杰伦",
    duration: 240,
    category: "流行",
    cover: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=music%20album%20cover%20for%20a%20Chinese%20pop%20song%20with%20dark%20elegant%20night%20theme&image_size=square",
    lyrics: [
      { time: 0, text: "一群嗜血的蚂蚁 被腐肉所吸引" },
      { time: 5, text: "我面无表情 看孤独的风景" },
      { time: 10, text: "失去你 爱恨开始分明" },
      { time: 15, text: "失去你 还有什么事好关心" },
      { time: 20, text: "当鸽子不再象征和平" },
      { time: 25, text: "我终于被提醒 广场上喂食的是秃鹰" },
      { time: 30, text: "我用漂亮的押韵 形容被掠夺一空的爱情" },
      { time: 35, text: "啊 乌云开始遮蔽 夜色不干净" },
      { time: 40, text: "公园里 葬礼的回音 在漫天飞行" },
      { time: 45, text: "送你的 白色玫瑰 在纯黑的环境凋零" },
      { time: 50, text: "乌鸦在树枝上诡异的很安静" },
      { time: 55, text: "静静听 我黑色的大衣 想温暖你" },
      { time: 60, text: "日渐冰冷的回忆 走过的 走过的 生命" },
    ],
    audioUrl: "/api/audio/1",
  },
  {
    id: "2",
    title: "晴天",
    artist: "周杰伦",
    duration: 269,
    category: "流行",
    cover: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=music%20album%20cover%20for%20a%20Chinese%20pop%20song%20with%20sunny%20day%20blue%20sky%20theme&image_size=square",
    lyrics: [
      { time: 0, text: "故事的小黄花" },
      { time: 5, text: "从出生那年就飘着" },
      { time: 10, text: "童年的荡秋千" },
      { time: 15, text: "随记忆一直晃到现在" },
      { time: 20, text: "Re So So Si Do Si La" },
      { time: 25, text: "So La Si Si Si Si La Si La So" },
      { time: 30, text: "吹着前奏 望着天空" },
      { time: 35, text: "我想起花瓣试着掉落" },
      { time: 40, text: "为你翘课的那一天" },
      { time: 45, text: "花落的那一天" },
      { time: 50, text: "教室的那一间" },
      { time: 55, text: "我怎么看不见" },
      { time: 60, text: "消失的下雨天" },
      { time: 65, text: "我好想再淋一遍" },
    ],
    audioUrl: "/api/audio/2",
  },
  {
    id: "3",
    title: "七里香",
    artist: "周杰伦",
    duration: 299,
    category: "流行",
    cover: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=music%20album%20cover%20for%20a%20Chinese%20pop%20song%20with%20jasmine%20flower%20summer%20theme&image_size=square",
    lyrics: [
      { time: 0, text: "窗外的麻雀 在电线杆上多嘴" },
      { time: 5, text: "你说这一句 很有夏天的感觉" },
      { time: 10, text: "手中的铅笔 在纸上来来回回" },
      { time: 15, text: "我用几行字形容你是我的谁" },
      { time: 20, text: "秋刀鱼的滋味 猫跟你都想了解" },
      { time: 25, text: "初恋的香味就这样被我们寻回" },
      { time: 30, text: "那温暖的阳光 像刚摘的鲜艳草莓" },
      { time: 35, text: "你说你舍不得吃掉这一种感觉" },
      { time: 40, text: "雨下整夜 我的爱溢出就像雨水" },
      { time: 45, text: "院子落叶 跟我的思念厚厚一叠" },
      { time: 50, text: "几句是非 也无法将我的热情冷却" },
      { time: 55, text: "你出现在我诗的每一页" },
    ],
    audioUrl: "/api/audio/3",
  },
  {
    id: "4",
    title: "青花瓷",
    artist: "周杰伦",
    duration: 239,
    category: "中国风",
    cover: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=music%20album%20cover%20for%20a%20Chinese%20traditional%20style%20song%20with%20blue%20and%20white%20porcelain%20theme&image_size=square",
    lyrics: [
      { time: 0, text: "素胚勾勒出青花 笔锋浓转淡" },
      { time: 5, text: "瓶身描绘的牡丹 一如你初妆" },
      { time: 10, text: "冉冉檀香透过窗 心事我了然" },
      { time: 15, text: "宣纸上 走笔至此搁一半" },
      { time: 20, text: "釉色渲染仕女图 韵味被私藏" },
      { time: 25, text: "而你嫣然的一笑 如含苞待放" },
      { time: 30, text: "你的美一缕飘散 去到我去不了的地方" },
      { time: 35, text: "天青色等烟雨 而我在等你" },
      { time: 40, text: "炊烟袅袅升起 隔江千万里" },
      { time: 45, text: "在瓶底书汉隶仿前朝的飘逸" },
      { time: 50, text: "就当我为遇见你伏笔" },
      { time: 55, text: "天青色等烟雨 而我在等你" },
      { time: 60, text: "月色被打捞起 晕开了结局" },
      { time: 65, text: "如传世的青花瓷自顾自美丽 你眼带笑意" },
    ],
    audioUrl: "/api/audio/4",
  },
  {
    id: "5",
    title: "双截棍",
    artist: "周杰伦",
    duration: 213,
    category: "摇滚",
    cover: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=music%20album%20cover%20for%20a%20Chinese%20rock%20song%20with%20nunchaku%20martial%20arts%20theme&image_size=square",
    lyrics: [
      { time: 0, text: "岩烧店的烟味弥漫 隔壁是国术馆" },
      { time: 5, text: "店里面的妈妈桑 茶道 有三段" },
      { time: 10, text: "教拳脚武术的老板 练铁砂掌 耍杨家枪" },
      { time: 15, text: "硬底子功夫最擅长 还会金钟罩铁步衫" },
      { time: 20, text: "他们儿子我习惯 从小就耳濡目染" },
      { time: 25, text: "什么刀枪跟棍棒 我都耍的有模有样" },
      { time: 30, text: "什么兵器最喜欢 双截棍柔中带刚" },
      { time: 35, text: "想要去河南嵩山 学少林跟武当" },
      { time: 40, text: "干什么 干什么 呼吸吐纳心自在" },
      { time: 45, text: "干什么 干什么 气沉丹田手心开" },
      { time: 50, text: "干什么 干什么 日行千里系沙袋" },
      { time: 55, text: "飞檐走壁莫奇怪 去去就来" },
      { time: 60, text: "一个马步向前 一记左钩拳 右钩拳" },
      { time: 65, text: "一句惹毛我的人有危险 一再重演" },
    ],
    audioUrl: "/api/audio/5",
  },
  {
    id: "6",
    title: "稻香",
    artist: "周杰伦",
    duration: 223,
    category: "民谣",
    cover: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=music%20album%20cover%20for%20a%20Chinese%20folk%20pop%20song%20with%20rice%20field%20sunset%20theme&image_size=square",
    lyrics: [
      { time: 0, text: "对这个世界如果你有太多的抱怨" },
      { time: 5, text: "跌倒了就不敢继续往前走" },
      { time: 10, text: "为什么人要这么的脆弱 堕落" },
      { time: 15, text: "请你打开电视看看" },
      { time: 20, text: "多少人为生命在努力勇敢的走下去" },
      { time: 25, text: "我们是不是该知足" },
      { time: 30, text: "珍惜一切 就算没有拥有" },
      { time: 35, text: "还记得你说家是唯一的城堡" },
      { time: 40, text: "随着稻香河流继续奔跑" },
      { time: 45, text: "微微笑 小时候的梦我知道" },
      { time: 50, text: "不要哭让萤火虫带着你逃跑" },
      { time: 55, text: "乡间的歌谣永远的依靠" },
      { time: 60, text: "回家吧 回到最初的美好" },
    ],
    audioUrl: "/api/audio/6",
  },
  {
    id: "7",
    title: "告白气球",
    artist: "周杰伦",
    duration: 215,
    category: "流行",
    cover: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=music%20album%20cover%20for%20a%20Chinese%20romantic%20pop%20song%20with%20love%20balloon%20theme&image_size=square",
    lyrics: [
      { time: 0, text: "塞纳河畔 左岸的咖啡" },
      { time: 5, text: "我手一杯 品尝你的美" },
      { time: 10, text: "留下唇印的嘴" },
      { time: 15, text: "花店玫瑰 名字写错谁" },
      { time: 20, text: "告白气球 风吹到对街" },
      { time: 25, text: "微笑在天上飞" },
      { time: 30, text: "你说你有点难追 想让我知难而退" },
      { time: 35, text: "礼物不需挑最贵 只要香榭的落叶" },
      { time: 40, text: "喔 营造浪漫的约会 不害怕搞砸一切" },
      { time: 45, text: "拥有你就拥有 全世界" },
      { time: 50, text: "亲爱的 爱上你 从那天起" },
      { time: 55, text: "甜蜜的很轻易" },
      { time: 60, text: "亲爱的 别任性 你的眼睛" },
      { time: 65, text: "在说我愿意" },
    ],
    audioUrl: "/api/audio/7",
  },
  {
    id: "8",
    title: "龙卷风",
    artist: "周杰伦",
    duration: 256,
    category: "流行",
    cover: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=music%20album%20cover%20for%20a%20Chinese%20pop%20song%20with%20tornado%20storm%20love%20theme&image_size=square",
    lyrics: [
      { time: 0, text: "爱像一阵风" },
      { time: 5, text: "吹完它就走" },
      { time: 10, text: "这样的节奏" },
      { time: 15, text: "谁都无可奈何" },
      { time: 20, text: "没有你以后" },
      { time: 25, text: "我灵魂失控" },
      { time: 30, text: "黑云在降落" },
      { time: 35, text: "我被它拖着走" },
      { time: 40, text: "静静悄悄默默离开" },
      { time: 45, text: "陷入了危险边缘 Baby" },
      { time: 50, text: "我的世界已狂风暴雨" },
      { time: 55, text: "爱情来的太快就像龙卷风" },
      { time: 60, text: "离不开暴风圈来不及逃" },
      { time: 65, text: "我不能再想 我不能再想" },
    ],
    audioUrl: "/api/audio/8",
  },
];

let songs: Song[] = [...sampleSongs];
let playlists: Playlist[] = [
  {
    id: "p1",
    name: "我喜欢的音乐",
    description: "收藏的喜欢的歌曲",
    cover: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=music%20playlist%20cover%20with%20favorite%20heart%20theme&image_size=square",
    songs: ["1", "2", "4"],
    createdAt: Date.now(),
    isFavorite: true,
  },
];
let playHistory: PlayHistory[] = [];

export function getSongs(): Song[] {
  return songs;
}

export function getSongById(id: string): Song | undefined {
  return songs.find((s) => s.id === id);
}

export function getSongsByArtist(artist: string): Song[] {
  return songs.filter((s) => s.artist.toLowerCase() === artist.toLowerCase());
}

export function getSongsByCategory(category: string): Song[] {
  return songs.filter((s) => s.category.toLowerCase() === category.toLowerCase());
}

export function getArtists(): string[] {
  return [...new Set(songs.map((s) => s.artist))];
}

export function getCategories(): string[] {
  return [...new Set(songs.map((s) => s.category))];
}

export function getPlaylists(): Playlist[] {
  return playlists;
}

export function getPlaylistById(id: string): Playlist | undefined {
  return playlists.find((p) => p.id === id);
}

export function createPlaylist(name: string, description: string): Playlist {
  const playlist: Playlist = {
    id: `p${Date.now()}`,
    name,
    description,
    cover: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=music%20playlist%20cover%20generic%20theme&image_size=square",
    songs: [],
    createdAt: Date.now(),
    isFavorite: false,
  };
  playlists.push(playlist);
  return playlist;
}

export function updatePlaylist(
  id: string,
  updates: Partial<Omit<Playlist, "id" | "createdAt">>
): Playlist | undefined {
  const index = playlists.findIndex((p) => p.id === id);
  if (index !== -1) {
    playlists[index] = { ...playlists[index], ...updates };
    return playlists[index];
  }
  return undefined;
}

export function deletePlaylist(id: string): boolean {
  const index = playlists.findIndex((p) => p.id === id);
  if (index !== -1) {
    playlists.splice(index, 1);
    return true;
  }
  return false;
}

export function addSongToPlaylist(playlistId: string, songId: string): Playlist | undefined {
  const playlist = getPlaylistById(playlistId);
  if (playlist && !playlist.songs.includes(songId)) {
    playlist.songs.push(songId);
    return playlist;
  }
  return playlist;
}

export function removeSongFromPlaylist(playlistId: string, songId: string): Playlist | undefined {
  const playlist = getPlaylistById(playlistId);
  if (playlist) {
    playlist.songs = playlist.songs.filter((id) => id !== songId);
    return playlist;
  }
  return undefined;
}

export function togglePlaylistFavorite(id: string): Playlist | undefined {
  const playlist = getPlaylistById(id);
  if (playlist) {
    playlist.isFavorite = !playlist.isFavorite;
    return playlist;
  }
  return undefined;
}

export function getPlayHistory(): PlayHistory[] {
  return playHistory;
}

export function addPlayHistory(songId: string, progress: number): PlayHistory {
  const history: PlayHistory = {
    id: `h${Date.now()}`,
    songId,
    playedAt: Date.now(),
    progress,
  };
  playHistory.unshift(history);
  if (playHistory.length > 100) {
    playHistory = playHistory.slice(0, 100);
  }
  return history;
}
