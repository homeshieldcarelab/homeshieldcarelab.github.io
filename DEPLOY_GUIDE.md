# 홈쉴드케어랩 웹앱 — 배포·운영 안내서 (초보자용)

이 폴더(`homeshield-webapp`)는 **일반 고객이 링크 하나로 접속하는 외부 배포용 웹앱(PWA)** 입니다.
별도 서버·프로그램 설치 없이, 무료 정적 호스팅에 이 폴더를 올리면 바로 HTTPS 주소가 생깁니다.

```
homeshield-webapp/
├── index.html              ← 웹앱 화면 (홈 · 시공사례 · 쇼츠 · 상담신청)
├── data.js                 ← ★ 시공사례·쇼츠·상담 설정을 고치는 파일
├── blog-posts.js           ← 네이버 블로그 최신 글 (RSS 자동 생성 파일 · 직접 수정 X)
├── manifest.json           ← PWA 앱 정보 (이름·아이콘·색상)
├── sw.js                   ← 오프라인 캐시 (앱 껍데기만 캐시, MP4는 제외)
├── scripts/
│   └── sync_blog_rss.py    ← 네이버 블로그 RSS → blog-posts.js 자동 생성 스크립트
├── .github/
│   └── workflows/
│       └── sync-blog.yml   ← GitHub Actions: 매일 오전 9시(KST) 블로그 글 자동 동기화
├── assets/
│   ├── wangsimni-shorts.mp4            ← 쇼츠 1 (왕십리 현장, 0:49)
│   ├── insulation-comparison-shorts.mp4 ← 쇼츠 2 (자재 비교, 0:54)
│   ├── photo_01~09.jpg                 ← 왕십리 시공사례 사진 9장
│   ├── ref-isopink / ref-eboard / ref-occppboard.jpg ← 단열재 3종 참고 이미지
│   ├── shorts-wangsimni-poster.jpg / insulation-shorts-poster.jpg ← 쇼츠 포스터
│   ├── wangsimni-thumbnail.jpg / insulation-comparison-card.jpg  ← 대표 이미지
│   ├── og-image.jpg                    ← 카카오톡·스레드 공유 미리보기 (1200×630)
│   ├── icon-192.png / icon-512.png / apple-touch-icon.png ← 홈 화면 아이콘
└── DEPLOY_GUIDE.md         ← 이 파일
```

> **기본 동작 (아무 설정 안 해도 바로 됨)**
> - 쇼츠 탭: 실제 MP4 영상 재생 (재생하면 다른 영상은 자동 일시정지)
> - 상담신청 탭: 신청서 작성 → **문자 앱에 내용이 자동으로 채워진 채로 열림** → 전송 버튼만 누르기 + 내용 복사 + 전화 연결
> - 접수 기록은 고객 **기기 브라우저(localStorage)** 에만 저장됩니다.
> - `data.js` 의 `CONSULT_ENDPOINT` 에 주소를 넣으면 **자동 서버 접수(Formspree·Web3Forms·구글시트)** 로 바로 전환됩니다.

---

## 1. 5분 만에 무료 HTTPS 배포하기

아래 3가지 중 **하나만** 골라 하면 됩니다. 셋 다 무료 + 자동 HTTPS(주소가 `https://...`) 입니다.
(공통 주의: **`homeshield-webapp` 폴더 자체가 아니라, 폴더를 열고 그 안의 내용물을 올려야** 합니다.)

### 방법 A. Netlify Drop — 가장 쉬움 (드래그 & 드롭, 가입도 선택)

1. 브라우저에서 **https://app.netlify.com/drop** 에 접속합니다.
2. 바탕화면의 **`homeshield-webapp` 폴더를 통째로** 페이지 가운데 회색 영역에 끌어다 놓습니다.
3. 10~30초 뒤 `https://<무작위-이름>.netlify.app` 주소가 생깁니다. → 이 주소가 고객에게 보낼 링크입니다.
4. (선택) 로그인 없이 하면 24시간 뒤 사이트가 사라질 수 있습니다. **GitHub / Google 계정으로 로그인**하고 다시 끌어다 놓으세요. (무료 계정이면 계속 유지됩니다)
5. 주소 바꾸기: 사이트 이름을 누르면 변경할 수 있습니다. 예) `homeshieldcarelab` → `https://homeshieldcarelab.netlify.app`
6. **나중에 파일을 고쳤을 때**: Netlify 사이트 화면 → **Deploys** 탭 → 아래 구역에 수정한 `homeshield-webapp` 폴더를 다시 끌어다 놓으면 1분 안에 반영됩니다.

