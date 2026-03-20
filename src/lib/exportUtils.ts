import { TemplateElement } from '@/types/template';
import type { Canvas } from 'fabric';
import { saveAs } from 'file-saver';

/**
 * PDF 내보내기
 */
export async function exportToPdf(fabricCanvas: Canvas, fileName = '거래명세표.pdf') {
  const { default: jsPDF } = await import('jspdf');

  fabricCanvas.discardActiveObject();
  fabricCanvas.renderAll();

  const dataUrl = fabricCanvas.toDataURL({
    format: 'png',
    quality: 1,
    multiplier: 2,
  });

  const width = fabricCanvas.getWidth();
  const height = fabricCanvas.getHeight();

  const pdf = new jsPDF({
    orientation: height > width ? 'portrait' : 'landscape',
    unit: 'px',
    format: [width, height],
    hotfixes: ['px_scaling'],
  });

  pdf.addImage(dataUrl, 'PNG', 0, 0, width, height);

  const pdfBlob = pdf.output('blob');
  saveAs(pdfBlob, fileName);
}

/**
 * PNG 내보내기
 */
export async function exportToPng(fabricCanvas: Canvas, fileName = '거래명세표.png') {
  fabricCanvas.discardActiveObject();
  fabricCanvas.renderAll();

  const dataUrl = fabricCanvas.toDataURL({
    format: 'png',
    quality: 1,
    multiplier: 2,
  });

  const byteString = atob(dataUrl.split(',')[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  const blob = new Blob([ab], { type: 'image/png' });
  saveAs(blob, fileName);
}

/**
 * Excel 내보내기 — 거래명세표 구조
 */
export async function exportCanvasToExcel(
  values: Record<string, string>,
  fileName = '거래명세표.xlsx'
) {
  const ExcelJS = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  const ws = workbook.addWorksheet('거래명세표', {
    pageSetup: { paperSize: 9, orientation: 'portrait' },
  });

  const thin = { style: 'thin' as const, color: { argb: 'FF333333' } };
  const allBorders = { top: thin, left: thin, bottom: thin, right: thin };
  const headerFill = {
    type: 'pattern' as const, pattern: 'solid' as const,
    fgColor: { argb: 'FFF0EAD6' },
  };
  const labelFont = { bold: true, size: 10, name: 'Malgun Gothic' };
  const valueFont = { size: 10, name: 'Malgun Gothic', color: { argb: 'FF1E40AF' } };
  const centerAlign = { horizontal: 'center' as const, vertical: 'middle' as const };
  const leftAlign = { horizontal: 'left' as const, vertical: 'middle' as const };

  ws.columns = [
    { width: 10 }, { width: 22 }, { width: 12 },
    { width: 10 }, { width: 12 }, { width: 18 }, { width: 16 },
  ];

  let row = 1;

  // 제목
  ws.mergeCells(row, 1, row, 7);
  const titleCell = ws.getCell(row, 1);
  titleCell.value = '거 래 명 세 표';
  titleCell.font = { bold: true, size: 20, name: 'Malgun Gothic' };
  titleCell.alignment = centerAlign;
  titleCell.border = allBorders;
  ws.getRow(row).height = 35;
  row++;

  // 날짜
  ws.mergeCells(row, 1, row, 3);
  ws.getCell(row, 1).value = `20${values['년도'] || '__'}년 ${values['월'] || '__'}월 ${values['일'] || '__'}일`;
  ws.getCell(row, 1).font = labelFont;
  ws.getCell(row, 1).alignment = centerAlign;
  ws.getCell(row, 1).border = allBorders;
  ws.getCell(row, 4).value = '등록번호';
  ws.getCell(row, 4).font = labelFont;
  ws.getCell(row, 4).alignment = centerAlign;
  ws.getCell(row, 4).fill = headerFill;
  ws.getCell(row, 4).border = allBorders;
  ws.mergeCells(row, 5, row, 7);
  ws.getCell(row, 5).value = values['등록번호'] || '';
  ws.getCell(row, 5).font = valueFont;
  ws.getCell(row, 5).alignment = leftAlign;
  ws.getCell(row, 5).border = allBorders;
  row++;

  // 수신자 + 상호
  ws.mergeCells(row, 1, row, 3);
  ws.getCell(row, 1).value = `${values['수신자'] || ''} 귀하`;
  ws.getCell(row, 1).font = { ...labelFont, size: 12 };
  ws.getCell(row, 1).alignment = centerAlign;
  ws.getCell(row, 1).border = allBorders;
  ws.getCell(row, 4).value = '상  호';
  ws.getCell(row, 4).font = labelFont;
  ws.getCell(row, 4).alignment = centerAlign;
  ws.getCell(row, 4).fill = headerFill;
  ws.getCell(row, 4).border = allBorders;
  ws.getCell(row, 5).value = values['상호'] || '';
  ws.getCell(row, 5).font = valueFont;
  ws.getCell(row, 5).alignment = leftAlign;
  ws.getCell(row, 5).border = allBorders;
  ws.getCell(row, 6).value = '성명';
  ws.getCell(row, 6).font = labelFont;
  ws.getCell(row, 6).alignment = centerAlign;
  ws.getCell(row, 6).fill = headerFill;
  ws.getCell(row, 6).border = allBorders;
  ws.getCell(row, 7).value = values['성명'] || '';
  ws.getCell(row, 7).font = valueFont;
  ws.getCell(row, 7).alignment = leftAlign;
  ws.getCell(row, 7).border = allBorders;
  row++;

  // 사업장소재지
  ws.mergeCells(row, 1, row, 3);
  ws.getCell(row, 1).value = '아래와 같이 계산합니다.';
  ws.getCell(row, 1).font = { size: 9, name: 'Malgun Gothic' };
  ws.getCell(row, 1).alignment = centerAlign;
  ws.getCell(row, 1).border = allBorders;
  ws.getCell(row, 4).value = '사업장소재지';
  ws.getCell(row, 4).font = { ...labelFont, size: 8 };
  ws.getCell(row, 4).alignment = centerAlign;
  ws.getCell(row, 4).fill = headerFill;
  ws.getCell(row, 4).border = allBorders;
  ws.mergeCells(row, 5, row, 7);
  ws.getCell(row, 5).value = values['사업장소재지'] || '';
  ws.getCell(row, 5).font = valueFont;
  ws.getCell(row, 5).alignment = leftAlign;
  ws.getCell(row, 5).border = allBorders;
  row++;

  // 업태/종목
  ws.mergeCells(row, 1, row, 3);
  ws.getCell(row, 1).value = '';
  ws.getCell(row, 1).border = allBorders;
  ws.getCell(row, 4).value = '업  태';
  ws.getCell(row, 4).font = labelFont;
  ws.getCell(row, 4).alignment = centerAlign;
  ws.getCell(row, 4).fill = headerFill;
  ws.getCell(row, 4).border = allBorders;
  ws.getCell(row, 5).value = values['업태'] || '';
  ws.getCell(row, 5).font = valueFont;
  ws.getCell(row, 5).alignment = leftAlign;
  ws.getCell(row, 5).border = allBorders;
  ws.getCell(row, 6).value = '종목';
  ws.getCell(row, 6).font = labelFont;
  ws.getCell(row, 6).alignment = centerAlign;
  ws.getCell(row, 6).fill = headerFill;
  ws.getCell(row, 6).border = allBorders;
  ws.getCell(row, 7).value = values['종목'] || '';
  ws.getCell(row, 7).font = valueFont;
  ws.getCell(row, 7).alignment = leftAlign;
  ws.getCell(row, 7).border = allBorders;
  row++;

  // 합계
  ws.getCell(row, 1).value = '합  계';
  ws.getCell(row, 1).font = { bold: true, size: 12, name: 'Malgun Gothic' };
  ws.getCell(row, 1).alignment = centerAlign;
  ws.getCell(row, 1).fill = headerFill;
  ws.getCell(row, 1).border = allBorders;
  ws.mergeCells(row, 2, row, 5);
  ws.getCell(row, 2).value = '원정(₩)';
  ws.getCell(row, 2).alignment = centerAlign;
  ws.getCell(row, 2).border = allBorders;
  ws.mergeCells(row, 6, row, 7);
  ws.getCell(row, 6).value = values['합계금액'] || '';
  ws.getCell(row, 6).font = { bold: true, size: 12, name: 'Malgun Gothic', color: { argb: 'FF1E40AF' } };
  ws.getCell(row, 6).alignment = { horizontal: 'right', vertical: 'middle' };
  ws.getCell(row, 6).border = allBorders;
  ws.getRow(row).height = 22;
  row++;

  // 테이블 헤더
  const colHeaders = ['월일', '품  목', '규격', '수량', '단가', '공급가액', '세액'];
  for (let c = 0; c < 7; c++) {
    const cell = ws.getCell(row, c + 1);
    cell.value = colHeaders[c];
    cell.font = { bold: true, size: 10, name: 'Malgun Gothic' };
    cell.alignment = centerAlign;
    cell.fill = headerFill;
    cell.border = allBorders;
  }
  ws.getRow(row).height = 20;
  row++;

  // 데이터 행
  const colLabels = ['월일', '품목', '규격', '수량', '단가', '공급가액', '세액'];
  for (let r = 0; r < 13; r++) {
    for (let c = 0; c < 7; c++) {
      const cell = ws.getCell(row, c + 1);
      cell.value = values[`${colLabels[c]}_${r + 1}`] || '';
      cell.font = valueFont;
      cell.alignment = c >= 3 ? { horizontal: 'right', vertical: 'middle' } : leftAlign;
      cell.border = allBorders;
    }
    ws.getRow(row).height = 18;
    row++;
  }

  // 계
  ws.mergeCells(row, 1, row, 3);
  ws.getCell(row, 1).value = '계';
  ws.getCell(row, 1).font = { bold: true, size: 11, name: 'Malgun Gothic' };
  ws.getCell(row, 1).alignment = centerAlign;
  ws.getCell(row, 1).border = allBorders;
  const totalLabels = ['수량계', '단가계', '공급가액계', '세액계'];
  for (let c = 3; c < 7; c++) {
    const cell = ws.getCell(row, c + 1);
    cell.value = values[totalLabels[c - 3]] || '';
    cell.font = { bold: true, size: 10, name: 'Malgun Gothic', color: { argb: 'FF1E40AF' } };
    cell.alignment = { horizontal: 'right', vertical: 'middle' };
    cell.border = allBorders;
  }
  row++;

  // 하단
  row++;
  ws.getCell(row, 1).value = '전잔금';
  ws.getCell(row, 1).font = labelFont;
  ws.getCell(row, 1).alignment = centerAlign;
  ws.getCell(row, 1).fill = headerFill;
  ws.getCell(row, 1).border = allBorders;
  ws.mergeCells(row, 2, row, 4);
  ws.getCell(row, 2).value = values['전잔금'] || '';
  ws.getCell(row, 2).font = valueFont;
  ws.getCell(row, 2).alignment = { horizontal: 'right', vertical: 'middle' };
  ws.getCell(row, 2).border = allBorders;
  ws.getCell(row, 5).value = '합  계';
  ws.getCell(row, 5).font = labelFont;
  ws.getCell(row, 5).alignment = centerAlign;
  ws.getCell(row, 5).fill = headerFill;
  ws.getCell(row, 5).border = allBorders;
  ws.mergeCells(row, 6, row, 7);
  ws.getCell(row, 6).value = values['합계'] || '';
  ws.getCell(row, 6).font = valueFont;
  ws.getCell(row, 6).alignment = { horizontal: 'right', vertical: 'middle' };
  ws.getCell(row, 6).border = allBorders;
  row++;

  ws.getCell(row, 1).value = '입금';
  ws.getCell(row, 1).font = labelFont;
  ws.getCell(row, 1).alignment = centerAlign;
  ws.getCell(row, 1).fill = headerFill;
  ws.getCell(row, 1).border = allBorders;
  ws.getCell(row, 2).value = values['입금'] || '';
  ws.getCell(row, 2).font = valueFont;
  ws.getCell(row, 2).border = allBorders;
  ws.getCell(row, 3).value = '잔금';
  ws.getCell(row, 3).font = labelFont;
  ws.getCell(row, 3).alignment = centerAlign;
  ws.getCell(row, 3).fill = headerFill;
  ws.getCell(row, 3).border = allBorders;
  ws.getCell(row, 4).value = values['잔금'] || '';
  ws.getCell(row, 4).font = valueFont;
  ws.getCell(row, 4).border = allBorders;
  ws.getCell(row, 5).value = '인수자';
  ws.getCell(row, 5).font = labelFont;
  ws.getCell(row, 5).alignment = centerAlign;
  ws.getCell(row, 5).fill = headerFill;
  ws.getCell(row, 5).border = allBorders;
  ws.mergeCells(row, 6, row, 7);
  ws.getCell(row, 6).value = values['인수자'] || '';
  ws.getCell(row, 6).font = valueFont;
  ws.getCell(row, 6).border = allBorders;
  row++;

  // 은행 정보
  row++;
  ws.mergeCells(row, 1, row, 7);
  ws.getCell(row, 1).value = '우리은행 : 587-5846-45654 (행복유통)';
  ws.getCell(row, 1).font = { size: 11, name: 'Malgun Gothic' };
  ws.getCell(row, 1).alignment = centerAlign;

  const buffer = await workbook.xlsx.writeBuffer();
  const xlsxBlob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  saveAs(xlsxBlob, fileName);
}

/**
 * 일반 요소 기반 Excel 내보내기
 */
export async function exportToExcel(elements: TemplateElement[], fileName = '템플릿.xlsx') {
  const ExcelJS = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Template');

  const tables = elements.filter((el) => el.type === 'table');
  const cells = elements.filter((el) => el.type === 'cell');
  const texts = elements.filter((el) => el.type === 'text');

  let currentRow = 1;
  for (const text of texts) {
    const cell = sheet.getRow(currentRow).getCell(1);
    cell.value = text.props.text as string;
    cell.font = {
      size: Math.min(text.props.fontSize as number, 28),
      bold: (text.props.fontWeight as string) === 'bold',
    };
    currentRow++;
  }
  if (texts.length > 0) currentRow++;

  for (const cellEl of cells) {
    const row = sheet.getRow(currentRow);
    row.getCell(1).value = cellEl.props.label as string;
    row.getCell(1).font = { bold: true };
    row.getCell(2).value = cellEl.props.value as string;
    currentRow++;
  }
  if (cells.length > 0) currentRow++;

  for (const table of tables) {
    const data = table.props.data as string[][];
    const colCount = table.props.cols as number;
    for (let r = 0; r < data.length; r++) {
      const row = sheet.getRow(currentRow + r);
      for (let c = 0; c < colCount; c++) {
        row.getCell(c + 1).value = data[r]?.[c] ?? '';
        if (r === 0) row.getCell(c + 1).font = { bold: true };
      }
    }
    currentRow += data.length + 1;
  }

  sheet.columns.forEach((col) => { col.width = 20; });

  const buffer = await workbook.xlsx.writeBuffer();
  const xlsxBlob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  saveAs(xlsxBlob, fileName);
}
