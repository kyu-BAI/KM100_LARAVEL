import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { X, Upload, FileSpreadsheet, Download, CheckCircle2, AlertTriangle, Trash2 } from 'lucide-react';
import { downloadImportTemplate, parseImportSpreadsheet } from '../../services/excelService';
import { backend } from '../../services/backendAdapter';
import { RADIUS, SURFACES, ELEVATION } from '../../styles/themeStyles';

const BRANCH_OPTIONS = ['PETC', 'Knoah Mari', 'Red Goose', 'STC'];

function formatPeso(n) {
  return `₱${(Number(n) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function ImportRecordsModal({
  visible = false,
  onClose,
  onSuccess,
  defaultEntity = 'PETC',
  defaultEntryType = null,
  isLight = true,
  isMobile = false,
  palette = null,
}) {
  const [entryType, setEntryType] = useState(defaultEntryType === 'sales' || defaultEntryType === 'expenses' ? defaultEntryType : null);
  const [entity, setEntity] = useState(BRANCH_OPTIONS.includes(defaultEntity) ? defaultEntity : 'PETC');
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [parseError, setParseError] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!visible) return;
    setEntryType(defaultEntryType === 'sales' || defaultEntryType === 'expenses' ? defaultEntryType : null);
    setEntity(BRANCH_OPTIONS.includes(defaultEntity) ? defaultEntity : 'PETC');
    setParseError('');
    setUploadedFiles([]);
    setSkipDuplicates(true);
    setIsDragging(false);
  }, [visible, defaultEntity, defaultEntryType]);

  const combinedRows = useMemo(
    () => uploadedFiles.flatMap(f => f.rows.map(r => ({ ...r, sourceFile: f.fileName }))),
    [uploadedFiles]
  );

  const validRows = useMemo(
    () => combinedRows.filter(r => r.valid),
    [combinedRows]
  );

  const invalidCount = combinedRows.length - validRows.length;

  const validTotal = useMemo(
    () => Math.round(validRows.reduce((s, r) => s + (Number(r.amount) || 0), 0) * 100) / 100,
    [validRows]
  );

  const hasChosenType = entryType === 'sales' || entryType === 'expenses';
  const accentColor = entryType === 'expenses' ? '#dc2626' : '#059669';
  const accentSoft = entryType === 'expenses' ? 'rgba(239, 68, 68, 0.12)' : 'rgba(16, 185, 129, 0.12)';
  const accentBorder = entryType === 'expenses' ? 'rgba(239, 68, 68, 0.35)' : 'rgba(16, 185, 129, 0.35)';
  const primaryHex = palette?.primary || '#ea580c';

  const processFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter(Boolean);
    if (!files.length) return;
    if (!hasChosenType) {
      setParseError('Please choose Sales or Expenses first before uploading files.');
      return;
    }

    setParsing(true);
    setParseError('');
    const nextEntries = [];
    const fileErrors = [];

    for (const file of files) {
      try {
        const result = await parseImportSpreadsheet(file, entity);
        nextEntries.push({
          id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
          ...result,
        });
      } catch (err) {
        fileErrors.push(`${file.name}: ${err?.message || 'Unable to read file'}`);
      }
    }

    if (nextEntries.length > 0) {
      setUploadedFiles(prev => [...prev, ...nextEntries]);
    }
    if (fileErrors.length > 0) {
      setParseError(fileErrors.join(' • '));
    }
    setParsing(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileSelected = async (e) => {
    await processFiles(e.target?.files);
  };

  const removeFile = (fileId) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const handleImportSubmit = async () => {
    if (!hasChosenType || validRows.length === 0 || importing) return;

    setImporting(true);
    setParseError('');
    try {
      const payloadRows = validRows.map(r => ({
        receipt_date: r.receipt_date,
        description: r.description,
        establishment: r.establishment || entity,
        or_number: r.or_number,
        amount: r.amount,
      }));

      // Batch in chunks of 500 to stay within backend request limits cleanly
      let totalImported = 0;
      let totalSkipped = 0;
      let totalAmount = 0;

      for (let i = 0; i < payloadRows.length; i += 500) {
        const chunk = payloadRows.slice(i, i + 500);
        const res = await backend.importReceipts({
          entity,
          entryType,
          rows: chunk,
          skipDuplicates,
        });

        if (res.error) {
          const msg = res.error?.data?.message || res.error?.message || 'Import failed.';
          setParseError(msg);
          return;
        }

        totalImported += Number(res.data?.imported_count ?? 0);
        totalSkipped += Number(res.data?.skipped_count ?? 0);
        totalAmount += Number(res.data?.total_amount ?? 0);
      }

      if (onSuccess) {
        onSuccess(
          { imported_count: totalImported, skipped_count: totalSkipped, total_amount: Math.round(totalAmount * 100) / 100 },
          { entity, entryType, fileCount: uploadedFiles.length }
        );
      }
      if (onClose) onClose();
    } catch (err) {
      setParseError(err?.message || 'Import failed.');
    } finally {
      setImporting(false);
    }
  };

  const cardBg = isLight ? SURFACES.card : '#111827';
  const borderCol = isLight ? SURFACES.border : '#1f2937';
  const textCol = isLight ? SURFACES.textPrimary : '#f8fafc';
  const mutedCol = isLight ? SURFACES.textMuted : '#94a3b8';
  const subtleBg = isLight ? SURFACES.subtle : '#1e293b';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(15, 23, 42, 0.55)',
          alignItems: 'center',
          justifyContent: 'center',
          padding: isMobile ? 12 : 24,
        }}
      >
        <View
          style={{
            width: '100%',
            maxWidth: 780,
            maxHeight: '92%',
            backgroundColor: cardBg,
            borderRadius: RADIUS.lg,
            borderWidth: 1,
            borderColor: borderCol,
            boxShadow: ELEVATION.modal,
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 20,
              paddingVertical: 15,
              borderBottomWidth: 1,
              borderBottomColor: borderCol,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: RADIUS.sm,
                  backgroundColor: hasChosenType ? accentSoft : subtleBg,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <FileSpreadsheet size={17} color={hasChosenType ? accentColor : primaryHex} />
              </View>
              <View>
                <Text style={{ fontSize: 15, fontWeight: '800', color: textCol }}>
                  Import Existing Records
                </Text>
                <Text style={{ fontSize: 11.5, color: mutedCol }}>
                  Choose Sales or Expenses first, then upload one or multiple Excel / CSV files
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={{
                width: 30,
                height: 30,
                borderRadius: 999,
                backgroundColor: subtleBg,
                alignItems: 'center',
                justifyContent: 'center',
              }}
              accessibilityRole="button"
              accessibilityLabel="Close import modal"
            >
              <X size={16} color={mutedCol} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={{ flexShrink: 1 }}
            contentContainerStyle={{ padding: 20, gap: 16 }}
            showsVerticalScrollIndicator={true}
          >
            {/* Step 1: Choose Sales vs Expenses FIRST + Branch */}
            <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: 14 }}>
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: mutedCol, letterSpacing: 0.4 }}>
                  1. CHOOSE ENTRY TYPE FIRST *
                </Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {[
                    { id: 'sales', label: 'Sales', sub: 'Money In', color: '#059669', soft: 'rgba(16, 185, 129, 0.12)', border: 'rgba(16, 185, 129, 0.45)' },
                    { id: 'expenses', label: 'Expenses', sub: 'Money Out', color: '#dc2626', soft: 'rgba(239, 68, 68, 0.12)', border: 'rgba(239, 68, 68, 0.45)' },
                  ].map((opt) => {
                    const active = entryType === opt.id;
                    return (
                      <TouchableOpacity
                        key={opt.id}
                        onPress={() => {
                          setEntryType(opt.id);
                          setParseError('');
                        }}
                        style={{
                          flex: 1,
                          paddingVertical: 10,
                          paddingHorizontal: 10,
                          borderRadius: RADIUS.sm,
                          borderWidth: active ? 2 : 1,
                          borderColor: active ? opt.border : borderCol,
                          backgroundColor: active ? opt.soft : subtleBg,
                          alignItems: 'center',
                        }}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                      >
                        <Text style={{ fontSize: 13.5, fontWeight: '800', color: active ? opt.color : textCol }}>
                          {opt.label}
                        </Text>
                        <Text style={{ fontSize: 10.5, fontWeight: '600', color: active ? opt.color : mutedCol }}>
                          {opt.sub}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={{ flex: 1.3, gap: 6 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: mutedCol, letterSpacing: 0.4 }}>
                  2. BRANCH / ESTABLISHMENT
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {BRANCH_OPTIONS.map((b) => {
                    const active = entity === b;
                    return (
                      <TouchableOpacity
                        key={b}
                        onPress={() => setEntity(b)}
                        style={{
                          paddingHorizontal: 11,
                          paddingVertical: 10,
                          borderRadius: RADIUS.sm,
                          borderWidth: 1,
                          borderColor: active ? primaryHex : borderCol,
                          backgroundColor: active ? (isLight ? '#fff7ed' : 'rgba(234, 88, 12, 0.15)') : subtleBg,
                        }}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                      >
                        <Text style={{ fontSize: 12, fontWeight: active ? '800' : '600', color: active ? primaryHex : textCol }}>
                          {b}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </View>

            {/* Step 2: Template + Multi-File Upload Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                if (hasChosenType) setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={async (e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer?.files?.length) {
                  await processFiles(e.dataTransfer.files);
                }
              }}
              style={{
                borderRadius: 12,
                border: `1.5px dashed ${isDragging ? accentColor : (isLight ? '#cbd5e1' : '#334155')}`,
                backgroundColor: isDragging ? accentSoft : subtleBg,
                padding: 16,
                opacity: hasChosenType ? 1 : 0.65,
                transition: 'border-color 140ms ease, background-color 140ms ease',
              }}
            >
              <View style={{ flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'flex-start' : 'center', justifyContent: 'space-between', gap: 10 }}>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: textCol }}>
                    {hasChosenType
                      ? `3. Upload ${entryType === 'sales' ? 'Sales' : 'Expenses'} Files (.xlsx, .xls, .csv)`
                      : '3. Select Sales or Expenses above to unlock file upload'}
                  </Text>
                  <Text style={{ fontSize: 11.5, color: mutedCol }}>
                    You can select or drag multiple Excel/CSV files at once (including exported KM100 reports).
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <TouchableOpacity
                    onPress={() => hasChosenType && downloadImportTemplate(entryType, entity)}
                    disabled={!hasChosenType}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                      paddingHorizontal: 11,
                      paddingVertical: 8,
                      borderRadius: RADIUS.sm,
                      borderWidth: 1,
                      borderColor: borderCol,
                      backgroundColor: cardBg,
                      opacity: hasChosenType ? 1 : 0.5,
                    }}
                    accessibilityRole="button"
                  >
                    <Download size={13} color={mutedCol} />
                    <Text style={{ fontSize: 12, fontWeight: '700', color: textCol }}>
                      Download Template
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => hasChosenType && fileInputRef.current?.click()}
                    disabled={!hasChosenType || parsing}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                      borderRadius: RADIUS.sm,
                      backgroundColor: hasChosenType ? accentColor : (isLight ? '#94a3b8' : '#475569'),
                      opacity: parsing ? 0.7 : 1,
                    }}
                    accessibilityRole="button"
                  >
                    {parsing ? <ActivityIndicator size="small" color="#ffffff" /> : <Upload size={13} color="#ffffff" />}
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#ffffff' }}>
                      {uploadedFiles.length > 0 ? 'Add More Files' : 'Select Files'}
                    </Text>
                  </TouchableOpacity>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    multiple
                    onChange={handleFileSelected}
                    style={{ display: 'none' }}
                  />
                </View>
              </View>
            </div>

            {/* Uploaded Files Chips */}
            {uploadedFiles.length > 0 ? (
              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: mutedCol }}>
                  {`UPLOADED FILES (${uploadedFiles.length})`}
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {uploadedFiles.map((uf) => (
                    <View
                      key={uf.id}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 8,
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                        borderRadius: RADIUS.sm,
                        borderWidth: 1,
                        borderColor: borderCol,
                        backgroundColor: cardBg,
                      }}
                    >
                      <FileSpreadsheet size={13} color={accentColor} />
                      <Text numberOfLines={1} style={{ fontSize: 11.5, fontWeight: '700', color: textCol, maxWidth: 180 }}>
                        {uf.fileName}
                      </Text>
                      <Text style={{ fontSize: 11, color: mutedCol, fontVariant: ['tabular-nums'] }}>
                        {`${uf.validCount} rows • ${formatPeso(uf.totalAmount)}`}
                      </Text>
                      <TouchableOpacity
                        onPress={() => removeFile(uf.id)}
                        accessibilityRole="button"
                        accessibilityLabel={`Remove ${uf.fileName}`}
                        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                      >
                        <Trash2 size={13} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}

            {/* Error Notice */}
            {parseError ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  padding: 12,
                  borderRadius: RADIUS.sm,
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  borderWidth: 1,
                  borderColor: 'rgba(239, 68, 68, 0.3)',
                }}
              >
                <AlertTriangle size={15} color="#ef4444" />
                <Text style={{ flex: 1, fontSize: 12, fontWeight: '600', color: '#dc2626' }}>
                  {parseError}
                </Text>
              </View>
            ) : null}

            {/* Preview & Summary */}
            {combinedRows.length > 0 ? (
              <View style={{ gap: 10 }}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    <View style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(16,185,129,0.12)' }}>
                      <Text style={{ fontSize: 11.5, fontWeight: '700', color: '#059669' }}>
                        {`${validRows.length} Ready`}
                      </Text>
                    </View>
                    {invalidCount > 0 ? (
                      <View style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(239,68,68,0.12)' }}>
                        <Text style={{ fontSize: 11.5, fontWeight: '700', color: '#dc2626' }}>
                          {`${invalidCount} Invalid (skipped)`}
                        </Text>
                      </View>
                    ) : null}
                    <View style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: subtleBg }}>
                      <Text style={{ fontSize: 11.5, fontWeight: '800', color: textCol, fontVariant: ['tabular-nums'] }}>
                        {`Total: ${formatPeso(validTotal)}`}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={() => setSkipDuplicates(prev => !prev)}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: skipDuplicates }}
                  >
                    <View
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 4,
                        borderWidth: 1.5,
                        borderColor: skipDuplicates ? accentColor : mutedCol,
                        backgroundColor: skipDuplicates ? accentColor : 'transparent',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {skipDuplicates ? <CheckCircle2 size={11} color="#ffffff" /> : null}
                    </View>
                    <Text style={{ fontSize: 11.5, fontWeight: '600', color: mutedCol }}>
                      Skip duplicates already saved
                    </Text>
                  </TouchableOpacity>
                </View>

                <View
                  style={{
                    borderRadius: RADIUS.sm,
                    borderWidth: 1,
                    borderColor: borderCol,
                    maxHeight: 240,
                    overflow: 'hidden',
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      paddingHorizontal: 10,
                      paddingVertical: 8,
                      backgroundColor: subtleBg,
                      borderBottomWidth: 1,
                      borderBottomColor: borderCol,
                    }}
                  >
                    <Text style={{ width: 92, fontSize: 10.5, fontWeight: '800', color: mutedCol }}>DATE</Text>
                    <Text style={{ flex: 1.5, fontSize: 10.5, fontWeight: '800', color: mutedCol }}>DESCRIPTION</Text>
                    <Text style={{ flex: 1, fontSize: 10.5, fontWeight: '800', color: mutedCol }}>SOURCE</Text>
                    <Text style={{ width: 96, fontSize: 10.5, fontWeight: '800', color: mutedCol, textAlign: 'right' }}>AMOUNT</Text>
                    <Text style={{ width: 82, fontSize: 10.5, fontWeight: '800', color: mutedCol, textAlign: 'right' }}>STATUS</Text>
                  </View>

                  <ScrollView style={{ maxHeight: 200 }}>
                    {combinedRows.slice(0, 150).map((row, idx) => (
                      <View
                        key={`imp-row-${row.sourceFile}-${row.rowNumber}-${idx}`}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          paddingHorizontal: 10,
                          paddingVertical: 7,
                          borderBottomWidth: 1,
                          borderBottomColor: isLight ? '#f1f5f9' : '#1e293b',
                          backgroundColor: row.valid ? 'transparent' : 'rgba(239, 68, 68, 0.05)',
                        }}
                      >
                        <Text style={{ width: 92, fontSize: 11.5, color: textCol, fontVariant: ['tabular-nums'] }}>
                          {row.receipt_date || row.raw_date || '—'}
                        </Text>
                        <Text numberOfLines={1} style={{ flex: 1.5, fontSize: 11.5, color: textCol, paddingRight: 8 }}>
                          {row.description || `${entity} ${entryType === 'sales' ? 'Sales' : 'Expense'}`}
                        </Text>
                        <Text numberOfLines={1} style={{ flex: 1, fontSize: 11.5, color: mutedCol, paddingRight: 8 }}>
                          {row.establishment}
                        </Text>
                        <Text style={{ width: 96, fontSize: 11.5, fontWeight: '700', color: textCol, textAlign: 'right', fontVariant: ['tabular-nums'] }}>
                          {formatPeso(row.amount)}
                        </Text>
                        <Text
                          numberOfLines={1}
                          style={{
                            width: 82,
                            fontSize: 10.5,
                            fontWeight: '700',
                            textAlign: 'right',
                            color: row.valid ? '#059669' : '#dc2626',
                          }}
                        >
                          {row.valid ? 'Ready' : row.errors[0]}
                        </Text>
                      </View>
                    ))}
                  </ScrollView>
                </View>
              </View>
            ) : null}
          </ScrollView>

          {/* Footer */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 10,
              paddingHorizontal: 20,
              paddingVertical: 14,
              borderTopWidth: 1,
              borderTopColor: borderCol,
              backgroundColor: subtleBg,
            }}
          >
            <TouchableOpacity
              onPress={onClose}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 9,
                borderRadius: RADIUS.sm,
                borderWidth: 1,
                borderColor: borderCol,
                backgroundColor: cardBg,
              }}
              accessibilityRole="button"
            >
              <Text style={{ fontSize: 12.5, fontWeight: '700', color: mutedCol }}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleImportSubmit}
              disabled={!hasChosenType || validRows.length === 0 || importing}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                paddingHorizontal: 16,
                paddingVertical: 9,
                borderRadius: RADIUS.sm,
                backgroundColor: hasChosenType && validRows.length > 0 ? accentColor : (isLight ? '#cbd5e1' : '#334155'),
                borderWidth: 1,
                borderColor: hasChosenType && validRows.length > 0 ? accentBorder : 'transparent',
                opacity: importing ? 0.75 : 1,
              }}
              accessibilityRole="button"
            >
              {importing ? <ActivityIndicator size="small" color="#ffffff" /> : null}
              <Text style={{ fontSize: 12.5, fontWeight: '800', color: '#ffffff' }}>
                {importing
                  ? 'Importing...'
                  : hasChosenType
                    ? `Import ${validRows.length} ${entryType === 'sales' ? 'Sales' : 'Expense'}${validRows.length === 1 ? '' : 's'}`
                    : 'Choose Sales or Expenses'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
