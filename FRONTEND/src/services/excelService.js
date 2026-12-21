import XLSX from 'xlsx-js-style';
import { BRANDS } from '../constants/branding';

function stripHash(hex = '') {
  return String(hex || '').replace('#', '').toUpperCase();
}

function resolveExcelBrand(folderLabel = '', folderItems = [], explicitBrand = null) {
  const hay = String(folderLabel || '').toLowerCase();
  let key = null;
  if (hay.includes('red goose') || hay.includes('red-goose') || hay.includes('redgoose')) key = 'redGoose';
  else if (hay.includes('knoah')) key = 'knoahMari';
  else if (hay.includes('petc') || hay.includes('emission') || hay.includes('office supplies')) key = 'petc';
  else if (hay.includes('stc')) key = 'stc';
  else if (explicitBrand?.key && BRANDS[explicitBrand.key]) key = explicitBrand.key;
  else if (folderItems.length > 0) {
    const firstEnt = String(folderItems[0]?.entity || '').toLowerCase();
    if (firstEnt.includes('red')) key = 'redGoose';
    else if (firstEnt.includes('knoah')) key = 'knoahMari';
    else if (firstEnt.includes('stc')) key = 'stc';
    else if (firstEnt.includes('petc')) key = 'petc';
  }

  const b = (key && BRANDS[key]) || BRANDS.km100;
  const p = b.palette;
  if (b.key === 'petc') {
    return {
      key: 'petc',
      bannerTitle: 'KM100 PRIVATE EMISSION TESTING CENTER (PETC)',
      shortTag: 'PETC',
      filePrefix: 'PETC',
      darkRgb: stripHash(p.primaryDark),
      accentRgb: stripHash(p.primary),
      softRgb: stripHash(p.soft),
      altRowRgb: 'F6F8FD',
      borderRgb: stripHash(p.softBorder),
      deepBorderRgb: stripHash(p.primaryDark),
    };
  }
  if (b.key === 'knoahMari') {
    return {
      key: 'knoahMari',
      bannerTitle: 'KNOAH MARI',
      shortTag: 'KNOAH MARI',
      filePrefix: 'Knoah_Mari',
      darkRgb: stripHash(p.primaryDark),
      accentRgb: stripHash(p.primary),
      softRgb: stripHash(p.soft),
      altRowRgb: 'F4FAFB',
      borderRgb: stripHash(p.softBorder),
      deepBorderRgb: stripHash(p.primaryDark),
    };
  }
  if (b.key === 'redGoose') {
    return {
      key: 'redGoose',
      bannerTitle: 'RED GOOSE',
      shortTag: 'RED GOOSE',
      filePrefix: 'Red_Goose',
      darkRgb: stripHash(p.primaryDark),
      accentRgb: stripHash(p.primary),
      softRgb: stripHash(p.soft),
      altRowRgb: 'FEF6F6',
      borderRgb: stripHash(p.softBorder),
      deepBorderRgb: stripHash(p.primaryDark),
    };
  }
  if (b.key === 'stc') {
    return {
      key: 'stc',
      bannerTitle: 'KM100 SKILLS AND TRAINING CENTER, INC. (STC)',
      shortTag: 'STC',
      filePrefix: 'STC',
      darkRgb: stripHash(p.primaryDark),
      accentRgb: stripHash(p.primary),
      softRgb: stripHash(p.soft),
      altRowRgb: 'F8F8F7',
      borderRgb: stripHash(p.softBorder),
      deepBorderRgb: stripHash(p.primaryDark),
    };
  }
  return {
    key: 'km100',
    bannerTitle: 'KM100 SKILLS & TRAINING CENTER, INC.',
    shortTag: 'KM100',
    filePrefix: 'KM100',
    darkRgb: '1E293B',
    accentRgb: 'F47721',
    softRgb: 'FFEDD5',
    altRowRgb: 'FFFBF5',
    borderRgb: 'FED7AA',
    deepBorderRgb: '9A3412',
  };
}

/**
 * Generates and downloads a clean, executive, and professional Excel report (.xlsx)
 * without folder paths or clutter, highlighting essential receipt & financial information.
 *
 * @param {Object} options
 * @param {string} options.folderLabel - Active folder/branch name (used only to identify scope)
 * @param {Array} options.folderItems - Array of receipt items to export
 * @param {Function} options.showNotice - Notification callback (text, type)
 * @param {Object} [options.brand] - Active establishment brand object from branding.js
 */
