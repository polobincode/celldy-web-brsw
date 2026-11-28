# CellDy™ 세포배양배지 e-브로슈어

CellDy 제품 라인업, 커스텀 배지 서비스, Lot별 CoA·제품 설명서 조회를 담은 정적 웹사이트입니다.
빌드 과정 없이 HTML/CSS/JS만으로 동작하므로 GitHub Pages에 그대로 올리면 됩니다.

## 폴더 구조

```
celldy-web/
├── index.html              # 페이지 본문 + 동적 영역 템플릿
├── .nojekyll               # GitHub Pages가 파일을 그대로 서빙하도록 설정
├── assets/
│   ├── css/style.css       # 폰트 선언, 호버·반응형 스타일
│   ├── js/products.js      # ★ 제품 마스터 데이터 (여기만 고치면 됨)
│   ├── js/app.js           # 필터·검색·상세 창·Lot 조회 로직
│   ├── fonts/              # Urbanist, NanumSquareNeo (woff2)
│   └── img/                # 제품 사진
└── docs/
    ├── coa/                # Lot별 시험성적서(CoA) PDF
    └── ifu/                # 제품 설명서(Instruction) PDF
```

## GitHub Pages 배포

1. GitHub에서 새 저장소를 만들고 이 폴더의 파일을 모두 올립니다 (`.nojekyll` 포함).
2. 저장소 **Settings → Pages → Build and deployment**에서 Source를 `Deploy from a branch`, Branch를 `main` / `/(root)`로 지정합니다.
3. 잠시 후 `https://<계정>.github.io/<저장소>/`에서 확인할 수 있습니다.

### 자체 도메인 (celldy.kr) 연결

저장소에 `CNAME` 파일(`www.celldy.kr`)이 이미 들어 있습니다.

1. 반값도메인 DNS 관리에서 아래 레코드를 추가합니다.

   | 종류 | 호스트 | 값 |
   |---|---|---|
   | CNAME | www | `<GitHub계정명>.github.io.` |
   | A | @ (비워둠) | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |

2. Settings → Pages → Custom domain에 `www.celldy.kr`이 표시되는지 확인 → DNS check 통과 후 **Enforce HTTPS** 체크
3. `celldy.kr`(www 없이)로 접속해도 `www.celldy.kr`로 자동 이동합니다.

## CoA · 제품 설명서 등록 방법

CoA는 **Lot 단위**, 제품 설명서는 **제품 단위**로 등록합니다.

1. PDF를 폴더에 넣습니다.
   - CoA: `docs/coa/CD-DH002_C03L2136.pdf` (권장 파일명: `Cat.No_Lot.pdf`)
   - 설명서: `docs/ifu/CD-DH002_IFU_Rev01.pdf` (권장 파일명: `Cat.No_IFU_Rev번호.pdf`)
2. `assets/js/products.js`에서 해당 제품을 찾아 경로를 입력합니다.

```js
{ no: 7, name: 'DMEM High Glucose, without Gly & Ser', ...
  cat: 'CD-DH002', size: '500 mL', storage: '2–8 °C',
  ifu: 'docs/ifu/CD-DH002_IFU_Rev01.pdf',
  lots: [
    { lot: 'C03L2136', note: '제조 07/2026', coa: 'docs/coa/CD-DH002_C03L2136.pdf' },
    { lot: 'C03L2201', note: '제조 09/2026', coa: 'docs/coa/CD-DH002_C03L2201.pdf' }  // 마지막 = 최신 Lot
  ] }
```

- 경로를 넣으면 라인업 표·상세 창·Lot 조회의 회색 버튼이 자동으로 활성화됩니다.
- 표와 상세 창의 CoA 버튼은 `lots`의 **마지막 Lot**을 보여주고, Lot 조회에서는 등록된 모든 Lot을 찾을 수 있습니다.
- Cat. No.·용량·보관 조건이 확정되면 같은 파일에서 `cat`, `size`, `storage`를 추가합니다.

> 개정된 설명서는 파일명에 Rev 번호를 올려 새 파일로 추가하고 경로만 바꾸세요. 이전 파일을 덮어쓰면 브라우저·CDN 캐시 때문에 구버전이 보일 수 있습니다.

## 로컬에서 미리보기

```bash
cd celldy-web
python -m http.server 8000
# 브라우저에서 http://localhost:8000
```

## 공개 전 확인 사항

- [ ] `assets/img/celldy-dmem-lab.webp`(브랜드 섹션 사진) 라벨 문구가 실제 라벨과 다름 — `[+] Glycine` 등. 실촬영본으로 교체 필요
- [ ] 미확정 Cat. No. 23종, 용량·보관 조건 입력
- [ ] 인증 표기(GMP Compliance, ISO 9001, ISO 13485)의 인증 주체·범위 확인
- [ ] "CoA for every lot" 문구와 실제 CoA 발행 절차 일치 여부 확인
- [ ] 상표 등록 후 ™ → ® 변경 (index.html 내 `<sup>TM</sup>` 3곳)

## 폰트 라이선스

- Urbanist — SIL Open Font License 1.1
- NanumSquareNeo — SIL Open Font License 1.1 (NAVER)
