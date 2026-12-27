import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, plain } from './helpers.mjs';

const { HS } = loadCore();
const QUIZ = HS.QUIZ;
const AREA_IDS = ['batchim', 'yeoneum', 'bieumhwa', 'yueumhwa', 'gyeongeumhwa', 'gyeokeumhwa', 'gugeaeumhwa', 'jangum'];

test('영역 8개 — id·번호·이름', () => {
  assert.equal(QUIZ.length, 8);
  assert.deepEqual(plain(QUIZ.map((a) => a.id)), AREA_IDS);
  QUIZ.forEach((a, i) => {
    assert.equal(a.no, i + 1);
    assert.ok(a.name && a.name.length >= 3, `영역 ${a.id} 이름`);
    assert.ok(a.summary && a.summary.length >= 20, `영역 ${a.id} 설명`);
    assert.ok(Array.isArray(a.rules) && a.rules.length >= 2, `영역 ${a.id} 규칙 2개 이상`);
    a.rules.forEach((r) => { assert.ok(r.title && r.body && r.body.length >= 10, `${a.id} 규칙 형식`); });
    assert.ok(Array.isArray(a.examples) && a.examples.length >= 6, `영역 ${a.id} 예문 6개 이상`);
    a.examples.forEach((e) => { assert.ok(e.word && e.pron && e.note, `${a.id} 예문 형식`); });
  });
});

test('퀴즈 40문항 — 영역당 5문항, 형식·정답·해설 무결성', () => {
  let total = 0;
  const ids = new Set();
  for (const a of QUIZ) {
    assert.equal(a.questions.length, 5, `${a.id} 문항 수 ${a.questions.length}`);
    for (const q of a.questions) {
      total++;
      assert.ok(q.id && q.id.startsWith(a.id + '-'), `${q.id}: id 접두사`);
      assert.ok(!ids.has(q.id), `문항 id 중복 ${q.id}`);
      ids.add(q.id);
      assert.ok(q.q && q.q.length >= 6, `${q.id}: 문제`);
      assert.equal(Array.isArray(q.choices) && q.choices.length, 4, `${q.id}: 선택지 4개`);
      assert.equal(new Set(q.choices).size, 4, `${q.id}: 선택지 중복`);
      q.choices.forEach((c) => assert.ok(String(c).trim().length >= 1, `${q.id}: 빈 선택지`));
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3, `${q.id}: answer`);
      assert.ok(q.explain && q.explain.length >= 12, `${q.id}: 해설`);
    }
  }
  assert.equal(total, 40);
});

test('핵심 문항의 정답이 국립국어원 기준과 일치한다', () => {
  const ans = (qid) => { const f = HS.findQuestion(qid); assert.ok(f, qid); const q = f.question; return q.choices[q.answer]; };
  assert.equal(ans('batchim-1'), '흙');
  assert.equal(ans('batchim-2'), '[부억]');
  assert.equal(ans('batchim-3'), '[여덜]');
  assert.equal(ans('batchim-4'), '[밥꼬]');
  assert.equal(ans('batchim-5'), '[일꼬]');
  assert.equal(ans('yeoneum-1'), '[꼬치]');
  assert.equal(ans('yeoneum-2'), '[갑씨]');
  assert.equal(ans('yeoneum-3'), '[달글]');
  assert.equal(ans('yeoneum-4'), '[조아]');
  assert.equal(ans('bieumhwa-1'), '[궁물]');
  assert.equal(ans('bieumhwa-2'), '[꼰망울]');
  assert.equal(ans('bieumhwa-3'), '[동닙]');
  assert.equal(ans('yueumhwa-1'), '[실라]');
  assert.equal(ans('yueumhwa-2'), '[칼랄]');
  assert.equal(ans('yueumhwa-4'), '생산량');
  assert.equal(ans('gyeongeumhwa-1'), '[국쑤]');
  assert.equal(ans('gyeongeumhwa-2'), '[안꼬]');
  assert.equal(ans('gyeongeumhwa-3'), '[널께]');
  assert.equal(ans('gyeongeumhwa-4'), '[발쩐]');
  assert.equal(ans('gyeokeumhwa-1'), '[노코]');
  assert.equal(ans('gyeokeumhwa-2'), '[이팍]');
  assert.equal(ans('gyeokeumhwa-3'), '[추카]');
  assert.equal(ans('gyeokeumhwa-4'), '[괜찬타]');
  assert.equal(ans('gugeaeumhwa-1'), '[가치]');
  assert.equal(ans('gugeaeumhwa-2'), '[구지]');
  assert.equal(ans('gugeaeumhwa-3'), '[무치다]');
  assert.equal(ans('gugeaeumhwa-5'), '[고디어]');
  assert.equal(ans('jangum-1'), '내리는 눈[눈ː]이 길고, 눈[眼]은 짧다');
  assert.equal(ans('jangum-2'), '사ː과(謝過, 잘못을 빎)');
  assert.equal(ans('jangum-3'), '[김ː밥]과 [김ː빱] 둘 다 표준이다');
  assert.equal(ans('jangum-4'), '[효ː과]와 [효ː꽈] 둘 다 표준이다');
  assert.equal(ans('jangum-5'), '[넙쭈카다]');
});

