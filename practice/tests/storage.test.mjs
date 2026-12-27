import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, MemStorage, plain } from './helpers.mjs';

const { HS } = loadCore();
const K = HS.KEYS;

test('저장소 키 이름', () => {
  assert.equal(K.manuscripts, 'hs_recite_manuscripts_v1');
  assert.equal(K.records, 'hs_recite_records_v1');
  assert.equal(K.settings, 'hs_recite_settings_v1');
  assert.equal(K.quiz, 'hs_recite_quiz_v1');
});

test('readStore: 값이 없으면 기본값, broken=false', () => {
  const st = new MemStorage();
  const r = HS.readStore(st, K.settings, { a: 1 });
  assert.deepEqual(plain(r), { value: { a: 1 }, broken: false });
});

test('readStore: 정상 JSON 파싱', () => {
  const st = new MemStorage({ [K.records]: JSON.stringify({ totalSeconds: 42 }) });
  const r = HS.readStore(st, K.records, { totalSeconds: 0 });
  assert.equal(r.broken, false);
  assert.equal(r.value.totalSeconds, 42);
});

test('readStore: 깨진 JSON → .broken에 원문 보관, 키 제거, 기본값 반환', () => {
  const raw = '{"totalSeconds": 12, oops';
  const st = new MemStorage({ [K.records]: raw });
  const fb = { totalSeconds: 0 };
  const r = HS.readStore(st, K.records, fb);
  assert.equal(r.broken, true);
  assert.deepEqual(plain(r.value), fb);
  assert.equal(st.getItem(K.records + '.broken'), raw);
  assert.equal(st.getItem(K.records), null);
});

test('readStore: 타입이 다르면(배열 자리에 객체) 손상으로 처리', () => {
  const st = new MemStorage({ [K.manuscripts]: '{"not":"array"}' });
  const r = HS.readStore(st, K.manuscripts, []);
  assert.equal(r.broken, true);
  assert.deepEqual(plain(r.value), []);
  assert.equal(st.getItem(K.manuscripts + '.broken'), '{"not":"array"}');
});

test('saveStore: 정상 저장과 실패 처리(throw 없음)', () => {
  const st = new MemStorage();
  assert.deepEqual(plain(HS.saveStore(st, K.settings, { fontsize: 'large' })), { ok: true });
  assert.deepEqual(JSON.parse(st.getItem(K.settings)), { fontsize: 'large' });
  const bad = { getItem() { return null; }, setItem() { throw new Error('QuotaExceededError'); }, removeItem() {} };
  let res;
  assert.doesNotThrow(() => { res = HS.saveStore(bad, K.settings, { x: 1 }); });
  assert.equal(res.ok, false);
});

test('addManuscript: 최대 20편, 21편째에는 가장 오래된 원고가 밀려난다(원본 불변)', () => {
  let list = [];
  for (let i = 0; i < 20; i++) {
    list = HS.addManuscript(list, { id: 'm' + i, title: '시 ' + i, body: '본문 ' + i + '\n둘째 줄', updatedAt: new Date(Date.UTC(2026, 0, 1 + i)).toISOString() }, 20);
  }
  assert.equal(list.length, 20);
  const before = JSON.stringify(list);
  const next = HS.addManuscript(list, { id: 'new', title: '새 시', body: '새 본문', updatedAt: '2026-12-27T00:00:00.000Z' }, 20);
  assert.equal(JSON.stringify(list), before, '원본 배열이 변하지 않아야 함');
  assert.equal(next.length, 20);
  assert.ok(!next.some((m) => m.id === 'm0'), '가장 오래된 m0이 정리되어야 함');
  assert.ok(next.some((m) => m.id === 'new'));
  assert.ok(next.some((m) => m.id === 'm1'));
  // 기본 max도 20
  let many = [];
  for (let i = 0; i < 25; i++) many = HS.addManuscript(many, { id: 'x' + i, title: 't', body: 'b', updatedAt: new Date(Date.UTC(2026, 0, 1 + i)).toISOString() });
  assert.equal(many.length, 20);
});

