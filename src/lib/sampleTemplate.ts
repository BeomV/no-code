import { Canvas, Rect, FabricText, Circle } from 'fabric';
import { EditableField } from '@/types/template';

interface TemplateResult {
  fields: EditableField[];
}

export function loadTransactionTemplate(canvas: Canvas): TemplateResult {
  canvas.getObjects().slice().forEach((obj) => canvas.remove(obj));
  canvas.backgroundColor = '#fffff8';

  const L = 40;
  const T = 25;
  const W = 714;
  const R = L + W;
  const fields: EditableField[] = [];

  // ── Helpers ──
  function box(x: number, y: number, w: number, h: number, fill = 'transparent') {
    canvas.add(new Rect({
      left: x, top: y, width: w, height: h,
      fill, stroke: '#333', strokeWidth: 0.8,
      selectable: false, evented: false,
    }));
  }

  function txt(str: string, x: number, y: number, size = 11, opts: Record<string, unknown> = {}) {
    canvas.add(new FabricText(str, {
      left: x, top: y, fontSize: size,
      fontFamily: "'Malgun Gothic', 'Noto Sans KR', sans-serif",
      fill: '#000', selectable: false, evented: false,
      ...opts,
    }));
  }

  function centeredTxt(str: string, cx: number, cy: number, cw: number, ch: number, size = 11, opts: Record<string, unknown> = {}) {
    const charW = size * 0.55;
    const tw = str.length * charW;
    txt(str, cx + (cw - tw) / 2, cy + (ch - size) / 2, size, opts);
  }

  /** 편집 가능 필드 등록 (HTML input으로 오버레이) */
  function field(label: string, x: number, y: number, w: number, h: number, placeholder = '', fontSize = 12, textAlign: 'left' | 'center' | 'right' = 'left') {
    fields.push({ label, x, y, width: w, height: h, placeholder, fontSize, textAlign });
  }

  // ━━ 1. TITLE ━━
  const titleH = 50;
  box(L, T, W, titleH);
  box(L, T, 35, titleH / 2);
  centeredTxt('권', L, T, 35, titleH / 2, 13);
  box(L, T + titleH / 2, 35, titleH / 2);
  centeredTxt('호', L, T + titleH / 2, 35, titleH / 2, 13);
  txt('거 래 명 세 표', L + 220, T + 8, 28, { fontWeight: 'bold' });

  // ━━ 2. INFO SECTION ━━
  const infoY = T + titleH;
  const rowH = 28;
  const leftW = 200;
  const rightX = L + leftW;
  const rightW = W - leftW;

  // Left block
  box(L, infoY, leftW, rowH * 4);
  txt('20', L + 15, infoY + 7, 13);
  field('년도', L + 35, infoY, 30, rowH, '', 12, 'center');
  txt('년', L + 68, infoY + 7, 12);
  field('월', L + 83, infoY, 30, rowH, '', 12, 'center');
  txt('월', L + 116, infoY + 7, 12);
  field('일', L + 131, infoY, 30, rowH, '', 12, 'center');
  txt('일', L + 164, infoY + 7, 12);

  field('수신자', L + 5, infoY + rowH, 190, rowH, '(상호명 입력)', 13, 'center');
  txt('귀하', L + 80, infoY + rowH * 2 + 6, 15, { fontWeight: 'bold' });
  txt('아래와 같이 계산합니다.', L + 25, infoY + rowH * 3 + 7, 11);

  // Right block: 공급자
  const supW = 24;
  box(rightX, infoY, supW, rowH * 4);
  txt('공', rightX + 6, infoY + 12, 12);
  txt('급', rightX + 6, infoY + 40, 12);
  txt('자', rightX + 6, infoY + 68, 12);

  const cX = rightX + supW;
  const labelW = 80;
  const vX = cX + labelW;
  const totalContentW = rightW - supW;

  // Row 0: 등록번호
  box(cX, infoY, labelW, rowH);
  centeredTxt('등록번호', cX, infoY, labelW, rowH, 11);
  box(vX, infoY, totalContentW - labelW, rowH);
  field('등록번호', vX + 2, infoY, totalContentW - labelW - 4, rowH, '000-000-00000', 12);

  // Row 1: 상호 / 성명
  const r1Y = infoY + rowH;
  box(cX, r1Y, labelW, rowH);
  centeredTxt('상   호', cX, r1Y, labelW, rowH, 11);
  const nameValW = 180;
  box(vX, r1Y, nameValW, rowH);
  field('상호', vX + 2, r1Y, nameValW - 4, rowH, '상호명', 12);

  const sLabelX = vX + nameValW;
  const sLabelW = 50;
  box(sLabelX, r1Y, sLabelW, rowH);
  centeredTxt('성명', sLabelX, r1Y, sLabelW, rowH, 11);
  const sValW = totalContentW - labelW - nameValW - sLabelW;
  box(sLabelX + sLabelW, r1Y, sValW, rowH);
  field('성명', sLabelX + sLabelW + 2, r1Y, sValW - 35, rowH, '이름', 12);

  // 인장
  canvas.add(new Circle({
    left: R - 42, top: r1Y + 1, radius: 13,
    fill: 'rgba(220, 38, 38, 0.15)', stroke: '#dc2626', strokeWidth: 1.5,
    selectable: false, evented: false,
  }));
  txt('인', R - 36, r1Y + 6, 10, { fill: '#dc2626' });

  // Row 2: 사업장소재지
  const r2Y = infoY + rowH * 2;
  box(cX, r2Y, labelW, rowH);
  txt('사업장', cX + 18, r2Y + 2, 10);
  txt('소재지', cX + 18, r2Y + 15, 10);
  box(vX, r2Y, totalContentW - labelW, rowH);
  field('사업장소재지', vX + 2, r2Y, totalContentW - labelW - 4, rowH, '주소 입력', 11);

  // Row 3: 업태 / 종목
  const r3Y = infoY + rowH * 3;
  box(cX, r3Y, labelW, rowH);
  centeredTxt('업   태', cX, r3Y, labelW, rowH, 11);
  box(vX, r3Y, nameValW, rowH);
  field('업태', vX + 2, r3Y, nameValW - 4, rowH, '업태', 11);
  box(sLabelX, r3Y, sLabelW, rowH);
  centeredTxt('종목', sLabelX, r3Y, sLabelW, rowH, 11);
  box(sLabelX + sLabelW, r3Y, sValW, rowH);
  field('종목', sLabelX + sLabelW + 2, r3Y, sValW - 4, rowH, '종목', 11);

  // ━━ 3. 합계 ROW ━━
  const sumY = infoY + rowH * 4;
  const sumH = 32;
  box(L, sumY, 70, sumH, '#f0ead6');
  centeredTxt('합  계', L, sumY, 70, sumH, 13, { fontWeight: 'bold' });
  box(L + 70, sumY, W - 70, sumH);
  txt('원정(₩)', L + 320, sumY + 8, 13);
  field('합계금액', L + 450, sumY, R - L - 452, sumH, '금액', 14, 'right');

  // ━━ 4. TABLE HEADER ━━
  const tableY = sumY + sumH;
  const thH = 30;
  const cols = [
    { w: 70,  label: '월일' },
    { w: 140, label: '품  목' },
    { w: 80,  label: '규격' },
    { w: 70,  label: '수량' },
    { w: 80,  label: '단가' },
    { w: 150, label: '공 급 가 액' },
    { w: 124, label: '세  액' },
  ];
  let cx = L;
  for (const col of cols) {
    box(cx, tableY, col.w, thH, '#f0ead6');
    centeredTxt(col.label, cx, tableY, col.w, thH, 11, { fontWeight: 'bold' });
    cx += col.w;
  }

  // ━━ 5. DATA ROWS ━━
  const dataH = 28;
  const numRows = 13;
  const dataY = tableY + thH;
  const colLabels = ['월일', '품목', '규격', '수량', '단가', '공급가액', '세액'];
  const colAligns: ('left' | 'center' | 'right')[] = ['center', 'left', 'center', 'right', 'right', 'right', 'right'];

  for (let r = 0; r < numRows; r++) {
    cx = L;
    const ry = dataY + r * dataH;
    for (let ci = 0; ci < cols.length; ci++) {
      box(cx, ry, cols[ci].w, dataH);
      field(`${colLabels[ci]}_${r + 1}`, cx + 2, ry, cols[ci].w - 4, dataH, '', 11, colAligns[ci]);
      cx += cols[ci].w;
    }
  }

  // ━━ 6. 계 ROW ━━
  const totalRowY = dataY + numRows * dataH;
  cx = L;
  for (const col of cols) {
    box(cx, totalRowY, col.w, dataH);
    cx += col.w;
  }
  centeredTxt('계', L, totalRowY, cols[0].w + cols[1].w + cols[2].w, dataH, 13);
  let totalCx = L + cols[0].w + cols[1].w + cols[2].w;
  const totalLabels = ['수량계', '단가계', '공급가액계', '세액계'];
  for (let i = 3; i < cols.length; i++) {
    field(totalLabels[i - 3], totalCx + 2, totalRowY, cols[i].w - 4, dataH, '', 11, 'right');
    totalCx += cols[i].w;
  }

  // ━━ 7. FOOTER ━━
  const fGap = 10;
  const fH = 28;
  const f1Y = totalRowY + dataH + fGap;
  const halfW = W / 2;

  box(L, f1Y, 70, fH, '#f0ead6');
  centeredTxt('전잔금', L, f1Y, 70, fH, 11, { fontWeight: 'bold' });
  box(L + 70, f1Y, halfW - 70, fH);
  field('전잔금', L + 72, f1Y, halfW - 74, fH, '', 11, 'right');

  box(L + halfW, f1Y, 70, fH, '#f0ead6');
  centeredTxt('합  계', L + halfW, f1Y, 70, fH, 11, { fontWeight: 'bold' });
  box(L + halfW + 70, f1Y, halfW - 70, fH);
  field('합계', L + halfW + 72, f1Y, halfW - 74, fH, '', 11, 'right');

  const f2Y = f1Y + fH;
  box(L, f2Y, 55, fH, '#f0ead6');
  centeredTxt('입금', L, f2Y, 55, fH, 11, { fontWeight: 'bold' });
  box(L + 55, f2Y, 125, fH);
  field('입금', L + 57, f2Y, 121, fH, '', 11, 'right');

  box(L + 180, f2Y, 55, fH, '#f0ead6');
  centeredTxt('잔금', L + 180, f2Y, 55, fH, 11, { fontWeight: 'bold' });
  box(L + 235, f2Y, halfW - 235 + L, fH);
  field('잔금', L + 237, f2Y, halfW - 239 + L, fH, '', 11, 'right');

  box(L + halfW, f2Y, 70, fH, '#f0ead6');
  centeredTxt('인수자', L + halfW, f2Y, 70, fH, 11, { fontWeight: 'bold' });
  box(L + halfW + 70, f2Y, halfW - 70 - 32, fH);
  field('인수자', L + halfW + 72, f2Y, halfW - 106, fH, '', 11);

  box(R - 32, f2Y, 32, fH);
  centeredTxt('(인)', R - 32, f2Y, 32, fH, 10);

  // ━━ 8. BANK INFO ━━
  const bankY = f2Y + fH + 18;
  centeredTxt('우리은행 : 587-5846-45654 (행복유통)', L, bankY, W, 20, 13);

  canvas.renderAll();

  return { fields };
}
