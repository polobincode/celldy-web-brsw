/*
 * CellDy 제품 마스터 데이터
 * ------------------------------------------------------------
 * 이 파일만 수정하면 라인업 표, 제품 상세 창, Lot 조회가 함께 바뀝니다.
 *
 *  cat   : CellDy Cat. No. (미확정이면 생략 → 화면에 '확인 중')
 *  size  : 포장 단위 (예: '500 mL')
 *  storage : 보관 조건
 *  img   : 제품 사진 경로 (없으면 라벨 형태의 대체 그림 표시)
 *  ifu   : 제품 설명서(Instruction) PDF 경로 — 제품 단위
 *          예) 'docs/ifu/CD-DH002_IFU_Rev01.pdf'
 *  lots  : Lot 목록 — CoA는 Lot 단위로 등록
 *          { lot: 'C03L2136', note: '제조 07/2026', coa: 'docs/coa/CD-DH002_C03L2136.pdf' }
 *          가장 마지막 항목이 최신 Lot으로 표/상세 창의 CoA 버튼에 연결됩니다.
 */

var IMG_DMEM = 'assets/img/celldy-dmem.webp';
var IMG_FBS = 'assets/img/celldy-fbs.webp';
var GREEN = '#007a62', LABEL_RED = '#c8202a', GOLD = '#8a6a2e', INK = '#1d1d1f';

// 제품 목록 (25종)
var PRODUCTS = [
  { no: 1,  name: 'DMEM/F12, without HEPES', fam: 'dmemf12', grp: 'basal', tags: ['DMEM:F12 = 1:1', 'HEPES 무첨가'] },
  { no: 2,  name: 'DMEM/F12, with HEPES', fam: 'dmemf12', grp: 'basal', tags: ['DMEM:F12 = 1:1', 'HEPES 첨가'] },
  { no: 3,  name: 'DMEM/F12, with High NaHCO₃', fam: 'dmemf12', grp: 'basal', tags: ['DMEM:F12 = 1:1', '고농도 NaHCO₃'] },
  { no: 4,  name: 'DMEM/F12 3:1 Mixture', fam: 'dmemf12', grp: 'basal', tags: ['DMEM:F12 = 3:1'] },
  { no: 5,  name: 'DMEM High Glucose', fam: 'dmem', grp: 'basal', tags: ['Glucose 4,500 mg/L'] },
  { no: 6,  name: 'DMEM High Glucose, Pyruvate Free', fam: 'dmem', grp: 'basal', tags: ['Glucose 4,500 mg/L', 'Pyruvate 무첨가'] },
  { no: 7,  name: 'DMEM High Glucose, without Gly & Ser', fam: 'dmem', grp: 'basal', tags: ['Glucose 4,500 mg/L', 'Glycine · L-Serine 무첨가', 'L-Glutamine', 'Pyruvate 110 mg/L', 'NaHCO₃'],
    cat: 'CD-DH002', size: '500 mL', img: IMG_DMEM, storage: '2–8 °C', ifu: null,
    lots: [ { lot: 'C03L2136', note: '제조 07/2026', coa: null } ] },
  { no: 8,  name: 'DMEM High Glucose, without Phenol Red', fam: 'dmem', grp: 'basal', tags: ['Glucose 4,500 mg/L', 'Phenol Red 무첨가'] },
  { no: 9,  name: 'DMEM Low Glucose', fam: 'dmem', grp: 'basal', tags: ['Glucose 1,000 mg/L'] },
  { no: 10, name: 'DPBS, with Calcium & Magnesium', fam: 'pbs', grp: 'buffer', tags: ['Ca²⁺ · Mg²⁺ 함유'] },
  { no: 11, name: 'DPBS, without Calcium & Magnesium', fam: 'pbs', grp: 'buffer', tags: ['Ca²⁺ · Mg²⁺ 무첨가'] },
  { no: 12, name: 'DPBS, without Calcium & Magnesium (10X)', fam: 'pbs', grp: 'buffer', tags: ['Ca²⁺ · Mg²⁺ 무첨가', '10X 농축'] },
  { no: 13, name: 'IMDM, with Ala-Gln', fam: 'imdm', grp: 'basal', tags: ['L-Alanyl-L-Glutamine'] },
  { no: 14, name: "Medium 199, with Earle's Salts", fam: 'imdm', grp: 'basal', tags: ["Earle's Salts"] },
  { no: 15, name: "MEM, with Earle's Salts", fam: 'mem', grp: 'basal', tags: ["Earle's Salts"] },
  { no: 16, name: 'MEM Alpha, with Nucleosides', fam: 'mem', grp: 'basal', tags: ['Nucleosides 함유'] },
  { no: 17, name: 'MEM Alpha, without Nucleosides', fam: 'mem', grp: 'basal', tags: ['Nucleosides 무첨가'] },
  { no: 18, name: 'MEM Alpha, with Nucleosides, without Phenol Red', fam: 'mem', grp: 'basal', tags: ['Nucleosides 함유', 'Phenol Red 무첨가'] },
  { no: 19, name: 'MEM Alpha, without Nucleosides, without Phenol Red', fam: 'mem', grp: 'basal', tags: ['Nucleosides 무첨가', 'Phenol Red 무첨가'] },
  { no: 20, name: 'PBS, pH 7.4', fam: 'pbs', grp: 'buffer', tags: ['pH 7.4'] },
  { no: 21, name: 'PBS, pH 7.4 (10X)', fam: 'pbs', grp: 'buffer', tags: ['pH 7.4', '10X 농축'] },
  { no: 22, name: 'RPMI 1640, without HEPES', fam: 'rpmi', grp: 'basal', tags: ['HEPES 무첨가'] },
  { no: 23, name: 'RPMI 1640, with HEPES', fam: 'rpmi', grp: 'basal', tags: ['HEPES 첨가'] },
  { no: 24, name: 'WFI for Cell Culture', fam: 'wfi', grp: 'buffer', tags: ['Water for Injection'] },
  { no: 25, name: 'FBS, Triple 0.1 μm Sterile Filtered', fam: 'fbs', grp: 'supp', tags: ['3× 0.1 μm 여과', 'USA 원산지', '≤ −10 °C 보관'],
    cat: 'CD-FBS01', size: '500 mL', img: IMG_FBS, storage: '≤ −10 °C', ifu: null,
    lots: [ { lot: '22U145', note: '유효기한 2030.05', coa: null } ] }
];

