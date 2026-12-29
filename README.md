<p align="center">
  <img src="public/images/favicon.png" width="96" alt="4Amy 图标">
</p>

<h1 align="center">4Amy</h1>

<p align="center">
  <strong>一个免费、开源的私密情侣小窝，数据掌握在自己手里。</strong>
</p>

<p align="center">
  <a href="#-功能">功能</a> ·
  <a href="#-快速开始">快速开始</a> ·
  <a href="#-配置">配置</a> ·
  <a href="#-部署">部署</a> ·
  <a href="#-开发">开发</a> ·
  <a href="#-许可">许可</a>
</p>

4Amy 是一个可以自己部署的情侣空间应用：一起写日记、存照片、留消息，也可以安排旅行、记录心情、在「小厨房」里互相点餐。项目使用 **Nuxt 3 + Vue 3 + SQLite**，无需外部数据库，一台小服务器就能运行。

所有功能均可免费使用，没有付费套餐、激活码、订阅或商业管理后台。应用内置两个共享数据的账号「小金毛」和「小白」，不提供公开注册。

---

## ✨ 功能

- **日常记录**：日记（支持 Markdown）、相册、心情墙、留言板、纪念日与倒数日。
- **生活计划**：待办清单、心愿单、小事清单、想去的地方与打卡记录。
- **小厨房**：菜谱管理、一起点餐、做饭进度和用餐评价。
- **互动**：登录用户和访客都可以留言、评论、回复和点赞；支持多种贴纸、头像和壁纸。
- **公告与日历**：站内公告、自定义分类、日历与节假日同步。
- **个性化**：可配置站点标题、主题、首页展示、常用文案、上传表情包等。
- **隐私与自托管**：登录、JWT 会话、角色校验、限流和上传检查均在本地完成，不依赖授权服务器。
- **PWA 支持**：可安装为桌面或移动端应用。

## 🚀 快速开始

### 环境要求

- **Node.js 22.12+**（推荐 22 LTS）
- **npm**
- 原生模块 `better-sqlite3` 在常见平台上优先使用预编译二进制；若所在平台没有匹配的预编译包，需要安装 C/C++ 编译工具链（Windows 可使用 Visual Studio Build Tools 与 Python）。

### 1. 获取代码并安装依赖

```sh
git clone https://github.com/n0tssss/4Amy.git
cd 4Amy
npm ci
```

### 2. 创建本地配置

复制模板文件（Windows PowerShell 使用第二行命令）：

```sh
cp .env.example .env
# PowerShell: Copy-Item .env.example .env
```

打开 `.env`，至少设置两个账号的初始密码：**10–128 个字符、不含空格**。

```dotenv
GOLDEN_PASSWORD=你的账号密码
WHITE_PASSWORD=另一个账号密码
```

然后生成仅本机使用的随机 JWT 密钥并检查配置：

```sh
npm run config:generate
npm run config:check
```

`config:generate` 只更新 `JWT_SECRET`，不会修改你设置的登录密码。

### 3. 构建并启动

```sh
npm run build
npm start
```

浏览器打开 <http://127.0.0.1:3000/>。首次启动会自动创建 `data/app.db` 并初始化基础数据。

> **不要提交或分享真实的 `.env`。** 登录密码只在首次创建账号时读取环境变量，之后修改 `.env` 不会覆盖数据库中的密码；请在站内设置页修改密码。

## ⚙️ 配置

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | 服务监听地址，默认仅允许本机访问 |
| `PORT` | `3000` | 服务监听端口 |
| `JWT_SECRET` | 无（必须设置） | 登录会话签名密钥，至少 32 个字符，建议用 `npm run config:generate` 生成 |
| `GOLDEN_PASSWORD` | 无（首次启动必须设置） | 「小金毛」账号初始密码，仅在创建账号时生效 |
| `WHITE_PASSWORD` | 无（首次启动必须设置） | 「小白」账号初始密码，仅在创建账号时生效 |
| `GOLDEN_USERNAME` / `WHITE_USERNAME` | `小金毛` / `小白` | 首次初始化时的登录用户名 |
| `JWT_EXPIRES_IN` | `7d` | JWT 有效期 |
| `UPLOAD_MAX_SIZE` | `10485760` | 单个上传文件的最大字节数（约 10 MiB） |

更多说明见 [.env.example](.env.example)。站点外观、页面文案、账号昵称与密码等在登录后的 **设置** 页面中配置。

### 网络与隐私说明

- **字体**：页面通过 Google Fonts 加载手写字体；无法联网时会回退到本地字体，不影响核心功能。
- **QQ 头像**：只有访客填写 QQ 或已有对应缓存时，服务端才会向 QQ 头像服务请求头像并通过 `/api/avatar/...` 代理返回，浏览器不直接拼接 QQ 号外链。
- **节假日同步**：仅在用户主动触发时访问节假日数据服务，失败不影响站内日历和其它功能。
- 除此之外，账号登录、内容记录和设置均在本地完成，不需要任何第三方账号、API Key 或外部授权服务；数据库只保存你自己的账号和站点内容。

## 🖥️ 部署

4Amy 以单个 Node.js 服务运行。生产环境建议放在 Caddy、Nginx 等 HTTPS 反向代理之后，代理到本机 `127.0.0.1:3000`，不要将私密站点直接以 HTTP 暴露到公网。

反向代理需要保留真实客户端地址，避免所有请求共用同一个限流桶。若长期后台运行，可使用 systemd、PM2 或其他进程管理工具执行 `npm start`，并确保工作目录为项目根目录。

