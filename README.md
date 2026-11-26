# 小真宝工作台 · 真性红细胞增多症

真性红细胞增多症（PV · JAK2 V617F/Exon 12）患者与照护者工作台：HCT 45%目标与放血补铁红线、JAK2 VAF%追踪、罗培干扰素/芦可替尼治疗泳道与临床研究匹配

## 疾病概要

### 定义

真性红细胞增多症（Polycythemia Vera, PV）是一种以骨髓红系克隆性增殖为核心特征的费城染色体阴性骨髓增殖性肿瘤（MPN），常伴粒系和巨核系（三系）增生。约 95%–98% 的患者携带 *JAK2* V617F 突变，约 2%–3% 携带 *JAK2* Exon 12 突变，伴随血清促红细胞生成素（EPO）水平降低。主要临床风险为血细胞比容（HCT）升高引起的血液高黏滞度及动脉/静脉血栓栓塞事件，长期存在向继发性骨髓纤维化（Post-PV MF）或急性髓系白血病（AML）转化的风险。

### 医学资料规范和指南情况

国际核心诊疗遵循 NCCN《骨髓增殖性肿瘤临床实践指南》（Myeloproliferative Neoplasms）、WHO 第 5 版（2022）及 ICC 2022 诊断标准、欧洲白血病网（ELN）疗效与反应评估共识。诊断核对需整合外周血象（Hb/HCT）、*JAK2* V617F / Exon 12 分子定性与等位基因负荷（VAF %）、血清 EPO 及骨髓活检三系增生与网状纤维分级。核心防线为将 HCT 严格控制在 < 45%（放血期因造血耗铁常出现铁蛋白降低，严禁未经血液科评估盲目补铁以免刺激红细胞反跳）。

### 目前治疗全景概要

治疗分层围绕血栓防控与细胞负荷管理展开：全人群基础干预为低剂量阿司匹林抗血小板（无禁忌证时）及静脉放血（Phlebotomy）维持 HCT < 45%；需要降细胞治疗时，一线推荐长效聚乙二醇干扰素（如罗培干扰素 α-2b / Ropeginterferon alfa-2b，BESREMi）或羟基脲（Hydroxyurea）；对羟基脲耐药或不耐受患者二线使用 JAK1/2 抑制剂芦可替尼（Ruxolitinib），可有效控制 HCT、缩小脾脏并改善微血管及全身症状（MPN-SAF）。

### 发展趋势

近年研究聚焦分子学缓解与疾病修饰：罗培干扰素 α-2b 在低危及高危 PV 中均展现出诱导 *JAK2* VAF 持续下降的潜力；铁调素（Hepcidin）模拟物 Rusfertide（PTG-300）等新型非降细胞药物在 III 期研究中用于减少放血频率并稳定 HCT < 45%；新型高选择性 JAK2 抑制剂、组蛋白去乙酰化酶抑制剂（Givinostat）及联合靶向方案正在国际多中心临床试验中推进。

## 开发顺序

先共创SPEC和候选数据关系，再交付HTML交互工作台；由用户确认对应版本/模块后，复核SCHEMA/API并实现生产功能。确认记录见docs/PROTOTYPE-REVIEW.md；模型不依赖前端Tab/流程。模板骨架不是业务已确认。

## 当前能力

- 一个 DSH 工作台注册、认证的健康接口、版本展示与标准/大字切换。
- 已明确选择布局：business-first。business-first 使用 customFrame；模板不创建会话或复制聊天。需要 AI 协助时按官方合同接入原生 conversation 和会话管理。
- 完整支持患者档案建档、JAK2/骨髓活检溯源、HCT 45% 趋势与治疗泳道一图秀、MinerU 病历解析及 2026 临床研究快照匹配。

## 开发与本地验收

需要 Node.js 22+、Git、包管理器和可用 DSH Desktop；采用 SQLite 时另核验 node:sqlite 版本条件。

```bash
npm install
npm run build:version && npm run build
npm run check
npm run test
npm run audit
npm run pack:check
npm pack
```

## 致谢

感谢小x宝社区、DataElement 社区，以及 sam / hhx / 繁华的 ❤️ 贡献。
