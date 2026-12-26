/* =========================================================================
   홈쉴드케어랩 웹앱 데이터 파일 (data.js)
   -------------------------------------------------------------------------
   새 시공사례·쇼츠·상담 설정은 이 파일만 고치면 됩니다. index.html 은 건드리지 않아도 돼요.
   - CONFIG.CONSULT_ENDPOINT : 비워 두면 '문자 앱으로 보내기 / 전화' 방식으로 동작합니다.
                               Formspree·Web3Forms·구글 시트(Apps Script) 주소를 넣으면 자동 서버 접수로 전환!
   - CASES  : 시공사례 (사진 공정별 목록)
   - SHORTS : 쇼츠 영상 (MP4 경로 + 포스터 이미지) · 네이버 블로그 클립 링크 카드 (poster + clipUrl)
   - MATERIALS : 내단열재 3종 비교
   자세한 추가 방법은 DEPLOY_GUIDE.md 를 보세요.
   ========================================================================= */

window.HS_DATA = {

  /* ───────────────────────── 상담·연락처 설정 ───────────────────────── */
  CONFIG: {
    // 자동 접수 서버 주소 (비어 있으면 문자/전화만).
    // 예) 'https://formspree.io/f/abcdwxyz'
    //     'https://api.web3forms.com/submit'  (아래 CONSULT_ACCESS_KEY 도 함께 입력)
    //     'https://script.google.com/macros/s/..../exec'  (구글 시트 Apps Script)
    CONSULT_ENDPOINT: '',

    // Web3Forms 를 쓸 때만 입력하는 access key (Formspree·구글시트는 비워 둠)
    CONSULT_ACCESS_KEY: '',

    // 사업자 정보
    BUSINESS_NAME: '홈쉴드케어랩',
    TEAM_LEADER: '이헌수 팀장',
    PHONE: '01088928582',            // 문자·전화 링크용 (숫자만)
    PHONE_DISPLAY: '010-8892-8582',  // 화면에 보이는 번호
    BLOG_URL: 'https://m.blog.naver.com/homeshieldcarelab'
  },

  /* ───────────────────────── 내단열재 3종 ───────────────────────── */
  MATERIALS: [
    {
      id: 'isopink',
      name: '아이소핑크 (압출법 보온판)',
      tag: '결로·곰팡이 강한 단열',
      img: 'assets/ref-isopink.jpg',
      bestFor: ['condensation', 'draft'],
      points: [
        '습기와 수분에 강해 결로·곰팡이 심한 외벽에 적합',
        '두께(50T~100T) 선택 폭이 넓어 외풍 차단 성능이 우수',
        '우레탄 폼 충진 + 목틀·석고보드 마감과 함께 정밀 시공'
      ]
    },
    {
      id: 'eboard',
      name: '이보드 (복합 단열재)',
      tag: '시공 기간 단축·깔끔 마감',
      img: 'assets/ref-eboard.jpg',
      bestFor: ['finish'],
      points: [
        '단열재 + 표면 마감판이 하나로 합쳐진 복합 자재',
        '별도 목틀·석고 공정이 줄어 시공 기간이 짧은 편',
        '거주 중 빠르게 마감해야 하는 공간에 효율적'
      ]
    },
    {
      id: 'occpp',
      name: 'OCC PP보드',
      tag: '내습·위생·곰팡이 방지',
      img: 'assets/ref-occppboard.jpg',
      bestFor: ['condensation', 'finish'],
      points: [
        '물을 흡수하지 않는 PP 소재 구조로 결로·곰팡이 환경에 강함',
        '내구성이 좋고 뒤틀림이 적어 관리가 쉬움',
        '베란다·창고·다용도실 등 습기 많은 공간에 추천'
      ]
    }
  ],

  /* ───────────────────────── 시공사례 ───────────────────────── */
  CASES: [
    {
      id: 'icheon-2026',
      blogPostId: '224531471697', // 네이버 블로그 글 번호 — 블로그 목록에서 이 글은 앱 상세로 안내합니다
      title: '[이천시 빌라] 안방·작은방 외벽 결로·곰팡이, OCC PP보드 33T 단열시공',
      region: '경기도 이천시 빌라',
      material: 'OCC PP보드 33T + 우레탄폼 충진',
      date: '2026.12.26',
      cover: 'assets/icheon-thumbnail.jpg',
      summary: '안방 외벽 2면과 작은방 외벽 1면의 곰팡이·결로를 해결하기 위해 오염된 벽지를 완전히 철거하고, OCC PP보드 33T 밀착 시공과 우레탄폼 틈새 충진으로 깔끔하게 마무리했습니다.',
      steps: [
        { img: 'assets/icheon-01.jpg', label: '안방 외벽 시공 전', text: '안방 외벽 벽지가 들뜨고 모서리에는 검은 곰팡이가 올라와 있었습니다.' },
        { img: 'assets/icheon-02.jpg', label: '오염된 벽지 상태', text: '벽지를 걷어내자 곰팡이 핀 벽면이 그대로 드러났습니다.' },
        { img: 'assets/icheon-03.jpg', label: '안방 벽지·마감재 철거', text: '오염된 기존 벽지와 주변 마감재를 꼼꼼히 걷어냈습니다.' },
        { img: 'assets/icheon-04.jpg', label: '안방 외벽 2면 면 정리', text: '바탕면을 깨끗하게 정리해 단열 보드가 밀착될 면을 만들었습니다.' },
        { img: 'assets/icheon-05.jpg', label: 'OCC PP보드 33T 밀착 시공', text: '안방 외벽 2면 치수에 맞춰 재단한 OCC PP보드 33T를 빈틈없이 시공했습니다.' },
        { img: 'assets/icheon-06.jpg', label: '이음매·모서리 우레탄폼 충진', text: '보드 세로 이음매와 모서리 틈새에 우레탄폼을 충진해 열교를 차단했습니다.' },
        { img: 'assets/icheon-07.jpg', label: '안방 외벽 완료', text: '틈새 없이 깔끔하게 마감된 안방 외벽입니다.' },
        { img: 'assets/icheon-08.jpg', label: '작은방 외벽 시공 전', text: '작은방 외벽도 벽지가 찢기고 오염된 상태였습니다.' },
        { img: 'assets/icheon-09.jpg', label: '작은방 외벽 단열시공', text: '작은방 외벽 1면에도 OCC PP보드 33T를 밀착 시공하고 우레탄폼으로 틈새를 막았습니다.' },
        { img: 'assets/icheon-10.jpg', label: '작은방 외벽 완료', text: '이음매 없이 반듯하고 균일한 단열 면이 완성됐습니다.' },
        { img: 'assets/icheon-11.jpg', label: '전체 시공 완료', text: '안방과 작은방 외벽 단열 시공을 깔끔하게 마무리했습니다.' }
      ]
    },
    {
      id: 'wangsimni-2026',
      blogPostId: '224525920349', // 네이버 블로그 글 번호 — 블로그 목록에서 이 글은 앱 상세로 안내합니다
      title: '[왕십리] 아파트 결로·곰팡이·단열시공 현장',
      region: '서울 성동구 왕십리',
      material: '아이소핑크 100T + 목틀 + 석고보드',
      date: '2026.12.22',
      cover: 'assets/wangsimni-thumbnail.jpg',
      summary: '기존 스티로폼 단열재의 빈틈으로 생긴 창가 결로와 곰팡이를 철거한 뒤, 아이소핑크 100T 취부와 우레탄 폼 충진, 목틀·석고 마감까지 깔끔하게 시공했습니다.',
      steps: [
        { img: 'assets/photo_01.jpg', label: '시공 전 및 바닥 보양', text: '창가 벽면 상태를 점검하고 오염 방지를 위해 바닥 보양 작업을 먼저 진행했습니다.' },
        { img: 'assets/photo_02.jpg', label: '가구·출입구 비닐 보양', text: '작업 중 먼지 유입을 막기 위해 주변 가구와 출입구까지 꼼꼼하게 비닐 보양했습니다.' },
        { img: 'assets/photo_03.jpg', label: '기존 스티로폼 빈틈 확인', text: '철거해 보니 기존 스티로폼 단열재 사이사이 틈새가 열려 냉기가 그대로 들어오는 상태였습니다.' },
        { img: 'assets/photo_04.jpg', label: '철거·바탕면 정리 및 자재 준비', text: '오염된 기존 자재를 철거하고 바탕면을 정리한 뒤 아이소핑크 100T 자재를 준비했습니다.' },
        { img: 'assets/photo_05.jpg', label: '아이소핑크 100T 취부 · 우레탄 폼 충진', text: '창가 라인에 맞춰 아이소핑크 100T를 밀착 시공하고, 미세한 틈은 우레탄 폼으로 빈틈없이 메웠습니다.' },
        { img: 'assets/photo_06.jpg', label: '틈새·단차 정밀 점검', text: '냉기가 새는 구간이 없도록 모서리와 배관·창틀 주변 틈새를 다시 한번 점검했습니다.' },
        { img: 'assets/photo_07.jpg', label: '목틀 작업 및 석고보드 부착', text: '단열층 위에 수직·수평을 맞춘 목틀을 세우고 석고보드를 견고하게 고정했습니다.' },
        { img: 'assets/photo_08.jpg', label: '창가 마감 완료', text: '도배 등 후속 마감이 바로 가능하도록 면이 매끄럽게 정리된 모습입니다.' },
        { img: 'assets/photo_09.jpg', label: '전체 현장 마무리', text: '주변 정리 정돈까지 마치고 깔끔하게 현장을 마무리했습니다.' }
      ]
    }
    /* ▼ 새 시공사례는 아래 형식으로 복사해서 추가하세요 ▼
    {
      id: 'bundang-2027-01',
      title: '[분당] 확장형 베란다 결로 단열시공',
      region: '성남시 분당구',
      material: '아이소핑크 100T + 우레탄 폼',
      date: '2027.01.15',
      cover: 'assets/case-bundang-cover.jpg',
      summary: '한 줄 요약...',
      steps: [
        { img: 'assets/case-bundang-01.jpg', label: '시공 전', text: '설명...' },
        { img: 'assets/case-bundang-02.jpg', label: '시공 후', text: '설명...' }
      ]
    }
    */
  ],

  /* ───────────────────────── 쇼츠 영상 · 네이버 클립 ───────────────────────── */
  SHORTS: [
    {
      id: 'short-icheon',
      badge: '시공 현장',
      title: '[이천시 빌라] 안방·작은방 곰팡이 결로, OCC PP보드 33T 단열시공 35초',
      desc: '벽지 뜯자마자 드러난 곰팡이부터 완전 철거, OCC PP보드 33T 밀착 시공, 우레탄폼 충진까지 35초로 정리했습니다. 댓글에 "외벽" 남기고 저장해 두세요.',
      video: 'assets/icheon-shorts.mp4',
      poster: 'assets/shorts-icheon-poster.jpg',
      durationLabel: '0:35',
      chapters: [
        { t: 0,     label: '곰팡이 벽지' },
        { t: 4.1,   label: '이천시 빌라 현장' },
        { t: 7.77,  label: '벽지 철거' },
        { t: 10.13, label: '바탕면 정리' },
        { t: 13.3,  label: 'OCC PP보드 33T' },
        { t: 16.94, label: '우레탄폼 충진' },
        { t: 21.2,  label: '안방 완성' },
        { t: 24.03, label: '작은방 시공' },
        { t: 27.59, label: '댓글·저장·문의' }
      ]
    },
    {
      id: 'short-wangsimni',
      badge: '시공 현장',
      title: '[왕십리] 결로·곰팡이 단열시공 전후 49초 요약',
      desc: '실제 현장 사진 9컷과 내레이션으로 보양부터 마감까지 시공 과정을 담았습니다.',
      video: 'assets/wangsimni-shorts.mp4',
      poster: 'assets/shorts-wangsimni-poster.jpg',
      durationLabel: '0:49',
      chapters: [
        { t: 0,    label: '시공 전' },
        { t: 4.4,  label: '보양 작업' },
        { t: 9.2,  label: '벽체 철거' },
        { t: 14.6, label: '바탕 정리' },
        { t: 19.6, label: '단열 시공' },
        { t: 25.9, label: '기밀 점검' },
        { t: 31.1, label: '목틀·석고' },
        { t: 37.6, label: '마감 완료' },
        { t: 40.7, label: '시공 완료' }
      ]
    },
    {
      id: 'short-materials',
      badge: '자재 비교',
      title: '아이소핑크 vs 이보드 vs OCC PP보드 1분 비교',
      desc: '우리 집 벽 상태에 맞는 내단열재를 고르는 기준을 54초로 정리했습니다.',
      video: 'assets/insulation-comparison-shorts.mp4',
      poster: 'assets/insulation-shorts-poster.jpg',
      durationLabel: '0:54',
      chapters: [
        { t: 0,    label: '한눈에 비교' },
        { t: 7.7,  label: '아이소핑크' },
        { t: 19.3, label: '이보드' },
        { t: 28.3, label: 'OCC PP보드' },
        { t: 37.5, label: '기밀 시공 핵심' },
        { t: 47.0, label: '무료 상담' }
      ]
    },
    /* ── 네이버 블로그 클립 (MP4 원본 대신 썸네일 + '네이버 클립에서 보기' 링크 카드) ── */
    {
      id: 'clip-gwanak',
      badge: '네이버 클립',
      title: '벽지 뒤에 이런 곰팡이가?! 아파트 베란다 확장방 단열공사 2일간의 변화!',
      desc: '관악구 아파트 베란다 확장방의 2일간 단열공사 기록. 철거와 곰팡이 제거부터 아이소핑크 50T·이보드·목틀·석고보드 마감까지 담았습니다.',
      poster: 'assets/clip_gwanak.jpg',
      durationLabel: '0:40',
      date: '2026.12.17',
      clipUrl: 'https://m.blog.naver.com/homeshieldcarelab/clip/17274204'
    },
    {
      id: 'clip-guri',
      badge: '네이버 클립',
      title: '곰팡이가 없어도 방이 춥다면? 구리시 아파트 133mm 이중 단열 시공!',
      desc: '곰팡이 흔적은 없지만 냉기가 스몄던 구리시 아파트. 아이소핑크 100T와 OCC PP보드 33T, 133mm 이중 단열 시공 현장입니다.',
      poster: 'assets/clip_guri.jpg',
      durationLabel: '0:40',
      date: '2026.12.11',
      clipUrl: 'https://m.blog.naver.com/homeshieldcarelab/clip/17173545'
    },
    {
      id: 'clip-suwon',
      badge: '네이버 클립',
      title: '수원 아파트 단열시공 — 매년 반복되는 작은방 결로·곰팡이, 아이소핑크 100T와 OCC PP보드로 해결',
      desc: '매년 겨울 반복되는 작은방 결로와 곰팡이를 아이소핑크 100T, OCC PP보드로 해결한 수원 아파트 단열시공 현장입니다.',
      poster: 'assets/clip_suwon.jpg',
      durationLabel: '0:32',
      date: '2026.12.07',
      clipUrl: 'https://m.blog.naver.com/homeshieldcarelab/clip/17107674'
    },
    {
      id: 'clip-bucheon',
      badge: '네이버 클립',
      title: '부천시 빌라 벽체 곰팡이 제거 및 OCC PP보드 33T 단열시공 현장',
      desc: '부천시 빌라의 벽체 곰팡이 제거와 OCC PP보드 33T 단열시공 과정을 담은 현장 영상입니다.',
      poster: 'assets/clip_bucheon.jpg',
      durationLabel: '0:23',
      date: '2026.12.05',
      clipUrl: 'https://m.blog.naver.com/homeshieldcarelab/clip/17083999'
    }
    /* ▼ 새 쇼츠(MP4)는 아래 형식으로 복사해서 추가하세요 ▼
    {
      id: 'short-gangnam-01',
      badge: '시공 현장',
      title: '[강남] 베란다 결로 시공 40초 요약',
      desc: '한 줄 설명',
      video: 'assets/gangnam-01.mp4',
      poster: 'assets/gangnam-01-poster.jpg',
      durationLabel: '0:40',
      chapters: [{ t: 0, label: '시공 전' }, { t: 12.5, label: '시공 후' }]
    }
    ▼ 네이버 클립 링크 카드 (MP4 없이 클립 페이지로 연결) ▼
    {
      id: 'clip-gangnam',
      badge: '네이버 클립',
      title: '클립 제목',
      desc: '한 줄 설명',
      poster: 'assets/clip_gangnam.jpg',
      durationLabel: '0:40',
      date: '2026.12.17',
      clipUrl: 'https://m.blog.naver.com/homeshieldcarelab/clip/클립번호'
    }
    */
  ]
};
