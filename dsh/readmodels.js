import { existsSync, readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openTrialSnapshotDb } from './store.js';
import { loadDemoData } from './demo.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function synthId(prefix, rowid) {
  return `${prefix}-${String(rowid).padStart(4, '0')}`;
}

export function ctcaeGrade(code, value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  if (code === 'hct' && value >= 45) return 'HCT ≥ 45%（超出目标红线，需评估放血/调药）';
  if (code === 'ferritin' && value < 30) return 'Ferritin < 30 ng/mL（放血期预期耗铁，禁盲目补铁）';
  if (code === 'plt' && value > 450) return 'PLT > 450 ×10⁹/L（关注血小板负荷）';
  if (code === 'plt' && value < 100) return 'PLT < 100 ×10⁹/L（关注血小板下降）';
  if (code === 'wbc' && value > 10) return 'WBC > 10 ×10⁹/L（关注白细胞负荷）';
  if (code === 'spleen_len' && value > 12) return '脾脏长径 > 12.0 cm（提示脾脏增大）';
  return null;
}

export function readSnapshotMeta(rootDir = ROOT) {
  const mf = join(rootDir, 'research', 'polycythemia-vera', 'manifest.json');
  if (!existsSync(mf)) return { snapshotDate: '未采集', recordCount: 0, relevant: 0, channels: [] };
  try {
    const j = JSON.parse(readFileSync(mf, 'utf8'));
    return {
      snapshotDate: j.snapshotDate || '未知',
      recordCount: j.recordCount || 0,
      relevant: j.relevantCount || 0,
      channels: j.channels || []
    };
  } catch {
    return { snapshotDate: '解析失败', recordCount: 0, relevant: 0, channels: [] };
  }
}

export function trialMatch(keyword = '', rootDir = ROOT) {
  const honestyNote = '快照记录仅代表历史登记字段，状态未核实、需人工核对官方登记原文，且快照会过期，不构成入组资格或医疗建议。';
  const db = openTrialSnapshotDb(rootDir);
  if (!db) {
    return { total: 0, items: [], keyword: String(keyword || ''), honestyNote };
  }
  try {
    const total = db.prepare('SELECT COUNT(*) AS n FROM trials').get().n;
    const kw = String(keyword || '').trim();
    const rows = kw
      ? db.prepare('SELECT record_id, source_id, title, study_type, sponsors, registry_numbers, dates, source_url, status_note, snapshot_date FROM trials WHERE title LIKE ? LIMIT 50').all(`%${kw}%`)
      : db.prepare('SELECT record_id, source_id, title, study_type, sponsors, registry_numbers, dates, source_url, status_note, snapshot_date FROM trials LIMIT 50').all();
    const items = rows.map((r) => ({
      trialKey: r.record_id,
      sourceId: r.source_id,
      title: r.title,
      studyType: r.study_type,
      sponsor: r.sponsors ? JSON.parse(r.sponsors) : null,
      registryNumbers: r.registry_numbers ? JSON.parse(r.registry_numbers) : [],
      dates: r.dates ? JSON.parse(r.dates) : null,
      sourceUrl: r.source_url,
      statusNote: r.status_note,
      snapshotDate: r.snapshot_date,
      fictional: false
    }));
    return { total, items, keyword: kw, honestyNote };
  } finally {
    db.close();
  }
}

export function readBootstrap(db, rootDir = ROOT) {
  const D = loadDemoData();
  const metricGroups = db.prepare('SELECT group_key AS key, title, sort_order AS "order", description AS desc FROM metric_groups ORDER BY sort_order').all();
  const metricDefs = db.prepare('SELECT code, title, unit, group_key AS "group", kind, ref_range AS refRange, ref_rule AS ctcae FROM metric_defs ORDER BY rowid').all();
  const subjects = db.prepare('SELECT profile_key, name, tag, meta_json, action_plan_json, is_demo, created_on FROM subjects ORDER BY rowid').all();

  const profiles = {};
  for (const s of subjects) {
    const pk = s.profile_key;
    const facts = db.prepare('SELECT fact_key, fact_value FROM profile_facts WHERE profile_key = ? ORDER BY rowid').all(pk);
    const meta = JSON.parse(s.meta_json || '{}');
    for (const f of facts) meta[f.fact_key] = f.fact_value;

    const workups = db.prepare('SELECT rowid, recorded_on AS date, pathway, gene_symbol AS gene, variant_hgvs AS variant, zygosity, acmg_note AS acmg, pathway AS category, gene_symbol AS title, variant_hgvs AS result, status_label AS status, source FROM genetics_panels WHERE profile_key = ? ORDER BY rowid DESC').all(pk)
      .map((r) => ({ ...r, id: synthId('workup', r.rowid) }));
    const labs = db.prepare('SELECT rowid, code, value, unit, measured_on AS date, org, method, ref_range AS refRange, source FROM lab_results WHERE profile_key = ? ORDER BY rowid').all(pk)
      .map((r) => ({ ...r, id: synthId('lab', r.rowid), ctcae: ctcaeGrade(r.code, r.value) }));
    const treatments = db.prepare('SELECT rowid, kind, start_on AS date, end_on AS endDate, title, category, detail, adverse_note AS adverseNote, status_label AS status, org FROM treatments WHERE profile_key = ? ORDER BY rowid').all(pk)
      .map((r) => ({ ...r, id: synthId('treatment', r.rowid) }));
    const questions = db.prepare('SELECT rowid, asked_on AS date, body AS text, status_label AS status, is_private FROM questions WHERE profile_key = ? ORDER BY rowid DESC').all(pk)
      .map((r) => ({ ...r, id: synthId('question', r.rowid), is_private: Boolean(r.is_private) }));
    const hospitals = db.prepare('SELECT rowid, name, role_label AS role, note FROM hospitals WHERE profile_key = ? ORDER BY rowid').all(pk)
      .map((r) => ({ ...r, id: synthId('hospital', r.rowid) }));
    const reports = db.prepare('SELECT rowid, title, reported_on AS date, report_type AS type, status_label AS status, source FROM reports WHERE profile_key = ? ORDER BY rowid DESC').all(pk)
      .map((r) => ({ ...r, id: synthId('report', r.rowid) }));
    const docs = db.prepare('SELECT rowid, title, file_path AS filePath, mime_type AS mimeType, created_on AS date FROM docs WHERE profile_key = ? ORDER BY rowid DESC').all(pk)
      .map((r) => ({ ...r, id: synthId('doc', r.rowid) }));
    const mind = db.prepare('SELECT rowid, kind, author_role AS role, recorded_on AS date, body AS text, impact, is_private FROM mind_entries WHERE profile_key = ? ORDER BY rowid DESC').all(pk)
      .map((r) => ({ ...r, id: synthId('mind', r.rowid), is_private: Boolean(r.is_private) }));
    const savedTrials = db.prepare('SELECT trial_key AS trialKey, saved_on AS savedOn, state_label AS state FROM saved_trials WHERE profile_key = ? ORDER BY rowid').all(pk);

    profiles[pk] = {
      profileKey: pk,
      name: s.name,
      tag: s.tag,
      is_demo: s.is_demo,
      createdOn: s.created_on,
      meta,
      actionPlan: JSON.parse(s.action_plan_json || '[]'),
      genetics: workups, workups,
      labs,
      treatments,
      questions,
      hospitals,
      reports,
      docs,
      mind,
      savedTrials
    };
  }

  return {
    metricGroups,
    metricDefs,
    profiles,
    fictionalTrials: D.FICTIONAL_TRIALS,
    snapshotMeta: readSnapshotMeta(rootDir)
  };
}