export function exportRecordsToExcel({ folderLabel = 'Inventory Records', folderItems = [], showNotice, brand = null }) {
  const safeItems = Array.isArray(folderItems) ? folderItems : [];

  try {
    const excelTheme = resolveExcelBrand(folderLabel, safeItems, brand);
    const encodeCell = (r, c) => XLSX.utils.encode_cell({ r, c });
    const now = new Date();
    const localYmd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const dateStr = now.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    // Derive a clean, human-readable report title without folder arrows (e.g. "Knoah Mari Expenses" instead of "Expenses > Knoah Mari Expenses 2026")
    const cleanScope = folderLabel
      .split('>')
      .map(s => s.trim())
      .filter(Boolean)
      .pop() || 'Inventory Records';

    const isConsumablesReport = cleanScope.toLowerCase().includes('consumable') ||
                                cleanScope.toLowerCase().includes('office') ||
                                (safeItems.length > 0 && safeItems.every(it => it.category === 'Consumables' || it.categoryId === 'consumables'));

    const isSalesReport = !isConsumablesReport && (
      cleanScope.toLowerCase().includes('sales') ||
      (safeItems.length > 0 && safeItems.every(it => (it.category || '').toLowerCase() === 'sales'))
    );
    const isIncomeReport = !isConsumablesReport && (
      cleanScope.toLowerCase().includes('income') ||
      (safeItems.length > 0 && safeItems.every(it => (it.category || '').toLowerCase() === 'income'))
    );
    const isDailySalesOrIncome = isSalesReport || isIncomeReport;

    const reportTitle = cleanScope.toUpperCase() + (
      isConsumablesReport
        ? ' - CONSUMABLES INVENTORY REGISTER'
        : isSalesReport
          ? ' - DAILY SALES REPORT'
          : isIncomeReport
            ? ' - DAILY INCOME REPORT'
            : ' - AUDIT REPORT'
    );

    // Calculate total sum
    const totalAmount = folderItems.reduce((sum, it) => sum + (parseFloat(it.amount) || 0), 0);
    const totalFormatted = '₱' + totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    // 1. Prepare clean array of arrays (AOA)
    const headerCols = isConsumablesReport
      ? ['Item No.', 'Date', 'Particulars', 'Supplier', 'OR / SI No.', 'Qty', 'Unit Measure', 'Unit Cost (PHP)', 'Amount (PHP)', 'Branch', 'Status']
      : isDailySalesOrIncome
        ? ['No.', 'Date', 'Establishment', 'Remarks / Notes', isSalesReport ? 'Daily Sales (PHP)' : 'Daily Income (PHP)', 'Status']
        : ['No.', 'Document Title', 'Establishment / Store', 'Invoice / OR No.', 'Branch', 'Receipt Date', 'Date Recorded', 'Amount (PHP)', 'Status'];

    const summaryLabel = isDailySalesOrIncome
      ? `EXPORT DATE: ${dateStr} • ${timeStr}     |     TOTAL DAYS: ${folderItems.length}     |     TOTAL ${isSalesReport ? 'SALES' : 'INCOME'}: ${totalFormatted}     |     STATUS: RECORDED`
      : `EXPORT DATE: ${dateStr} • ${timeStr}     |     TOTAL RECORDS: ${folderItems.length}     |     TOTAL AMOUNT: ${totalFormatted}     |     STATUS: VERIFIED INVENTORY`;

    const aoa = [
      // Row 0: Company Header Banner
      [excelTheme.bannerTitle],
      // Row 1: Report Title Banner
      [reportTitle],
      // Row 2: Metadata Summary Bar
      [summaryLabel],
      // Row 3: Spacer Row
      [],
      // Row 4: Clean, Essential Table Column Headers
      headerCols
    ];

    const exportItems = isDailySalesOrIncome
      ? [...folderItems].sort((a, b) => (b.receiptDate || b.scannedDate || '').localeCompare(a.receiptDate || a.scannedDate || ''))
      : folderItems;

    // 2. Map and clean each item row
    exportItems.forEach((item, index) => {
      const num = index + 1;
      const preview = item.previewData || {};

      if (isConsumablesReport) {
        const itemNumber = item.itemNo || preview.itemNo || num;
        const dateVal = item.receiptDate || preview.date || item.scannedDate || item.createdAt || '-';
        const particulars = item.title || preview.particulars || item.fileName?.replace(/\.item$/i, '') || '-';
        const supplier = item.supplier || preview.supplier || (item.establishment && item.establishment !== item.entity ? item.establishment : '') || '-';
        const orSiNo = item.orSiNo || preview.orSiNo || preview.or_si_no || '-';
        const qty = parseFloat(item.quantity) || parseFloat(preview.quantity) || 1;
        const unitMeasure = item.unit || preview.unitMeasure || 'pcs';
        const amount = parseFloat(item.amount) || parseFloat(preview.amount) || 0;
        const unitCost = parseFloat(item.unitCost) || parseFloat(preview.unitCost) || (qty > 0 && amount > 0 ? (amount / qty) : 0);
        const branch = item.entity || '-';
        const status = item.status || 'In Stock';

        aoa.push([
          itemNumber,
          dateVal,
          particulars,
          supplier,
          orSiNo,
          qty,
          unitMeasure,
          unitCost,
          amount,
          branch,
          status
        ]);
      } else if (isDailySalesOrIncome) {
        const entryDate = item.receiptDate || item.scannedDate || item.createdAt || '-';
        const establishment = item.entity || item.establishment || '-';
        const remarks = item.notes || item.description || item.title || '-';
        const amount = parseFloat(item.amount) || 0;
        const status = item.status || 'Recorded';

        aoa.push([
          num,
          entryDate,
          establishment,
          remarks,
          amount,
          status
        ]);
      } else {
        const docTitle = item.title || item.fileName || '-';
        const store = item.establishment || item.store || '-';
        const invoiceOr = item.referenceNumber || item.orNumber || item.invoiceNumber || '-';
        const branch = item.entity || item.subCategory || '-';
        const receiptDate = item.receiptDate || (item.year ? `${item.year} ${item.month || ''}`.trim() : '-');
        const recordedDate = item.scannedDate || item.createdAt || '-';
        const amount = parseFloat(item.amount) || 0;
        const status = item.status || 'Verified';

        aoa.push([
          num,
          docTitle,
          store,
          invoiceOr,
          branch,
          receiptDate,
          recordedDate,
          amount,
          status
        ]);
      }
    });

    const dataStartRow = 5; // Row index 5 is first item
    const dataEndRow = dataStartRow + exportItems.length - 1;
    const colCount = headerCols.length;
    const amountColIdx = isConsumablesReport ? 8 : isDailySalesOrIncome ? 4 : 7;
    const statusColIdx = colCount - 1;

    // 3. Summary Footer Rows
    aoa.push([]); // Spacer row
    const totalRow = new Array(colCount).fill('');
    totalRow[0] = isSalesReport ? 'TOTAL SALES (PHP):' : isIncomeReport ? 'TOTAL INCOME (PHP):' : 'TOTAL AMOUNT (PHP):';
    totalRow[amountColIdx] = totalAmount;
    totalRow[statusColIdx] = `${excelTheme.shortTag} VERIFIED`;
    aoa.push(totalRow);
    aoa.push([
      `${excelTheme.shortTag} • OFFICIAL AUDIT COPY`
    ]);

    // 4. Create Worksheet
    const ws = XLSX.utils.aoa_to_sheet(aoa);

    // 5. Optimized Column Widths (breathing room for all data)
    ws['!cols'] = isConsumablesReport
      ? [
          { wch: 10 }, // Item No.
          { wch: 14 }, // Date
          { wch: 30 }, // Particulars
          { wch: 24 }, // Supplier
          { wch: 16 }, // OR / SI No.
          { wch: 8 },  // Qty
          { wch: 14 }, // Unit Measure
          { wch: 16 }, // Unit Cost
          { wch: 18 }, // Amount
          { wch: 16 }, // Branch
          { wch: 14 }  // Status
        ]
      : isDailySalesOrIncome
        ? [
            { wch: 7 },  // No.
            { wch: 16 }, // Date
            { wch: 20 }, // Establishment
            { wch: 42 }, // Remarks / Notes
            { wch: 22 }, // Daily Sales / Income (PHP)
            { wch: 16 }  // Status
          ]
        : [
            { wch: 6 },  // 0: No.
            { wch: 28 }, // 1: Document Title
            { wch: 32 }, // 2: Establishment / Store
            { wch: 20 }, // 3: Invoice / OR No.
            { wch: 18 }, // 4: Branch
            { wch: 15 }, // 5: Receipt Date
            { wch: 16 }, // 6: Date Recorded
            { wch: 20 }, // 7: Amount (PHP)
            { wch: 15 }  // 8: Status
          ];

    // 6. Merged Regions
    const totalRowIdx = dataEndRow + 2;
    const footerRowIdx = totalRowIdx + 1;

    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: colCount - 1 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: colCount - 1 } },
      { s: { r: 2, c: 0 }, e: { r: 2, c: colCount - 1 } },
      { s: { r: totalRowIdx, c: 0 }, e: { r: totalRowIdx, c: amountColIdx - 1 } },
      { s: { r: footerRowIdx, c: 0 }, e: { r: footerRowIdx, c: colCount - 1 } }
    ];

    // Row heights for executive spacing
    ws['!rows'] = [
      { hpt: 30 }, // Row 0: Company
      { hpt: 22 }, // Row 1: Subtitle
      { hpt: 20 }, // Row 2: Metadata
      { hpt: 10 }, // Row 3: Spacer
      { hpt: 25 }  // Row 4: Column Headers
    ];

    // 7. Establishment-Specific Styling Palette
    const brandNavy = { fgColor: { rgb: excelTheme.darkRgb } };
    const brandBlue = { fgColor: { rgb: excelTheme.accentRgb } };
    const metadataFill = { fgColor: { rgb: excelTheme.altRowRgb } };
    const headerFill = { fgColor: { rgb: excelTheme.softRgb } };
    const altRowFill = { fgColor: { rgb: excelTheme.altRowRgb } };
    const summaryFill = { fgColor: { rgb: excelTheme.softRgb } };

    const thinBorder = {
      top: { style: 'thin', color: { rgb: excelTheme.borderRgb } },
      bottom: { style: 'thin', color: { rgb: excelTheme.borderRgb } },
      left: { style: 'thin', color: { rgb: excelTheme.borderRgb } },
      right: { style: 'thin', color: { rgb: excelTheme.borderRgb } }
    };

    const headerBorder = {
      top: { style: 'medium', color: { rgb: excelTheme.accentRgb } },
      bottom: { style: 'medium', color: { rgb: excelTheme.accentRgb } },
      left: { style: 'thin', color: { rgb: excelTheme.borderRgb } },
      right: { style: 'thin', color: { rgb: excelTheme.borderRgb } }
    };

    const doubleBottomBorder = {
      top: { style: 'thin', color: { rgb: excelTheme.accentRgb } },
      bottom: { style: 'double', color: { rgb: excelTheme.deepBorderRgb } },
      left: { style: 'thin', color: { rgb: excelTheme.borderRgb } },
      right: { style: 'thin', color: { rgb: excelTheme.borderRgb } }
    };

    // Style Row 0: Company Header
    const cellA1 = ws[encodeCell(0, 0)];
    if (cellA1) {
      cellA1.s = {
        font: { name: 'Calibri', sz: 14, bold: true, color: { rgb: 'FFFFFF' } },
        fill: brandNavy,
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }

    // Style Row 1: Report Title
    const cellA2 = ws[encodeCell(1, 0)];
    if (cellA2) {
      cellA2.s = {
        font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
        fill: brandBlue,
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }

    // Style Row 2: Metadata Bar
    const cellA3 = ws[encodeCell(2, 0)];
    if (cellA3) {
      cellA3.s = {
        font: { name: 'Calibri', sz: 9, bold: true, color: { rgb: '334155' } },
        fill: metadataFill,
        border: {
          bottom: { style: 'thin', color: { rgb: 'CBD5E1' } }
        },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }

    // Style Row 4: Column Headers
    for (let c = 0; c < colCount; c++) {
      const cell = ws[encodeCell(4, c)];
      if (cell) {
        const isCenter = isDailySalesOrIncome
          ? (c === 0 || c === 1 || c === 2 || c === statusColIdx)
          : isConsumablesReport
            ? (c === 0 || c === 1 || c === 4 || c === 5 || c === 6 || c === 9 || c === statusColIdx)
            : (c === 0 || c === 3 || c === 4 || c === 5 || c === 6 || c === statusColIdx);
        const isRight = c === amountColIdx || (isConsumablesReport && c === 7);
        cell.s = {
          font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: '0F172A' } },
          fill: headerFill,
          border: headerBorder,
          alignment: {
            horizontal: isCenter ? 'center' : isRight ? 'right' : 'left',
            vertical: 'center'
          }
        };
      }
    }

    // Style Data Rows
    for (let r = dataStartRow; r <= dataEndRow; r++) {
      const isAlt = (r - dataStartRow) % 2 === 1;
      for (let c = 0; c < colCount; c++) {
        const cell = ws[encodeCell(r, c)];
        if (cell) {
          const s = {
            font: { name: 'Calibri', sz: 9.5, color: { rgb: '1E293B' } },
            border: thinBorder,
            alignment: { vertical: 'center' }
          };

          if (isAlt) s.fill = altRowFill;
          const isCenterCol = isDailySalesOrIncome
            ? (c === 0 || c === 1 || c === 2)
            : isConsumablesReport
              ? (c === 0 || c === 1 || c === 4 || c === 5 || c === 6 || c === 9)
              : (c === 0 || c === 3 || c === 4 || c === 5 || c === 6);

          if (isCenterCol) {
            s.alignment.horizontal = 'center';
            if (isDailySalesOrIncome && c === 1) s.font.bold = true;
          } else if (c === amountColIdx || (isConsumablesReport && c === 7)) {
            s.alignment.horizontal = 'right';
            s.font.bold = true;
            s.numFmt = '₱#,##0.00;[Red](₱#,##0.00);"-"';
          } else if (c === statusColIdx) {
            s.alignment.horizontal = 'center';
            s.font.bold = true;
            s.font.color = { rgb: '059669' };
          } else {
            s.alignment.horizontal = 'left';
            if (!isDailySalesOrIncome && c === 1) s.font.bold = true;
          }

          cell.s = s;
        }
      }
    }

    // Style Summary Row (Total Amount)
    for (let c = 0; c < colCount; c++) {
      const cell = ws[encodeCell(totalRowIdx, c)];
      if (cell) {
        cell.s = {
          font: { name: 'Calibri', sz: 10.5, bold: true, color: { rgb: '0F172A' } },
          fill: summaryFill,
          border: doubleBottomBorder,
          alignment: {
            horizontal: c === amountColIdx ? 'right' : c === statusColIdx ? 'center' : 'right',
            vertical: 'center'
          }
        };
        if (c === amountColIdx) {
          cell.s.numFmt = '₱#,##0.00;[Red](₱#,##0.00);"-"';
          cell.s.font.sz = 11.5;
        }
        if (c === statusColIdx) {
          cell.s.font.color = { rgb: '059669' };
        }
      }
    }

    // Style Footer Watermark Row
    const footerCell = ws[encodeCell(footerRowIdx, 0)];
    if (footerCell) {
      footerCell.s = {
        font: { name: 'Calibri', sz: 8.5, italic: true, color: { rgb: '94A3B8' } },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }

    // 8. Create Workbook and Export Clean File
    const wb = XLSX.utils.book_new();
    const safeSheetName = (cleanScope.replace(/[\\/?*[\]:]/g, ' ').substring(0, 31).trim()) || 'Audit Report';
    XLSX.utils.book_append_sheet(wb, ws, safeSheetName);

    // Clean, short, establishment-prefixed file name: e.g. "PETC_Expenses_2026_2026-12-16.xlsx"
    const cleanFileScope = cleanScope.replace(/[^a-zA-Z0-9]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
    const prefixUpper = excelTheme.filePrefix.toLowerCase();
    const scopeStartsWithPrefix = cleanFileScope.toLowerCase().startsWith(prefixUpper);
    const fileStem = scopeStartsWithPrefix
      ? cleanFileScope
      : `${excelTheme.filePrefix}_${cleanFileScope || 'Audit'}`;
    const safeFileName = `${fileStem}_${localYmd}.xlsx`;

    XLSX.writeFile(wb, safeFileName);

    if (showNotice) {
      showNotice(`Successfully exported ${safeItems.length} record${safeItems.length === 1 ? '' : 's'} to "${safeFileName}"!`);
    }
  } catch (err) {
    console.error('Error exporting to Excel:', err);
    if (showNotice) {
      showNotice('Export failed: ' + (err.message || err), 'error');
    }
  }
}

function pad2(v) {
  return String(v).padStart(2, '0');
}

/**
 * Normalize an Excel cell value (Date, serial number, YYYY-MM-DD, YYYY-DD-MM, or MM/DD/YYYY)
 * into a local calendar YYYY-MM-DD string, or '' if invalid.
 */
function normalizeImportDate(raw) {
  if (raw == null || raw === '') return '';
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    const y = raw.getFullYear();
    const m = raw.getMonth() + 1;
    const d = raw.getDate();
    return `${y}-${pad2(m)}-${pad2(d)}`;
  }
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 20000 && raw < 80000) {
    const parsed = XLSX.SSF?.parse_date_code?.(raw);
    if (parsed && parsed.y && parsed.m && parsed.d) {
      return `${parsed.y}-${pad2(parsed.m)}-${pad2(parsed.d)}`;
    }
  }
  const str = String(raw).trim();
  if (!str) return '';

  const iso = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (iso) {
    const y = Number(iso[1]);
    let m = Number(iso[2]);
    let d = Number(iso[3]);
    if (m > 12 && d >= 1 && d <= 12) { const tmp = m; m = d; d = tmp; }
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d) {
      return `${y}-${pad2(m)}-${pad2(d)}`;
    }
    return '';
  }

  const slash = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (slash) {
    let m = Number(slash[1]);
    let d = Number(slash[2]);
    const y = Number(slash[3]);
    if (m > 12 && d >= 1 && d <= 12) { const tmp = m; m = d; d = tmp; }
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d) {
      return `${y}-${pad2(m)}-${pad2(d)}`;
    }
    return '';
  }

  const parsedDt = new Date(str);
  if (!Number.isNaN(parsedDt.getTime())) {
    return `${parsedDt.getFullYear()}-${pad2(parsedDt.getMonth() + 1)}-${pad2(parsedDt.getDate())}`;
  }
  return '';
}

