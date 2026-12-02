# CHENRUI / LAB · 第一轮前端施工预览
日期：2026-12-02
基准：gh-pages 58146c649cbc1f30562e7acbc0b0a6566243959e（部署提交时间 2026-10-25）
本分支只用于评审静态原型；原始 Astro 项目保留在本地，本分支不是正式源码、不能合并到 gh-pages 作为长期开发方案。保留 NOINDEX、示例待审校标记，不发布未经审核的内容。

## 已施工
- 首页：首屏 CTA 调整、工程方向与证据入口、PWM 精选文章与原有示意图、紧凑次要文章列表；原 Canvas 保留。
- PowerScope：问题、公开架构、工作流、来源与验证边界。固定引用公开 README/变更日志 https://github.com/Wanchenrui/PowerScope/blob/57ea8632bc925cd051f187cb9efcf6f5f8d1dec2，无真实截图或性能数字。
- 关于：只重组现有公开定位和作品入口，不新增未授权个人信息。
- 全站：原生移动端折叠目录、桌面自动展开、阅读时间估计与复制文章链接；搜索箭头键、Enter、类型、关键词高亮及最多 5 条本机最近搜索（可清除）；主题动作图标。
- 实验：相位预设、重置、数值输入、CSV 请求反馈和防抖读屏通知。保留原模型、波形与 CSV 实现，不新增依赖。
- 预览不更改原始 _astro 哈希产物。

## 在本地预览
```sh
git clone --single-branch --branch preview/engineering-lab-phase1-20261202 https://github.com/Wanchenrui/wanchenrui.github.io.git
cd wanchenrui.github.io
python -m http.server 8000
```
打开 http://localhost:8000/。静态文件使用根相对路径，不应直接双击 index.html。
Python 只用于本地静态服务，不是站点运行依赖。

## 正式源码迁移（获取本地 Astro 项目后）
1. 在源项目的 Base layout 引入预览的 CSS 和 JS；建议放入 src/styles 与 src/scripts 并由 Astro/Vite 正常打包，而不是继续手改 dist。
2. 将首页 evidence/editorial 结构迁入相应首页组件，将 PowerScope 案例与 about 文案迁入内容或页面组件。
3. 将目录标记改成 native details；将搜索增强逐步合并到原搜索模块，把结果类型作为索引正式字段；实验控件迁入现有组件，保持原数学模型。
4. 审核真实文章、脱敏截图及可复核测量后再替换占位；正式发布条件满足才移除 noindex。
5. npm ci、原项目的检查/构建、预览部署和以下验证通过后，再从源码重新生成 gh-pages。
6. 不直接合并本预览分支；后续改动应在本地源工程独立提交。

## 验收清单（尚未执行真实浏览器测试）
- 360/390/768/1024/1440px：首页网格、文章目录、项目图、搜索弹层无横向溢出。
- 深浅主题、减少动画、键盘操作、Tab 焦点与 Esc 恢复；搜索无结果/索引失败/中文与英文匹配/快速输入/存储不可用。
- 实验：230 V、2 A、0° -> P=460 W、Q=0 var、S=460 VA、PF=1；60° -> P=230 W、Q≈398.4 var；90° -> P≈0 W、Q=460 var；负相位符号正确；数值输入夹紧、重置、CSV 下载检查。
- 移动目录默认折叠、桌面展开、文章锚点可用；禁用 JS 后原生目录仍可操作。
- 真实设备 Lighthouse 性能/可访问性 >=95、无 CLS 回归；这不是当前已经测得的结果。
