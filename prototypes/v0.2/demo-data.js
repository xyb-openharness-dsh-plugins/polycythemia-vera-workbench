/* 小真宝（VeraPal）· 真性红细胞增多症工作台 · 唯一演示数据源（合成示例） */
(function (global) {
  'use strict';

  var APP_INFO = {
    slug: 'polycythemia-vera',
    brandZh: '小真宝',
    brandEn: 'VeraPal',
    title: '小真宝 · 真性红细胞增多症工作台',
    version: '0.1.0',
    notice: '以下「合成示例」档案仅供界面演示，不代表真实病例；HCT 45% 目标与放血期补铁禁忌均需血液科主诊医生核对。'
  };

  var METRIC_GROUPS = [
    { key: 'erythroid', title: '红系负荷与 45% 红线（HCT / Hb）', order: 1, desc: 'HCT < 45% 为 PV 血栓防控核心防线，放血与降细胞治疗期间需同步追踪' },
    { key: 'leukocyte_plt', title: '粒系与巨核系血象（WBC / PLT）', order: 2, desc: '监测骨髓三系增生控制及干扰素/羟基脲/芦可替尼期血象安全边界' },
    { key: 'molecular_iron', title: '分子负荷与铁代谢（JAK2 VAF / Ferritin）', order: 3, desc: '追踪 JAK2 VAF% 分子反应；放血期 Ferritin 降低属预期耗铁，严禁盲目补铁' },
    { key: 'spleen_symptom', title: '脾脏负荷与症状评分（脾脏长径 / MPN-SAF）', order: 4, desc: '超声脾脏长径与 MPN-SAF TSS 离散节点对照评估生活质量' }
  ];

  var METRIC_DEFS = [
    { code: 'hct', title: '血细胞比容 HCT', unit: '%', group: 'erythroid', kind: 'numeric', refRange: '目标 < 45%（红线）', note: 'CYTO-PV 研究确立 HCT < 45% 可显著降低血栓风险；≥ 45% 需及时联系医生评估放血或调药。' },
    { code: 'hb', title: '血红蛋白 Hb', unit: 'g/L', group: 'erythroid', kind: 'numeric', refRange: '男 130–175 / 女 115–150', note: '与 HCT 协同反映红细胞容量负荷；放血后常随 HCT 同步回落。' },
    { code: 'wbc', title: '白细胞计数 WBC', unit: '×10⁹/L', group: 'leukocyte_plt', kind: 'numeric', refRange: '3.5–9.5', note: 'PV 常伴三系增生性白细胞升高；降细胞治疗期间需留意粒细胞过度抑制。' },
    { code: 'plt', title: '血小板计数 PLT', unit: '×10⁹/L', group: 'leukocyte_plt', kind: 'numeric', refRange: '125–350', note: '血小板过高增加血栓风险，若 > 1000×10⁹/L 需警惕获得性血管性血友病出血倾向。' },
    { code: 'jak2_vaf', title: 'JAK2 V617F VAF', unit: '%', group: 'molecular_iron', kind: 'numeric', refRange: '阴性 (<1%)', note: '等位基因负荷（VAF%）反映克隆负荷；罗培干扰素等长期治疗可追踪其分子学下降趋势。' },
    { code: 'ferritin', title: '血清铁蛋白 Ferritin', unit: 'ng/mL', group: 'molecular_iron', kind: 'numeric', refRange: '30–400（放血期常偏低）', note: '红线提醒：静脉放血期铁蛋白降低属预期耗铁现象，严禁未经血液科评估盲目补铁！' },
    { code: 'spleen_len', title: '脾脏长径（超声）', unit: 'cm', group: 'spleen_symptom', kind: 'numeric', refRange: '≤ 12.0', note: '反映髓外造血与脾肿大程度；芦可替尼或降细胞治疗后可观察缩脾趋势。' },
    { code: 'mpn_saf', title: 'MPN-SAF 症状评分', unit: '分', group: 'spleen_symptom', kind: 'numeric', refRange: '0–100（离散节点）', note: '离散节点汇总皮肤瘙痒、盗汗、早饱、乏力、骨痛等症状总分，便于复诊量化沟通。' }
  ];

  var PROFILES = {
    'pv-a': {
      profileKey: 'pv-a',
      name: '林远航（合成示例 · JAK2 V617F + 放血与罗培干扰素滴定期）',
      tag: '合成示例 · 放血 + 罗培干扰素',
      is_demo: 1,
      createdOn: '2026-05-12',
      meta: {
        stageLabel: '46 岁 · JAK2 V617F 阳性 PV · 静脉放血 + 罗培干扰素 α-2b 滴定期（合成示例）',
        subtypeNote: 'JAK2 V617F 阳性（基线 VAF 42.5%），血清 EPO 2.1 mIU/mL 降低，骨髓活检示三系增生伴轻度网状纤维（MF-0/1）',
        conditionNote: '真性红细胞增多症（PV · JAK2 V617F 阳性 · 放血与罗培干扰素滴定期）',
        geneSymbol: 'JAK2 V617F (VAF 42.5% → 26.8%)',
        genomicStatus: '已确认 JAK2 V617F 阳性（VAF 42.5%），血清 EPO 降低，骨髓活检三系增生',
        preferInterventional: false
      },
      actionPlan: [
        '每 2–4 周复查血常规，严格守住 HCT < 45% 红线；若 HCT ≥ 45% 及时预约静脉放血',
        '放血期血清铁蛋白下降属预期耗铁状态，严禁自行服用含铁保健品或补铁剂',
        '按医嘱每 2 周皮下注射罗培干扰素 α-2b 滴定剂量，同步复查肝酶与甲状腺功能'
      ],
      genetics: [
        { id: 'ga-1', date: '2026-05-16', gene: 'JAK2 V617F', variant: '外周血 ddPCR/NGS 检出 c.1849G>T (p.Val617Phe)，基线 VAF 42.5%', zygosity: '杂合突变', acmg: 'PV 主要驱动突变', pathway: 'JAK-STAT 通路持续激活', status: '已确认', source: '示例血液病中心分子室' },
        { id: 'ga-2', date: '2026-05-20', gene: '骨髓活检 & EPO', variant: '骨髓增生活跃（红系、粒系、巨核系三系增生，MF-0）；血清 EPO 2.1 mIU/mL（参考 4.3–29）', zygosity: '病理+内源EPO', acmg: '三系增生特征', pathway: '红系非 EPO 依赖增殖', status: '已确认', source: '示例血液病中心病理科' }
      ],
      labs: [
        { id: 'la-1', code: 'hct', value: 54.2, unit: '%', date: '2026-05-12', org: '示例血液病中心', method: '血常规', refRange: '< 45%', source: '初诊基线（超红线）' },
        { id: 'la-2', code: 'hct', value: 47.6, unit: '%', date: '2026-06-18', org: '示例血液病中心', method: '血常规', refRange: '< 45%', source: '放血2次后' },
        { id: 'la-3', code: 'hct', value: 43.8, unit: '%', date: '2026-08-10', org: '示例血液病中心', method: '血常规', refRange: '< 45%', source: '罗培干扰素第8周达标' },
        { id: 'la-4', code: 'hct', value: 42.1, unit: '%', date: '2026-10-22', org: '示例血液病中心', method: '血常规', refRange: '< 45%', source: '稳定维持 <45%' },
        { id: 'la-5', code: 'hb', value: 184, unit: 'g/L', date: '2026-05-12', org: '示例血液病中心', method: '血常规', refRange: '130–175', source: '初诊基线' },
        { id: 'la-6', code: 'hb', value: 158, unit: 'g/L', date: '2026-06-18', org: '示例血液病中心', method: '血常规', refRange: '130–175', source: '放血后回落' },
        { id: 'la-7', code: 'hb', value: 141, unit: 'g/L', date: '2026-10-22', org: '示例血液病中心', method: '血常规', refRange: '130–175', source: '稳定随访' },
        { id: 'la-8', code: 'wbc', value: 11.8, unit: '×10⁹/L', date: '2026-05-12', org: '示例血液病中心', method: '血常规', refRange: '3.5–9.5', source: '初诊基线' },
        { id: 'la-9', code: 'wbc', value: 7.4, unit: '×10⁹/L', date: '2026-10-22', org: '示例血液病中心', method: '血常规', refRange: '3.5–9.5', source: '滴定第18周' },
        { id: 'la-10', code: 'plt', value: 486, unit: '×10⁹/L', date: '2026-05-12', org: '示例血液病中心', method: '血常规', refRange: '125–350', source: '初诊基线' },
        { id: 'la-11', code: 'plt', value: 295, unit: '×10⁹/L', date: '2026-10-22', org: '示例血液病中心', method: '血常规', refRange: '125–350', source: '滴定第18周' },
        { id: 'la-12', code: 'jak2_vaf', value: 42.5, unit: '%', date: '2026-05-16', org: '示例分子室', method: 'ddPCR', refRange: '<1%', source: '初诊基线' },
        { id: 'la-13', code: 'jak2_vaf', value: 34.0, unit: '%', date: '2026-08-10', org: '示例分子室', method: 'ddPCR', refRange: '<1%', source: '罗培第8周' },
        { id: 'la-14', code: 'jak2_vaf', value: 26.8, unit: '%', date: '2026-10-22', org: '示例分子室', method: 'ddPCR', refRange: '<1%', source: '罗培第18周分子下降' },
        { id: 'la-15', code: 'ferritin', value: 58, unit: 'ng/mL', date: '2026-05-12', org: '示例血液病中心', method: '化学发光', refRange: '30–400', source: '放血前基线' },
        { id: 'la-16', code: 'ferritin', value: 19, unit: 'ng/mL', date: '2026-08-10', org: '示例血液病中心', method: '化学发光', refRange: '30–400', source: '放血期预期耗铁（禁盲目补铁）' },
        { id: 'la-17', code: 'spleen_len', value: 12.8, unit: 'cm', date: '2026-05-15', org: '示例超声科', method: '腹部超声', refRange: '≤ 12.0', source: '初诊轻度饱满' },
        { id: 'la-18', code: 'spleen_len', value: 11.9, unit: 'cm', date: '2026-10-22', org: '示例超声科', method: '腹部超声', refRange: '≤ 12.0', source: '随访回缩' },
        { id: 'la-19', code: 'mpn_saf', value: 28, unit: '分', date: '2026-05-12', org: '患者自评', method: 'MPN-SAF TSS', refRange: '0–100', source: '初诊（浴后瘙痒明显）' },
        { id: 'la-20', code: 'mpn_saf', value: 14, unit: '分', date: '2026-10-22', org: '患者自评', method: 'MPN-SAF TSS', refRange: '0–100', source: '症状明显缓解' }
      ],
      treatments: [
        { id: 'ta-1', kind: 'phlebotomy', date: '2026-05-18', endDate: '2026-07-15', title: '规律静脉放血（共 4 次，每次 300 mL）', category: '静脉放血', detail: '快速将 HCT 从 54.2% 降至 45% 以下，放血后注意补液休息', status: '阶段完成', org: '示例血液病中心日间病房', adverseNote: '铁蛋白降至 19 ng/mL，医生叮嘱勿自行补铁' },
        { id: 'ta-2', kind: 'aspirin', date: '2026-05-18', endDate: '', title: '低剂量阿司匹林肠溶片 100 mg qd', category: '阿司匹林抗血小板', detail: '每日晨起规律口服，预防动脉及微血管血栓事件', status: '进行中', org: '示例血液病中心门诊', adverseNote: '未见牙龈出血或黑便等出血征象' },
        { id: 'ta-3', kind: 'ropeg', date: '2026-06-15', endDate: '', title: '罗培干扰素 α-2b（Ropeginterferon）皮下注射滴定', category: '罗培干扰素', detail: '100 μg 起步每两周一次，逐步滴定至 200 μg，HCT 稳定在 42.1% 且 JAK2 VAF% 降至 26.8%', status: '进行中', org: '示例血液病中心', adverseNote: '注射当日偶有轻度低热乏力，对症可缓解' }
      ],
      questions: [
        { id: 'qa-1', date: '2026-10-24', text: '目前 HCT 已稳定在 42.1% 且超过 3 个月未再放血，罗培干扰素下次是否需要调整维持间隔？', status: '待问医生', is_private: false },
        { id: 'qa-2', date: '2026-10-24', text: '血清铁蛋白 19 ng/mL 但无贫血头晕症状，是否继续保持观察不补铁？', status: '待问医生', is_private: false }
      ],
      hospitals: [
        { id: 'ha-1', name: '示例血液病中心（MPN 专病门诊）', role: '主诊与分子随访中心', note: '已完成 JAK2 V617F ddPCR 与骨髓活检建档' }
      ],
      reports: [
        { id: 'ra-1', title: 'JAK2 V617F 定量、EPO 与骨髓活检三系增生报告', date: '2026-05-20', type: '分子与骨髓报告', status: '已整理', source: '手工录入（合成示例）' },
        { id: 'ra-2', title: '罗培干扰素第 18 周血常规及铁蛋白复查单', date: '2026-10-22', type: '血象与铁代谢报告', status: '已整理', source: '手工录入（合成示例）' }
      ],
      mind: [
        { id: 'ma-1', kind: 'burden', role: '患者本人', date: '2026-10-22', text: '刚开始看到铁蛋白变低很紧张，幸好医生和工作台都提醒放血期不能乱补铁，现在 HCT 稳在 42% 踏实多了。', impact: '随访依从性提升', is_private: false }
      ],
      savedTrials: []
    },
    'pv-b': {
      profileKey: 'pv-b',
      name: '沈秋华（合成示例 · 既往血栓史高危 PV · 芦可替尼二线靶向随访期）',
      tag: '合成示例 · 芦可替尼二线靶向',
      is_demo: 1,
      createdOn: '2026-03-10',
      meta: {
        stageLabel: '64 岁 · 既往 DVT 血栓史高危 PV · 羟基脲不耐受后芦可替尼二线靶向第 24 周（合成示例）',
        subtypeNote: 'JAK2 V617F 阳性（VAF 68.4%），既往左下肢深静脉血栓史；羟基脲治疗期间出现顽固口腔溃疡与下肢水肿，换用芦可替尼',
        conditionNote: '真性红细胞增多症（PV · 既往血栓史 · 羟基脲不耐受 · 芦可替尼治疗期）',
        geneSymbol: 'JAK2 V617F (VAF 68.4%)',
        genomicStatus: '已确认 JAK2 V617F 阳性（VAF 68.4%），既往羟基脲不耐受，现芦可替尼随访中',
        preferInterventional: true
      },
      actionPlan: [
        '规律口服芦可替尼 10 mg 每日两次，每 4 周监测血常规（Hb/HCT/PLT/WBC）防止血小板或血红蛋白过度下降',
        '每 12 周复查腹部超声测量脾脏长径，并填写 MPN-SAF 症状评分对照皮肤瘙痒与早饱改善',
        '结合抗凝/抗血小板医嘱，在「临床研究」页关注非降细胞新药与新一代靶向研究线索'
      ],
      genetics: [
        { id: 'gb-1', date: '2026-03-15', gene: 'JAK2 V617F', variant: 'NGS 检出 JAK2 V617F 突变，VAF 68.4%（高负荷）', zygosity: '高负荷阳性', acmg: 'PV 驱动突变', pathway: 'JAK-STAT 信号持续激活', status: '已确认', source: '示例大学附属医院血液科' },
        { id: 'gb-2', date: '2026-03-18', gene: '骨髓活检', variant: '三系显著增生，巨核细胞异形集簇，网状纤维 MF-1 级', zygosity: '骨髓病理', acmg: '三系增生伴 MF-1', pathway: '骨髓增殖性改变', status: '已确认', source: '示例大学附属医院病理科' }
      ],
      labs: [
        { id: 'lb-1', code: 'hct', value: 51.8, unit: '%', date: '2026-04-02', org: '示例附属医院', method: '血常规', refRange: '< 45%', source: '换药前基线（超红线）' },
        { id: 'lb-2', code: 'hct', value: 46.2, unit: '%', date: '2026-06-05', org: '示例附属医院', method: '血常规', refRange: '< 45%', source: '芦可替尼第8周' },
        { id: 'lb-3', code: 'hct', value: 43.5, unit: '%', date: '2026-08-20', org: '示例附属医院', method: '血常规', refRange: '< 45%', source: '芦可替尼第16周达标' },
        { id: 'lb-4', code: 'hct', value: 42.9, unit: '%', date: '2026-10-18', org: '示例附属医院', method: '血常规', refRange: '< 45%', source: '芦可替尼第24周稳定' },
        { id: 'lb-5', code: 'hb', value: 172, unit: 'g/L', date: '2026-04-02', org: '示例附属医院', method: '血常规', refRange: '115–150', source: '换药前基线' },
        { id: 'lb-6', code: 'hb', value: 136, unit: 'g/L', date: '2026-10-18', org: '示例附属医院', method: '血常规', refRange: '115–150', source: '第24周' },
        { id: 'lb-7', code: 'wbc', value: 14.2, unit: '×10⁹/L', date: '2026-04-02', org: '示例附属医院', method: '血常规', refRange: '3.5–9.5', source: '换药前基线' },
        { id: 'lb-8', code: 'wbc', value: 8.6, unit: '×10⁹/L', date: '2026-10-18', org: '示例附属医院', method: '血常规', refRange: '3.5–9.5', source: '第24周' },
        { id: 'lb-9', code: 'plt', value: 560, unit: '×10⁹/L', date: '2026-04-02', org: '示例附属医院', method: '血常规', refRange: '125–350', source: '换药前基线' },
        { id: 'lb-10', code: 'plt', value: 312, unit: '×10⁹/L', date: '2026-10-18', org: '示例附属医院', method: '血常规', refRange: '125–350', source: '第24周' },
        { id: 'lb-11', code: 'jak2_vaf', value: 68.4, unit: '%', date: '2026-03-15', org: '示例附属医院', method: 'NGS', refRange: '<1%', source: '基线' },
        { id: 'lb-12', code: 'jak2_vaf', value: 61.2, unit: '%', date: '2026-10-18', org: '示例附属医院', method: 'ddPCR', refRange: '<1%', source: '第24周' },
        { id: 'lb-13', code: 'ferritin', value: 28, unit: 'ng/mL', date: '2026-10-18', org: '示例附属医院', method: '化学发光', refRange: '30–400', source: '随访复查' },
        { id: 'lb-14', code: 'spleen_len', value: 16.4, unit: 'cm', date: '2026-04-02', org: '示例附属医院超声科', method: '腹部超声', refRange: '≤ 12.0', source: '换药前脾大' },
        { id: 'lb-15', code: 'spleen_len', value: 13.8, unit: 'cm', date: '2026-07-15', org: '示例附属医院超声科', method: '腹部超声', refRange: '≤ 12.0', source: '第12周缩脾' },
        { id: 'lb-16', code: 'spleen_len', value: 12.6, unit: 'cm', date: '2026-10-18', org: '示例附属医院超声科', method: '腹部超声', refRange: '≤ 12.0', source: '第24周持续回缩' },
        { id: 'lb-17', code: 'mpn_saf', value: 52, unit: '分', date: '2026-04-02', org: '患者自评', method: 'MPN-SAF TSS', refRange: '0–100', source: '换药前（严重瘙痒/早饱）' },
        { id: 'lb-18', code: 'mpn_saf', value: 26, unit: '分', date: '2026-07-15', org: '患者自评', method: 'MPN-SAF TSS', refRange: '0–100', source: '第12周明显好转' },
        { id: 'lb-19', code: 'mpn_saf', value: 18, unit: '分', date: '2026-10-18', org: '患者自评', method: 'MPN-SAF TSS', refRange: '0–100', source: '第24周持续改善' }
      ],
      treatments: [
        { id: 'tb-1', kind: 'hydroxyurea', date: '2026-03-20', endDate: '2026-04-28', title: '羟基脲（Hydroxyurea）500 mg bid 口服', category: '羟基脲', detail: '一线降细胞治疗期间出现反复口腔溃疡与乏力不耐受，经主诊医生评估停药', status: '已停药（不耐受）', org: '示例附属医院血液科', adverseNote: '口腔黏膜溃疡，停药后愈合' },
        { id: 'tb-2', kind: 'aspirin', date: '2026-03-20', endDate: '', title: '低剂量阿司匹林 100 mg qd（联合既往血栓二级预防）', category: '阿司匹林抗血小板', detail: '长期维持抗血小板防控血栓复发', status: '进行中', org: '示例附属医院血液科', adverseNote: '无明显出血不良反应' },
        { id: 'tb-3', kind: 'ruxolitinib', date: '2026-05-01', endDate: '', title: '芦可替尼（Ruxolitinib）10 mg 每日两次靶向治疗', category: '芦可替尼', detail: '二线 JAK1/2 抑制剂治疗，脾脏长径由 16.4 cm 缩至 12.6 cm，MPN-SAF 症状评分由 52 分降至 18 分', status: '进行中', org: '示例附属医院血液科', adverseNote: '注意带状疱疹预防与血象监测' }
      ],
      questions: [
        { id: 'qb-1', date: '2026-10-19', text: '目前芦可替尼下 HCT 稳定在 42.9%、脾脏缩小到 12.6 cm，是否需要接种重组带状疱疹疫苗？', status: '待问医生', is_private: false },
        { id: 'qb-2', date: '2026-10-19', text: '下一步复查是否需要再次评估骨髓网状纤维（MF-1）变化？', status: '待问医生', is_private: false }
      ],
      hospitals: [
        { id: 'hb-1', name: '示例大学附属医院（血液科 MPN 亚专科）', role: '二线靶向主诊中心', note: '芦可替尼 10mg BID 规律随访中' }
      ],
      reports: [
        { id: 'rb-1', title: 'JAK2 V617F (68.4%) 与骨髓活检 MF-1 级病理报告', date: '2026-03-18', type: '分子与骨髓报告', status: '已整理', source: '手工录入（合成示例）' },
        { id: 'rb-2', title: '芦可替尼第 24 周腹部超声缩脾与血象复查报告', date: '2026-10-18', type: '超声与血象报告', status: '已整理', source: '手工录入（合成示例）' }
      ],
      mind: [
        { id: 'mb-1', kind: 'burden', role: '患者本人', date: '2026-10-18', text: '换用芦可替尼后晚上不再痒得睡不着，吃东西也不觉得顶胀了，定期查血象很有安全感。', impact: '生活质量显著改善', is_private: false }
      ],
      savedTrials: []
    }
  };

  var FICTIONAL_TRIALS = [
    {
      trialKey: 'DEMO-PV-001',
      nctId: 'DEMO-PV-001',
      title: '【演示样例】JAK2 V617F 阳性真性红细胞增多症长效干扰素与铁调素调控研究',
      status: 'RECRUITING',
      phase: 'Phase 2',
      studyType: 'INTERVENTIONAL',
      country: '示例多中心',
      conditions: ['Polycythemia Vera'],
      interventions: ['Ropeginterferon alfa-2b / Hepcidin mimetic'],
      locations: ['示例血液病中心'],
      sourceUrl: 'https://clinicaltrials.gov/',
      fictional: true,
      note: '仅用于演示临床研究对照界面，不含真实临床登记号。'
    }
  ];

  var SNAPSHOT_META = {
    snapshotDate: '2026-11-27',
    recordCount: 3,
    relevant: 3,
    channels: [
      { sourceId: 'ctv', state: 'PENDING' }
    ]
  };

  var REAL_SAMPLE_TRIALS = [
    {
      trialKey: 'NCT04285086',
      nctId: 'NCT04285086',
      title: 'Ropeginterferon Alfa-2b in Patients With Low-Risk Polycythemia Vera (Low-PV)',
      status: 'COMPLETED',
      phase: 'Phase 2',
      studyType: 'INTERVENTIONAL',
      country: '国际多中心',
      conditions: ['Polycythemia Vera'],
      interventions: ['Ropeginterferon alfa-2b', 'Phlebotomy'],
      locations: ['多中心国际研究'],
      sourceUrl: 'https://clinicaltrials.gov/study/NCT04285086'
    },
    {
      trialKey: 'NCT05210790',
      nctId: 'NCT05210790',
      title: 'Phase 3 Study of Rusfertide (PTG-300) in Patients With Polycythemia Vera (VERIFY)',
      status: 'RECRUITING',
      phase: 'Phase 3',
      studyType: 'INTERVENTIONAL',
      country: '国际多中心',
      conditions: ['Polycythemia Vera'],
      interventions: ['Rusfertide (PTG-300)'],
      locations: ['国际多中心'],
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05210790'
    },
    {
      trialKey: 'NCT01243944',
      title: 'Study of Efficacy and Safety in Polycythemia Vera Subjects Who Are Resistant to or Intolerant of Hydroxyurea (RESPONSE)',
      nctId: 'NCT01243944',
      status: 'COMPLETED',
      phase: 'Phase 3',
      studyType: 'INTERVENTIONAL',
      country: '国际多中心',
      conditions: ['Polycythemia Vera'],
      interventions: ['Ruxolitinib'],
      locations: ['国际多中心'],
      sourceUrl: 'https://clinicaltrials.gov/study/NCT01243944'
    }
  ];

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  global.DEMO_DATA = {
    APP_INFO: APP_INFO,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    PROFILES: PROFILES,
    FICTIONAL_TRIALS: FICTIONAL_TRIALS,
    REAL_SAMPLE_TRIALS: REAL_SAMPLE_TRIALS,
    SNAPSHOT_META: SNAPSHOT_META,
    clone: clone,
    defaultProfile: 'pv-a'
  };
  global.VERAPAL_DEMO = global.DEMO_DATA;
})(typeof window !== 'undefined' ? window : globalThis);
