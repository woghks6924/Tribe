// 운동 유형 테스트(/running/sport-type) — 문항과 16가지 유형.
// 네 가지 성향 축(a·b·c·d)을 각각 4문항으로 재고, 축마다 어느 쪽인지 모아 16유형 중 하나를 고른다.
// 축 이름과 유형은 화면 어디에도 글자 코드로 드러내지 않는다 — 동물과 유형 이름만 보여준다.

export type Axis = "a" | "b" | "c" | "d";

export type Question = {
  axis: Axis;
  text: string;
  // 보기 4개 — 앞에서부터 +2, +1, -1, -2점. 화면에서는 문항마다 순서를 뒤집어 보여주기도 한다.
  options: [string, string, string, string];
};

export const OPTION_WEIGHTS = [2, 1, -1, -2] as const;

export const QUESTIONS: Question[] = [
  {
    axis: "d",
    text: "운동하러 나갈 때",
    options: ["페이스, 세트까지 다 정해놓고 나간다", "대략적인 목표는 있다", "나가서 몸 상태 보고 정한다", "나갈지 말지도 그때 정한다"],
  },
  {
    axis: "a",
    text: "단체 운동 끝나고 뒤풀이",
    options: ["무조건 가야지, 뒤풀이가 본게임", "막상 가면 제일 잘 논다", "얼굴만 비추고 슬쩍 빠진다", "운동 끝났으면 집이지"],
  },
  {
    axis: "b",
    text: "새 운동을 배울 때",
    options: ["시키는 대로 정확히 따라 한다", "일단 따라 해보고 궁금한 건 나중에", "왜 이렇게 하는지 물어보면서 한다", "원리가 이해 안 되면 몸이 안 움직인다"],
  },
  {
    axis: "c",
    text: "친구가 대회를 망쳤다고 할 때",
    options: ["구간별로 원인을 분석해준다", "위로하고 나서 원인도 짚어준다", "일단 들어주고, 물어보면 조언한다", "같이 속상해하며 밥을 산다"],
  },
  {
    axis: "d",
    text: "운동 가방은",
    options: ["전날 밤 완료, 옷까지 꺼내둔다", "아침에 여유 있게 챙긴다", "나가기 직전에 후다닥", "가서 보면 꼭 하나가 없다"],
  },
  {
    axis: "a",
    text: "운동 중 옆 사람이 말을 걸면",
    options: ["이미 내가 먼저 떠들고 있다", "말 걸어주면 반갑다", "대답은 하는데 짧게 한다", "이어폰이 방패다"],
  },
  {
    axis: "b",
    text: "운동 끝나고 기억에 남는 건",
    options: ["구간 기록까지 다 외운다", "총 거리와 시간 정도", "숫자보다 그날 기분", "떠오른 생각과 풍경만 남는다"],
  },
  {
    axis: "c",
    text: "내 운동 영상을 본 친구에게 듣고 싶은 말",
    options: ["“여기랑 여기 고쳐” 구체적인 피드백", "“좋은데 이것만 고치자”", "“많이 늘었네” 먼저, 피드백은 살짝", "“멋있다” 그거면 된다"],
  },
  {
    axis: "d",
    text: "운동 중 계획보다 힘들 때",
    options: ["죽어도 채운다", "강도를 낮춰서라도 채운다", "적당히 줄인다", "오늘은 여기까지, 미련 없다"],
  },
  {
    axis: "a",
    text: "처음 간 운동 모임에서",
    options: ["끝날 때쯤 전원 이름을 안다", "옆자리 한두 명과는 친해진다", "누가 말 걸어주길 기다린다", "운동만 하고 조용히 온다"],
  },
  {
    axis: "b",
    text: "장비를 살 때",
    options: ["스펙과 후기 비교표를 만든다", "후기 몇 개 보고 산다", "예쁘면 일단 마음이 간다", "느낌 왔다, 바로 결제"],
  },
  {
    axis: "c",
    text: "운동을 계속하게 만드는 건",
    options: ["기록 갱신", "눈에 보이는 숫자와 몸의 변화", "하고 나면 좋은 기분", "같이 하는 사람들"],
  },
  {
    axis: "d",
    text: "대회나 이벤트 신청",
    options: ["접수 오픈 알람을 맞춰둔다", "일정 보고 미리 신청한다", "누가 가자고 하면 신청한다", "마감 직전이나 양도를 구한다"],
  },
  {
    axis: "a",
    text: "주말 운동을 고른다면",
    options: ["사람 많을수록 좋다, 정모", "친한 두세 명이랑", "한 명 정도는 괜찮다", "혼자가 최고"],
  },
  {
    axis: "b",
    text: "운동하는 동안 머릿속은",
    options: ["자세와 호흡만 체크한다", "대체로 집중, 가끔 딴생각", "딴생각하다 가끔 집중", "이미 다른 세계에 가 있다"],
  },
  {
    axis: "c",
    text: "같이 운동하던 사람이 뒤처지면",
    options: ["각자 페이스, 끝나고 보자", "조금 가다가 한 번 돌아본다", "속도를 늦춰서 같이 간다", "처음부터 옆에서 떠들며 간다"],
  },
];