var GROUPS = {
  basal:  { label: 'Classical Media', line: 'CellDy Classical Media Line', color: GREEN, dot: GREEN, bar: LABEL_RED, panel: '#eef6f2' },
  buffer: { label: 'Buffer · Water', line: 'CellDy Classical Media Line', color: GREEN, dot: '#6e6e73', bar: LABEL_RED, panel: '#f5f5f7' },
  supp:   { label: 'Media Supplement', line: 'CellDy Media Supplement Line', color: GOLD, dot: '#c9a35a', bar: '#9a7b3f', panel: '#f7f1e6' }
};

var FAMILIES = [
  { id: 'dmem', name: 'DMEM', desc: '고·저 글루코스, Pyruvate · Phenol Red · Gly/Ser 무첨가 변형', grp: 'basal' },
  { id: 'dmemf12', name: 'DMEM/F12', desc: '1:1 혼합(HEPES 유무, 고 NaHCO₃) 및 3:1 혼합', grp: 'basal' },
  { id: 'mem', name: 'MEM · MEM α', desc: "Earle's Salts, Nucleosides 및 Phenol Red 유무", grp: 'basal' },
  { id: 'rpmi', name: 'RPMI 1640', desc: 'HEPES 무첨가 / 첨가', grp: 'basal' },
  { id: 'imdm', name: 'IMDM · Medium 199', desc: "Ala-Gln 함유 IMDM, Earle's Salts M199", grp: 'basal' },
  { id: 'pbs', name: 'PBS · DPBS', desc: 'Ca²⁺/Mg²⁺ 유무, 1X 및 10X 농축', grp: 'buffer' },
  { id: 'wfi', name: 'WFI', desc: 'Water for Injection, 세포배양용', grp: 'buffer' },
  { id: 'fbs', name: 'FBS', desc: 'Triple 0.1 μm 여과 Fetal Bovine Serum', grp: 'supp' }
];

