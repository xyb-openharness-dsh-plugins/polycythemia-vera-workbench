# 开发需求与硬约束确认（2026-11-27 · 小真宝 VeraPal）

## 默认值确认（自动签认）

- **服务主体**：真性红细胞增多症（PV）患者及照护者
- **核心病程**：*JAK2* 分子与骨髓活检建档 → HCT < 45% 放血 / 阿司匹林 / 降细胞（罗培干扰素 α-2b、羟基脲、芦可替尼）→ 血栓防控与症状长期随访
- **MinerU 接入**：全链路接入（含 32MB 请求体 413 守卫、凭据管理、任务轮询与候选指标提取确认入库）
- **品牌名称**：小真宝 VeraPal（`@xyb-community/polycythemia-vera-workbench`）

## 可验证硬约束

| 编号 | 硬约束 | 验证方式 |
| --- | --- | --- |
| R1 | 前端 0 语法错误 & CSS 0 未定义类 | `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .` |
| R2 | 严禁跨病种残留词（IMT/ALK/ROS1 等） | `node scripts/check-derivative-leftovers.mjs .`（0 命中） |
| R3 | 数据库 17 张表零判读列（无 `diagnosis`/`risk_level`/`eligible`） | `node scripts/check-schema-words.mjs .` |
| R4 | 2026 临床研究快照真实落盘与校验 | `node scripts/check-trial-snapshot.mjs .` |
| R5 | 家族一致性审计 0 失败 | `npm run audit`（0 失败） |
| R6 | 8/8 路由与 390px 移动端 0 溢出 | Playwright 探针与 `docs/screenshots/` 4 张实渲图肉眼核验 |
