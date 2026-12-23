import { AppWindow, Puzzle, ScanEye, Sprout, Boxes, BookOpen } from 'lucide-astro';

// Only public repositories and visitor-facing destinations belong in this file.
export const profile = 'https://github.com/lizhengyi3003';
const repo = (name: string) => `${profile}/${name}`;

export const projects = [
  {
    icon: AppWindow,
    title: '飞船工作台',
    name: 'FeiChuan Workbench',
    description: '在 Windows 11 上检查开机启动项、开关兼容热点。迁移 Kumiryo 配置时可以先看差异，改完也能从备份恢复。',
    stack: ['WinUI 3', 'C#', '.NET 10'],
    links: [
      ['下载发行版', repo('FeiChuan-Toolbox/releases/latest')],
      ['源码', repo('FeiChuan-Toolbox')],
      ['配置模板', repo('FeiChuan-Toolbox-Kumiryo-Templates')],
    ],
  },
  {
    icon: Puzzle,
    title: 'DSH 插件市场',
    name: 'DSH Plugin Market',
    description: '按标签和来源找插件，并排比较 2 到 4 款插件的版本和兼容性。推荐助手会列出查询过的目录条目，方便回头核对。',
    stack: ['Vue 3', 'NestJS', 'PostgreSQL'],
    links: [
      ['浏览市场', 'https://dsh-market.feichuan.ltd/'],
      ['前端', repo('dsh-market-frontend')],
      ['后端', repo('dsh-market-backend')],
    ],
  },
  {
    icon: ScanEye,
    title: '临澜港视觉分析台',
    name: 'Linlang Vision',
    description: '在实时画面中查看识别结果，按档案回查告警。项目同时保留了 Vue 界面和由服务端渲染的新版页面。',
    stack: ['FastAPI', 'Jinja2', 'WebSocket'],
    links: [
      ['界面与网关', repo('linlang-vision-frontend')],
      ['推理后端', repo('linlang-vision-backend')],
    ],
  },
  {
    icon: Sprout,
    title: '涉农信贷风控系统',
    name: 'Agricultural Credit Risk',
    description: '为涉农小微企业设计的竞赛项目。选定经营类型后，表单按行业加载指标，评估报告列出各项得分和主要扣分原因。',
    stack: ['Vue 3', 'FastAPI', 'MySQL'],
    links: [
      ['项目演示', 'https://assess.feichuan.ltd/'],
      ['前端', repo('race2-fore-end')],
      ['后端', repo('race2-back-end')],
    ],
  },
  {
    icon: Boxes,
    title: 'ResNeXt 图像分类',
    name: 'ResNeXt Classifier',
    description: '用 PyTorch 手写轻量版 ResNeXt，在 101 类图像上训练和评估，借分组卷积理解它与 ResNet 的结构差异。',
    stack: ['Python', 'PyTorch', 'DVC'],
    links: [['实验代码', repo('AI')]],
  },
  {
    icon: BookOpen,
    title: 'ACU 工作室招新培训',
    name: 'ACU Training',
    description: '面向 26 级新成员的课程笔记。从搭开发环境、用 Git 协作开始，逐步练习网页、Python、数据库和智能体开发。',
    stack: ['Git', 'JavaScript', 'Python'],
    links: [['课程目录', repo('ACU-TuTutorial')]],
  },
] as const;

export const resources = [
  ['数学建模实验', repo('math')],
  ['Obsidian 中文资源', repo('obsidian-i18n-resources')],
  ['Railcraft 手册翻译', repo('railcraft')],
] as const;