function parseImportAmount(raw) {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? Math.round(raw * 100) / 100 : 0;
  }
  const cleaned = String(raw ?? '').replace(/[₱$,\s]|php/gi, '').trim();
  if (!cleaned) return 0;
  const num = Number(cleaned);
  return Number.isFinite(num) ? Math.round(num * 100) / 100 : 0;
}

/**
 * Download a ready-to-fill Excel template for Sales or Expenses bulk import.
 */
export const downloadImportTemplate = (entryType = 'sales', branchName = 'PETC') => {
  const isSales = entryType === 'sales';
  const label = isSales ? 'Sales' : 'Expenses';
  const today = new Date();
  const sampleDate = `${today.getFullYear()}-${pad2(today.getMonth() + 1)}-${pad2(today.getDate())}`;

  const headers = ['Date (YYYY-MM-DD)', 'Description', 'Establishment / Source', 'OR / Ref #', 'Amount (PHP)'];
  const sampleRow = isSales
    ? [sampleDate, `${branchName} Daily Sales Summary`, branchName, 'OR-1001', 2500]
    : [sampleDate, 'Office Supplies & Utilities', 'Supplier / Store Name', 'INV-204', 850];

  const ws = XLSX.utils.aoa_to_sheet([headers, sampleRow]);
  ws['!cols'] = [{ wch: 18 }, { wch: 32 }, { wch: 24 }, { wch: 16 }, { wch: 16 }];

  for (let c = 0; c < headers.length; c++) {
    const addr = XLSX.utils.encode_cell({ r: 0, c });
    if (ws[addr]) {
      ws[addr].s = {
        font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
        fill: { fgColor: { rgb: isSales ? '059669' : 'DC2626' } },
        alignment: { horizontal: c === 4 ? 'right' : 'left', vertical: 'center' },
      };
    }
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, `${label} Import`);
  const safeBranch = String(branchName || 'KM100').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');
  const fileName = `${safeBranch}_${label}_Import_Template.xlsx`;
  XLSX.writeFile(wb, fileName);
  return fileName;
};