### 방법 B. Cloudflare Pages — 무료·빠름·무제한 대역폭

1. **https://dash.cloudflare.com** 에서 무료 회원가입 후 로그인합니다.
2. 왼쪽 메뉴 **Workers & Pages** → **Create** → **Pages** → **Direct Upload(직접 업로드)** 선택.
3. 프로젝트 이름을 `homeshield-webapp` 처럼 입력합니다.
4. **`homeshield-webapp` 폴더를 통째로** 업로드(드래그)하고 **Deploy** 를 누릅니다.
5. `https://<프로젝트명>.pages.dev` 주소가 생깁니다.
6. **수정할 때**: 해당 프로젝트 → **Create deployment** → 폴더를 다시 업로드.

### 방법 C. GitHub Pages — 블로그 글 자동 동기화까지 쓰려면 이 방법!

> GitHub Actions로 하루 1회 블로그 최신 글을 자동으로 불러오려면 GitHub 저장소에 올려야 합니다.
> (`homeshield-webapp` 폴더 **안의 내용물**을 저장소의 **루트(root)** 에 올려야 합니다. 그래야 `.github/workflows/sync-blog.yml` 이 동작합니다.)

#### C-1. 저장소 만들기
1. **https://github.com** 무료 가입 → 로그인.
2. 오른쪽 위 **+** → **New repository**.
3. Repository name: `homeshield-webapp` (영문 소문자·하이픈 권장)
4. 공개 범위: **Public** 선택 (무료 GitHub Pages는 Public만 가능)
5. **Create repository** 클릭.

#### C-2. 파일 올리기 — 가장 쉬운 방법 (GitHub 웹 화면)
1. 새 저장소 화면의 **uploading an existing file** 링크를 클릭합니다.
2. 컴퓨터에서 `homeshield-webapp` 폴더를 열고, **안에 있는 파일·폴더 전체를 선택해서** 드래그합니다.
   (`index.html`, `data.js`, `blog-posts.js`, `manifest.json`, `sw.js`, `assets`, `scripts`, `DEPLOY_GUIDE.md` …)
   - 맨 아래 **Commit changes** 클릭.
