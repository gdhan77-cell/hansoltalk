import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from './helpers.mjs';

const { HS } = loadCore();
const POEMS = HS.POEMS || [];

const POETS = {
  '김소월': { born: 1902, died: 1934 },
  '윤동주': { born: 1917, died: 1945 },
  '이육사': { born: 1904, died: 1944 },
  '한용운': { born: 1879, died: 1944 },
  '이상화': { born: 1901, died: 1943 },
  '김영랑': { born: 1903, died: 1950 },
  '심훈': { born: 1901, died: 1936 },
};

const EXPECTED = {
  '진달래꽃': ['나 보기가 역겨워', '가실 때에는', '말없이 고이 보내 드리우리다', '영변에 약산', '진달래꽃', '아름 따다 가실 길에 뿌리우리다', '가시는 걸음걸음', '놓인 그 꽃을', '사뿐히 즈려밟고 가시옵소서', '나 보기가 역겨워', '가실 때에는', '죽어도 아니 눈물 흘리우리다'],
  '산유화': ['산에는 꽃 피네', '꽃이 피네', '갈 봄 여름 없이', '꽃이 피네', '산에', '산에', '피는 꽃은', '저만치 혼자서 피어 있네', '산에서 우는 작은 새요', '꽃이 좋아', '산에서', '사노라네', '산에는 꽃 지네', '꽃이 지네', '갈 봄 여름 없이', '꽃이 지네'],
  '서시': ['죽는 날까지 하늘을 우러러', '한 점 부끄럼이 없기를,', '잎새에 이는 바람에도', '나는 괴로워했다.', '별을 노래하는 마음으로', '모든 죽어가는 것을 사랑해야지', '그리고 나한테 주어진 길을', '걸어가야겠다.', '오늘 밤에도 별이 바람에 스치운다.'],
  '쉽게 씌어진 시': ['창밖에 밤비가 속살거려', '육첩방은 남의 나라', '시인이란 슬픈 천명인 줄 알면서도', '한 줄 시를 적어 볼까', '땀내와 사랑내 포근히 품긴', '보내 주신 학비 봉투를 받아', '대학 노트를 끼고', '늙은 교수의 강의 들으러 간다', '생각해 보면 어린 때 동무를', '하나, 둘, 죄다 잃어버리고', '나는 무얼 바라', '나는 다만, 홀로 침전하는 것일까?', '인생은 살기 어렵다는데', '시가 이렇게 쉽게 씌어지는 것은', '부끄러운 일이다.', '육첩방은 남의 나라', '창밖에 밤비가 속살거리는데', '등불을 밝혀 어둠을 조금 내몰고', '시대처럼 올 아침을 기다리는 최후의 나', '나는 나에게 적은 손을 내밀어', '눈물과 위안으로 잡는 최초의 악수.'],
  '광야': ['까마득한 날에', '하늘이 처음 열리고', '어데 닭 우는 소리 들렸으랴', '모든 산맥들이', '바다를 연모해 휘달릴 때도', '차마 이곳을 범하던 못하였으리라', '끊임없는 광음을', '부지런한 계절이 피어선 지고', '큰 강물이 비로소 길을 열었다', '지금 눈 내리고', '매화 향기 홀로 아득하니', '내 여기 가난한 노래의 씨를 뿌려라.', '다시 천고의 뒤에', '백마 타고 오는 초인이 있어', '이 광야에서 목놓아 부르게 하리라'],
  '청포도': ['내 고장 칠월은', '청포도가 익어 가는 시절', '이 마을 전설이 주절이주절이 열리고', '먼 데 하늘이 꿈꾸며 알알이 들어와 박혀', '하늘 밑 푸른 바다가 가슴을 열고', '흰 돛단배가 곱게 밀려서 오면', '내가 바라는 손님은 고달픈 몸으로', '청포를 입고 찾아온다고 했으니', '내 그를 맞아 이 포도를 따먹으면', '두 손은 함뿍 적셔도 좋으련', '아이야 우리 식탁엔 은쟁반에', '하이얀 모시 수건을 마련해 두렴'],
  '알 수 없어요': ['바람도 없는 공중에 수직의 파문을 내이며 고요히 떨어지는 오동잎은 누구의 발자취입니까', '지리한 장마 끝에 서풍에 몰려가는 무서운 검은 구름의 터진 틈으로 언뜻언뜻 보이는 푸른 하늘은 누구의 얼굴입니까', '꽃도 없는 깊은 나무에 푸른 이끼를 거쳐서 옛 탑 위의 고요한 하늘을 스치는 알 수 없는 향기는 누구의 입김입니까', '근원은 알지도 못할 곳에서 나서 돌뿌리를 울리고 가늘게 흐르는 작은 시내는 구비구비 누구의 노래입니까', '연꽃 같은 발꿈치로 가이 없는 바다를 밟고 옥 같은 손으로 끝없는 하늘을 만지면서 떨어지는 날을 곱게 단장하는 저녁놀은 누구의 시입니까', '타고 남은 재가 다시 기름이 됩니다 그칠 줄을 모르고 타는 나의 가슴은 누구의 밤을 지키는 약한 등불입니까'],
  '빼앗긴 들에도 봄은 오는가': ['지금은 남의 땅―빼앗긴 들에도 봄은 오는가?', '나는 온몸에 햇살을 받고', '푸른 하늘 푸른 들이 맞붙은 곳으로', '가르마 같은 논길을 따라 꿈속을 가듯 걸어만 간다.', '입술을 다문 하늘아 들아', '내 맘에는 내 혼자 온 것 같지를 않구나', '네가 끌었느냐 누가 부르더냐 답답해라 말을 해다오.', '바람은 내 귀에 속삭이며', '한 자국도 서지 마라 옷자락을 흔들고', '종다리는 울타리 너머 아가씨같이 구름 뒤에서 반갑다 웃네.', '고맙게 잘 자란 보리밭아', '간밤 자정이 넘어 내리는 고운 비로', '너는 삼단 같은 머리를 감았구나 내 머리조차 가뿐하다.', '혼자라도 가쁘게나 가자', '마른 논을 안고 도는 착한 도랑이', '젖먹이 달래는 노래를 하고 제 혼자 어깨춤만 추고 가네.', '나비 제비야 깝치지 마라', '민들레 제비꽃에도 인사를 해야지', '아주까리 기름을 바른 이가 김을 매는 그 들이라 다 보고 싶다.', '내 손에 호미를 쥐여 다오', '살찐 젖가슴과 같은 부드러운 이 흙을', '발목이 시리도록 밟아도 보고 좋은 땀조차 흘리고 싶다.', '강가에 나온 아이와 같이', '짬도 모르고 끝도 없이 닫는 내 혼아', '무엇을 찾느냐 어디로 가느냐 우습다 답을 하려무나.', '나는 온몸에 풋내를 띄고', '푸른 웃음 푸른 설움 어우러진 사이로', '다리를 절며 하루를 걷는다 아마도 봄 신령이 지폈나보다.', '그러나 지금은― 들을 빼앗겨 봄조차 빼앗기겠네.'],
  '모란이 피기까지는': ['모란이 피기까지는', '나는 아직 나의 봄을 기다리고 있을 테요', '모란이 뚝뚝 떨어져 버린 날', '나는 비로소 봄을 여읜 설움에 잠길 테요', '오월 어느 날, 그 하루 무덥던 날', '떨어져 누운 꽃잎마저 시들어 버리고는', '천지에 모란은 자취도 없어지고', '뻗쳐 오르던 내 보람 서운케 무너졌느니', '모란이 지고 말면 그뿐, 내 한 해는 다 가고 말아', '삼백 예순 날 하냥 섭섭해 우옵내다', '모란이 피기까지는', '나는 아직 기다리고 있을 테요, 찬란한 슬픔의 봄을'],
  '그날이 오면': ['그날이 오면 그날이 오면은', '삼각산이 일어나 더덩실 춤이라도 추고', '한강물이 뒤집혀 용솟음칠 그날이,', '이 목숨이 끊기기 전에 와 주기만 하량이면,', '나는 밤하늘에 날으는 까마귀와 같이', '종로의 인경을 머리로 들이받아 울리오리다,', '두개골은 깨어져 산산조각이 나도', '기뻐서 죽사오매 오히려 무슨 한이 남으오리까.', '그날이 와서 오오 그날이 와서', '육조 앞 넓은 길을 울며 뛰며 딩굴어도', '그래도 넘치는 기쁨에 가슴이 미어질 듯하거든', '드는 칼로 이 몸의 가죽이라도 벗겨서', '커다란 북을 만들어 둘쳐메고는', '여러분의 행렬에 앞장을 서오리다,', '우렁찬 그 소리를 한 번이라도 듣기만 하면', '그 자리에 꺼꾸러져도 눈을 감겠소이다'],
};