export type StatKey = "power" | "stamina" | "steady" | "social" | "gear";

export const STAT_LABEL: Record<StatKey, string> = {
  power: "근력",
  stamina: "지구력",
  steady: "꾸준함",
  social: "사교성",
  gear: "장비빨",
};
export const STAT_ORDER: StatKey[] = ["power", "stamina", "steady", "social", "gear"];

export type SportType = {
  slug: string;
  animal: string;
  title: string;
  oneLine: string;
  about: string;
  sports: [string, string, string];
  go: string; // 운동 나가는 이유
  skip: string; // 안 나가는 핑계
  stats: Record<StatKey, number>;
  bg: string; // 캐릭터 그림의 배경색
  ink: "#151515" | "#ffffff"; // 배경 위 글자색
  best: string; // 찰떡 파트너 slug
  bestWhy: string;
  bestSport: string;
  surprise: string; // 의외로 잘 맞음
  surpriseWhy: string;
  clash: string; // 같이 하면 삐걱
  clashWhy: string;
};

const s = (power: number, stamina: number, steady: number, social: number, gear: number) => ({
  power,
  stamina,
  steady,
  social,
  gear,
});

export const TYPES: SportType[] = [
  {
    slug: "tiger",
    animal: "호랑이",
    title: "호루라기 든 PT 조교",
    oneLine: "계획표가 곧 법이다",
    about: "운동은 계획에서 시작해 기록으로 끝난다고 믿는다. 같이 운동하면 어느새 내 일정표까지 짜주고 있다.",
    sports: ["웨이트 트레이닝", "크로스핏", "부트캠프"],
    go: "오늘 안 하면 계획표에 구멍이 난다",
    skip: "핑계는 없다. 대신 휴식일도 계획에 있다",
    stats: s(80, 70, 95, 60, 50),
    bg: "#e8323c",
    ink: "#ffffff",
    best: "alpaca",
    bestWhy: "호랑이가 일정과 코스를 짜고, 알파카가 쉬어갈 풍경을 고른다",
    bestSport: "둘레길 트레킹, 등산",
    surprise: "penguin",
    surpriseWhy: "호랑이가 짜면 펭귄은 무조건 출석, 계획파끼리 편하다",
    clash: "cat",
    clashWhy: "“한 세트 더!” vs “내 호흡대로 할게”",
  },
  {
    slug: "penguin",
    animal: "펭귄",
    title: "새벽 수영 개근상",
    oneLine: "비가 와도 눈이 와도 그 시간 그 자리",
    about: "화려하진 않아도 빠지는 법이 없다. 같은 시간, 같은 루틴을 반복하는 데서 가장 큰 만족을 느낀다.",
    sports: ["수영", "조깅", "홈트 루틴"],
    go: "어제도 했으니까 오늘도 한다",
    skip: "루틴이 깨질까 봐 못 쉰다",
    stats: s(50, 80, 100, 30, 40),
    bg: "#ff6b1a",
    ink: "#151515",
    best: "parrot",
    bestWhy: "펭귄이 출석을 챙기고, 앵무새가 지루하지 않게 만든다",
    bestSport: "수영 강습, 정기 그룹 클래스",
    surprise: "tiger",
    surpriseWhy: "호랑이가 짜면 펭귄은 무조건 출석, 계획파끼리 편하다",
    clash: "fox",
    clashWhy: "매주 같은 루틴 vs 매주 다른 종목",
  },
  {
    slug: "lion",
    animal: "사자",
    title: "철인3종 사령관",
    oneLine: "목표는 크게, 준비는 역산으로",
    about: "큰 대회를 잡아놓고 거꾸로 훈련을 짠다. 혼자서도 잘하지만 사람들을 이끌 때 더 빛난다.",
    sports: ["트라이애슬론", "로드 사이클", "마라톤"],
    go: "대회까지 D-며칠인지 알고 있다",
    skip: "오늘은 전략적 휴식이라고 부른다",
    stats: s(75, 95, 80, 70, 85),
    bg: "#ffd21f",
    ink: "#151515",
    best: "cat",
    bestWhy: "사자의 추진력에 고양이가 완급을 넣어준다",
    bestSport: "한강 라이딩, 파트너 요가",
    surprise: "rhino",
    surpriseWhy: "승부욕 듀오, 서로가 최고의 라이벌",
    clash: "alpaca",
    clashWhy: "구간 기록 vs 여기서 사진 한 장만",
  },
  {
    slug: "owl",
    animal: "올빼미",
    title: "하이록스 전략가",
    oneLine: "힘은 아끼고 머리로 이긴다",
    about: "무작정 달리지 않는다. 구간별 전략과 페이스 배분을 끝내놓고 조용히 실행한다.",
    sports: ["하이록스", "인터벌 러닝", "로잉"],
    go: "이번 주 훈련 데이터가 비면 안 된다",
    skip: "회복도 훈련이라는 논문을 읽었다",
    stats: s(70, 85, 85, 25, 70),
    bg: "#6a3fe0",
    ink: "#ffffff",
    best: "otter",
    bestWhy: "올빼미가 작전을 짜고, 수달이 끝까지 분위기를 끌어올린다",
    bestSport: "하이록스 더블, 2인 팀 와드",
    surprise: "gecko",
    surpriseWhy: "말없이 각자 집중해도 어색하지 않다",
    clash: "parrot",
    clashWhy: "작전 설명 중인데 셀카봉이 올라온다",
  },
  {
    slug: "rhino",
    animal: "코뿔소",
    title: "크로스핏 불도저",
    oneLine: "일단 들고 본다",
    about: "생각보다 몸이 먼저 나간다. 무겁고 빠르고 힘든 것일수록 눈이 반짝인다.",
    sports: ["크로스핏", "역도", "스프린트"],
    go: "오늘은 왠지 기록이 나올 것 같다",
    skip: "어제 너무 달려서 팔이 안 올라간다",
    stats: s(100, 55, 50, 75, 45),
    bg: "#4ade1f",
    ink: "#151515",
    best: "rabbit",
    bestWhy: "코뿔소가 치고 나가면, 토끼가 오버페이스를 잡아준다",
    bestSport: "2인 릴레이 러닝, 보조 서주는 웨이트",
    surprise: "lion",
    surpriseWhy: "승부욕 듀오, 서로가 최고의 라이벌",
    clash: "deer",
    clashWhy: "시작부터 전력 질주 vs 조용히 혼자 가고 싶음",
  },
  {
    slug: "gecko",
    animal: "도마뱀붙이",
    title: "말없는 클라이밍 고수",
    oneLine: "설명은 없다, 보여줄 뿐",
    about: "말수는 적지만 몸은 정확하다. 혼자 문제를 풀어내는 순간을 가장 좋아한다.",
    sports: ["볼더링", "캘리스데닉스", "서핑"],
    go: "어제 못 푼 문제가 자꾸 생각난다",
    skip: "사람이 많다는 소식을 들었다",
    stats: s(85, 60, 65, 15, 60),
    bg: "#19b3b0",
    ink: "#151515",
    best: "flamingo",
    bestWhy: "플라밍고가 판을 깔고, 도마뱀붙이가 말없이 시범을 보인다",
    bestSport: "볼더링, 필라테스 듀엣",
    surprise: "owl",
    surpriseWhy: "말없이 각자 집중해도 어색하지 않다",
    clash: "retriever",
    clashWhy: "“괜찮아? 물 줄까? 힘들어?” vs “...”",
  },
  {
    slug: "fox",
    animal: "여우",
    title: "신종 운동 얼리어답터",
    oneLine: "그거 요즘 뜨는 건데, 나 벌써 해봤어",
    about: "새로운 종목이 나오면 누구보다 먼저 체험권을 끊는다. 깊이보다 넓이, 그래서 아는 운동이 제일 많다.",
    sports: ["피클볼", "롤러스케이트", "원데이 클래스"],
    go: "새로 생긴 스튜디오 오픈 이벤트가 있다",
    skip: "그 운동은 이미 질렸다",
    stats: s(55, 55, 25, 80, 95),
    bg: "#22d3d3",
    ink: "#151515",
    best: "deer",
    bestWhy: "여우가 새 종목을 물어오고, 사슴이 깊이 있게 파고든다",
    bestSport: "원데이 클래스 도장 깨기",
    surprise: "parrot",
    surpriseWhy: "새로운 걸 찾는 쪽과 그걸 인증하는 쪽",
    clash: "penguin",
    clashWhy: "매주 다른 종목 vs 매주 같은 루틴",
  },
  {
    slug: "sloth",
    animal: "나무늘보",
    title: "헬스 이론 박사",
    oneLine: "운동은 내일부터, 공부는 오늘까지",
    about: "운동 영상과 논문은 누구보다 많이 봤다. 이론은 완벽한데 헬스장 문턱이 유독 높다.",
    sports: ["스트레칭", "가벼운 웨이트", "산책"],
    go: "새로 산 장비를 써봐야 한다",
    skip: "아직 프로그램 설계가 덜 끝났다",
    stats: s(35, 25, 20, 30, 90),
    bg: "#2f9bf0",
    ink: "#151515",
    best: "retriever",
    bestWhy: "리트리버가 집 밖으로 끌어내고, 나무늘보가 자세를 교정해준다",
    bestSport: "헬스 파트너 운동, 가벼운 조깅",
    surprise: "cat",
    surpriseWhy: "서로 재촉하지 않아서 오래 간다",
    clash: "flamingo",
    clashWhy: "내일부터 하려던 사람 vs 출석 체크하는 반장",
  },
  {
    slug: "flamingo",
    animal: "플라밍고",
    title: "필라테스 반장",
    oneLine: "다들 왔지? 그럼 시작하자",
    about: "수업 분위기는 이 사람이 만든다. 출석을 챙기고 단톡방을 굴리며 모두가 빠지지 않게 돕는다.",
    sports: ["필라테스", "바레", "그룹 PT"],
    go: "내가 빠지면 반 분위기가 처진다",
    skip: "다들 못 온다고 해서 휴강했다",
    stats: s(55, 60, 85, 95, 65),
    bg: "#3fdcae",
    ink: "#151515",
    best: "gecko",
    bestWhy: "플라밍고가 판을 깔고, 도마뱀붙이가 말없이 시범을 보인다",
    bestSport: "볼더링, 필라테스 듀엣",
    surprise: "retriever",
    surpriseWhy: "챙김 듀오, 둘이 모이면 모임이 생긴다",
    clash: "sloth",
    clashWhy: "출석 체크하는 반장 vs 내일부터 하려던 사람",
  },
  {
    slug: "rabbit",
    animal: "토끼",
    title: "묵묵한 페이스메이커",
    oneLine: "내 기록보다 네 완주가 먼저",
    about: "앞에서 끌기보다 옆에서 맞춰준다. 일정한 페이스로 끝까지 가는 게 특기이고, 그래서 다들 옆에 두고 싶어 한다.",
    sports: ["장거리 러닝", "페이스런", "걷기"],
    go: "같이 뛰기로 한 사람이 기다린다",
    skip: "혼자 뛰는 날이라 조금 미뤘다",
    stats: s(45, 90, 95, 55, 35),
    bg: "#1f6fe0",
    ink: "#ffffff",
    best: "rhino",
    bestWhy: "코뿔소가 치고 나가면, 토끼가 오버페이스를 잡아준다",
    bestSport: "2인 릴레이 러닝, 보조 서주는 웨이트",
    surprise: "alpaca",
    surpriseWhy: "조용히 속도를 맞춰주는 사이",
    clash: "otter",
    clashWhy: "일정한 페이스 vs 뛰다 말고 맛집 검색",
  },
  {
    slug: "retriever",
    animal: "골든 리트리버",
    title: "다 챙기는 크루장",
    oneLine: "한 명도 안 빼고 같이 간다",
    about: "누가 처음 왔는지, 누가 요즘 안 나오는지 다 안다. 기록보다 사람이 남는 운동을 한다.",
    sports: ["러닝 크루", "그룹 사이클", "플로깅"],
    go: "오늘 처음 오는 사람이 있다",
    skip: "핑계 대신 모임을 하나 더 만든다",
    stats: s(55, 70, 75, 100, 50),
    bg: "#ff6b4a",
    ink: "#151515",
    best: "sloth",
    bestWhy: "리트리버가 집 밖으로 끌어내고, 나무늘보가 자세를 교정해준다",
    bestSport: "헬스 파트너 운동, 가벼운 조깅",
    surprise: "flamingo",
    surpriseWhy: "챙김 듀오, 둘이 모이면 모임이 생긴다",
    clash: "gecko",
    clashWhy: "“괜찮아? 물 줄까? 힘들어?” vs “...”",
  },
  {
    slug: "deer",
    animal: "사슴",
    title: "새벽 한강 독주러",
    oneLine: "아무도 없는 시간이 내 시간",
    about: "사람 없는 새벽 공기를 좋아한다. 뛰는 동안 생각이 정리되고, 그 조용함이 곧 보상이다.",
    sports: ["새벽 러닝", "트레일 러닝", "명상 걷기"],
    go: "생각 정리가 필요한 날이다",
    skip: "오늘은 한강에 사람이 많을 것 같다",
    stats: s(40, 90, 80, 10, 45),
    bg: "#2743b8",
    ink: "#ffffff",
    best: "fox",
    bestWhy: "여우가 새 종목을 물어오고, 사슴이 깊이 있게 파고든다",
    bestSport: "원데이 클래스 도장 깨기",
    surprise: "otter",
    surpriseWhy: "조용한 쪽과 수다쟁이, 의외로 깊은 대화가 된다",
    clash: "rhino",
    clashWhy: "조용히 혼자 가고 싶음 vs 시작부터 전력 질주",
  },
  {
    slug: "parrot",
    animal: "앵무새",
    title: "인증샷이 본운동",
    oneLine: "안 찍었으면 안 한 거다",
    about: "운동의 절반은 기록, 나머지 절반은 사진이다. 덕분에 같이 간 사람들 인생샷은 전부 이 사람 폰에 있다.",
    sports: ["댄스 피트니스", "스피닝", "신상 스튜디오 투어"],
    go: "오늘 운동복이 마음에 든다",
    skip: "조명이 별로인 날이다",
    stats: s(45, 40, 35, 95, 100),
    bg: "#f02fb0",
    ink: "#ffffff",
    best: "penguin",
    bestWhy: "펭귄이 출석을 챙기고, 앵무새가 지루하지 않게 만든다",
    bestSport: "수영 강습, 정기 그룹 클래스",
    surprise: "fox",
    surpriseWhy: "새로운 걸 찾는 쪽과 그걸 인증하는 쪽",
    clash: "owl",
    clashWhy: "셀카봉이 올라오는데 작전 설명이 시작된다",
  },
  {
    slug: "alpaca",
    animal: "알파카",
    title: "감성 등산러",
    oneLine: "정상보다 가는 길이 좋아서",
    about: "기록에는 관심이 없다. 풍경과 공기, 중간에 먹는 간식이 운동의 이유다.",
    sports: ["등산", "트레킹", "캠핑 하이킹"],
    go: "오늘 하늘이 예쁘다",
    skip: "미세먼지 수치를 확인했다",
    stats: s(35, 70, 45, 40, 70),
    bg: "#1f9a5a",
    ink: "#ffffff",
    best: "tiger",
    bestWhy: "호랑이가 일정과 코스를 짜고, 알파카가 쉬어갈 풍경을 고른다",
    bestSport: "둘레길 트레킹, 등산",
    surprise: "rabbit",
    surpriseWhy: "조용히 속도를 맞춰주는 사이",
    clash: "lion",
    clashWhy: "여기서 사진 한 장만 vs 구간 기록",
  },
  {
    slug: "otter",
    animal: "수달",
    title: "뒤풀이 완주 요정",
    oneLine: "운동은 거들 뿐, 본게임은 지금부터",
    about: "운동도 열심히 하지만 진짜 실력은 끝나고 나온다. 이 사람이 있으면 모임이 한 시간은 더 길어진다.",
    sports: ["러닝 크루", "풋살", "단체 클래스"],
    go: "끝나고 뭐 먹을지 이미 정했다",
    skip: "오늘 뒤풀이가 없다는 소식을 들었다",
    stats: s(50, 55, 30, 100, 55),
    bg: "#7a55ee",
    ink: "#ffffff",
    best: "owl",
    bestWhy: "올빼미가 작전을 짜고, 수달이 끝까지 분위기를 끌어올린다",
    bestSport: "하이록스 더블, 2인 팀 와드",
    surprise: "deer",
    surpriseWhy: "수다쟁이와 조용한 쪽, 의외로 깊은 대화가 된다",
    clash: "rabbit",
    clashWhy: "뛰다 말고 맛집 검색 vs 일정한 페이스",
  },
  {
    slug: "cat",
    animal: "고양이",
    title: "요가 매트 위 몽상가",
    oneLine: "내 호흡, 내 속도, 내 세계",
    about: "남과 비교하지 않고 자기 리듬으로 움직인다. 운동하는 시간이 곧 혼자 쉬는 시간이다.",
    sports: ["요가", "필라테스", "스트레칭"],
    go: "몸이 찌뿌둥하다고 말을 건다",
    skip: "오늘은 누워 있는 것도 수련이다",
    stats: s(30, 45, 50, 35, 40),
    bg: "#8a6bf0",
    ink: "#ffffff",
    best: "lion",
    bestWhy: "사자의 추진력에 고양이가 완급을 넣어준다",
    bestSport: "한강 라이딩, 파트너 요가",
    surprise: "sloth",
    surpriseWhy: "서로 재촉하지 않아서 오래 간다",
    clash: "tiger",
    clashWhy: "“내 호흡대로 할게” vs “한 세트 더!”",
  },
];

