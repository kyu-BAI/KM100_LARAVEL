/**
 * KM100 Database Mappers
 *
 * Transforms between MySQL snake_case database columns and frontend camelCase attributes.
 */

function toLocalDateYMD(raw) {
  if (!raw) return '';
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return '';
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export function mapFromDb(row, tableName = '') {
  if (!row) return null;

  // Determine category accurately based on category field, source table, or filename
  let rawCat = row.category;
  const fileName = row.file_name || '';
  const tbl = (tableName || '').toLowerCase();

  const isSalesTbl = tbl.endsWith('_sales_receipts');
  const isIncomeTbl = tbl.endsWith('_income_receipts') || tbl === 'income_receipts';
  const isInsuranceTbl = tbl.endsWith('_insurance_receipts');
  const isConsumablesTbl = tbl.endsWith('_consumables_receipts') || tbl === 'consumables_receipts';
  const isVoucherTbl = tbl.endsWith('_voucher_receipts') || tbl === 'voucher_receipts';

  if (!rawCat || (rawCat === 'Expenses' && (
    isSalesTbl ||
    isIncomeTbl ||
    isInsuranceTbl ||
    isConsumablesTbl ||
    isVoucherTbl ||
    fileName.includes('SALES') ||
    fileName.includes('INC') ||
    fileName.includes('INS') ||
    fileName.includes('CNS') ||
    fileName.includes('VCH')
  ))) {
    if (isSalesTbl || fileName.includes('SALES')) {
      rawCat = tbl === 'petc_sales_receipts' ? 'PETC Sales' : 'Sales';
    } else if (isInsuranceTbl || fileName.includes('INS')) {
      rawCat = tbl === 'petc_insurance_receipts' ? 'PETC Insurance' : 'Insurance';
    } else if (isIncomeTbl || fileName.includes('INC')) {
      rawCat = tbl === 'petc_income_receipts' ? 'PETC Income' : 'Income';
    } else if (isConsumablesTbl || fileName.includes('CNS')) {
      rawCat = 'Consumables';
    } else if (isVoucherTbl || fileName.includes('VCH')) {
      rawCat = 'Vouchers';
    } else if (!rawCat) {
      rawCat = 'Expenses';
    }
  }

  // Derive category_id accurately
  let rawCatId = row.category_id;
  if (!rawCatId || (rawCatId === 'expenses' && rawCat !== 'Expenses')) {
    if (rawCat === 'PETC Sales') rawCatId = 'petc-sales';
    else if (rawCat === 'Sales') rawCatId = 'sales';
    else if (rawCat === 'PETC Income') rawCatId = 'petc-income';
    else if (rawCat === 'Income') rawCatId = 'income';
    else if (rawCat === 'PETC Insurance') rawCatId = 'petc-insurance';
    else if (rawCat === 'Insurance') rawCatId = 'insurance';
    else if (rawCat === 'Consumables') rawCatId = 'consumables';
    else if (rawCat === 'Vouchers') rawCatId = 'vouchers';
    else rawCatId = rawCat.toLowerCase().replace(/\s+/g, '-');
  }

  // Derive entity accurately
  let rawEntity = row.entity;
  if (!rawEntity) {
    if (tbl.startsWith('knoah_mari_') || fileName.includes('-KM')) {
      rawEntity = 'Knoah Mari';
    } else if (tbl.startsWith('red_goose_') || fileName.includes('-RG')) {
      rawEntity = 'Red Goose';
    } else if (tbl.startsWith('stc_') || fileName.includes('-STC')) {
      rawEntity = 'STC';
    } else {
      rawEntity = 'PETC';
    }
  }

  const scanDate = row.scanned_at
    ? toLocalDateYMD(row.scanned_at)
    : (row.created_at ? toLocalDateYMD(row.created_at) : '');
  const recDate = row.receipt_date || row.preview_data?.receipt_date || '';

  const preview = row.preview_data || {};
  const supplier = preview.supplier || (row.establishment && row.establishment !== rawEntity ? row.establishment : '') || '';
  const orSiNo = preview.orSiNo || preview.or_si_no || '';
  const unitCost = Number(preview.unitCost || preview.unit_cost) || (Number(row.quantity) > 0 && Number(row.amount) > 0 ? (Number(row.amount) / Number(row.quantity)) : 0);
  const itemNo = preview.itemNo || preview.item_no || '';

  return {
    id: row.id,
    fileName: row.file_name,
    title: row.title || row.file_name,
    establishment: row.establishment || row.preview_data?.establishment || '',
    supplier: supplier,
    orSiNo: orSiNo,
    unitCost: unitCost,
    itemNo: itemNo,
    receiptDate: recDate,
    scannedDate: scanDate,
    description: row.description || row.preview_data?.description || '',
    category: rawCat,
    categoryId: rawCatId,
    subCategory: row.sub_category || (rawEntity ? `${rawEntity} ${rawCat}` : rawCat),
    subCategoryId: row.sub_category_id || '',
    entity: rawEntity,
    year: row.year ? String(row.year) : '',
    month: row.month ? String(row.month).toUpperCase() : '',
    amount: Number(row.amount) || 0,
    currency: row.currency || 'PHP',
    quantity: Number(row.quantity) || 1,
    unit: row.unit || 'receipt',
    status: row.status || 'Active',
    fileFormat: row.file_format || 'JPG',
    fileSize: row.file_size || '0 KB',
    filePath: row.file_path || '',
    notes: row.notes || '',
    tags: Array.isArray(row.tags) ? row.tags : [],
    previewData: row.preview_data || null,
    createdAt: row.created_at ? toLocalDateYMD(row.created_at) : '',
    updatedAt: row.updated_at ? toLocalDateYMD(row.updated_at) : ''
  };
}

export function mapToDb(item) {
  const preview = item.previewData || {};
  if (item.supplier) preview.supplier = item.supplier;
  if (item.orSiNo) preview.orSiNo = item.orSiNo;
  if (item.unitCost !== undefined) preview.unitCost = item.unitCost;
  if (item.itemNo) preview.itemNo = item.itemNo;

  return {
    id: item.id,
    file_name: item.fileName || item.title || 'document.pdf',
    title: item.title || item.fileName || 'Untitled Document',
    establishment: item.establishment || item.supplier || '',
    receipt_date: item.receiptDate || '',
    description: item.description || '',
    category: item.category || '',
    category_id: item.categoryId || '',
    sub_category: item.subCategory || '',
    sub_category_id: item.subCategoryId || '',
    entity: item.entity || '',
    year: item.year !== undefined && item.year !== null ? String(item.year) : '',
    month: item.month || '',
    amount: Number(item.amount) || 0,
    currency: item.currency || 'PHP',
    quantity: Number(item.quantity) || 0,
    unit: item.unit || '',
    status: item.status || 'Active',
    file_format: item.fileFormat || 'PDF',
    file_size: item.fileSize || '0 KB',
    file_path: item.filePath || '',
    notes: item.notes || '',
    tags: Array.isArray(item.tags) ? item.tags : [],
    preview_data: preview,
    updated_at: new Date().toISOString()
  };
}