3. **`.github` 폴더는 웹 업로드에 빠지는 경우가 있습니다.** 아래 C-3 방법으로 따로 추가하세요.
   (GitHub Desktop 프로그램을 쓰면 숨김 폴더까지 한 번에 올라가서 더 쉬워요: https://desktop.github.com )

#### C-3. 자동 동기화 워크플로 파일 추가하기 (웹에서 1분)
1. 저장소 화면에서 **Add file** → **Create new file** 클릭.
2. 파일 이름 칸에 아래를 그대로 입력합니다. (경로가 포함되어 있어요)
   ```
   .github/workflows/sync-blog.yml
   ```
3. 내용 칸에 이 패키지의 `.github/workflows/sync-blog.yml` 파일 내용을 통째로 붙여넣고
   맨 아래 **Commit changes** 클릭.

#### C-4. GitHub Pages 켜기
1. 저장소 → 상단 **Settings** → 왼쪽 **Pages**.
2. **Build and deployment** → Source: **Deploy from a branch**.
3. **Branch**: `main` / 폴더: **`/ (root)`** 선택 → **Save**.
4. 1~2분 뒤 페이지를 새로고침하면 맨 위에 주소가 나옵니다:
   `https://<아이디>.github.io/homeshield-webapp/`
   - 1분 뒤에도 404면 잠시 더 기다렸다가 새로고침하세요.

#### C-5. 자동 동기화(Actions)에 쓰기 권한 주기 — 꼭 필요!
1. 저장소 → **Settings** → 왼쪽 **Actions** → **General**.
2. 아래쪽 **Workflow permissions** 에서
   - ● **Read and write permissions** 선택 → **Save**.
   (이 설정이 없으면 봇이 새 블로그 글로 `blog-posts.js` 를 커밋할 때 실패합니다.)

#### C-6. 첫 동기화 테스트
1. 저장소 상단 **Actions** 탭 → 왼쪽의 **블로그 RSS 자동 동기화** 클릭.
2. 오른쪽 **Run workflow** 버튼 → 초록색 **Run workflow** 클릭.
3. 30초~1분 뒤 초록색 체크가 뜨면 성공! 저장소의 `blog-posts.js` 커밋 메시지가 새로 생겼는지 확인하세요.
   - 워크플로는 **매일 00:00 UTC = 한국시간 오전 9시** 에 자동 실행됩니다.
   - 새 글이 없으면 커밋하지 않습니다. (사이트에는 변화 없음)

#### C-7. 나중에 파일을 고쳤을 때
- 간단한 수정: 저장소에서 파일명 클릭 → 오른쪽 위 **연필(Edit)** → 고치고 **Commit changes**.
- 파일 새로 올리기: **Add file** → **Upload files** 로 해당 파일만 다시 올리기.
- (GitHub Desktop 을 쓰면 폴더 통째로 끌어다 놓고 Commit → Push 하면 돼요.)

---

## 2. 배포 직후 꼭 할 것 (3분)

### ① 카카오톡·스레드 공유 미리보기 주소를 진짜 주소로 바꾸기
`index.html` 맨 위 `<head>` 안에서 아래 3줄을 찾아 **배포한 실제 주소**로 바꿔 주세요.
(지금은 `./` 처럼 상대 경로라 일부 앱에서 미리보기가 안 나올 수 있습니다.)

```html
<meta property="og:url" content="https://homeshieldcarelab.netlify.app/">
<meta property="og:image" content="https://homeshieldcarelab.netlify.app/assets/og-image.jpg">
<meta name="twitter:image" content="https://homeshieldcarelab.netlify.app/assets/og-image.jpg">
```
※ `og:image` 는 반드시 `https://...` 로 시작하는 **전체 주소**여야 카카오톡·페이스북에서 미리보기 사진이 뜹니다.
※ 주소를 바꾼 뒤에는 **카카오톡 나와의 채팅에 링크를 보내 미리보기를 확인**하세요. (이전에 보낸 링크는 예전 미리보기가 캐시돼 있을 수 있습니다.)

### ② 휴대폰으로 열어 “홈 화면에 추가” 확인
- **Android Chrome**: 주소창 오른쪽 위 ⋮ → **홈 화면에 추가**
- **iPhone Safari**: 아래쪽 공유 버튼(⬆️) → **홈 화면에 추가**
- 홈 화면 아이콘(네이비 배경에 폰+방패)과 앱 이름이 “홈쉴드케어랩”으로 나오면 성공입니다.
- 홈 화면에서 연 앱은 주소창 없는 전체 화면으로 열립니다.

### ③ 상담 신청 흐름 한 번 테스트
상담신청 탭 → 아무 내용 입력 → **상담 신청서 작성 완료** → “신청서 준비 완료” 카드가 뜨고
**문자 앱으로 보내기**를 누르면 문자 앱에 010-8892-8582 와 신청 내용이 채워져 열리는지 확인합니다.
- 문자 앱에서 “전송”을 누르면 실제로 문자가 갑니다. (테스트할 때는 주소를 지우고 보내거나,
  자기가 받는 번호로 바꿔 시험해 보세요.)
- `내 접수 기록` 이 기기에 남고, 삭제 버튼으로 지울 수 있습니다.

---

## 3. 상담 신청 자동 서버 접수 연결하기 (`CONSULT_ENDPOINT`)

기본 상태에서는 고객이 문자 앱을 눌러 **직접 전송**해야 합니다.
`data.js` 의 `CONFIG.CONSULT_ENDPOINT` 에 주소를 넣으면, 신청서 제출 시 **웹사이트가 자동으로 접수 내용을 서버에 보냅니다.** (문자/전화 버튼도 그대로 남아 있어요.)

```js
// data.js — CONFIG 안
CONSULT_ENDPOINT: 'https://formspree.io/f/abcdwxyz',
CONSULT_ACCESS_KEY: '',
```

아래 중 하나를 고르면 됩니다. (무료 요금제 범위 안에서 가볍게 쓸 수 있습니다)

### 방법 1) Formspree — 가장 간단 (가입 → 주소 복사만)
1. https://formspree.com 무료 가입.
2. **New Form** → Form name: `홈쉴드케어랩 상담신청` → Email 에서 **받을 이메일** 입력 → Create.
3. 생성된 **Endpoint** (`https://formspree.io/f/xxxxxxxx`) 를 복사.
4. `data.js` 의 `CONSULT_ENDPOINT` 에 붙여넣으면 끝.
5. (권장) Form settings → **Autoreply** 로 자동 회신 메일을 “접수되었습니다, 곧 연락드리겠습니다” 로 설정할 수 있어요.
6. 첫 접수 1건은 Formspree가 확인 메일을 보낼 수 있어요. **한 번 보내 보고 받은 편지함에서 “Activate”** 를 눌러야 이후 접수도 전달됩니다.

### 방법 2) Web3Forms — 가입 없이 이메일로 key 받기 (월 250건 무료)
1. https://web3forms.com → 받을 이메일 입력 → **Create Access Key** → 메일함에 온 **Access Key** 복사.
2. `data.js` 에 두 줄 입력:
   ```js
   CONSULT_ENDPOINT: 'https://api.web3forms.com/submit',
   CONSULT_ACCESS_KEY: '여기에-받은-키',
   ```
3. 제출하면(이름·연락처·지역·증상·희망시기·상세내용)이 받은 메일함으로 자동 발송됩니다.

### 방법 3) 구글 시트에 한 줄씩 쌓기 (Google Apps Script)
1. https://sheets.google.com 새 스프레드시트 생성.
2. 메뉴 **확장 프로그램 → Apps Script** → 열린 편집기에 아래를 붙여넣고 저장:
   ```js
   function doPost(e) {
     var data = {};
     try { data = JSON.parse(e.postData.contents); } catch (err) { data = e.parameter; }
     var ss = SpreadsheetApp.getActiveSpreadsheet();
     var sheet = ss.getSheetByName('상담접수') || ss.insertSheet('상담접수');
     if (sheet.getLastRow() === 0) {
       sheet.appendRow(['접수시각', '성함', '연락처', '지역/건물', '증상', '희망 시기', '상세내용', '유입 페이지']);
     }
     sheet.appendRow([new Date(), data.name, data.phone, data.region, data.symptoms, data.when, data.memo, data.page]);
     return ContentService.createTextOutput(JSON.stringify({ ok: true }))
       .setMimeType(ContentService.MimeType.JSON);
   }
   ```
3. 오른쪽 위 **배포 → 새 배포** → 유형: **웹 앱**
   - 실행 계정: **나**
   - 액세스 권한: **모든 사용자** (중요! “Anyone” 이어야 고객 브라우저가 보낼 수 있음)
   - **배포** → 권한 승인 → **웹 앱 URL**(`https://script.google.com/macros/s/.../exec`) 복사.
4. `data.js` 의 `CONSULT_ENDPOINT` 에 붙여넣으면 끝.
   (구글시트는 `CONSULT_ACCESS_KEY` 는 비워 두세요.)

> 연결 후에는 결과 카드에 “자동 접수도 완료되었어요” 또는 실패 시 “자동 접수 서버 연결에 실패했어요 → 문자로 보내기” 안내가 뜹니다.
> `CONSULT_ENDPOINT` 를 비워 두면 예전처럼 문자/전화 방식만 씁니다.
> ※ 고객이 입력한 이름·연락처는 Formspree/Web3Forms/구글 계정으로 전송됩니다. 개인정보 보관·파기 기준을 안내하는 문구(예: 상담 목적 외 사용 안 함)를 추가해 두는 것이 좋습니다.

---

## 4. 새 시공사례·쇼츠 추가하기 — `data.js` 만 고치면 됩니다!

`index.html` 은 건드리지 않아도 됩니다. 새 파일을 `assets/` 폴더에 넣고, `data.js` 에 블록을 추가하세요.

### 4-1. 새 시공사례 추가
1. 사진 파일을 `assets/` 에 넣습니다. (예: `assets/bundang-01.jpg`, `assets/bundang-02.jpg` …)
   - 권장: 가로세로 1080px 내외, JPG, 1장당 200KB 이하 (너무 크면 로딩이 느려져요)
   - 대표사진(cover)은 가로/세로 1080 사각형이 예쁘게 잘려요.
2. `data.js` 의 `CASES: [ ... ]` 안에 복사해서 붙여넣고 내용만 바꿉니다:
   ```js
   {
     id: 'bundang-2027-01',                 // 겹치지 않는 영문·숫자 이름
     blogPostId: '',                        // (선택) 같은 현장 네이버 블로그 글 번호. 있으면 블로그 목록에서 이 사례를 앱 상세로 연결
     title: '[분당] 확장형 베란다 결로 단열시공',
     region: '성남시 분당구',
     material: '아이소핑크 100T + 우레탄 폼',
     date: '2027.01.15',
     cover: 'assets/bundang-cover.jpg',     // 대표 사진
     summary: '한 줄 요약 — 카드에 보이는 설명',
     steps: [
       { img: 'assets/bundang-01.jpg', label: '시공 전', text: '설명 한 줄' },
       { img: 'assets/bundang-02.jpg', label: '단열 시공', text: '설명 한 줄' }
     ]
   },
   ```
   - `steps` 가 많을수록 상세 화면에 사진이 순서대로 나옵니다. (왕십리 사례는 9장)
   - 예시 블록은 `data.js` 안에 주석으로 들어 있어요.

### 4-2. 새 쇼츠(MP4) 추가
1. 세로형 MP4(9:16, 1080×1920 권장, H.264)를 `assets/` 에 넣습니다. (예: `assets/gangnam-01.mp4`)
2. 포스터(첫 화면 이미지)도 넣습니다. (예: `assets/gangnam-01-poster.jpg`, MP4 첫 장면을 캡처해도 됨)
3. `data.js` 의 `SHORTS: [ ... ]` 안에 추가:
   ```js
   {
     id: 'short-gangnam-01',
     badge: '시공 현장',
     title: '[강남] 베란다 결로 시공 40초 요약',
     desc: '한 줄 설명',
     video: 'assets/gangnam-01.mp4',
     poster: 'assets/gangnam-01-poster.jpg',
     durationLabel: '0:40',
     chapters: [
       { t: 0, label: '시공 전' },
       { t: 12.5, label: '시공 후' }
     ]
   },
   ```
   - `chapters` 는 영상 아래 “구간 버튼”이에요. `t` 는 그 구간이 시작되는 초(second). 필요 없으면 빼도 됩니다.
   - MP4는 용량이 커서 오프라인 캐시에서 빠져 있어요. (그래서 앱 열기는 빠르고, 영상은 볼 때만 내려받습니다)

### 4-3. 네이버 블로그 클립(쇼츠) 링크 카드 추가
네이버 블로그 **클립** 탭에 올린 세로 영상은 MP4 원본 대신 "네이버 클립에서 보기" 링크 카드로 쇼츠 탭에 넣습니다.
1. 클립 썸네일을 `assets/` 에 넣습니다. (예: `assets/clip_gwanak.jpg`, 네이버 클립 목록 이미지 420×630)
2. `data.js` 의 `SHORTS: [ ... ]` 안에 `video` 대신 `clipUrl` 을 넣습니다.
   ```js
   {
     id: 'clip-gwanak',
     badge: '네이버 클립',
     title: '클립 제목',
     desc: '한 줄 설명',
     poster: 'assets/clip_gwanak.jpg',
     durationLabel: '0:40',
     date: '2026.12.17',
     clipUrl: 'https://m.blog.naver.com/homeshieldcarelab/clip/17274204'
   },
   ```
   - `clipUrl` 이 있고 `video` 가 없으면 쇼츠 탭에서 **썸네일 + 제목 + 설명 + "네이버 클립에서 보기"** 링크 카드로 표시됩니다.
   - 클립 페이지는 `https://m.blog.naver.com/homeshieldcarelab/clip/<클립번호>` 형식이고, 클립번호는 블로그 클립 탭에서 클립을 눌렀을 때 주소에서 확인합니다.
   - 새 썸네일 파일도 `sw.js` 의 `SHELL_FILES` 에 추가하고 `CACHE_NAME` 숫자를 올려 주세요.

### 4-4. 수정한 내용이 고객에게 바로 보이게 하려면
1. 수정한 폴더를 다시 배포합니다. (Netlify Drop: Deploys에 다시 끌어다 놓기 / Cloudflare: Create deployment / GitHub: 파일 다시 올리기 or Commit)
2. **`sw.js` 의 첫 줄 근처 `CACHE_NAME` 숫자를 올려 주세요.** 예) `'homeshield-webapp-shell-v1'` → `'homeshield-webapp-shell-v2'`
   - 사이트를 이미 방문했던 고객의 휴대폰에 예전 버전이 캐시로 남아 있을 수 있는데, 숫자를 올리면 다음 방문 때 새 버전으로 바뀝니다.
   - 새 사진·새 MP4를 추가했다면 `SHELL_FILES` 목록에 그 파일 경로도 한 줄 추가해 주면 오프라인에서도 보입니다. (MP4는 제외)