const BY_SLUG = new Map(TYPES.map((t) => [t.slug, t]));

export function typeBySlug(slug: string): SportType | undefined {
  return BY_SLUG.get(slug);
}

// 네 축의 방향(+쪽이면 1)을 a·b·c·d 순서로 이어 붙인 값 → 유형.
const BY_SIGNS: Record<string, string> = {
  "1111": "tiger",
  "0111": "penguin",
  "1011": "lion",
  "0011": "owl",
  "1110": "rhino",
  "0110": "gecko",
  "1010": "fox",
  "0010": "sloth",
  "1101": "flamingo",
  "0101": "rabbit",
  "1001": "retriever",
  "0001": "deer",
  "1100": "parrot",
  "0100": "alpaca",
  "1000": "otter",
  "0000": "cat",
};

// answers[i] = i번째 문항에서 고른 보기의 원래 순번(0~3).
export function scoreAnswers(answers: number[]): SportType {
  const sum: Record<Axis, number> = { a: 0, b: 0, c: 0, d: 0 };
  const first: Partial<Record<Axis, number>> = {};
  QUESTIONS.forEach((q, i) => {
    const w = OPTION_WEIGHTS[answers[i] ?? 0];
    sum[q.axis] += w;
    // 동점이면 그 축의 첫 문항 답으로 정한다.
    if (first[q.axis] === undefined) first[q.axis] = w;
  });
  const signs = (["a", "b", "c", "d"] as Axis[])
    .map((axis) => ((sum[axis] !== 0 ? sum[axis] : (first[axis] ?? 1)) > 0 ? "1" : "0"))
    .join("");
  return BY_SLUG.get(BY_SIGNS[signs])!;
}
