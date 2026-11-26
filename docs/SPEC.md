# 项目规格 v0.2（小真宝 VeraPal · 真性红细胞增多症工作台）

- **状态**：G1 自动签认通过（2026-11-27）
- **包名**：`@xyb-community/polycythemia-vera-workbench`
- **品牌**：小真宝 VeraPal

## 问题、用户与最小闭环

面向真性红细胞增多症（PV）患者及照护者，解决长期随访中“血象/HCT 45% 红线分散在纸质化验单、放血与降细胞药物时间轴脱节、放血期铁蛋白下降易被误补铁、*JAK2* VAF% 分子负荷与脾脏/症状变化难同屏对照、临床研究信息碎片化”的核心痛点。

最小闭环：
1. **建档与分子/骨髓溯源**：导入或录入 *JAK2* V617F / Exon 12 检测（含 VAF %）、血清 EPO、骨髓活检三系增生与网状纤维分级；
2. **双轨监测与一图秀**：追踪 HCT（%）、Hb（g/L）、WBC（×10⁹/L）、PLT（×10⁹/L）、*JAK2* VAF（%）、血清铁蛋白 Ferritin（ng/mL）、脾脏长径（cm）与 MPN-SAF TSS 症状评分，叠加放血、阿司匹林、罗培干扰素 α-2b、羟基脲、芦可替尼治疗泳道；
3. **红线守护**：HCT ≥ 45% 自动视觉警示，放血期提示“禁未经血液科评估盲目补铁”；
4. **MinerU 解析与临床研究匹配**：上传 PDF/影像化验单抽取候选指标并人工确认入库；基于 2026 临床研究快照匹配可用试验线索。

## 方案与 ADR

- **ADR-1 布局选择**：采用 `business-first` + `customFrame: true`（由 `lib/layout.js` 单一来源控制 `businessWidth: 0.65`），左侧经典两栏工作台承担高频数据与图表交互，右侧原生 AI 对话面板承接病历解读与就诊提问草稿。
- **ADR-2 零判读数据库**：遵循 `schema/0001_initial.sql` 17 表设计，严禁存储 `diagnosis`、`risk_level`、`eligible` 等临床判读/入组结论列，保持患者端客观记录边界。
- **ADR-3 疾病概要与来源白名单**：`primer-data.js` 严格引用 NCCN Myeloproliferative Neoplasms、ELN、Orphanet、FDA、PubMed 等权威官方入口。