---

## 5. 블로그 최신 글 자동 연동 (네이버 RSS)

시공사례 탭 맨 아래 **“블로그 최신 글 (자동 연동)”** 목록은 `blog-posts.js` 를 읽습니다.
이 파일은 네이버 블로그 RSS(`https://rss.blog.naver.com/homeshieldcarelab.xml`)에서 자동으로 만들어집니다.

- 목록: 최신순 · 링크 기준 중복 제거 · 제목 / 원문 링크 / 날짜(YYYY.MM.DD) / 120자 요약
- `data.js` 에서 `blogPostId` 를 지정한 글(현재 **왕십리 글 `224525920349`**)은
  블로그로 보내지 않고 “앱에 사진 9장 상세 수록” 표시와 함께 **앱 시공사례 상세**로 연결됩니다. (같은 내용 중복 방지)
  - 왕십리 글을 수정·삭제할 때는 `data.js` 의 `blogPostId` 도 함께 지우면 일반 블로그 글 카드로 돌아갑니다.
- 다른 글 카드를 누르면 네이버 블로그 원문이 **새 창**에서 열립니다.

### 5-1. 매일 자동 동기화 켜기 (GitHub Pages + Actions — 권장)
1. 위 **방법 C** 대로 GitHub 저장소를 만들고 `homeshield-webapp` 안의 내용물을 **저장소 루트**에 올립니다.
2. `.github/workflows/sync-blog.yml` 파일이 저장소의 **루트 → `.github` → `workflows`** 안에 있는지 확인합니다.
   - 웹 업로드에서 빠졌다면 **방법 C-3** 으로 파일을 추가하세요.