test('addManuscript: 제목이 비면 본문 첫 줄 앞 20자, 같은 id는 교체', () => {
  const r1 = HS.addManuscript([], { body: '\n\n첫 줄이 제목이 되는 아주 긴 문장입니다 정말로 길어요\n둘째 줄', title: '   ' });
  assert.equal(r1.length, 1);
  assert.equal(r1[0].title.length, 20);
  assert.ok(r1[0].title.startsWith('첫 줄이 제목이'));
  assert.ok(r1[0].id);
  const r2 = HS.addManuscript(r1, { id: r1[0].id, title: '고친 제목', body: '고친 본문', createdAt: r1[0].createdAt, updatedAt: '2026-12-27T01:00:00.000Z' });
  assert.equal(r2.length, 1);
  assert.equal(r2[0].title, '고친 제목');
  assert.equal(r2[0].createdAt, r1[0].createdAt);
});

test('escapeHtml: XSS 문자 이스케이프', () => {
  const out = HS.escapeHtml(`<script>alert("x&y'z")</script>`);
  assert.ok(!out.includes('<script'));
  assert.ok(!out.includes('>'));
  assert.equal(out, '&lt;script&gt;alert(&quot;x&amp;y&#39;z&quot;)&lt;/script&gt;');
  assert.equal(HS.escapeHtml(null), '');
});

test('exportBackup → importBackup 왕복', () => {
  const st = { manuscripts: [{ id: 'a', title: '시', body: '본문', createdAt: '2026-12-27T00:00:00.000Z', updatedAt: '2026-12-27T00:00:00.000Z' }], records: { totalSeconds: 120, poems: {}, quiz: { total: 5, correct: 4, areas: {}, wrong: ['batchim-1'], lastAt: null }, wrong: ['batchim-1'], practicedAt: [] }, settings: { fontsize: 'large', cuts: true } };
  const json = HS.exportBackup(st);
  const parsed = JSON.parse(json);
  assert.equal(parsed.app, 'hansol-recite');
  assert.equal(parsed.version, 1);
  assert.ok(parsed.exportedAt);
  assert.equal(parsed.data.manuscripts.length, 1);
  const res = HS.importBackup(json);
  assert.equal(res.ok, true, res.error || '');
  assert.equal(res.data.manuscripts.length, 1);
  assert.equal(res.data.manuscripts[0].body, '본문');
  assert.equal(res.data.records.totalSeconds, 120);
  assert.equal(res.data.settings.fontsize, 'large');
});

test('importBackup: 깨진 입력은 throw 없이 {ok:false} + 한국어 사유', () => {
  const bads = ['', 'not json', '{}', JSON.stringify({ app: 'other', version: 1, data: {} }), JSON.stringify({ app: 'hansol-recite', version: 2, data: {} }), JSON.stringify({ app: 'hansol-recite', version: 1, data: null }), JSON.stringify({ app: 'hansol-recite', version: 1, data: { manuscripts: 'x' } }), JSON.stringify({ app: 'hansol-recite', version: 1, data: { manuscripts: [{ title: 'no body' }] } }), JSON.stringify({ app: 'hansol-recite', version: 1, data: { manuscripts: [], records: 'x' } })];
  for (const b of bads) {
    let r;
    assert.doesNotThrow(() => { r = HS.importBackup(b); }, `throw: ${b.slice(0, 40)}`);
    assert.equal(r.ok, false, `ok여야 하지 않음: ${b.slice(0, 60)}`);
    assert.ok(typeof r.error === 'string' && r.error.length > 3, 'error 메시지');
  }
  assert.doesNotThrow(() => HS.importBackup(undefined));
  assert.doesNotThrow(() => HS.importBackup(null));
});

test('importBackup: 원고가 20편을 넘으면 최신 20편만 남기고 ok', () => {
  const mss = [];
  for (let i = 0; i < 25; i++) mss.push({ id: 'i' + i, title: 't' + i, body: 'b' + i, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: new Date(Date.UTC(2026, 0, 1 + i)).toISOString() });
  const r = HS.importBackup(JSON.stringify({ app: 'hansol-recite', version: 1, data: { manuscripts: mss, records: {}, settings: {} } }));
  assert.equal(r.ok, true);
  assert.equal(r.data.manuscripts.length, 20);
  assert.ok(r.data.manuscripts.some((m) => m.id === 'i24'));
  assert.ok(!r.data.manuscripts.some((m) => m.id === 'i0'));
});

test('defaultState 모양', () => {
  const d = HS.defaultState();
  assert.ok(Array.isArray(d.manuscripts));
  assert.equal(d.records.totalSeconds, 0);
  assert.ok(d.records.quiz && typeof d.records.quiz === 'object');
  assert.ok(d.records.recital && typeof d.records.recital === 'object');
  assert.ok(d.records.warmup && typeof d.records.warmup === 'object');
  assert.equal(d.settings.fontsize, 'normal');
});
