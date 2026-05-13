# 迷宫猎杀 - 前端工程 (MazeHunt Frontend)

基于 React 19 + TypeScript + Vite 构建的实时迷宫对战游戏前端应用。

## 技术栈

- React 19
- TypeScript ~6.0
- Vite 8
- React Router DOM 7
- HTML5 Canvas

## 目录结构

```
src/
├── assets/              静态资源（图片、图标）
├── components/          可复用组件
│   ├── CountdownOverlay.tsx   倒计时遮罩
│   ├── GameHUD.tsx            游戏 HUD（血量、道具、提示）
│   ├── MazeCanvas.tsx         迷宫 Canvas 渲染器
│   └── VirtualControls.tsx    移动端虚拟摇杆与按钮
├── hooks/               自定义 React Hooks
├── pages/               页面级组件
│   ├── HomePage.tsx           首页（身份展示、匹配入口）
│   ├── MatchingPage.tsx       匹配中页面
│   ├── GamePage.tsx           游戏主页面
│   └── ResultPage.tsx         结算页面
├── services/            服务层
│   ├── api.ts                 HTTP API 封装
│   └── websocket.ts           WebSocket 连接管理
├── types/               TypeScript 类型定义
│   └── game.ts                游戏相关类型
├── utils/               工具函数
│   ├── identity.ts            游客身份生成与存储
│   └── maze.ts                迷宫相关工具
├── App.tsx              根组件与路由配置
├── main.tsx             应用入口
└── index.css            全局样式
```

## 开发环境搭建

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

默认运行在 http://localhost:3000

Vite 配置中的代理会自动将 `/api` 和 `/ws` 请求转发到后端 `http://localhost:8080`。

### 构建生产包

```bash
npm run build
```

构建产物输出到 `dist/` 目录。

### 预览生产构建

```bash
npm run preview
```

## 核心模块说明

### 身份管理 (`utils/identity.ts`)

- 使用 `sessionStorage` 存储游客身份（每标签页独立）
- 自动生成随机昵称与头像 ID
- 刷新页面后身份会重新生成，确保多人同设备测试时不会冲突

### API 服务 (`services/api.ts`)

封装了所有后端 HTTP 接口：

- `getIdentity()` - 获取游客身份（备用）
- `startMatch(userId, nickname, avatarId)` - 进入匹配队列
- `cancelMatch(userId)` - 取消匹配
- `startAIMatch(...)` - 开始人机对战
- `pollMatch(userId)` - 轮询匹配结果
- `getGameState(roomId, userId)` - 获取游戏状态

### WebSocket 服务 (`services/websocket.ts`)

- 自动管理连接、断线重连（2 秒间隔）
- 支持消息接收回调注册
- 发送玩家操作指令（移动、射击、放炸弹、隐身等）

### 游戏页面 (`pages/GamePage.tsx`)

- 管理 WebSocket 生命周期
- 接收服务端 `GAME_STATE` 消息并更新本地状态
- 绑定键盘事件（WASD/方向键 + JKL 技能键）
- 传递操作事件给虚拟摇杆组件

### 迷宫渲染 (`components/MazeCanvas.tsx`)

- 基于 HTML5 Canvas 的 21x21 网格渲染
- 绘制墙体、玩家、子弹、炸弹
- 根据服务端状态控制敌方可见性

## 操作说明

| 按键 | 动作 |
|------|------|
| W / 上箭头 | 向上移动 |
| S / 下箭头 | 向下移动 |
| A / 左箭头 | 向左移动 |
| D / 右箭头 | 向右移动 |
| J / 空格 | 射击 |
| K | 放置炸弹 |
| L | 开启隐身 |
| I | 自我暴露（换取对手方位提示）|

手机端使用屏幕下方的虚拟摇杆和按钮进行操作。

## 开发注意事项

- 项目启用了 TypeScript 的 `verbatimModuleSyntax`，类型导入需使用 `import type {...}`
- Canvas 渲染性能敏感，避免在 `requestAnimationFrame` 之外频繁重绘
- WebSocket 连接地址通过 `window.location.host` 动态拼接，支持不同部署域名