3. **Settings → Actions → General → Workflow permissions → Read and write permissions → Save** (방법 C-5)
4. **Actions** 탭 → **블로그 RSS 자동 동기화** → **Run workflow** 로 한 번 시험 실행.
   - 성공하면 `blog-posts.js` 가 갱신되고 커밋이 하나 생깁니다.
   - 이후 매일 **한국시간 오전 9시** 에 자동 실행되어, 새 글이 있을 때만 커밋합니다.
   - Actions 무료 사용량: Public 저장소는 무제한 무료입니다.
5. GitHub Pages 주소(`https://<아이디>.github.io/homeshield-webapp/`)가 새 사이트 주소가 됩니다. (방법 C-4)

> ⚠️ Netlify Drop·Cloudflare Pages(Direct Upload) 방식은 GitHub Actions가 없으므로 자동 동기화가 돌지 않습니다.
> 그럴 때는 아래 5-2 수동 실행 후 `blog-posts.js` 를 다시 올리거나, GitHub Pages로 옮기는 것을 추천합니다.

### 5-2. 내 컴퓨터에서 직접(수동) 동기화하기
Python 3.8 이상이 있으면 한 줄이면 됩니다. (표준 라이브러리만 사용 — 별도 설치 없음)

```bash
cd homeshield-webapp
python3 scripts/sync_blog_rss.py
```

