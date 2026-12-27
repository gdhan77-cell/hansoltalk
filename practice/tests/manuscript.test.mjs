import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, plain } from './helpers.mjs';

const { HS } = loadCore();

test('textToStanzas: 빈 줄로 연 구분, 줄 앞뒤 공백 정리', () => {
  const st = HS.textToStanzas('  첫 줄  \n둘째 줄\n\n\n셋째 줄\n\n  마지막 줄 ');
  assert.deepEqual(plain(st), [['첫 줄', '둘째 줄'], ['셋째 줄'], ['마지막 줄']]);
});

test('textToStanzas: CRLF·빈 입력·공백만 입력', () => {
  assert.deepEqual(plain(HS.textToStanzas('가\r\n나\r\n\r\n다')), [['가', '나'], ['다']]);
  assert.deepEqual(plain(HS.textToStanzas('')), []);
  assert.deepEqual(plain(HS.textToStanzas('   \n\n  ')), []);
  assert.deepEqual(plain(HS.textToStanzas(null)), []);
});

test('textToStanzas: 1000자 이상 긴 원고 처리', () => {
  const line = '봄날의 햇살이 들판을 환하게 비추고 바람이 살랑살랑 불어옵니다';
  const body = Array.from({ length: 60 }, () => line).join('\n\n');
  const st = HS.textToStanzas(body);
  assert.equal(st.length, 60);
  assert.equal(st[0][0], line);
  assert.ok(body.length > 1000);
});

test('끊어읽기 기호 처리: stripMarks·countCuts', () => {
  assert.equal(HS.stripMarks('나 보기가 / 역겨워 // 가실 때에는'), '나 보기가 역겨워 가실 때에는');
  assert.equal(HS.stripMarks('눈ː 내리고 *아득하니*'), '눈 내리고 아득하니');
  assert.deepEqual(plain(HS.countCuts('나 보기가 / 역겨워 // 가실 / 때에는 ///')), { short: 2, long: 2 } /* '///'도 두 번 이상 이어진 기호로 셈 */);
  assert.deepEqual(plain(HS.countCuts('표시 없음')), { short: 0, long: 0 });
});

test('fmtTime·estimateSeconds·syllableCount', () => {
  assert.equal(HS.fmtTime(0), '0:00');
  assert.equal(HS.fmtTime(65), '1:05');
  assert.equal(HS.fmtTime(59.6), '1:00');
  assert.equal(HS.fmtTime(180), '3:00');
  assert.equal(HS.estimateSeconds('가나다라마바사아자차', 200), 3); // 10음절 / 200 * 60 = 3초
  assert.equal(HS.estimateSeconds('가'.repeat(220), 220), 60);
  assert.equal(HS.syllableCount('오늘 밤에도 별이 바람에 스치운다.'), 14);
});

test('poemById·getPoemLineCount', () => {
  const p = HS.poemById('jindallae');
  assert.equal(p.title, '진달래꽃');
  assert.equal(HS.getPoemLineCount(p), 12);
  assert.equal(HS.poemById('없는-id'), null);
});

test('내 원고 끊어읽기 저장본은 표시 기호를 뺀 본문으로 변환된다', () => {
  const body = '봄이 오면 / 꽃이 피네 // 산에\n\n아름 따다 / 가실 길에';
  const stanzas = HS.textToStanzas(body);
  const plain0 = stanzas.flat().map((l) => HS.stripMarks(l));
  assert.deepEqual(plain(plain0), ['봄이 오면 꽃이 피네 산에', '아름 따다 가실 길에']);
  // 자동 표준발음 변환
  assert.equal(HS.pronounce(plain0[0]), '보미 오면 꼬치 피네 사네');
  assert.equal(HS.pronounce(plain0[1]), '아름 따다 가실 기레');
});
