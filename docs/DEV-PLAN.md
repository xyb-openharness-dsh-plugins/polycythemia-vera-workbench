# 开发计划（M0–M6 · 小真宝 VeraPal）

- **M0（已完成）**：`xyb-workbench-starter` 初始化、领单查重（Issue #173）、`package.json` 与 `project.config.json` 锚定。
- **M1（本阶段）**：完成 PV 医学调研与 13 份规格/设计/临床/研究文档及 `README.md` 疾病概要四段，签署 G1。
- **M2**：交付 `prototypes/v0.2/` 家族两栏高颜值交互原型（8 路由、3D 翻转指标卡、一图秀单调三次平滑曲线+防碰撞标签+独立治疗泳道、32 号折叠卡、疾病概要整页、2 组 PV 合成示例档案）。
- **M3**：冻结 `schema/0001_initial.sql`（17 张表、零判读列）与 `schema/freeze-contract.md`（SHA-256），签署 G3。
- **M4**：运行 `scripts/fetch-polycythemia-vera-trials-2026.mjs` 采集真实 PV 临床研究快照至 `research/polycythemia-vera/` 并通过快照校验。
- **M5**：实现 `dsh/` 双形态服务、MinerU 六部件与 32MB 413 守卫、`src/client.js` 14 项 AI 面板契约、`test/*.test.mjs` 单元测试，通过 `npm run build`、`npm run check`、`npm run test`、`npm run audit`。
- **M6**：运行 Playwright 探针（8/8 路由 + 390px 0 溢出 + 疾病概要），截取 4 张实渲图并肉眼审阅，`npm pack` 安装至 DSH Desktop `web` profile 并推送 GitHub `main`。