- 성공: `✅ 완료: 글 7건 → blog-posts.js (변경됨)` (글이 그대로면 “변경 없음”으로 파일을 그대로 둡니다)
- 실패(인터넷 끊김 등): `❌ 블로그 RSS 동기화 실패 — 기존 blog-posts.js 는 그대로 두었습니다.` + 원인 안내를 보여 주고 **기존 파일을 덮어쓰지 않습니다.**
- 윈도우에서는 `py scripts\sync_blog_rss.py` 로 실행합니다.

### 5-3. 잘 안 될 때 체크리스트
| 증상 | 해결 |
|---|---|
| Actions 실행이 빨간 X 로 실패 | Settings → Actions → General → **Workflow permissions** 가 Read and write 인지 확인 |
| Actions 에서 `refusing to allow a GitHub App...` | 위와 동일(권한 설정 후 다시 Run workflow) |
| 사이트에 새 블로그 글이 안 보임 | ① Actions 탭에서 마지막 실행이 성공인지 확인 ② 휴대폰에서 새로고침 ③ `blog-posts.js` 커밋이 실제로 생겼는지 확인 ④ 그래도 그대로면 `sw.js` 의 `CACHE_NAME` 숫자를 올려 재배포 |
| 블로그 글 목록이 아예 안 보임 | `blog-posts.js` 파일이 index.html 과 같은 폴더에 있는지, 파일 맨 위가 `window.BLOG_POSTS = [` 로 시작하는지 확인 |
| 네이버 RSS 주소가 바뀐 경우 | `scripts/sync_blog_rss.py` 맨 위 `RSS_URL = '...'` 만 새 주소로 바꾸면 됩니다 |
| 네이버 블로그를 비공개로 전환 | RSS에 안 나오므로 자동으로 목록에서 빠집니다 |

