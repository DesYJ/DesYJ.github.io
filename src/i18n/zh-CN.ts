export const locale = 'zh-CN';

export const ui = {
  skipToContent: '跳到主要内容',
  nav: {
    work: 'Work',
    roles: 'Roles',
    notes: 'Notes',
    about: 'About',
    contact: 'Contact',
    cv: 'CV',
    menuOpen: '打开菜单',
    menuClose: '关闭菜单',
  },
  home: {
    roleIndex: '职业入口',
    selectedWork: '精选作品',
    notes: '笔记',
    about: '关于',
    contact: '联系',
  },
  role: {
    allRoles: '全部职业',
    nextRole: '下一个职业',
    viewCv: '查看 CV',
    contact: '联系',
    projects: '项目',
    capabilities: '能力',
    tools: '工具',
    empty: '这个角色的项目正在整理中。',
  },
  work: {
    title: '全部作品',
    intro: '按项目时间与角色整理的完整作品列表。',
    all: '全部',
    empty: '还没有发布的作品。',
  },
  project: {
    role: '角色',
    year: '年份',
    type: '类型',
    tools: '工具',
    credits: '参与与素材',
    links: '外部链接',
    video: '视频',
    model: '3D',
    outcome: '结果与复盘',
    next: '下一个项目',
    backToRole: '回到角色页',
  },
  notes: {
    title: 'Notes',
    intro: '旧站存档、项目复盘和过程中的想法。',
    archive: '存档',
    allNotes: '全部笔记',
    back: '回到 Notes',
    empty: '还没有发布笔记。',
  },
  about: {
    title: 'About',
  },
  footer: {
    builtWith: 'Designed and built with Astro + Sveltia CMS.',
    backToTop: '回到顶部',
  },
  notFound: {
    title: '页面不存在',
    body: '这个地址没有内容，可能已经移动，或者还没有发布。',
    home: '回到首页',
    work: '查看作品',
  },
} as const;

export function localizePath(path: string): string {
  return path;
}