test('장음 영역 예문은 국립국어원 확인 방향(벌ː=蜂)을 따른다', () => {
  const area = QUIZ.find((a) => a.id === 'jangum');
  const bee = area.examples.find((e) => e.word.includes('벌'));
  assert.ok(bee, '벌 예문');
  assert.ok(bee.word.includes('蜂'), '벌ː은 蜂(꿀벌)이어야 함');
  assert.ok(!/벌ː\s*\(?罰/.test(bee.word), '벌(罰)은 짧게');
});

test('quizRecord: 오답 추가 → 다시 맞히면 제거, 원본 불변', () => {
  const start = { total: 0, correct: 0, areas: {}, wrong: [], lastAt: null };
  const s1 = HS.quizRecord(start, 'batchim', 'batchim-1', 0); // 오답(정답 3)
  assert.equal(start.total, 0, '원본 불변');
  assert.equal(s1.total, 1);
  assert.equal(s1.correct, 0);
  assert.deepEqual(plain(s1.wrong), ['batchim-1']);
  assert.deepEqual(plain(s1.areas.batchim), { total: 1, correct: 0 });
  const s2 = HS.quizRecord(s1, 'batchim', 'batchim-1', 3); // 이번엔 정답
  assert.equal(s2.total, 2);
  assert.equal(s2.correct, 1);
  assert.deepEqual(plain(s2.wrong), [], '다시 맞히면 오답 목록에서 제거');
  assert.deepEqual(plain(s2.areas.batchim), { total: 2, correct: 1 });
  assert.deepEqual(plain(s1.wrong), ['batchim-1'], '이전 상태 불변');
});

test('quizRecord: 여러 오답 누적·중복 없음·오답 다시 풀기 목록', () => {
  let st = { total: 0, correct: 0, areas: {}, wrong: [], lastAt: null };
  st = HS.quizRecord(st, 'yeoneum', 'yeoneum-1', 0);
  st = HS.quizRecord(st, 'yeoneum', 'yeoneum-2', 0);
  st = HS.quizRecord(st, 'yeoneum', 'yeoneum-1', 0); // 같은 문항 또 오답
  assert.deepEqual(plain(HS.wrongQuestionIds(st)), ['yeoneum-1', 'yeoneum-2']);
  assert.equal(st.areas.yeoneum.total, 3);
  assert.equal(st.areas.yeoneum.correct, 0);
  assert.equal(HS.quizRate(st), 0);
  st = HS.quizRecord(st, 'yeoneum', 'yeoneum-2', 2); // 정답
  assert.deepEqual(plain(HS.wrongQuestionIds(st)), ['yeoneum-1']);
  assert.equal(HS.quizRate(st), 25);
});

test('findQuestion은 없는 id에 null', () => {
  assert.equal(HS.findQuestion('nope'), null);
  assert.equal(HS.findQuestion(undefined), null);
});