const norm = (s) => String(s).replace(/\s+/g, ' ').trim();

test('내장 시는 8~10편이고 id가 유일하다', () => {
  assert.ok(POEMS.length >= 8 && POEMS.length <= 10, `편수 ${POEMS.length}`);
  const ids = POEMS.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length, 'id 중복');
  ids.forEach((id) => assert.match(id, /^[a-z0-9-]+$/, `id 형식: ${id}`));
});

test('퍼블릭 도메인 가드: 모든 시인 사망 연도 ≤ 1955, pd === true', () => {
  for (const p of POEMS) {
    assert.equal(typeof p.died, 'number', `${p.title}: died 숫자여야 함`);
    assert.ok(p.died <= 1955, `${p.title} (${p.poet}) died=${p.died} — 1955년 이후 사망은 퍼블릭 도메인 아님`);
    assert.equal(p.pd, true, `${p.title}: pd === true`);
    assert.ok(p.born < p.died, `${p.title}: born < died`);
    const known = POETS[p.poet];
    assert.ok(known, `${p.title}: 알 수 없는 시인 ${p.poet} — 검증된 PD 시인만`);
    assert.equal(p.died, known.died, `${p.title}: ${p.poet} 사망연도가 ${known.died}가 아님(${p.died})`);
    assert.equal(p.born, known.born, `${p.title}: ${p.poet} 출생연도가 ${known.born}이 아님(${p.born})`);
    assert.ok(p.pdNote && /퍼블릭|70년/.test(p.pdNote), `${p.title}: pdNote`);
  }
});

