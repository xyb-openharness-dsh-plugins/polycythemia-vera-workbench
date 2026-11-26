/* 36 号 · 疾病概要数据（小真宝 VeraPal · 真性红细胞增多症） */
(function (global) {
  'use strict';

  global.DISEASE_PRIMER = {
    title: '真性红细胞增多症（Polycythemia Vera, PV）',
    subtitle: '第 ② 层患者向解释 · 不构成诊断或治疗选择 · 具体方案请以血液科专科与主诊医生评估为准',
    disclaimer: '本页仅用于帮助患者与照护者理解公开医学资料与就诊沟通背景；「选哪个方案 / 是否调整放血或药物」固定出口：这一句需要问你的医生。',
    sections: [
      {
        id: 'definition',
        title: '定义',
        intro: '真性红细胞增多症（Polycythemia Vera，PV，罕见病 #62）是一种以骨髓红系克隆性增殖为主的费城染色体阴性骨髓增殖性肿瘤（MPN），常同时累及粒系与巨核系（三系增生）。',
        points: [
          '约 95%–98% 的患者携带 JAK2 V617F 基因突变，约 2%–3% 携带 JAK2 Exon 12 突变，伴随血清促红细胞生成素（EPO）水平低于正常参考下限。',
          '红细胞过度生成导致血细胞比容（HCT）升高与血液高黏滞度，主要近期临床风险为动脉及静脉血栓栓塞事件，长期存在向继发性骨髓纤维化（Post-PV MF）或急性髓系白血病转化的风险。',
          '本工作台仅记录已确认的血常规、JAK2 VAF%、血清 EPO、骨髓活检与放血/用药事实，不替代血液科专科医生的临床诊断。'
        ],
        sources: [
          {
            org: 'Orphanet',
            doc: 'Polycythemia vera (ORPHA:729)',
            version: '官方罕见病知识库条目',
            url: 'https://www.orpha.net/en/disease/detail/729',
            entry: true,
            kind: 'hub',
            note: 'Orphanet 公开罕见病知识库条目'
          },
          {
            org: 'WHO / IARC',
            doc: 'WHO Classification of Tumours: Haematolymphoid Tumours (5th ed.)',
            version: 'WHO 造血与淋巴组织肿瘤分类',
            url: 'https://tumourclassification.iarc.who.int/welcome/',
            entry: true,
            kind: 'hub',
            note: 'WHO 肿瘤分类官方入口（需订阅访问全文，本台未取得该版原件）'
          }
        ]
      },
      {
        id: 'evidence',
        title: '医学资料规范和指南情况',
        intro: 'NCCN 骨髓增殖性肿瘤（MPN）临床实践指南、WHO 第 5 版/ICC 2022 诊断标准与欧洲白血病网（ELN）共识均明确了 PV 的确诊核对要素与 HCT < 45% 核心控制目标。',
        points: [
          '分子与病理核对：规范评估 JAK2 V617F 定性与等位基因负荷（VAF %）或 JAK2 Exon 12 突变、血清 EPO 水平，以及骨髓活检三系增生特征与网状纤维分级。',
          'HCT < 45% 目标防线：CYTO-PV 随机对照研究确立了将 HCT 严格控制在 < 45% 可显著降低心血管死亡及主要血栓事件风险的循证基线。',
          '放血期补铁红线：规律静脉放血会消耗体内铁储备导致血清铁蛋白（Ferritin）降低，这是限制红细胞再生的预期机制；严禁未经血液科医生评估盲目补铁，以免引发 Hb/HCT 快速反跳。'
        ],
        sources: [
          {
            org: 'NCCN',
            doc: 'NCCN Clinical Practice Guidelines in Oncology: Myeloproliferative Neoplasms (PV)',
            version: 'NCCN 官方指南入口',
            url: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1477',
            entry: true,
            kind: 'hub',
            note: 'NCCN 骨髓增殖性肿瘤指南官方发布页（需注册登录获取全文）'
          },
          {
            org: 'ELN / PubMed',
            doc: 'Revised response criteria for polycythemia vera and essential thrombocythemia (ELN Consensus, PMID 23838350)',
            version: 'ELN 疗效评估共识 · PMID 23838350',
            url: 'https://pubmed.ncbi.nlm.nih.gov/23838350/',
            original: true,
            kind: 'fulltext',
            note: 'PubMed 官方题录与摘要页'
          }
        ]
      },
      {
        id: 'landscape',
        title: '目前治疗全景概要',
        ordering: {
          mode: 'source-order',
          sourceUrl: 'https://pubmed.ncbi.nlm.nih.gov/23228019/',
          rationale: '按血栓防控基础干预、一线降细胞治疗及二线靶向治疗的公开指南顺序呈现，不作方案优劣排序'
        },
        intro: 'PV 的管理围绕血栓防控（HCT < 45% + 低剂量阿司匹林）与按风险分层启动降细胞或靶向治疗展开。',
        points: [
          '全人群基础干预：无禁忌证时每日低剂量阿司匹林抗血小板，配合定期静脉放血（Phlebotomy）使 HCT 稳定低于 45%。',
          '一线降细胞治疗：对高危患者或放血难以耐受/症状明显者，指南推荐长效聚乙二醇干扰素（如罗培干扰素 α-2b / Ropeginterferon alfa-2b，FDA 批准用于成人 PV）或羟基脲（Hydroxyurea），前者在长期随访中可观察到 JAK2 VAF% 下降。',
          '二线 JAK1/2 抑制剂与随访：对羟基脲耐药或不耐受患者，芦可替尼（Ruxolitinib，FDA 批准）可用于控制 HCT、缩小脾脏体积并改善 MPN-SAF 瘙痒/盗汗/乏力等全身症状。以上全景仅列公开医学路径，不代表任何一项适合你，具体「是否需要启动或更换降细胞方案」，这一句需要问你的医生。'
        ],
        table: {
          head: ['临床路径阶段', '公开常见措施（不替代个体化医嘱）'],
          rows: [
            ['基础血栓防控', '静脉放血维持 HCT < 45% + 低剂量阿司匹林；监测铁蛋白但勿擅自补铁'],
            ['一线降细胞治疗', '罗培干扰素 α-2b（BESREMi）或羟基脲（Hydroxyurea），规律监测血常规与肝功'],
            ['二线靶向治疗', '芦可替尼（Ruxolitinib，用于 HU 耐药/不耐受），同步追踪脾脏长径与 MPN-SAF 评分']
          ]
        },
        sources: [
          {
            org: 'NEJM / PubMed',
            doc: 'Cardiovascular events and intensity of treatment in polycythemia vera (CYTO-PV, PMID 23228019)',
            version: '2013 · PMID 23228019',
            url: 'https://pubmed.ncbi.nlm.nih.gov/23228019/',
            original: true,
            kind: 'fulltext',
            note: 'PubMed 官方题录与摘要页'
          },
          {
            org: 'FDA',
            doc: 'FDA Approves BESREMi (ropeginterferon alfa-2b-njft) for Polycythemia Vera',
            version: 'FDA 官方药物说明书与批准入口',
            url: 'https://www.accessdata.fda.gov/scripts/cder/daf/',
            entry: true,
            kind: 'hub',
            note: 'FDA Drugs@FDA 官方检索入口'
          }
        ]
      },
      {
        id: 'trend',
        title: '发展趋势',
        intro: '以下仅列已发表或已公开登记的客观临床研究与药物研发进展，不作疗效推荐或预后推断。',
        points: [
          '罗培干扰素长期分子学缓解（PROUD-PV / CONTINUATION-PV，PMID 32032524）：长期随访数据聚焦于持续血液学控制与 JAK2 V617F 等位基因负荷（VAF%）的深层下降潜力。',
          '铁调素（Hepcidin）模拟物：如 Rusfertide（PTG-300）等新型非降细胞药物在国际 III 期临床研究中探索通过调控铁代谢稳定 HCT < 45%，减少患者对频繁静脉放血的依赖。',
          '新型靶向与联合策略：高选择性 JAK2 抑制剂、组蛋白去乙酰化酶抑制剂（Givinostat）及干扰素联合方案正在多项全球临床试验中推进。'
        ],
        sources: [
          {
            org: 'The Lancet Haematology / PubMed',
            doc: 'Ropeginterferon alfa-2b versus standard therapy for polycythaemia vera (PROUD-PV and CONTINUATION-PV, PMID 32032524)',
            version: '2020 · PMID 32032524',
            url: 'https://pubmed.ncbi.nlm.nih.gov/32032524/',
            original: true,
            kind: 'fulltext',
            note: 'PubMed 官方题录与摘要页'
          }
        ]
      }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
