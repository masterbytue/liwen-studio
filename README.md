# 砺文学术官网

学术论文润色与考研辅导专业服务。

基于 React + Vite + Tailwind CSS 构建，界面组件来自 [Glin UI](https://github.com/glincker/glinui)（液态玻璃风格，MIT 协议）。

## 本地开发

```bash
npm install
npm run dev        # 本地开发服务器
npm run build      # 构建到 dist/
npm run preview    # 本地预览构建结果
npm run typecheck  # TypeScript 类型检查
```

## 部署说明

推送到 GitHub 后由 CloudFlare Pages 自动构建部署。

### CloudFlare Pages 配置

- **构建命令**: `npm run build`
- **构建输出目录**: `dist`
- **根目录**: `/`
- Node 版本见 `.node-version`（22）

`public/` 里的 `_headers`、`_redirects` 会随构建一起发布。

## 修改内容

- 所有文案集中在 `src/site/content.ts`：导航、首屏、机构简介、服务项目、优势亮点、成功案例、常见问题、联系方式、页脚。
- 联系表单提交到 `src/site/api.ts` 中的 `API_BASE`，字段为 `name`、`phone`、`email`、`service_type`、`message`。
- 各区块的布局在 `src/sections/`。

## 目录结构

```
index.html            页面入口（SEO 信息、结构化数据）
src/site/             文案、接口、图标、通用小组件
src/sections/         页面各区块
src/components/       Glin UI 组件源码（原样拷入）
src/lib/              Glin UI 内部工具（原样拷入）
src/glin-motion/      Glin UI 动效引擎（原样拷入）
src/glin-tokens/      Glin UI 设计令牌（原样拷入）
public/               _headers、_redirects、站点图标
```

`src/components`、`src/lib`、`src/glin-motion`、`src/glin-tokens` 是从 Glin UI 仓库原样拷入的第三方代码，来源与许可见 `src/glin/README.md`。

## 功能特性

- 响应式设计，支持移动端
- 液态玻璃界面：悬浮玻璃导航、极光背景、滚动入场动画（遵循系统的「减少动态效果」设置）
- 点击服务卡片上的「咨询此服务」会自动带上该服务并定位到咨询表单
- 不依赖任何外部 CDN 或网络字体，样式和脚本全部打包在本站
- SEO：页面元信息、机构与常见问题的结构化数据

## 联系方式

- 电话：189-4716-9280
- 邮箱：xzx_happy@163.com
- QQ：946883902