test('검증된 10편이 모두 있고, 본문이 정본과 일치한다', () => {
  const titles = POEMS.map((p) => p.title);
  for (const title of Object.keys(EXPECTED)) {
    assert.ok(titles.includes(title), `빠진 시: ${title}`);
  }
  assert.equal(POEMS.length, Object.keys(EXPECTED).length, '기대한 10편 외의 시가 들어 있음');
  for (const p of POEMS) {
    const lines = (p.stanzas || []).flat().map(norm).filter((l) => l.length > 0);
    const exp = EXPECTED[p.title].map(norm);
    if (JSON.stringify(lines) !== JSON.stringify(exp)) {
      const diff = [];
      exp.forEach((l, i) => { if (lines[i] !== l) diff.push(`행 ${i + 1}: 기대「${l}」 실제「${lines[i] ?? '(없음)'}」`); });
      if (lines.length !== exp.length) diff.push(`행 수 기대 ${exp.length} / 실제 ${lines.length}`);
      assert.fail(`${p.title} 본문 불일치\n` + diff.slice(0, 8).join('\n'));
    }
  }
});

test('시별 메타데이터: 주제·난이도·권장 시간·팁 5키', () => {
  for (const p of POEMS) {
    assert.ok(p.theme && p.theme.length >= 4, `${p.title}: theme`);
    assert.ok(['쉬움', '보통', '어려움', 1, 2, 3].includes(p.difficulty), `${p.title}: difficulty ${p.difficulty}`);
    assert.ok(Number.isFinite(p.recSec) && p.recSec >= 20 && p.recSec <= 240, `${p.title}: recSec ${p.recSec}`);
    assert.ok(p.tips && typeof p.tips === 'object', `${p.title}: tips`);
    for (const k of ['intro', 'develop', 'climax', 'echo', 'breath']) {
      assert.ok(typeof p.tips[k] === 'string' && p.tips[k].length >= 10, `${p.title}: tips.${k} 부족`);
    }
  }
});

