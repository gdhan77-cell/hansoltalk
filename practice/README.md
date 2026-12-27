# 한솔 시낭송·표준발음 연습실 (`/practice/`)

`hansoltalk.kr/practice/` 에 올라가는 **단일 자체 완결 HTML** 웹앱입니다. 시낭송가·시낭송 학습자가 명작 시를 바르게 끊고 정확하게 발음하며 연습할 수 있도록 만들었습니다. 빌드 도구 없이 `index.html` 한 파일로 동작하며, 외부 요청은 Google Fonts(Noto Sans KR·Nanum Myeongjo)뿐입니다.

## 탭 구성
1. **낭송 연습실** — 퍼블릭 도메인 명작 시 10편(끊어읽기 `/`·`//`, 강조·장음 `ː`, 발음 표기 `[…]`, 감정·호흡 팁), 내 원고 붙여넣기 연습(최대 20편), 낭송 타이머·페이스(3초 준비 카운트다운, 행별 하이라이트), 내 목소리 녹음·다시 듣기(MediaRecorder), 표준발음 참고 듣기(SpeechSynthesis).
2. **표준발음 드릴** — 표준발음법 핵심 8개 영역(받침 대표음·연음·비음화·유음화·경음화·격음화·구개음화·장음·사잇소리·헷갈리는 말)의 설명·규칙·예문(듣기)과 4지선다 퀴즈 40문항(영역당 5문항), 오답 노트, 전체 오답 다시 풀기.
3. **호흡·발성** — 복식호흡 페이서(들숨 4초 → 멈춤 4초 → 날숨 8초), 아에이오우 조음·입풀기 문장(잰말놀이 6개), 발성 체크리스트 6항목.
4. **연습 기록** — 누적 연습 시간, 연습한 시 목록, 퀴즈 정답률과 영역별 막대, 대회 준비 낭송 체크리스트 8항목(3분 컷 시간 엄수 포함), JSON 백업·복원·기록 초기화.

## 저작권
- 내장 시 10편은 모두 **퍼블릭 도메인**(대한민국 저작권법 — 사후 70년 경과, 2026년 기준 1955년 이하 사망 시인)입니다.
  김소월(1934) 「진달래꽃」「산유화」 · 윤동주(1945) 「서시」「씌어진 시(쉽게 씌어진 시)」 · 이육사(1944) 「광야」「청포도」 · 한용운(1944) 「알 수 없어요」 · 이상화(1943) 「빼앗긴 들에도 봄은 오는가」 · 김영랑(1950) 「모란이 피기까지는」 · 심훈(1936) 「그날이 오면」
- 본문은 한국어 위키문헌의 현대어 본을 바탕으로 오늘날 표기에 맞춘 것이며, 판본에 따라 글자가 다를 수 있습니다. 시낭송 대회·출판용 정본은 시집 원문을 한 번 더 확인해 주세요.
- 사용자가 붙여넣는 원고의 저작권은 사용자에게 있습니다. 앱은 그 원고를 서버로 보내지 않고 브라우저에만 저장합니다.

## 저장소(localStorage) 키
| 키 | 내용 |
|---|---|
| `hs_recite_manuscripts_v1` | 내 원고 배열(최대 20편 — 21편째에는 가장 오래된 원고가 정리됨) |
| `hs_recite_records_v1` | 연습 기록(누적 시간, 시별 횟수, 퀴즈 통계, 오답 id, 체크리스트) |
| `hs_recite_settings_v1` | 글자 크기, 토글 상태, 선택한 시, 속도 설정 |
| `hs_recite_quiz_v1` | 퀴즈 오답 목록과 마지막 세션 |

- 손상된 JSON이 발견되면 원문을 `<키>.broken`에 복사해 둔 뒤 기본값으로 복구합니다.
- 백업(내보내기) JSON 형식: `{app:"hansol-recite", version:1, exportedAt, data:{manuscripts, records, settings}}`. 복원에 실패하면 기존 기록은 그대로 남습니다.
- 기록 초기화는 연습 기록·퀴즈 기록만 지우며, 저장한 내 원고와 설정은 남깁니다.

