import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { Workbench } from '../dsh/workbench.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function loadTrialMatch() {
  const code = readFileSync(join(ROOT, 'prototypes', 'v0.2', 'trial-match.js'), 'utf8');
  const g = {};
  const fn = new Function('window', 'globalThis', code + '; return window.TrialMatch;');
  return fn(g, g);
}

test('trial-match pure function: 3 cases (relevant, irrelevant, <2 comparable)', () => {
  const TM = loadTrialMatch();
  const factsFull = {
    conditionNote: '真性红细胞增多症（PV）',
    genomicStatus: '已确认 JAK2 V617F 阳性',
    preferInterventional: true
  };

  const rel = TM.matchTrial(factsFull, {
    title: 'Phase III study of Ropeginterferon alfa-2b in Polycythemia Vera',
    studyType: 'Interventional'
  });
  assert.equal(rel.pct, 100);
  assert.equal(rel.comparable, 3);

  const irrel = TM.matchTrial(factsFull, {
    title: 'Observational registry for healthy volunteers',
    studyType: 'Observational'
  });
  assert.ok(irrel.pct !== null && irrel.pct <= 50);
  assert.equal(irrel.evidence[0].status, 'mismatch');

  const sparse = TM.matchTrial({ conditionNote: '真性红细胞增多症' }, { title: 'Polycythemia Vera Study', studyType: '' });
  assert.equal(sparse.pct, null);
  assert.equal(sparse.tier, 'insufficient');
});

test('Workbench.trialMatch returns full-table total === manifest.recordCount and honestyNote', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pv-trial-'));
  const wb = new Workbench({ root: dir, tokenFile: join(dir, 'tok') });
  try {
    const mf = JSON.parse(readFileSync(join(ROOT, 'research', 'polycythemia-vera', 'manifest.json'), 'utf8'));
    const res = wb.trialMatch('Polycythemia');
    assert.equal(res.total, mf.recordCount);
    assert.match(res.honestyNote, /未核实/);
    assert.match(res.honestyNote, /需人工核对/);
    assert.match(res.honestyNote, /快照会过期/);
  } finally {
    wb.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