---

## 6. 운영 체크리스트 & 참고

- **HTTPS 필수**: 서비스워커(오프라인 캐시)·홈 화면 추가·내용 복사(clipboard)는 `https://` 에서만 동작합니다. 위 3가지 호스팅 모두 무료 HTTPS를 자동 제공합니다. (`http://` 로 열면 화면은 보이지만 앱 기능 일부가 제한됩니다)
- **캐시된 화면이 예전 같을 때**: `sw.js` → `CACHE_NAME` 끝 번호 올리기 (`v1` → `v2`) → 재배포 → 고객은 새로고침 한 번.
- **코드 수정 시**: `index.html` 의 `<script>` 는 브라우저 호환을 위해 오래된 문법(ES5 스타일)으로 작성돼 있습니다. 수정 후에는 꼭 휴대폰에서 한 번 열어 확인하세요.
- **문의 전화번호 바꾸기**: `data.js` `CONFIG.PHONE`(문자·전화 링크용, 숫자만) + `PHONE_DISPLAY` + `index.html` 안의 `tel:` / `sms:` 링크·전화번호 문구도 같이 바꿔 주세요. (검색으로 `01088928582` 를 찾으면 한눈에 나옵니다)
- **개인정보 안내**: `내 접수 기록` 은 고객 휴대폰/PC 브라우저의 `localStorage` 에만 저장됩니다(서버로 안 감). 자동 접수(Formspree 등)를 연결하면 입력 내용이 그 서비스로 전송됩니다. “상담 목적 외에는 사용하지 않으며, 상담 완료 후 파기합니다” 같은 안내를 폼 아래에 한 줄 추가해 두는 것을 권장합니다.
- **브라우저 지원**: 최신 Chrome(Android), Safari(iPhone), Edge, 네이버 앱 인앱 브라우저에서 정상 동작합니다. 아주 오래된 구형 브라우저에서는 MP4 재생 대신 “영상 파일 내려받기” 링크가 보입니다.
- **주소(도메인) 연결 (선택)**: 좋은 이름의 도메인을 갖고 있다면 Netlify/Cloudflare/GitHub Pages 의 Custom domain 설정에서 연결할 수 있습니다. (예: `homeshieldcarelab.com`) 도메인을 바꾸면 `index.html` 의 `og:url` / `og:image` 도 새 주소로 바꿔 주세요.

---

문의처: 홈쉴드케어랩 이헌수 팀장 · 010-8892-8582 · https://m.blog.naver.com/homeshieldcarelab