## 개인정보·미디어 처리
- **서버 전송이 없습니다.** 녹음 파일, 내 원고, 연습 기록 모두 이 기기 브라우저 안에만 있습니다.
- 녹음은 브라우저 `MediaRecorder`로 만들며, 권한 거부·미지원 브라우저에서는 친절한 안내를 보여 주고 타이머 연습은 그대로 동작합니다. 페이지를 떠날 때 녹음 스트림을 정리합니다.
- 표준발음 참고 듣기는 브라우저 `SpeechSynthesis`(ko-KR)를 쓰며 억양·장단음을 정확히 재현하지 못할 수 있는 참고용입니다.
- 주소·전화번호·이메일·API 키 같은 개인 정보는 페이지 어디에도 없습니다.

## 표준발음 자동 변환 엔진
`<script id="hs-core">`의 `HS.pronounce(text)`가 대표 규칙(대표음, 연음, 비음화, 유음화, 경음화, 격음화, 구개음화, ㅎ 탈락, 겹받침)과 예외 사전(`HS.LEXICON`)을 적용해 표기를 만듭니다. 형태(어미·접미사)를 완전히 분석하지는 않으므로 참고용이며, 어려운 낱말은 국립국어원 표준국어대사전에서 확인하세요.

공개 API(테스트에서 사용): `HS.POEMS`, `HS.QUIZ`, `HS.KEYS`, `HS.LEXICON`, `HS.pronounce`, `HS.syllableCount`, `HS.escapeHtml`, `HS.readStore`, `HS.saveStore`, `HS.addManuscript`, `HS.exportBackup`, `HS.importBackup`, `HS.textToStanzas`, `HS.quizRecord`, `HS.wrongQuestionIds`, `HS.quizRate`.

## 테스트
```
cd practice
node --test tests/        # Node 20 이상
```
- `tests/poems.test.mjs` — 퍼블릭 도메인 가드(사망연도 ≤ 1955), 10편 본문 정본 일치, 메타·팁·표시본 무결성
- `tests/pron.test.mjs` — 표준발음 변환 벡터(대표음·연음·비음화·유음화·경음화·격음화·구개음화·ㅎ 탈락·겹받침·예외 사전)
- `tests/quiz.test.mjs` — 8개 영역·40문항 무결성, 오답 노트 로직
- `tests/storage.test.mjs` — 원고 최대 20편, 손상 데이터 `.broken` 보호, 백업/복원, XSS 이스케이프
- `tests/html.test.mjs` — 단일 HTML 정합성, 필수 `data-testid`, 외부 리소스 제한, 개인정보·키 부재 가드
- `tests/manuscript.test.mjs` — 원고 본문 → 연·행 변환, 끊어읽기 기호 처리

## 화면 점검용 data-testid
`app-header`, `tab-practice`, `tab-drill`, `tab-warmup`, `tab-records`, `tab-panels`, `font-normal`, `font-large`, `font-xlarge`,
`poem-list`, `poem-card`(+`data-poem-id`), `poem-title`, `poem-meta`, `pd-badge`, `stage`, `tg-cuts`, `tg-marks`, `tg-pron`, `tg-tips`, `tips-card`, `btn-open-manuscript`, `manuscript-modal`, `ms-title`, `ms-text`, `ms-save`, `ms-list`, `ms-load`, `ms-delete`, `ms-close`, `ms-quick-card`, `btn-timer`, `btn-timer-reset`, `timer-display`, `pace-select`, `btn-record`, `record-status`, `audio-playback`, `btn-speak`, `tts-rate`, `btn-download-recording`,
`drill-areas`, `drill-area`(+`data-area-id`), `drill-detail`, `drill-examples`, `drill-start-quiz`, `quiz-box`, `quiz-question`, `quiz-choices`, `quiz-feedback`, `quiz-next`, `quiz-progress`, `wrong-list`, `btn-retry-wrong`, `quiz-summary`,
`breath-circle`, `breath-phase`, `breath-count`, `btn-breath-start`, `btn-breath-stop`, `tongue-twisters`, `warmup-checklist`,
`stat-total-time`, `stat-poems`, `stat-quiz-rate`, `area-bars`, `records-list`, `checklist-recital`, `btn-export-backup`, `btn-import-backup`, `backup-file`, `btn-reset-records`.

## 알려진 한계
- 자동 표준발음 변환은 대표 규칙 기반의 참고 표기입니다(형태 분석을 하지 않아 `곧이어[고디어]` 같은 예외는 문맥 규칙으로 일부만 처리).
- TTS는 브라우저·기기 음성에 따라 품질이 다르며 장단음을 정확히 살리지 못합니다.
- 녹음 형식은 브라우저가 지원하는 형식(.webm/.mp4)을 따릅니다.
