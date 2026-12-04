# Qnya Backend

[![Release](https://github.com/hzh11012/Qnya-Backend/actions/workflows/release.yml/badge.svg?branch=master)](https://github.com/hzh11012/Qnya-Backend/actions/workflows/release.yml)

Qnya 番剧平台管理后台，仅限 `admin` 角色访问，覆盖内容生产、自动化流水线、运营配置、会员数据与放映室，移动端自适应。

## 界面预览

|                                             |                                             |
| ------------------------------------------- | ------------------------------------------- |
| ![登录](docs/screenshots/login.png)         | ![概览](docs/screenshots/dashboard.png)     |
| ![番剧管理](docs/screenshots/anime.png)     | ![账户管理](docs/screenshots/users.png)     |
| ![评分管理](docs/screenshots/scores.png)    | ![专题推荐](docs/screenshots/topics.png)    |
| ![猜你喜欢](docs/screenshots/recommend.png) | ![问题反馈](docs/screenshots/feedbacks.png) |

## 功能模块

### 概览 `/`

数据看板：内容统计卡片、互动数据、运营数据、番剧/用户分布图表、任务与系统状态（DB + Redis 延迟）、追番排行 Top 10、最新反馈与评分，可一键重建搜索索引。有未处理反馈时顶部显示告警。

### 自动化

| 路径         | 说明                                                                           |
| ------------ | ------------------------------------------------------------------------------ |
| `/resources` | 外部资源站检索：关键词搜磁力链，结果可一键推送 qBittorrent                     |
| `/torrents`  | 种子记录：检索与推送下载的历史，含进度、状态、大小，支持手动添加               |
| `/tasks`     | 视频任务队列：下载与转码任务的执行记录，可手动指定入库目录、查看状态、删除任务 |

### 运营中心

| 路径            | 说明                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------ |
| `/topics`       | 首页专题推荐配置                                                                                       |
| `/recommend`    | 「猜你喜欢」推荐系统：共现矩阵最近重建时间 / 亲和记录数 / 可推荐番剧数，可手动重建，页内附排序算法说明 |
| `/app-releases` | 客户端发版：平台、版本号、下载地址、更新说明；versionCode 服务端自增                                   |

客户端发版说明：所有版本均为强制更新（客户端更新弹窗不可跳过），平台枚举含
Android / Windows / iOS / macOS，目前只发布 Android 包。

### 媒体内容

| 路径      | 说明                                                                        |
| --------- | --------------------------------------------------------------------------- |
| `/series` | 番剧系列管理                                                                |
| `/anime`  | 番剧 CRUD，支持 TMDB 搜索填充元数据，按类型 / 状态 / 年份 / 季度 / 标签过滤 |
| `/videos` | 剧集管理                                                                    |
| `/dans`   | 弹幕记录管理                                                                |
| `/tags`   | 标签管理                                                                    |

番剧枚举值：

| 字段 | 可选值                         |
| ---- | ------------------------------ |
| 类型 | 日番、国番、美番、剧场版、里番 |
| 状态 | 草稿、即将开播、连载中、已完结 |
| 季度 | 一月番、四月番、七月番、十月番 |

### 会员体系

| 路径           | 说明                                                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/users`       | 账户管理，角色：admin / premium / user / guest                                                                                                    |
| `/favorites`   | 追番记录                                                                                                                                          |
| `/scores`      | 评分记录（10 分制）                                                                                                                               |
| `/histories`   | 观看历史                                                                                                                                          |
| `/watch-rooms` | 放映室管理：按房间名/房主搜索、按公开/私人筛选；详情抽屉看成员、黑名单（可解除拉黑）、聊天与系统事件；可改名/公告，或解散（硬删除房间与全部记录） |
| `/feedbacks`   | 问题反馈处理                                                                                                                                      |

### 系统信息 `/settings`

展示后端运行配置：服务器、qBittorrent、SMTP、数据库连接池、Session、安全配置、资源路径、TMDB；可手动清除仪表盘缓存、重建搜索索引。

### MCP `/mcp`

展示 MCP（Model Context Protocol）集成信息：端点地址、Token 鉴权状态（未启用时显示警告）、可用工具列表（工具卡片网格）、Markdown 渲染的完整操作指南。

## 技术栈

| 类别     | 技术                                             |
| -------- | ------------------------------------------------ |
| 框架     | React 19 + TypeScript                            |
| 构建     | Vite 8 + React Compiler                          |
| 路由     | React Router DOM v7（路由级懒加载）              |
| 数据层   | TanStack Query v5（统一缓存、重试与骨架屏节奏）  |
| 状态管理 | Zustand v5 + Immer（auth / 表格页状态工厂）      |
| UI       | Radix UI + Tailwind CSS v4 + shadcn/ui           |
| 表格     | TanStack Table v8（排序、过滤、分页、虚拟滚动）  |
| 表单     | React Hook Form v7 + Zod v4                      |
| 请求     | Axios（统一响应解包与错误 toast）                |
| Markdown | react-markdown v10 + remark-gfm                  |
| 规范     | ESLint + Prettier + husky + Conventional Commits |

## 项目结构

```
src/
├── apis/          # 接口定义（OpenAPI 类型源自 src/types/api.d.ts）
├── components/
│   ├── custom/    # 业务组件（auth、data-table 表格页工厂配套、overview 设计原语、sidebar）
│   └── ui/        # shadcn/ui 基础组件
├── hooks/         # 通用 hooks（createTablePage 表格页工厂、useDeferredLoading 等）
├── lib/           # 工具函数、请求封装
├── links.ts       # 导航与路由树共用的页面清单（懒加载器写在这里）
├── pages/         # 页面（columns / row-actions / form 分离）
├── store/         # Zustand store（仅 auth 与共享 base slice）
├── types/         # OpenAPI 生成的 wire 类型
└── routes.tsx     # 路由配置（由 links.ts 派生）
```

## API 类型生成

接口类型来自后端 OpenAPI 文档，**不手写**：

```bash
# 在 Qnya（后端）仓库先导出 openapi.json
pnpm openapi:export

# 在本仓库生成类型
pnpm gen:api       # ../Qnya/openapi.json → src/types/api.d.ts
# 或直接从运行中的服务取：pnpm gen:api:url
```

schema 改动后必须重跑，否则响应字段与类型会漂移（例如枚举收紧后旧类型仍放行任意字符串）。

## 开发

需要 Node 22+ 与 pnpm（`corepack enable`）。开发服务器把 `/api` 代理到 `127.0.0.1:3000`。

```bash
# 1. 配置 hosts（配合后端 Cookie domain）
echo "127.0.0.1 localhost.qnya.cn" | sudo tee -a /etc/hosts

# 2. 安装依赖
pnpm install

# 3. 启动开发服务器（http://localhost.qnya.cn:5900）
pnpm dev

# 构建
pnpm build

# 打包体积分析
pnpm analyze

# 代码检查
pnpm lint
```

提交信息遵循 [Conventional Commits](https://www.conventionalcommits.org/) 规范，提交时自动执行 lint-staged。

## 发布

推 `v*` tag 触发 `.github/workflows/release.yml`，产物 `dist.zip` 挂到 Release；
`Qnya/Dockerfile` 构建镜像时直接下载它（`ADMIN_VERSION` 可指定版本，默认 latest）。
PR / master push 由 `ci.yml` 跑 `pnpm lint` + `pnpm build`。

## MCP 接入指南

Qnya 后端暴露了一个 [MCP（Model Context Protocol）](https://modelcontextprotocol.io/) 端点，可将平台数据工具直接接入 Claude、Cursor 等支持 MCP 的 AI 客户端。

### 第一步：获取接入信息

在管理后台进入 **MCP** 页面（`/mcp`），可以查到：

- **端点地址**：形如 `https://your-domain.com/api/mcp`
- **Token 保护**：显示"已启用"时需要在请求头携带 Bearer Token；显示"未启用"（黄色警告）时无需鉴权
- **可用工具列表**：当前服务端注册的所有工具名称与说明

Token 由后端管理员签发，请向服务端管理员获取。

### 第二步：配置客户端

将下方示例中的 `YOUR_ENDPOINT` 替换为实际端点地址，`YOUR_TOKEN` 替换为实际 Token。若 Token 保护未启用，去掉 `headers` 字段即可。

#### Claude Desktop

编辑 `~/Library/Application Support/Claude/claude_desktop_config.json`（Windows 为 `%APPDATA%\Claude\claude_desktop_config.json`）：

```json
{
  "mcpServers": {
    "qnya": {
      "url": "YOUR_ENDPOINT",
      "headers": {
        "Authorization": "Bearer YOUR_TOKEN"
      }
    }
  }
}
```

保存后重启 Claude Desktop 生效。

#### Cursor

编辑 `~/.cursor/mcp.json`（或项目根目录下的 `.cursor/mcp.json`）：

```json
{
  "mcpServers": {
    "qnya": {
      "url": "YOUR_ENDPOINT",
      "headers": {
        "Authorization": "Bearer YOUR_TOKEN"
      }
    }
  }
}
```

#### Claude Code

```bash
claude mcp add --transport http qnya YOUR_ENDPOINT \
  --header "Authorization: Bearer YOUR_TOKEN"
```

验证是否接入成功：

```bash
claude mcp list
```

### 备注

- MCP 端点采用 **Streamable HTTP** 传输协议，无需额外安装本地进程
- 可用工具的完整说明见管理后台 `/mcp` 页面的「操作指南」区块
