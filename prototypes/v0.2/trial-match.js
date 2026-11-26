/* 35 号 · 临床试验展示层粗筛纯函数（小真宝 VeraPal · 真性红细胞增多症）
 * 仅对照「已确认基因/病种/状态」，不输出入组判读词、不做缺省推断。
 */
(function (global) {
  'use strict';

  var PV_TITLE_RE = /(polycythemia vera|pv\b|jak2|v617f|exon\s*12|ropeginterferon|besremi|ruxolitinib|rusfertide|ptg-300|givinostat|myeloproliferative|真性红细胞增多症|罗培干扰素|芦可替尼|骨髓增殖)/i;
  var STRICT_PV_RE = /(polycythemia vera|真性红细胞增多症|ropeginterferon|rusfertide)/i;

  function statusRank(s) {
    if (s === 'mismatch') return 0;
    if (s === 'unknown') return 1;
    return 2;
  }

  function matchTrial(patient, trial) {
    var meta = (patient && patient.meta) || patient || {};
    var conditionNote = String(meta.conditionNote || '');
    var genomicStatus = String(meta.genomicStatus || '');
    var geneSymbol = String(meta.geneSymbol || '');
    var title = String((trial && (trial.title || trial.briefTitle)) || '');
    var studyType = String((trial && trial.studyType) || '');
    var status = String((trial && trial.status) || '').toUpperCase();

    var evidence = [];

    if (!title) {
      evidence.push({
        label: '适应症与研究范围',
        status: 'unknown',
        patientValue: conditionNote || '真性红细胞增多症（PV）',
        requirement: '未读取到研究标题（待确认，需核对官方登记原文）',
        source: '登记标题'
      });
    } else if (STRICT_PV_RE.test(title) || (PV_TITLE_RE.test(title) && /PV|真性红细胞增多症|JAK2|Ropeg|Ruxolitinib/i.test(conditionNote + ' ' + geneSymbol))) {
      evidence.push({
        label: '适应症与研究范围',
        status: 'match',
        patientValue: conditionNote || '真性红细胞增多症（PV）',
        requirement: '标题命中 PV / JAK2 / 罗培干扰素 / 芦可替尼 / Rusfertide 研究范围',
        source: '登记标题'
      });
    } else {
      evidence.push({
        label: '适应症与研究范围',
        status: 'mismatch',
        patientValue: conditionNote || '真性红细胞增多症（PV）',
        requirement: '标题未直接提及 PV 或对应 MPN 靶向范围',
        source: '登记标题'
      });
    }

    if (!studyType) {
      evidence.push({
        label: '研究类型',
        status: 'unknown',
        patientValue: '干预性/观察性均可参考',
        requirement: '未登记明确研究类型（待确认，需核对官方条目）',
        source: '登记类型'
      });
    } else {
      evidence.push({
        label: '研究类型',
        status: 'match',
        patientValue: meta.preferInterventional ? '偏好干预性临床试验' : '干预性/观察性均可参考',
        requirement: studyType,
        source: '登记类型'
      });
    }

    if (!status) {
      evidence.push({
        label: '招募状态',
        status: 'unknown',
        patientValue: '待确认（需核对试验官方状态）',
        requirement: '快照未含招募状态字段（需核实）',
        source: '试验状态'
      });
    } else if (/RECRUITING|NOT_YET_RECRUITING|ENROLLING_BY_INVITATION/.test(status) && !/COMPLETED|TERMINATED|WITHDRAWN|SUSPENDED/.test(status)) {
      evidence.push({
        label: '招募状态',
        status: 'match',
        patientValue: '当前有研究评估需求',
        requirement: '开放或即将招募（' + status + '）',
        source: '试验状态'
      });
    } else {
      evidence.push({
        label: '招募状态',
        status: 'mismatch',
        patientValue: '当前有研究评估需求',
        requirement: '非开放招募状态（' + status + '）',
        source: '试验状态'
      });
    }

    if (evidence[0].status === 'mismatch') {
      evidence.push({
        label: 'JAK2 分子分型状态',
        status: 'unknown',
        patientValue: genomicStatus || '待确认',
        requirement: '非 PV 专属试验，需人工核对是否要求特定分子标志物（需核）',
        source: '分子与病理记录 · 待确认'
      });
    } else if (!genomicStatus || /未测|待测|未记录/.test(genomicStatus)) {
      evidence.push({
        label: 'JAK2 分子分型状态',
        status: 'unknown',
        patientValue: '待确认（尚未登记已确认 JAK2 V617F / Exon 12 报告）',
        requirement: 'PV 临床研究常需明确的 JAK2 突变或骨髓病理记录（需核）',
        source: '分子与病理记录 · 待确认'
      });
    } else if (/已确认|JAK2|V617F|EXON\s*12|骨髓/i.test(genomicStatus + ' ' + geneSymbol)) {
      evidence.push({
        label: 'JAK2 分子分型状态',
        status: 'match',
        patientValue: genomicStatus,
        requirement: '已具备 JAK2 分子与骨髓记录（具体 VAF% 与入排以研究方案为准）',
        source: '分子与病理记录'
      });
    } else {
      evidence.push({
        label: 'JAK2 分子分型状态',
        status: 'mismatch',
        patientValue: genomicStatus,
        requirement: '需明确 JAK2 V617F / Exon 12 分子状态',
        source: '分子与病理记录'
      });
    }

    var sorted = evidence.slice().sort(function (a, b) {
      return statusRank(a.status) - statusRank(b.status);
    });

    var comparable = 0;
    var matched = 0;
    var unknownCount = 0;
    for (var i = 0; i < sorted.length; i++) {
      if (sorted[i].status !== 'unknown') comparable++;
      else unknownCount++;
      if (sorted[i].status === 'match') matched++;
    }

    var pct = comparable < 2 ? null : Math.round((matched / comparable) * 100);
    var tier = 'insufficient';
    var tierLabel = '待补充';
    if (pct !== null) {
      if (pct >= 75) { tier = 'high'; tierLabel = '字段都对得上'; }
      else if (pct >= 50) { tier = 'medium'; tierLabel = '部分对得上'; }
      else { tier = 'low'; tierLabel = '仅少量对得上'; }
    }

    return {
      pct: pct,
      matched: matched,
      comparable: comparable,
      unknownCount: unknownCount,
      totalCriteria: sorted.length,
      tier: tier,
      tierLabel: tierLabel,
      denomText: matched + ' / ' + comparable + ' 项对得上 · ' + unknownCount + ' 项待确认',
      disclaimer: '不是入组资格：仅按已登记字段粗筛，未核对完整入排标准，需问你的医生并核对官方登记原文。',
      evidence: sorted
    };
  }

  global.TrialMatch = { matchTrial: matchTrial };
  global.VERAPAL_TRIAL_MATCH = global.TrialMatch;
})(typeof window !== 'undefined' ? window : globalThis);