/**
 * Parse an uploaded .xlsx, .xls, or .csv file into validated Sales/Expenses import rows.
 */
export const parseImportSpreadsheet = async (file, defaultBranch = 'PETC') => {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array', cellDates: true });
  const firstSheetName = wb.SheetNames?.[0];
  if (!firstSheetName) {
    throw new Error('The uploaded spreadsheet has no sheets.');
  }

  const ws = wb.Sheets[firstSheetName];
  const matrix = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' });
  if (!Array.isArray(matrix) || matrix.length < 2) {
    throw new Error('The spreadsheet needs a header row and at least one data row.');
  }

  let headerRowIdx = 0;
  for (let i = 0; i < Math.min(matrix.length, 10); i++) {
    const cells = (matrix[i] || []).map(c => String(c ?? '').trim().toLowerCase());
    const hasDateCol = cells.some(c => c.includes('date'));
    const hasAmtCol = cells.some(c => c.includes('amount') || c.includes('total') || c.includes('php'));
    if (hasDateCol && hasAmtCol) {
      headerRowIdx = i;
      break;
    }
    const nonEmpty = cells.filter(Boolean);
    if (nonEmpty.length >= 2 && headerRowIdx === 0) {
      headerRowIdx = i;
    }
  }

  const rawHeaders = (matrix[headerRowIdx] || []).map(h => String(h ?? '').trim());
  const normHeaders = rawHeaders.map(h => h.toLowerCase());

  const findCol = (patterns) => normHeaders.findIndex(h => patterns.some(p => h.includes(p)));

  const colMap = {
    date: findCol(['receipt date', 'receipt_date', 'date', 'scanned']),
    description: findCol(['document title', 'description', 'particular', 'detail', 'title', 'item', 'remark']),
    establishment: findCol(['establishment', 'source', 'store', 'vendor', 'payee', 'branch', 'supplier']),
    orNumber: findCol(['invoice / or', 'or / ref', 'or#', 'or no', 'ref', 'invoice', 'receipt #', 'receipt no']),
    amount: findCol(['amount', 'total', 'sales', 'expense', 'price', 'php']),
  };

  if (colMap.date === -1) colMap.date = 0;
  if (colMap.amount === -1) colMap.amount = Math.min(4, Math.max(1, rawHeaders.length - 1));

  const parsedRows = [];
  for (let r = headerRowIdx + 1; r < matrix.length; r++) {
    const row = matrix[r] || [];
    const joined = row.map(c => String(c ?? '').trim()).filter(Boolean).join(' ').toLowerCase();
    if (!joined) continue;
    // Skip summary/footer rows from KM100 Audit Exports
    if (joined.includes('total amount (php)') || joined.includes('official audit copy') || joined.startsWith('total amount')) {
      continue;
    }

    const rawDate = row[colMap.date];
    const rawDesc = colMap.description >= 0 ? row[colMap.description] : '';
    const rawEst = colMap.establishment >= 0 ? row[colMap.establishment] : '';
    const rawOr = colMap.orNumber >= 0 ? row[colMap.orNumber] : '';
    const rawAmt = row[colMap.amount];

    const receiptDate = normalizeImportDate(rawDate);
    const amount = parseImportAmount(rawAmt);
    const description = String(rawDesc ?? '').trim();
    const establishment = String(rawEst ?? '').trim() || defaultBranch;
    const orNumber = String(rawOr ?? '').trim();

    const errors = [];
    if (!receiptDate) errors.push('Invalid or missing date');
    if (!(amount > 0)) errors.push('Amount must be > 0');

    parsedRows.push({
      rowNumber: r + 1,
      receipt_date: receiptDate,
      raw_date: String(rawDate ?? '').trim(),
      description,
      establishment,
      or_number: orNumber,
      amount,
      valid: errors.length === 0,
      errors,
    });
  }

  const validRows = parsedRows.filter(r => r.valid);
  const totalAmount = Math.round(validRows.reduce((sum, r) => sum + r.amount, 0) * 100) / 100;

  return {
    fileName: file.name,
    rows: parsedRows,
    totalRows: parsedRows.length,
    validCount: validRows.length,
    invalidCount: parsedRows.length - validRows.length,
    totalAmount,
  };
};
