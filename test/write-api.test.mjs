import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { EventEmitter } from 'node:events';
import { Workbench, ENTRY_KINDS } from '../dsh/workbench.js';
import { readJsonBody } from '../dsh/server.js';

test('write-api: coexistence (2 demo + 1 user = 3), 8-kind write+readback, 2 privacy modes + export filter', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pv-write-'));
  const wb = new Workbench({ root: dir, tokenFile: join(dir, 'tok') });
  try {
    const created = wb.createProfile({ name: '王测试', tag: '自建随访', facts: { conditionNote: '真性红细胞增多症（待复核）' } });
    assert.equal(created.ok, true);
    assert.equal(created.is_demo, 0);

    const list = wb.listProfiles();
    assert.equal(list.length, 3);
    assert.equal(list.filter((p) => p.is_demo === 1).length, 2);
    assert.equal(list.filter((p) => p.is_demo === 0).length, 1);

    const pk = created.profileKey;
    assert.equal(ENTRY_KINDS.length, 8);
    wb.addEntry(pk, 'workup', { title: 'JAK2 V617F ddPCR 复核', result: 'VAF 38.2%', status: '已确认' });
    wb.addEntry(pk, 'lab', { code: 'hct', value: 44.2, date: '2026-11-25', org: '甲院' });
    wb.addEntry(pk, 'treatment', { title: '静脉放血 300 mL', date: '2026-11-25', detail: '放血后 HCT 稳定' });
    wb.addEntry(pk, 'question', { text: '放血期铁蛋白偏低是否无需补铁？' });
    wb.addEntry(pk, 'hospital', { name: '示例血液病中心', role: '主诊' });
    wb.addEntry(pk, 'report', { title: '骨髓活检报告', date: '2026-11-25' });
    wb.addEntry(pk, 'doc', { title: '血常规化验单', date: '2026-11-25' });
    const mRes = wb.addEntry(pk, 'mind', { kind: 'feel', role: '患者', text: '记录一条感受', is_private: false });

    const boot = wb.bootstrap();
    const u = boot.profiles[pk];
    assert.equal(u.workups.length, 1);
    assert.equal(u.labs.length, 1);
    assert.equal(u.labs[0].value, 44.2);
    assert.equal(u.treatments.length, 1);
    assert.equal(u.questions.length, 1);
    assert.equal(u.hospitals.length, 1);
    assert.equal(u.reports.length, 1);
    assert.equal(u.docs.length, 1);
    assert.equal(u.mind.length, 1);

    wb.setPrivacy(pk, 'mind', mRes.id, true);
    assert.equal(wb.exportProfile(pk).mind.length, 0);

    wb.setPrivacy(pk, 'mind', 'feel0', false);
    assert.equal(wb.exportProfile(pk).mind.length, 1);

    assert.throws(() => wb.addEntry('non-existent', 'lab', { code: 'hct', value: 42 }), /档案不存在/);
    assert.throws(() => wb.addEntry(pk, 'unknown-kind', {}), /不支持的记录类型/);
  } finally {
    wb.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('readJsonBody enforces size limit (413) and bad JSON (400)', async () => {
  const reqBig = new EventEmitter();
  const pBig = readJsonBody(reqBig, 100);
  reqBig.emit('data', Buffer.alloc(150, 'a'));
  reqBig.emit('end');
  await assert.rejects(pBig, (e) => e.statusCode === 413);

  const reqBad = new EventEmitter();
  const pBad = readJsonBody(reqBad, 100);
  reqBad.emit('data', Buffer.from('{bad-json'));
  reqBad.emit('end');
  await assert.rejects(pBad, (e) => e.statusCode === 400);
});
