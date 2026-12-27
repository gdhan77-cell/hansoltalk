import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadHtml, extractScript } from './helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const html = loadHtml();

const TESTIDS = [
  'tab-practice', 'tab-drill', 'tab-warmup', 'tab-records', 'font-normal', 'font-large', 'font-xlarge',
  'poem-list', 'pd-badge', 'stage', 'tg-cuts', 'tg-marks', 'tg-pron', 'tg-tips', 'tips-card',
  'btn-open-manuscript', 'manuscript-modal', 'ms-title', 'ms-text', 'ms-save', 'ms-list', 'ms-close',
  'btn-timer', 'btn-timer-reset', 'timer-display', 'pace-select', 'btn-record', 'record-status', 'audio-playback',
  'btn-speak', 'tts-rate', 'btn-download-recording',
  'drill-areas', 'drill-detail', 'drill-examples', 'drill-start-quiz', 'quiz-box', 'quiz-question', 'quiz-choices',
  'quiz-feedback', 'quiz-next', 'quiz-progress', 'wrong-list', 'btn-retry-wrong', 'quiz-summary',
  'breath-circle', 'breath-phase', 'breath-count', 'btn-breath-start', 'btn-breath-stop', 'tongue-twisters', 'warmup-checklist',
  'stat-total-time', 'stat-poems', 'stat-quiz-rate', 'area-bars', 'records-list', 'checklist-recital',
  'btn-export-backup', 'btn-import-backup', 'backup-file', 'btn-reset-records',
];

test('기본 문서 구조', () => {
  assert.match(html, /^<!DOCTYPE html>/i, 'DOCTYPE');
  assert.match(html, /<html[^>]*\blang=["']ko["']/i, 'lang=ko');
  assert.match(html, /<meta[^>]*name=["']viewport["'][^>]*width=device-width/i, 'viewport');
  assert.match(html, /<title>[^<]*시낭송[^<]*<\/title>/, 'title');
  assert.match(html, /data-fontsize=["']normal["']/, 'html data-fontsize 기본값');
  assert.ok(html.includes('charset="utf-8"') || html.includes("charset='utf-8'") || /charset=utf-8/i.test(html), 'charset utf-8');
});

test('스크립트 블록은 hs-core 1개, hs-app 1개', () => {
  const cores = html.match(/<script[^>]*\bid=["']hs-core["']/g) || [];
  const apps = html.match(/<script[^>]*\bid=["']hs-app["']/g) || [];
  assert.equal(cores.length, 1, 'hs-core 개수');
  assert.equal(apps.length, 1, 'hs-app 개수');
  const all = html.match(/<script\b/g) || [];
  assert.equal(all.length, 2, `script 태그는 정확히 2개여야 함(현재 ${all.length})`);
  assert.ok(extractScript(html, 'hs-core').length > 20000, 'hs-core 분량이 너무 작음');
  assert.ok(extractScript(html, 'hs-app').length > 5000, 'hs-app 분량이 너무 작음');
});

test('hs-core는 DOM·브라우저 API를 참조하지 않는다', () => {
  const core = extractScript(html, 'hs-core');
  const banned = ['document', 'window', 'localStorage', 'sessionStorage', 'navigator', 'MediaRecorder', 'speechSynthesis', 'fetch(', 'XMLHttpRequest', 'requestAnimationFrame'];
  for (const b of banned) {
    assert.ok(!core.includes(b), `hs-core 안에 '${b}' 참조가 있음`);
  }
  assert.match(core, /globalThis\.HS\s*=/, 'globalThis.HS 노출');
});

test('동적 목록 항목의 data-testid가 코드에 있다', () => {
  for (const id of ['poem-card', 'drill-area', 'ms-load', 'ms-delete', 'ms-quick-card']) {
    assert.ok(html.includes(id), `동적 data-testid '${id}'가 코드에 없음`);
  }
});

test('필수 data-testid가 모두 있다', () => {
  const missing = TESTIDS.filter((id) => !new RegExp(`data-testid=["']${id}["']`).test(html));
  assert.deepEqual(missing, [], '누락 data-testid: ' + missing.join(', '));
});

test('브랜드 색·서체 토큰', () => {
  for (const c of ['#14110e', '#f5eddd', '#fbf6ea', '#b08d57', '#6d2b2d']) {
    assert.ok(html.toLowerCase().includes(c), `색 토큰 ${c} 없음`);
  }
  assert.ok(html.includes('Nanum Myeongjo') && html.includes('Noto Sans KR'), '서체');
  assert.match(html, /fonts\.googleapis\.com/, 'Google Fonts');
});

test('외부 리소스는 Google Fonts뿐', () => {
  const refs = [...html.matchAll(/<(?:script|link|img|audio|video|iframe|source)\b[^>]*\b(?:src|href)=["']([^"']+)["']/g)].map((m) => m[1]);
  const bad = refs.filter((u) => !/^(data:|#)/.test(u) && !/^https:\/\/fonts\.(googleapis|gstatic)\.com(\/|$)/.test(u));
  assert.deepEqual(bad, [], '허용되지 않은 외부 리소스: ' + bad.join(', '));
  assert.ok(!/<script[^>]*\bsrc=/i.test(html), '외부 스크립트 금지');
  assert.ok(!/https?:\/\/(?!fonts\.(googleapis|gstatic)\.com|www\.w3\.org|hansoltalk\.kr|ko\.wikisource\.org)/.test(html.replace(/<!--[\s\S]*?-->/g, '')), '허용 밖 외부 URL');
});

test('개인정보·키 금지 문자열이 없다', () => {
  const flat = html;
  const forbidden = ['시흥대로', '렉스빌', '08652', '8710-9935', 'gdhan7', 'gdhan77', '한경동', 'AIza', 'ghp_', 'pplx_', 'sk-', 'hanmail'];
  for (const f of forbidden) {
    assert.ok(!flat.includes(f), `금지 문자열 '${f}' 발견`);
  }
  assert.ok(!/(password|passwd|비밀번호)\s*[:=]/i.test(flat), '비밀번호 상수 없음');
});

test('위험한 실행 패턴이 없다', () => {
  assert.ok(!/\beval\s*\(/.test(html), 'eval 금지');
  assert.ok(!/document\.write\s*\(/.test(html), 'document.write 금지');
  assert.ok(!/new\s+Function\s*\(/.test(html), 'new Function 금지');
});

test('접근성·반응형 기본 요소', () => {
  assert.match(html, /prefers-reduced-motion\s*:\s*reduce/, 'reduced-motion');
  assert.match(html, /aria-pressed/, 'aria-pressed');
  assert.match(html, /role=["']dialog["']/, 'dialog role');
  assert.match(html, /aria-modal=["']true["']/, 'aria-modal');
  assert.match(html, /@media[^{]*max-width/, '모바일 미디어쿼리');
});

test('README에 개인정보·저장 안내가 있다', () => {
  const p = path.resolve(__dirname, '../README.md');
  assert.ok(fs.existsSync(p), 'README.md 없음');
  const md = fs.readFileSync(p, 'utf8');
  assert.match(md, /localStorage|로컬/, '저장 위치 안내');
  assert.match(md, /퍼블릭 도메인|사후 70년/, '저작권 안내');
  assert.ok(md.length > 300, 'README 분량');
});