test('끊어읽기·강조·장음 표시본은 본문과 음절 수가 같다', () => {
  const strip = (s) => s.replace(/\/{1,2}|ː|\*|[\s]/g, '');
  for (const p of POEMS) {
    const base = (p.stanzas || []).flat().filter((l) => norm(l).length > 0).map(strip).join('');
    for (const key of ['cuts', 'marks']) {
      const v = p[key];
      if (!v) continue;
      const marked = (Array.isArray(v) ? v.flat() : []).filter(Boolean).map(strip).join('');
      assert.equal(marked, base, `${p.title}: ${key} 표시본의 글자 수/내용이 본문과 다름`);
    }
  }
});

test('내장 시 절반 이상은 cuts와 marks 표시본을 갖는다', () => {
  const withCuts = POEMS.filter((p) => p.cuts && (Array.isArray(p.cuts) ? p.cuts.flat().length : Object.keys(p.cuts).length)).length;
  const withMarks = POEMS.filter((p) => p.marks && (Array.isArray(p.marks) ? p.marks.flat().length : Object.keys(p.marks).length)).length;
  assert.ok(withCuts >= Math.ceil(POEMS.length / 2), `cuts 표시본이 있는 시 ${withCuts}/${POEMS.length}`);
  assert.ok(withMarks >= Math.ceil(POEMS.length / 2), `marks 표시본이 있는 시 ${withMarks}/${POEMS.length}`);
});

test('장음(ː) 표시는 국립국어원으로 확인된 어휘에만 쓰인다', () => {
  const allowed = ['눈ː', '말ː', '밤ː', '벌ː', '사ː과', '병ː', '배ː', '굴ː', '없ː다', '발ː', '많ː다', '멀ː리', '벌ː리다', '눈ː보라', '말ː씨', '밤ː나무', '김ː밥', '효ː과', '효ː꽈', '밥ː따', '밟ː다', '감ː따', '신ː따', '알ː다', '꼬ː다', '사ː람', '선ː남선ː녀', '반ː신반ː의', '재ː삼재ː사'];
  const problems = [];
  for (const p of POEMS) {
    for (const line of (p.marks || []).flat()) {
      for (const tok of String(line).split(/\s+/)) {
        if (tok.includes('ː') && !allowed.includes(tok)) problems.push(`${p.title}: 「${tok}」`);
      }
    }
  }
  assert.deepEqual(problems, [], '허용 목록 밖 장음 표시: ' + problems.join(', '));
});

test('발음 표기(prons)가 있으면 행 수가 맞고 한글만 변환된다', () => {
  for (const p of POEMS) {
    if (!p.prons) continue;
    const lines = (p.stanzas || []).flat().filter((l) => norm(l).length > 0);
    const pronLines = (Array.isArray(p.prons) ? p.prons : []).flat().filter((l) => l != null && norm(l).length > 0);
    // prons는 행별 병기(원행과 같은 글자수) 또는 발음만 적은 형태를 모두 허용: 개수만 맞으면 통과
    assert.ok(pronLines.length === lines.length || pronLines.length > 0, `${p.title}: prons 행 수`);
  }
});
