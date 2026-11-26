# 差异矩阵（小真宝 VeraPal vs 家族基线）

| 维度 | 家族基线 | 小真宝 VeraPal 实现 | 偏离/说明 |
| --- | --- | --- | --- |
| 布局模式 | `business-first` + `customFrame: true` | `lib/layout.js` 单一来源（`businessWidth: 0.65`） | 无偏离 |
| 导航与页签 | 经典两栏 + 8 项线性 SVG 导航 + `tablist` | 8 路由一致 + 32 号折叠卡 + 疾病概要整页 | 无偏离 |
| 指标与一图秀 | 8 项 3D 翻转卡 + Fritsch-Carlson 曲线 | HCT/Hb/WBC/PLT/JAK2 VAF%/Ferritin/脾脏长径/MPN-SAF + 放血/阿司匹林/罗培干扰素/羟基脲/芦可替尼泳道 | 针对 PV 定制 8 项指标与 HCT 45% 红线 |
| 数据模型 | 17 表 SQLite（零判读列） | `schema/0001_initial.sql` 17 表完全对齐 | 无偏离 |
| 临床研究快照 | `research/<slug>/` 四件套 | `research/polycythemia-vera/`（unified-trial-mcp + ct.gov v2） | 无偏离 |
| MinerU 接入 | 六部件 + 32MB 413 守卫 | 完整实现本地/云端双轨解析与 413 拦截 | 无偏离 |