### 数据与备份

需要持久保存的内容：

- `data/`：SQLite 主数据库 `app.db` 以及 WAL 相关文件；
- `uploads/`：用户上传的照片、贴纸、壁纸等；
- `public/maltese/`：通过后台新增的上传表情包也可能写在这里。

这些目录均不应提交到 Git。备份 SQLite 时请在停止写入后复制，或使用 SQLite 的一致性备份方式；不要直接复制正在写入的数据库文件。

升级步骤：备份数据 → 更新源码 → `npm ci` → `npm run build` → 重启服务。不要直接套用来历不明的旧安装包或部署脚本。

### 隐私提示

请把它当作**两个人的私密小站**来部署，而不是多租户运营平台。虽然写入和敏感接口要求登录，但首页展示、公开日记/照片及访客留言等公开内容可能被未登录访客看到，请谨慎设置内容的公开状态。

## 🛠️ 开发

### 常用脚本

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动 Nuxt 开发服务器 |
| `npm run build` | 构建生产版本到 `.output/` |
| `npm start` | 使用根目录 `start.js` 加载 `.env` 并启动生产服务 |
| `npm run config:generate` | 生成随机 `JWT_SECRET` |
| `npm run config:check` | 检查 `.env` 基础配置，不打印真实密钥 |
| `npm test` | 运行配置工具和本地 Git 敏感文件检查测试 |
| `npm run hooks:install` | 安装本地 pre-commit 检查 |
| `npm run typecheck` | 运行 Vue/TypeScript 类型检查（见下方已知限制） |
| `npm run lint` | 使用 Prettier 格式化项目 |

### 目录结构

```text
4Amy/
├── app.vue                 # 根应用组件
├── pages/                  # 首页、日记、相册、留言、厨房、待办、设置等页面
├── components/             # 通用 UI、卡片、贴纸、侧边栏小组件
├── composables/            # 登录状态、设置、表情包、数据刷新等组合式函数
├── layouts/                # 页面布局
├── middleware/             # 路由级登录/访客守卫
├── server/
│   ├── api/                # Nitro API：个人数据、公开接口、认证、上传
│   ├── middleware/         # CORS、API 登录门禁
│   ├── plugins/            # 数据库初始化
│   ├── routes/uploads/     # 用户上传文件的安全读取路由
│   └── utils/              # 数据库、JWT、设置白名单、头像代理、限流等工具
├── config/                 # 默认站点配置与表情配置
├── public/                 # 静态图片、表情包、壁纸
├── examples/               # 自定义主题前端示例
├── scripts/                # 配置检查、本地 Git 守卫及其测试
├── utils/                  # 前端请求、图片处理等工具
├── start.js                # 生产启动入口
├── nuxt.config.ts          # Nuxt、PWA、运行时配置
└── package.json            # 依赖与 npm 脚本
```

### 自定义

- 站点默认名称、副标题、欢迎文案与表情映射等位于 [config/site.config.ts](config/site.config.ts)，多数选项也可直接登录后在设置页调整并保存到数据库。
- 默认头像、空状态和互动贴纸配置位于 [config/stickers.config.ts](config/stickers.config.ts)。
- 自定义前端/主题的静态示例位于 [examples/custom-theme-demo.html](examples/custom-theme-demo.html)。
- 二次开发请以实际源码和运行中的页面为准。

### 提交前检查

```sh
npm test
npm run build
```

`npm test` 会临时构造独立仓库验证本地提交守卫能拦截 `.env`、私钥、数据库、构建产物和疑似密钥文本，并验证配置生成器会拒绝模板占位密码。可选运行 `npm run hooks:install` 安装本地 pre-commit 检查；它只检查本次暂存内容，**不能替代发布前的完整安全审计，也不会改写已有历史**。

### 已知限制

- `npm run typecheck` 目前仍有部分历史类型诊断，主要集中在旧页面 `useFetch` 响应联合类型和模板类型；生产构建和主要运行路径可用，类型检查尚未作为 CI 门禁。
- 当前自动化测试以配置工具、Git 守卫和服务端冒烟验证为主，尚未接入完整浏览器端 E2E 测试。
- SQLite 与上传文件采用本地存储，默认面向单实例、小规模个人部署。
- 不提供公开注册、OAuth/短信登录或找密码功能；两个内置账号用于共享同一小窝。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request：

1. Fork 本仓库并从 `master` 创建分支；
2. 保持改动聚焦，新增功能或修复尽量附带测试或验证步骤；
3. 运行 `npm test`、`npm run build`，不要提交真实凭据、`.env`、本地数据库或上传文件；
4. 在 Pull Request 中说明改动目的、验证方式和可能的兼容性影响。

如果发现安全问题，请不要在公开 Issue 中粘贴真实密码、Token、私钥或可直接访问的私密数据地址；请先通过仓库维护者提供的私下渠道联系并尽快轮换受影响凭据。

## 📄 许可

- 项目**源码和原创文档**采用 [MIT License](LICENSE) 发布。
- `public/maltese/`、`public/wallpaper/`、`public/images/` 中的表情包、壁纸和图标属于第三方美术素材，**不包含在本项目 MIT 许可范围内**。具体来源说明、使用限制和发布前处理方式见 [NOTICE.md](NOTICE.md)。
- `package-lock.json` 中的第三方 npm 依赖适用其各自许可证，不改变本项目的 MIT 许可。

---

<p align="center">Made with 💕 by <a href="https://github.com/n0tssss">N0ts</a> and contributors</p>
