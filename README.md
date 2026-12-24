# 계산과학연구실 홈페이지

[기존 GitHub 저장소](https://github.com/prostaffessor/prostaffessor.github.io/tree/d8eef1dead5d53c4b459feb113aef45381f55f3c)의 본문을 바탕으로 만든 Astro 7.5.2 정적 사이트입니다. 편집용 소스는 [astro-source](https://github.com/prostaffessor/prostaffessor.github.io/tree/astro-source) 브랜치에, 배포 파일은 [master](https://github.com/prostaffessor/prostaffessor.github.io/tree/master)에 있습니다.

## 바로 열어 보기

1. `preview/index.html`을 브라우저에서 열면 설치 없이 확인할 수 있습니다. GitHub에서 소스만 내려받았다면 아래의 설치 후 `npm run offline`으로 미리보기를 만드세요. 폴더 안의 파일을 함께 보관하세요.
2. 상단의 **한국어**를 누르면 같은 페이지의 한국어판이 열립니다. 연구 분야 링크로 이동한 상태에서도 보고 있던 분야가 유지됩니다.
3. 첫 화면의 금색 심벌을 터치하거나 드래그해 보세요. 로고 아래 미리보기 세 개에 마우스를 올리면 각 게임의 짧은 애니메이션이 재생됩니다. 클릭하거나 터치하면 게임이 열립니다. 게임 아래의 **게임 목록**(All games)을 누르면 미리보기로 돌아옵니다.
4. 논문 페이지에서 논문 유형을 선택하거나 제목, 저자, 연도로 검색할 수 있습니다.
5. 화면 맨 아래 오른쪽의 **작은 금색 로고**를 누르면 사진첩이 열립니다. 사진을 누르면 확대되고, 좌우로 쓸어 넘기거나 방향키로 이동합니다. Esc로 닫습니다.

## CSL Playground

- [Magnetic CSL](https://prostaffessor.github.io/#magnetic)에서 입자를 흩어 보세요. 화면을 터치하거나 마우스를 움직이거나 심벌에 키보드 초점을 맞추고 스페이스바를 누르면 입자가 움직입니다.
- [Find the Minimum](https://prostaffessor.github.io/#minimum)에서는 사람과 베이지안 최적화 알고리즘이 각자 10번씩 높이를 측정합니다. 낮은 점수가 이깁니다. 첫 화면의 선은 장식입니다. 측정할 때마다 나타나는 색은 사람의 관측만으로 추정한 높이이며 실제 지형은 마지막에 공개됩니다. 입체도는 좌우로 돌릴 수 있고 지도로 바꿀 수 있습니다. 새로고침하거나 ↻를 누르면 다른 지형이 생성됩니다.
- [Fourier Drawing](https://prostaffessor.github.io/#fourier)에서는 한 획으로 그린 선의 끝과 시작을 잇고 균일한 간격의 256점을 푸리에 변환합니다. 슬라이더로 진폭이 큰 성분부터 1~96개를 사용해 그림을 재구성합니다. 그림은 기기에서만 처리됩니다.
- [CSL Breaker 2.0](https://prostaffessor.github.io/#breaker)에서는 손가락, 마우스 또는 방향키로 패들을 움직입니다. 스페이스바로 시작하거나 멈춥니다. 기회는 세 번이며, 화면 위쪽의 **?** 버튼을 누르면 점수와 등급 기준이 나옵니다.
- 드로잉과 벽돌깨기의 효과음은 스피커로 켭니다. 다른 체험으로 전환하면 진행 중인 판은 초기화됩니다. 체험별 스크립트는 `public/play/`, 화면은 `src/components/Figure.astro`, 스타일은 `src/styles/play.css`와 `src/styles/breaker.css`에 있습니다.

### CSL Breaker 2.0 점수와 저장 방식

- 벽돌 하나당 기본 10점입니다. 패들에 닿거나 공을 놓치기 전까지 연속으로 깨면 10, 12, 14, 16, 18, 20점 순으로 올라가고 6번째부터는 20점입니다. 기본 10점을 초과한 부분만 결과 화면의 콤보 보너스로 표시됩니다.
- 벽돌 44개를 전부 깨면 시간과 생존 보너스를 받습니다. 시간 점수는 180에서 실제 플레이 시간의 초 단위 정수 부분을 뺀 값이며 최저 0점입니다. 발사 대기와 일시정지 시간은 제외합니다. 클리어 시 여분의 목숨 하나당 50점씩 최대 100점을 받습니다.
- 게임이 끝나면 최종 점수에 따라 SSS(850+), SS(800+), S(750+), A(700+), B(600+), C(500+), D(500 미만) 등급을 표시합니다.
- 최고 점수 하나만 같은 브라우저의 `localStorage`에 `csl.bricks.v2.best`로 저장합니다. 한영 화면에서 같은 기록을 사용합니다. 저장을 차단한 환경에서는 게임을 연 동안에만 기록이 유지됩니다. 이전 버전의 `csl.bricks.best`는 그대로 둡니다.
- `node --test scripts/breaker.test.mjs`로 점수 계산과 등급 경계를 검사할 수 있습니다.

## 내용 수정

수정할 파일은 아래 표에서 찾을 수 있습니다. `preview`와 `dist`는 자동 생성되므로 원본만 편집하세요.

| 수정할 내용 | 원본 파일 |
| --- | --- |
| 연구실 이름, 첫 화면 소개, 모집 시기와 메일 제목 | `src/data/lab.yaml` |
| 학력, 경력, 수상, 초청 강연, 강의, 연락처 | `src/data/professor.yaml` |
| 구성원과 졸업생 | `src/data/members.yaml` |
| 연구 분야와 세부 주제, 과제 | `src/data/research.yaml` |
| 논문 | `src/data/publications.yaml` |
| 긴 모집 공고 | `src/data/positions.en.md`, `src/data/positions.ko.md` |
| 사진과 글 | `src/journal/` |
| 로고와 테두리 | `public/mark.svg`, `src/assets/neural.svg`, `src/assets/astrolabe.svg` |
| 교수 사진과 연구실 공유 이미지 | `public/woo.webp`, `public/csl-cover-v4.jpg` |

### 한영 입력

첫 화면의 AI 4 Science 아래 키워드는 `lab.yaml`의 `keywords`에서 한영 쌍을 위에서부터 중요도 순으로 정렬합니다. 기존 항목을 복사하고 들여쓰기를 유지합니다. 예를 들어 `professor.yaml`의 해당 `entries` 목록에 한 항목을 추가하려면 아래 모양으로 붙입니다. 문자열에 콜론이나 #이 포함되면 따옴표를 씌우세요.

```yaml
  - title:
      en: "Title of the talk"
      ko: "강연 제목"
    detail:
      en: "Institution, Month Year"
      ko: "기관명, 연월"
```

### 논문 한 편 추가

`publications.yaml`의 `journals`, `conferences`, `review` 중 한 목록 맨 앞에 추가합니다. 논문 원제는 두 언어에서 같이 사용합니다. 제목에 연결할 링크가 없으면 `url` 줄을 생략합니다. 심사 중인 논문은 `title`만 있어도 됩니다. 첫 화면은 저널 목록의 앞 세 편을 표시합니다.

```yaml
- title: "Paper title"
  authors: "Hyun-Myung Woo, Coauthor"
  venue: "Journal name, 2027"
  url: "https://doi.org/..."
```

### 사진과 글 추가

1. 루트 폴더의 `editor.html`을 브라우저에서 엽니다. 사진, 날짜, 캡션, 본문을 입력합니다. 영어나 한국어 한쪽만 입력해도 양쪽에 표시됩니다.
2. **폴더에 저장**이 보이면 `src/journal`을 선택합니다. 또는 **파일 두 개 만들기**를 누른 뒤 **사진 받기**와 **글 받기**를 모두 눌러 같은 폴더에 넣습니다.
3. 사진은 브라우저에서 긴 변 최대 2400px로 변환됩니다. 원본 사진은 따로 보관합니다. 글은 날짜순으로 정렬됩니다. 사진을 내릴 때는 해당 글 파일과 글의 `photo`에 적힌 이미지 파일을 함께 확인하세요.
4. 기존 글은 `.md` 파일에서 수정합니다. 첫 구역은 날짜와 캡션입니다. 본문은 한국어를 먼저 쓰고 `<!-- en -->` 다음 줄부터 영어로 씁니다. 본문은 줄바꿈을 살린 일반 텍스트입니다.
5. 아래의 빌드로 변경 사항을 확인합니다. 편집기는 인터넷을 통해 사진을 보내거나 자동으로 게시하지 않습니다.

**공개 범위** — 숨은 링크와 검색 제외 표시는 접근을 막지 않습니다. 공개 저장소나 공개 사이트에 올린 파일은 다른 사람도 볼 수 있습니다. 가족만 보게 하려면 로그인으로 사진 파일까지 보호하는 별도 저장 공간을 사용해야 합니다. 기존 저장소의 사진과 커밋 기록은 그대로 있습니다.

## 실행과 검사

Node.js 24와 npm을 사용합니다. 첫 설치 시 CSL 폴더에서 실행합니다.

```sh
npm ci
npm run dev
```

변경할 때는 터미널에 표시된 로컬 주소에서 확인합니다. `npm run build`는 정적 파일을 `dist`에 만들고 두 언어의 내부 링크, 논문 수, 공유 이미지, 사진첩 분리, 사진 메타데이터를 검사합니다. `npm run offline`은 빌드와 함께 더블클릭용 `preview` 사본을 갱신합니다. 기존 미리보기의 캐시 파일이 남을 수 있으므로 배포에는 항상 새 `dist`를 사용합니다.

## GitHub Desktop으로 수정하고 게시하기

1. `astro-source`를 선택한 뒤 소스를 편집하고 `npm run build`와 `npm run offline`으로 확인합니다. 변경한 소스는 이 브랜치에 커밋하고 Push origin으로 보냅니다.
2. `dist`의 내용 전체를 저장소 외부의 임시 폴더에 복사합니다. 숨김 파일인 `.nojekyll`도 포함합니다.
3. GitHub Desktop에서 `master`로 전환합니다. 이 브랜치는 빌드 결과만 보관합니다. 임시 폴더의 내용을 저장소 루트에 반영하고, 더 이상 사용하지 않는 이전 빌드의 파일도 변경 목록에서 확인하세요. `.git`은 그대로 둡니다.
4. 커밋하고 Push origin을 누릅니다. 기존 GitHub Pages 설정이 [운영 홈페이지](https://prostaffessor.github.io/)를 갱신합니다. [Actions](https://github.com/prostaffessor/prostaffessor.github.io/actions)에서 완료 여부를 볼 수 있습니다.

기존 Jekyll 버전은 [backup/jekyll-d8eef1d](https://github.com/prostaffessor/prostaffessor.github.io/tree/backup/jekyll-d8eef1d)에 보관합니다. 복구하려면 해당 시점의 파일을 운영 브랜치의 새 커밋으로 복원합니다.

브라우저 탭과 상단 메뉴에는 `public/mark.svg`를 사용합니다. 원본을 교체하면 다음 빌드에서 자동으로 새 주소의 SVG와 PNG, 기본 `favicon.ico`, Apple 터치 아이콘이 생성됩니다. 큰 심벌은 `src/assets/neural.svg`에서 관리합니다.

공유 카드에는 [Open Graph](https://ogp.me/)와 Twitter Card로 1200 × 630 연구실 표지를 지정했습니다. 사진첩은 사이트맵에 없으며 별도 문서에서만 사진을 읽습니다. 배포 후 대표 이미지를 바꾸면 파일 이름의 버전을 변경하고 `src/components/Meta.astro`, `scripts/verify.mjs`의 경로도 맞추세요. 기존 링크의 미리보기는 공유 서비스에 이전 결과가 남을 수 있습니다.

## 이관 기록

- 영문·한글 연혁과 연구 소개, 과제 6건, 구성원 7명, 모집 공고, 저널 19편, 학회 11편, 심사 중 2편을 이관했습니다. 원문에 없던 논문 연도나 DOI는 보충하지 않았습니다.
- 영문에만 있던 2005–2007년 장학금 항목을 한국어에도 옮겼습니다. 첫 화면에는 `focus`와 언어별 `keywords`를 표시하며 전체 설명은 Research에서 읽을 수 있습니다.
- 기존 `gallery.md`에 등록된 3장만 변환했습니다. 날짜는 파일명을 기준으로 삼았고 한국어 캡션 두 개에 영어 번역을 달았습니다. 캡션이 없는 한 장에는 날짜를 표시합니다.
- 기존 홈의 `#Professor`, `#Members`, `#Publications`, `#Research`, `#Gallery` 링크는 새 주소로 연결됩니다.
- Inter, Newsreader, IBM Plex Mono 글꼴은 사이트에서 직접 제공합니다. 라이선스는 `public/licenses`에 있습니다.
