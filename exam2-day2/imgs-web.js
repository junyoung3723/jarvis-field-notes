/* 공개 웹판(exam2-day2) 이미지 정의
   · 원본 카메라 스캔 45장(교과서·자습서·기출·손글씨 촬영본)은 이 사본에 포함하지 않는다.
   · 오직 인포그래픽만: 과목별 시각노트 10장(p01~p10, e01~e10) + BAZE 10모 강의노트 5장(t21,t24,t29,t32,t34)
   · imgs-a.js / imgs-b.js(data:image)는 웹판에서 로드하지 않는다. */
window.EXAM2WEB = true;

window.EXAM2IMG = Object.assign(window.EXAM2IMG || {}, {
  "t21": "img/top5/t21.jpg",
  "t24": "img/top5/t24.jpg",
  "t29": "img/top5/t29.jpg",
  "t32": "img/top5/t32.jpg",
  "t34": "img/top5/t34.jpg"
});

window.EXAM2INF = {
  groups: [
    {
      grp: "정치 · 시각 노트",
      items: [
        { src: "img/notes/p01.webp", cap: "정치 01 · 정치의 의미와 법의 이념" },
        { src: "img/notes/p02.webp", cap: "정치 02 · 법치주의 — 형식적 vs 실질적" },
        { src: "img/notes/p03.webp", cap: "정치 03 · 민주주의 원리와 정부 형태" },
        { src: "img/notes/p04.webp", cap: "정치 04 · 헌법의 기본 원리와 기본권" },
        { src: "img/notes/p05.webp", cap: "정치 05 · 기본권 제한과 과잉금지원칙" },
        { src: "img/notes/p06.webp", cap: "정치 06 · 국회의 권한과 정족수" },
        { src: "img/notes/p07.webp", cap: "정치 07 · 행정부 — 대통령의 지위와 권한" },
        { src: "img/notes/p08.webp", cap: "정치 08 · 사법부 — 법원과 헌법재판소" },
        { src: "img/notes/p09.webp", cap: "정치 09 · 선거 제도와 선거구제" },
        { src: "img/notes/p10.webp", cap: "정치 10 · 정치 참여 — 정당·이익집단·언론·지방자치" }
      ]
    },
    {
      grp: "영어Ⅱ · 시각 노트",
      items: [
        { src: "img/notes/e01.webp", cap: "영어Ⅱ 01 · 수일치 킬러 함정" },
        { src: "img/notes/e02.webp", cap: "영어Ⅱ 02 · despite vs although" },
        { src: "img/notes/e03.webp", cap: "영어Ⅱ 03 · 가정법 · should 생략 · 도치" },
        { src: "img/notes/e04.webp", cap: "영어Ⅱ 04 · with + 목적어 + 분사" },
        { src: "img/notes/e05.webp", cap: "영어Ⅱ 05 · 관계대명사 vs 관계부사" },
        { src: "img/notes/e06.webp", cap: "영어Ⅱ 06 · Lesson 3 — Life Is a Sum of Choices" },
        { src: "img/notes/e07.webp", cap: "영어Ⅱ 07 · Lesson 4 — Create a Greener Tomorrow" },
        { src: "img/notes/e08.webp", cap: "영어Ⅱ 08 · 고2 10월 모의고사 독해" },
        { src: "img/notes/e09.webp", cap: "영어Ⅱ 09 · 백일해 지문 · farther vs further" },
        { src: "img/notes/e10.webp", cap: "영어Ⅱ 10 · 콜로케이션 · 다의어 정리" }
      ]
    },
    {
      grp: "10모 영어 오답 Top5 · BAZE 강의노트 (GPT 선버스트 2K)",
      items: [
        { src: "img/top5/t29.jpg", cap: "29번 · 어법 — a quarter of whom" },
        { src: "img/top5/t21.jpg", cap: "21번 · 함축 의미 — a bird in the hand" },
        { src: "img/top5/t24.jpg", cap: "24번 · 제목 — Aristotle's Ethics" },
        { src: "img/top5/t32.jpg", cap: "32번 · 빈칸 — immune to popular pressure" },
        { src: "img/top5/t34.jpg", cap: "34번 · 빈칸 — interconnectedness" }
      ]
    },
    {
      grp: "법과사회 · 시각 노트 (옵션)",
      law: true,
      items: [
        { src: "img/notes/l01.webp", cap: "법과사회 01 · 형법의 두 기능과 죄형법정주의" },
        { src: "img/notes/l02.webp", cap: "법과사회 02 · 범죄 성립 3단계와 조각사유" },
        { src: "img/notes/l03.webp", cap: "법과사회 03 · 고의·과실·미수·공범" },
        { src: "img/notes/l04.webp", cap: "법과사회 04 · 형벌의 종류와 보안처분" },
        { src: "img/notes/l05.webp", cap: "법과사회 05 · 형사절차의 흐름" },
        { src: "img/notes/l06.webp", cap: "법과사회 06 · 기소유예 · 선고유예 · 집행유예" },
        { src: "img/notes/l07.webp", cap: "법과사회 07 · 공판 절차 · 항소·상고 · 구형" },
        { src: "img/notes/l08.webp", cap: "법과사회 08 · 국민참여재판 · 배상명령 · 형사보상" },
        { src: "img/notes/l09.webp", cap: "법과사회 09 · 청소년 근로 보호 기준" },
        { src: "img/notes/l10.webp", cap: "법과사회 10 · 근로시간과 최저임금" }
      ]
    }
  ]
};
/* 법과사회는 옵션 — 스위치를 켰을 때만 인포그래픽·검색·회차에 함께 나온다 */
window.EXAM2INF.visible = function (lawOn) {
  return window.EXAM2INF.groups.filter(function (g) { return !g.law || !!lawOn; });
};
window.EXAM2INF.countOf = function (lawOn) {
  return window.EXAM2INF.visible(lawOn).reduce(function (a, g) { return a + g.items.length; }, 0);
};
window.EXAM2INF.count = window.EXAM2INF.countOf(false);
