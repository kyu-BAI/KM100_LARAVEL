import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Modal,
  ActivityIndicator,
  Image
} from 'react-native';
import {
  FileText,
  FileSpreadsheet,
  Calendar,
  X,
  CheckCircle2,
  AlertTriangle,
  UploadCloud,
  Camera,
  Package,
  ArrowLeft,
  Check,
  RefreshCw,
  Receipt,
  Maximize2,
  RotateCw,
  RotateCcw,
  Building2,
  CreditCard,
  Smartphone,
  Edit3,
  ChevronDown,
  ChevronUp,
  ListFilter,
  Plus,
  Trash2,
  Edit2
} from 'lucide-react';
import { RECEIPT_TYPES } from '../../constants/receiptTypes';
import { rotateImageDataUrl } from '../../services/imageService';
import { DEFAULT_BRAND } from '../../constants/branding';

export default function AddDocumentModal({
  showAddModal,
  addMode,
  setAddMode,
  closeAddModal,
  stopCamera,
  startCamera,
  flipCamera,
  cameraActive,
  videoRef,
  insertedFile,
  setInsertedFile,
  isUploading,
  handleDeviceFileSelect,
  handleSaveInsertedFile,
  selectedReceiptType,
  setSelectedReceiptType,
  capturedReceiptPhoto,
  setCapturedReceiptPhoto,
  isSavingScan,
  isOcrProcessing,
  ocrStatusText,
  ocrProgress,
  ocrEstablishment,
  setOcrEstablishment,
  ocrReceiptDate,
  setOcrReceiptDate,
  ocrDescription,
  setOcrDescription,
  ocrAmount,
  setOcrAmount,
  ocrOrNumber,
  setOcrOrNumber,
  isOcrVerifiedView,
  setIsOcrVerifiedView,
  ocrValidationError,
  setOcrValidationError,
  ocrReceiptName,
  setOcrReceiptName,
  ocrLineItems,
  setOcrLineItems,
  saveVerifiedReceiptToDatabase,
  captureCameraSnapshotAndAutoSave,
  handleReceiptPhotoSelect,
  isAdmin,
  isKnoahEmployee,
  isRedGooseEmployee,
  isPetcEmployee,
  isStcEmployee,
  isConsumablesEmployee,
  isSalesIncomeEmployee,
  currentUser,
  activeNav,
  handleProcessReceiptPhoto,
  consumableEntity,
  setConsumableEntity,
  allItems,
  consumableName,
  setConsumableName,
  consumableQty,
  setConsumableQty,
  consumableUnit,
  setConsumableUnit,
  consumableAmount,
  setConsumableAmount,
  consumableDate,
  setConsumableDate,
  consumableNotes,
  setConsumableNotes,
  consumableStatus,
  setConsumableStatus,
  consumableSupplier,
  setConsumableSupplier,
  consumableOrSiNo,
  setConsumableOrSiNo,
  consumableUnitCost,
  setConsumableUnitCost,
  consumableItemNo,
  setConsumableItemNo,
  editingConsumableId,
  isSavingConsumable,
  handleSaveStoreConsumable,
  isLight,
  isMobile,
  isSmallMobile = false,
  styles,
  palette
}) {
  const p = palette || DEFAULT_BRAND.palette;
  const userDept = (currentUser?.department || currentUser?.assignedBranch || '').toLowerCase();
  const hasAllBranchesScope = userDept.includes('all');
  const isKnoahUser = isKnoahEmployee || userDept.includes('knoah');
  const isRedGooseUser = isRedGooseEmployee || userDept.includes('red');
  const isPetcUser = isPetcEmployee || (userDept.includes('petc') || userDept.includes('office'));

  const isStcUser = isStcEmployee || userDept === 'stc';

  const navSub = (activeNav?.subCategory || '').toLowerCase();
  const isPetcOfficeSupplies = activeNav?.type === 'consumables' && (
    navSub.includes('petc') || navSub.includes('office') || (!activeNav?.subCategory && isPetcUser)
  );
  const isStoreConsumables = activeNav?.type === 'consumables' && (
    (activeNav?.subCategory && (navSub.includes('knoah') || navSub.includes('red') || navSub.includes('stc'))) ||
    (!activeNav?.subCategory && (isKnoahUser || isRedGooseUser || isStcUser))
  );
  const isAnyConsumables = activeNav?.type === 'consumables';
  const [previewZoomed, setPreviewZoomed] = useState(false);
  const [isRotatingPhoto, setIsRotatingPhoto] = useState(false);
  const [receiptLengthMode, setReceiptLengthMode] = useState('short'); // 'short' | 'long'
  const [longReceiptShots, setLongReceiptShots] = useState([]);

  const captureLongReceiptShot = () => {
    if (!videoRef?.current) return;
    const maxW = 1280;
    let w = videoRef.current.videoWidth || 1280;
    let h = videoRef.current.videoHeight || 960;
    if (w > maxW) {
      h = Math.round((h * maxW) / w);
      w = maxW;
    }
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(videoRef.current, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    setLongReceiptShots(prev => [...prev, { dataUrl, width: w, height: h }]);
  };

  const finishLongReceiptCapture = async () => {
    if (longReceiptShots.length === 0) return;
    if (longReceiptShots.length === 1) {
      const single = longReceiptShots[0].dataUrl;
      setLongReceiptShots([]);
      await captureCameraSnapshotAndAutoSave(single);
      return;
    }
    const loadImg = (src) => new Promise((resolve) => {
      const img = new window.Image();
      img.onload = () => resolve(img);
      img.src = src;
    });
    const imgs = await Promise.all(longReceiptShots.map(s => loadImg(s.dataUrl)));
    const totalWidth = Math.max(...imgs.map(i => i.width));
    const totalHeight = imgs.reduce((sum, i) => sum + i.height, 0);
    const canvas = document.createElement('canvas');
    canvas.width = totalWidth;
    canvas.height = totalHeight;
    const ctx = canvas.getContext('2d');
    let y = 0;
    for (const img of imgs) {
      ctx.drawImage(img, 0, y, img.width, img.height);
      y += img.height;
    }
    const stitchedDataUrl = canvas.toDataURL('image/jpeg', 0.65);
    setLongReceiptShots([]);
    await captureCameraSnapshotAndAutoSave(stitchedDataUrl);
  };
  const [isLineItemsExpanded, setIsLineItemsExpanded] = useState(true);
  const [isEditingLineItems, setIsEditingLineItems] = useState(false);

  // Helper to update a field in a specific line item
  const handleUpdateLineItem = (index, field, value) => {
    if (!setOcrLineItems) return;
    setOcrLineItems(prev => {
      const updated = [...(prev || [])];
      const item = { ...(updated[index] || {}) };
      item[field] = value;

      // Auto-recalculate amount if qty and unitPrice are changed
      if (field === 'qty' || field === 'unitPrice') {
        const q = parseFloat(field === 'qty' ? value : item.qty) || 0;
        const p = parseFloat(field === 'unitPrice' ? value : item.unitPrice) || 0;
        if (q > 0 && p > 0) {
          item.amount = Math.round(q * p * 100) / 100;
        }
      }
      updated[index] = item;
      return updated;
    });
  };

  // Helper to add a new blank line item entry
  const handleAddLineItem = () => {
    if (!setOcrLineItems) return;
    setOcrLineItems(prev => [
      ...(prev || []),
      { qty: '1', unit: 'PCS', name: '', unitPrice: 0, amount: 0 }
    ]);
    if (!isLineItemsExpanded) setIsLineItemsExpanded(true);
    if (!isEditingLineItems) setIsEditingLineItems(true);
  };

  // Helper to remove a line item entry
  const handleRemoveLineItem = (index) => {
    if (!setOcrLineItems) return;
    setOcrLineItems(prev => prev.filter((_, i) => i !== index));
  };

  // Helper to sync line items total sum with receipt total amount field
  const handleSyncTotalFromLineItems = () => {
    if (!ocrLineItems || !setOcrAmount) return;
    const sum = ocrLineItems.reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0);
    setOcrAmount(sum > 0 ? sum.toFixed(2) : '0.00');
  };

  const handleRotateCapturedPhoto = async (deg) => {
    if (!capturedReceiptPhoto || isRotatingPhoto) return;
    setIsRotatingPhoto(true);
    try {
      const rotated = await rotateImageDataUrl(capturedReceiptPhoto, deg, 0.88);
      if (rotated && setCapturedReceiptPhoto) {
        setCapturedReceiptPhoto(rotated);
      }
    } catch (e) {
      console.warn('Failed to rotate photo:', e);
    } finally {
      setIsRotatingPhoto(false);
    }
  };
  return (
    <Modal visible={showAddModal} transparent animationType="fade">
      <View style={[styles.modalOverlay, isMobile && styles.modalOverlayMobile]}>
        <View style={[styles.formModalContainer, isMobile && styles.modalContainerMobile, isLight && styles.formModalContainerLight]}>
          {/* Modal Header */}
          <View style={[styles.modalHeader, isMobile && styles.modalHeaderMobile, isLight && styles.modalHeaderLight]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
              {addMode !== 'options' && !editingConsumableId ? (
                <TouchableOpacity
                  onPress={() => {
                    stopCamera();
                    setAddMode('options');
                  }}
                  style={styles.backModalBtn}
                >
                  <ArrowLeft size={18} color={p.primary} />
                </TouchableOpacity>
              ) : (
                <View style={{
                  width: 32,
                  height: 32,
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden'
                }}>
                  <Image
                    source={{ uri: '/km100-logo.png' }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="contain"
                  />
                </View>
              )}
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[styles.modalTitle, isMobile && { fontSize: 15 }, isLight && styles.modalTitleLight]} numberOfLines={1}>
                  {addMode === 'options' && 'Add Document'}
                  {addMode === 'insert' && 'Insert Document from Device'}
                  {addMode === 'scan' && 'Scan Receipt Document'}
                  {addMode === 'store-consumable' && (editingConsumableId
                    ? (consumableEntity === 'PETC' ? 'Edit Office Supply' : 'Edit Store Consumable')
                    : (consumableEntity === 'PETC' ? 'Add Office Supplies' : 'Add Store Consumable'))}
                </Text>
                <Text style={[styles.modalHeaderSub, isMobile && { fontSize: 11 }, isLight && styles.viewerSubtitleLight]} numberOfLines={1}>
                  {addMode === 'options' && (isAnyConsumables ? 'Choose an option to add supplies or documents' : 'Choose one of the two options below to add records')}
                  {addMode === 'insert' && `Target Category: ${activeNav?.label || 'General'}`}
                  {addMode === 'scan' && 'Choose receipt type and capture with camera'}
                  {addMode === 'store-consumable' && (editingConsumableId
                    ? `Quickly update quantity, stock status, or details for ${consumableEntity || 'PETC'}`
                    : (consumableEntity === 'PETC' ? 'Record office supplies inventory for PETC' : `Record store consumable inventory for ${consumableEntity || 'Store'}`))}
                </Text>
              </View>
            </View>

            <TouchableOpacity onPress={closeAddModal} style={[styles.modalCloseBtn, isLight && styles.modalCloseBtnLight]}>
              <X size={18} color={isLight ? '#57534e' : '#94a3b8'} />
            </TouchableOpacity>
          </View>

          {/* ---------------------------------------------------- */}
          {/* STAGE 1: THE TWO OPTIONS (Insert OR Scan)             */}
          {/* ---------------------------------------------------- */}
          {addMode === 'options' && (
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={[styles.optionsBody, isMobile && styles.optionsBodyMobile]}
              showsVerticalScrollIndicator={false}
            >
              {/* Option 1: Insert Document */}
              <TouchableOpacity
                style={[styles.optionCard, isMobile && styles.optionCardMobile, isLight && styles.optionCardLight]}
                onPress={() => setAddMode('insert')}
              >
                <View style={styles.optionCardTopRow}>
                  <View style={styles.optionIconBox}>
                    <UploadCloud size={24} color={p.primary} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={[styles.optionTitle, isLight && styles.optionTitleLight]}>Insert Document</Text>
                    <Text style={[styles.optionSubtitle, isLight && styles.optionSubtitleLight]}>Select file from device</Text>
                  </View>
                </View>
                <Text style={[styles.optionDescription, isLight && styles.optionDescriptionLight]}>
                  Browse or upload PDF reports, Excel spreadsheets (.xlsx), text files, or pre-scanned digital images stored on your device.
                </Text>
                <View style={[styles.optionActionBadge, isMobile && { width: '100%', alignItems: 'center' }]}>
                  <Text style={styles.optionActionText}>Select File →</Text>
                </View>
              </TouchableOpacity>

              {/* Option 2: Add Supplies / Consumables OR Scan Document */}
              {isAnyConsumables ? (
                <TouchableOpacity
                  style={[styles.optionCard, styles.optionCardScan, isMobile && styles.optionCardMobile, isLight && styles.optionCardLight]}
                  onPress={() => setAddMode('store-consumable')}
                >
                  <View style={styles.optionCardTopRow}>
                    <View style={[styles.optionIconBox, { backgroundColor: `rgba(${p.rgb}, 0.15)` }]}>
                      <Package size={24} color={p.primary} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={[styles.optionTitle, isLight && styles.optionTitleLight]}>
                        {isPetcOfficeSupplies || consumableEntity === 'PETC' ? 'Add Office Supplies' : 'Add Store Consumable'}
                      </Text>
                      <Text style={[styles.optionSubtitle, { color: p.primary }]}>
                        {isPetcOfficeSupplies || consumableEntity === 'PETC' ? 'Record office supplies & inventory' : 'Record store supplies & items'}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.optionDescription, isLight && styles.optionDescriptionLight]}>
                    {isPetcOfficeSupplies || consumableEntity === 'PETC'
                      ? 'Add office supplies, printer paper, thermal rolls, ink, and stationery for PETC.'
                      : `Add store consumables, packaging, cups, cleaning materials, and supplies for ${activeNav?.label?.replace('Consumables > ', '') || 'Store'}.`}
                  </Text>
                  <View style={[styles.optionActionBadge, { backgroundColor: p.primary }, isMobile && { width: '100%', alignItems: 'center' }]}>
                    <Text style={[styles.optionActionText, { color: '#ffffff' }]}>
                      {isPetcOfficeSupplies || consumableEntity === 'PETC' ? 'Add Office Supplies →' : 'Add Consumable →'}
                    </Text>
                  </View>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.optionCard, styles.optionCardScan, isMobile && styles.optionCardMobile, isLight && styles.optionCardLight]}
                  onPress={() => setAddMode('scan')}
                >
                  <View style={styles.optionCardTopRow}>
                    <View style={[styles.optionIconBox, styles.optionIconBoxScan]}>
                      <Camera size={24} color="#34d399" />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={[styles.optionTitle, isLight && styles.optionTitleLight]}>Scan Document</Text>
                      <Text style={[styles.optionSubtitle, { color: '#34d399' }]}>Camera receipt scanner</Text>
                    </View>
                  </View>
                  <Text style={[styles.optionDescription, isLight && styles.optionDescriptionLight]}>
                    Capture physical receipts or vouchers (Emission Sales, CTPL Insurance, Expenses) via camera with real-time OCR extraction.
                  </Text>
                  <View style={[styles.optionActionBadge, styles.optionActionBadgeScan, isMobile && { width: '100%', alignItems: 'center' }]}>
                    <Text style={[styles.optionActionText, { color: '#34d399' }]}>Scan Receipt →</Text>
                  </View>
                </TouchableOpacity>
              )}
            </ScrollView>
          )}

          {/* ---------------------------------------------------- */}
          {/* STAGE 2: INSERT DOCUMENT FROM DEVICE                 */}
          {/* ---------------------------------------------------- */}
          {addMode === 'insert' && (
            <>
              <ScrollView style={styles.modalBody}>
                {/* Hidden file input */}
                <input
                  type="file"
                  id="deviceFileInput"
                  style={{ display: 'none' }}
                  onChange={handleDeviceFileSelect}
                />

                {!insertedFile ? (
                  <TouchableOpacity
                    style={styles.dropzone}
                    onPress={() => document.getElementById('deviceFileInput')?.click()}
                  >
                    <View style={styles.dropzoneIconBox}>
                      <UploadCloud size={40} color={p.primary} />
                    </View>
                    <Text style={styles.dropzoneTitle}>Choose a file from your device</Text>
                    <Text style={styles.dropzoneSub}>
                      Click anywhere in this box to browse existing files on your computer
                    </Text>
                    <View style={styles.supportedFormatsPill}>
                      <Text style={styles.supportedFormatsText}>Supported:XLSX</Text>
                    </View>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.selectedFileContainer}>
                    <View style={styles.selectedFileHeader}>
                      <View style={styles.fileIconBox}>
                        {insertedFile.name.endsWith('.xlsx') ? (
                          <FileSpreadsheet size={26} color="#34d399" />
                        ) : (
                          <FileText size={26} color={p.primary} />
                        )}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.selectedFileName} numberOfLines={1}>{insertedFile.name}</Text>
                        <Text style={styles.selectedFileSize}>
                          {(insertedFile.size / 1024).toFixed(1)} KB • Ready to save
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => setInsertedFile(null)}
                        style={styles.removeFileBtn}
                        title="Choose different file"
                      >
                        <X size={16} color="#f87171" />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.insertMetaBox}>
                      <Text style={styles.insertMetaLabel}>DESTINATION DIRECTORY</Text>
                      <Text style={styles.insertMetaValue}>{activeNav?.label || 'General'}</Text>
                    </View>
                  </View>
                )}
              </ScrollView>

              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={styles.btnSecondary}
                  onPress={() => setAddMode('options')}
                >
                  <Text style={styles.btnSecondaryText}>Back</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btnPrimary, !insertedFile && { opacity: 0.5 }]}
                  onPress={handleSaveInsertedFile}
                  disabled={!insertedFile || isUploading}
                >
                  {isUploading ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Check size={16} color="#fff" />
                      <Text style={styles.btnPrimaryText}>Save to Inventory</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* ---------------------------------------------------- */}
          {/* STAGE: ADD STORE CONSUMABLE (Knoah Mari & Red Goose) */}
          {/* ---------------------------------------------------- */}
          {addMode === 'store-consumable' && (
            <>
              <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                {/* 1. Establishment Selector (hidden when an establishment is already selected in sidebar) */}
                {(!activeNav?.subCategory || activeNav?.subCategory === 'all-supplies') && (
                <>
                <Text style={[styles.inputLabel, { marginBottom: 6 }, isLight && styles.inputLabelLight]}>
                  ESTABLISHMENT / BRANCH *
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
                  {['PETC', 'Knoah Mari', 'Red Goose', 'STC'].map(store => {
                    const isSelected = consumableEntity === store;
                    const isDisabled =
                      (isPetcEmployee && store !== 'PETC') ||
                      (isKnoahEmployee && store !== 'Knoah Mari') ||
                      (isRedGooseEmployee && store !== 'Red Goose') ||
                      (isStcEmployee && store !== 'STC');
                    return (
                      <TouchableOpacity
                        key={store}
                        disabled={isDisabled}
                        onPress={() => {
                          setConsumableEntity(store);
                          // Recalculate item number for this entity
                          if (setConsumableItemNo && allItems) {
                            const entityCount = (allItems || []).filter(i =>
                              (i.category === 'Consumables' || i.categoryId === 'consumables') &&
                              (i.entity || '').toLowerCase() === store.toLowerCase()
                            ).length;
                            setConsumableItemNo(String(entityCount + 1));
                          }
                        }}
                        style={{
                          flex: 1,
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          paddingVertical: 10,
                          paddingHorizontal: 8,
                          borderRadius: 8,
                          borderWidth: 1.5,
                          borderColor: isSelected ? p.primary : (isLight ? '#d6d2c9' : '#334155'),
                          backgroundColor: isSelected ? (isLight ? p.soft : `rgba(${p.rgb}, 0.15)`) : (isLight ? '#f5f3ef' : '#1e293b'),
                          opacity: isDisabled ? 0.45 : 1,
                          cursor: isDisabled ? 'not-allowed' : 'pointer'
                        }}
                      >
                        <Building2 size={15} color={isSelected ? p.primary : (isLight ? '#78716c' : '#94a3b8')} />
                        <Text style={{
                          fontWeight: isSelected ? '700' : '600',
                          fontSize: 12.5,
                          color: isSelected ? '#ea580c' : (isLight ? '#1e293b' : '#cbd5e1')
                        }} numberOfLines={1}>
                          {store}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                </>
                )}

                {/* 2. Category classification banner */}
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  padding: 10,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: isLight ? '#d6d2c9' : '#334155',
                  backgroundColor: isLight ? '#f5f3ef' : '#0f172a',
                  marginBottom: 14
                }}>
                  <Package size={16} color="#f59e0b" />
                  <Text style={{ fontSize: 12.5, color: isLight ? '#57534e' : '#94a3b8' }}>
                    Classification: <Text style={{ fontWeight: '700', color: isLight ? '#252525' : '#f8fafc' }}>
                      {consumableEntity === 'PETC' ? 'Consumables > Office supplies' : 'Consumables > Store Consumables'}
                    </Text>
                  </Text>
                </View>

                {/* Quick Scan Supplies Receipt Trigger */}
                {!editingConsumableId && (
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 10,
                    padding: 12,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: isLight ? p.softBorder : `rgba(${p.rgb}, 0.35)`,
                    backgroundColor: isLight ? p.soft : `rgba(${p.rgb}, 0.1)`,
                    marginBottom: 16
                  }}>
                    <View style={{ flex: 1, minWidth: 180 }}>
                      <Text style={{ fontSize: 12.5, fontWeight: '700', color: isLight ? '#9a3412' : '#fdba74' }}>
                        Have a supplies receipt?
                      </Text>
                      <Text style={{ fontSize: 11.5, color: isLight ? '#c2410c' : p.softBorder }}>
                        Scan or upload the receipt to auto-extract items into the table.
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <TouchableOpacity
                        onPress={() => {
                          const targetId = consumableEntity === 'PETC'
                            ? 'consumables-petc-office'
                            : consumableEntity?.toLowerCase().includes('red')
                              ? 'consumables-red-goose-store'
                              : consumableEntity?.toLowerCase().includes('stc')
                                ? 'consumables-stc-store'
                                : 'consumables-knoah-mari-store';
                          const match = RECEIPT_TYPES.find(r => r.id === targetId);
                          if (match && setSelectedReceiptType) setSelectedReceiptType(match);
                          setAddMode('scan');
                          if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
                            startCamera('environment');
                          } else {
                            setTimeout(() => document.getElementById('mobileCameraInput')?.click(), 50);
                          }
                        }}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 6,
                          paddingHorizontal: 10,
                          paddingVertical: 7,
                          borderRadius: 8,
                          backgroundColor: p.primary
                        }}
                      >
                        <Camera size={14} color="#ffffff" />
                        <Text style={{ fontSize: 12, fontWeight: '700', color: '#ffffff' }}>Scan Receipt</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          const targetId = consumableEntity === 'PETC'
                            ? 'consumables-petc-office'
                            : consumableEntity?.toLowerCase().includes('red')
                              ? 'consumables-red-goose-store'
                              : consumableEntity?.toLowerCase().includes('stc')
                                ? 'consumables-stc-store'
                                : 'consumables-knoah-mari-store';
                          const match = RECEIPT_TYPES.find(r => r.id === targetId);
                          if (match && setSelectedReceiptType) setSelectedReceiptType(match);
                          setAddMode('scan');
                          setTimeout(() => document.getElementById('receiptPhotoUploadInput')?.click(), 50);
                        }}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 6,
                          paddingHorizontal: 10,
                          paddingVertical: 7,
                          borderRadius: 8,
                          borderWidth: 1,
                          borderColor: isLight ? p.primary : p.primaryLight,
                          backgroundColor: isLight ? '#ffffff' : '#1e293b'
                        }}
                      >
                        <UploadCloud size={14} color={p.primary} />
                        <Text style={{ fontSize: 12, fontWeight: '700', color: p.primary }}>Upload</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                {/* Quick Stock Status Bar when Editing */}
                {editingConsumableId && (
                  <View style={{ marginBottom: 14 }}>
                    <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                      STOCK INDICATOR *
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                      {['In Stock', 'Low Stock', 'No Stock'].map(st => {
                        const cur = (consumableStatus || '').toLowerCase();
                        const isSel = st === 'No Stock' ? (cur.includes('no') || cur.includes('out')) : cur === st.toLowerCase();
                        const dotColor = st === 'In Stock' ? '#10b981' : st === 'Low Stock' ? '#f97316' : '#ef4444';
                        return (
                          <TouchableOpacity
                            key={st}
                            onPress={() => setConsumableStatus(st)}
                            style={{
                              flex: 1,
                              minWidth: 100,
                              flexDirection: 'row',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: 6,
                              paddingHorizontal: 10,
                              paddingVertical: 9,
                              borderRadius: 8,
                              borderWidth: 1.5,
                              borderColor: isSel ? dotColor : (isLight ? '#d6d2c9' : '#334155'),
                              backgroundColor: isSel ? (isLight ? '#ffffff' : '#1e293b') : (isLight ? '#f5f3ef' : '#0f172a')
                            }}
                          >
                            <View style={{ width: 9, height: 9, borderRadius: 8, backgroundColor: dotColor }} />
                            <Text style={{ fontSize: 12.5, fontWeight: isSel ? '700' : '600', color: isSel ? dotColor : (isLight ? '#57534e' : '#94a3b8') }}>
                              {st}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}

                {/* 3. Item No. & Date Row (Columns 1 & 2 from reference) */}
                <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
                  <View style={{ flex: 0.8 }}>
                    <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                      ITEM NO.
                    </Text>
                    <TextInput
                      style={[styles.input, isLight && styles.inputLight]}
                      placeholder="Auto (#)"
                      placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                      value={consumableItemNo}
                      onChangeText={setConsumableItemNo}
                    />
                  </View>
                  <View style={{ flex: 1.2 }}>
                    <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                      DATE *
                    </Text>
                    <TextInput
                      style={[styles.input, isLight && styles.inputLight]}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                      value={consumableDate}
                      onChangeText={setConsumableDate}
                    />
                  </View>
                </View>

                {/* 4. Particulars / Item Name (Column 3 from reference) */}
                <View style={{ marginBottom: 14 }}>
                  <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                    PARTICULARS *
                  </Text>
                  <TextInput
                    style={[styles.input, isLight && styles.inputLight]}
                    placeholder={
                      consumableEntity === 'PETC'
                        ? "e.g. A4 Bond Paper, Thermal Paper Rolls, Ballpens, Epson Black Ink 003, Staple Wire"
                        : "e.g. Bleach, Dishwashing Liquid, Trash Bags, Paper Cups, Hand Soap, Mop Heads"
                    }
                    placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                    value={consumableName}
                    onChangeText={setConsumableName}
                  />
                </View>

                {/* 5. Supplier & OR/SI No. Row (Columns 4 & 5 from reference) */}
                <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
                  <View style={{ flex: 1.2 }}>
                    <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                      SUPPLIER
                    </Text>
                    <TextInput
                      style={[styles.input, isLight && styles.inputLight]}
                      placeholder="e.g. SM Hypermarket, Puregold, ABC Wholesaler"
                      placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                      value={consumableSupplier}
                      onChangeText={setConsumableSupplier}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                      OR / SI NO.
                    </Text>
                    <TextInput
                      style={[styles.input, isLight && styles.inputLight]}
                      placeholder="e.g. OR #12345, SI #98765"
                      placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                      value={consumableOrSiNo}
                      onChangeText={setConsumableOrSiNo}
                    />
                  </View>
                </View>

                {/* 6. Quantity, Unit Measure & Unit Cost Row (Columns 6, 7 & 8 from reference) */}
                <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
                  <View style={{ flex: 1, minWidth: 90 }}>
                    <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                      QTY *
                    </Text>
                    <TextInput
                      style={[styles.input, isLight && styles.inputLight]}
                      placeholder="1"
                      placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                      keyboardType="numeric"
                      value={consumableQty}
                      onChangeText={(val) => {
                        setConsumableQty(val);
                        const q = parseFloat(val) || 0;
                        const uc = parseFloat(consumableUnitCost) || 0;
                        if (q > 0 && uc > 0) {
                          setConsumableAmount((q * uc).toFixed(2));
                        }
                      }}
                    />
                  </View>
                  <View style={{ flex: 1.2, minWidth: 110 }}>
                    <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                      UNIT MEASURE *
                    </Text>
                    <TextInput
                      style={[styles.input, isLight && styles.inputLight]}
                      placeholder="pcs / bottle / pack"
                      placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                      value={consumableUnit}
                      onChangeText={setConsumableUnit}
                    />
                  </View>
                  <View style={{ flex: 1.2, minWidth: 110 }}>
                    <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                      UNIT COST (PHP)
                    </Text>
                    <TextInput
                      style={[styles.input, isLight && styles.inputLight]}
                      placeholder="0.00"
                      placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                      keyboardType="numeric"
                      value={consumableUnitCost}
                      onChangeText={(val) => {
                        setConsumableUnitCost(val);
                        const uc = parseFloat(val) || 0;
                        const q = parseFloat(consumableQty) || 0;
                        if (q > 0 && uc > 0) {
                          setConsumableAmount((q * uc).toFixed(2));
                        }
                      }}
                    />
                  </View>
                </View>

                {/* Quick Unit Measure Presets */}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14, marginTop: -4 }}>
                  {['pcs', 'bottle', 'gallon', 'box', 'pack', 'roll', 'can', 'kg', 'reams', 'set'].map(u => (
                    <TouchableOpacity
                      key={u}
                      onPress={() => setConsumableUnit(u)}
                      style={{
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        borderRadius: 8,
                        borderWidth: 1,
                        borderColor: consumableUnit === u ? p.primary : (isLight ? '#d6d2c9' : '#334155'),
                        backgroundColor: consumableUnit === u ? (isLight ? p.soft : `rgba(${p.rgb}, 0.2)`) : (isLight ? '#f5f3ef' : '#1e293b')
                      }}
                    >
                      <Text style={{
                        fontSize: 11.5,
                        fontWeight: consumableUnit === u ? '700' : '600',
                        color: consumableUnit === u ? '#ea580c' : (isLight ? '#334155' : '#cbd5e1')
                      }}>
                        {u}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* 7. Total Amount (Column 9 from reference) */}
                <View style={{ marginBottom: 14 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <Text style={[styles.inputLabel, isLight && styles.inputLabelLight, { marginBottom: 0 }]}>
                      TOTAL AMOUNT (PHP) *
                    </Text>
                    <Text style={{ fontSize: 11, color: isLight ? '#059669' : '#34d399', fontWeight: '600' }}>
                      Auto-computed (Qty × Unit Cost)
                    </Text>
                  </View>
                  <TextInput
                    style={[
                      styles.input,
                      isLight && styles.inputLight,
                      {
                        fontWeight: '700',
                        fontSize: 15,
                        backgroundColor: isLight ? '#ecfdf5' : 'rgba(16, 185, 129, 0.08)',
                        borderColor: isLight ? '#6ee7b7' : '#059669',
                        color: isLight ? '#047857' : '#34d399'
                      }
                    ]}
                    placeholder="0.00"
                    placeholderTextColor={isLight ? '#6ee7b7' : '#64748b'}
                    keyboardType="numeric"
                    value={consumableAmount}
                    onChangeText={setConsumableAmount}
                  />
                </View>

                {/* 8. Stock Status */}
                <View style={{ marginBottom: 14 }}>
                  <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                    INVENTORY STATUS
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {['In Stock', 'Low Stock', 'No Stock'].map(st => {
                      const cur = (consumableStatus || '').toLowerCase();
                      const isSel = st === 'No Stock' ? (cur.includes('no') || cur.includes('out')) : cur === st.toLowerCase();
                      const dotColor = st === 'In Stock' ? '#10b981' : st === 'Low Stock' ? '#f97316' : '#ef4444';
                      return (
                        <TouchableOpacity
                          key={st}
                          onPress={() => setConsumableStatus(st)}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 6,
                            paddingHorizontal: 12,
                            paddingVertical: 7,
                            borderRadius: 8,
                            borderWidth: 1.5,
                            borderColor: isSel ? dotColor : (isLight ? '#d6d2c9' : '#334155'),
                            backgroundColor: isSel ? (isLight ? '#ffffff' : '#1e293b') : (isLight ? '#f5f3ef' : '#0f172a')
                          }}
                        >
                          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dotColor }} />
                          <Text style={{
                            fontSize: 12,
                            fontWeight: isSel ? '700' : '600',
                            color: isSel ? (isLight ? '#252525' : '#f8fafc') : (isLight ? '#57534e' : '#94a3b8')
                          }}>
                            {st}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* 9. Notes & Storage Location */}
                <View style={{ marginBottom: 14 }}>
                  <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                    REMARKS / STORAGE LOCATION (OPTIONAL)
                  </Text>
                  <TextInput
                    style={[styles.input, { minHeight: 56, textAlignVertical: 'top' }, isLight && styles.inputLight]}
                    placeholder="e.g. Stored in ground floor supply cabinet; purchased for cleaning"
                    placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                    multiline
                    value={consumableNotes}
                    onChangeText={setConsumableNotes}
                  />
                </View>
              </ScrollView>

              <View style={[styles.modalFooter, isLight && styles.modalFooterLight]}>
                <TouchableOpacity
                  style={styles.btnSecondary}
                  onPress={closeAddModal}
                >
                  <Text style={styles.btnSecondaryText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btnPrimary, (!consumableName?.trim() || isSavingConsumable) && { opacity: 0.65 }]}
                  disabled={!consumableName?.trim() || isSavingConsumable}
                  onPress={handleSaveStoreConsumable}
                >
                  {isSavingConsumable ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Check size={16} color="#fff" />
                      <Text style={styles.btnPrimaryText}>
                        {editingConsumableId ? 'Update Consumable' : 'Save to Consumables Table'}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* ---------------------------------------------------- */}
          {/* STAGE 3: SCAN DOCUMENT / RECEIPT                     */}
          {/* ---------------------------------------------------- */}
          {addMode === 'scan' && (
            <>
              <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                {/* Step A: Choose what receipt you are about to scan */}
                <Text style={styles.scanSectionHeading}>
                  Receipt Category
                </Text>
                <View style={styles.receiptTypeGrid}>
                  {RECEIPT_TYPES.filter(rt => {
                    if (isAnyConsumables) {
                      if (rt.category !== 'Consumables') return false;
                    } else if (activeNav?.type === 'vouchers') {
                      if (rt.category !== 'Vouchers') return false;
                    } else if (activeNav?.type === 'insurance' || activeNav?.type === 'petc-insurance') {
                      if (rt.category !== 'Insurance' && rt.category !== 'PETC Insurance') return false;
                    } else {
                      if (rt.category !== 'Expenses') return false;
                    }
                    if (isAdmin || hasAllBranchesScope) return true;
                    if (isKnoahEmployee) return rt.entity === 'Knoah Mari' || rt.id.includes('knoah');
                    if (isRedGooseEmployee) return rt.entity === 'Red Goose' || rt.id.includes('red');
                    if (isPetcEmployee) return rt.entity === 'PETC' || rt.id.includes('petc');
                    if (isStcEmployee) return rt.entity === 'STC' || rt.id.includes('stc');
                    if (isConsumablesEmployee) return isAnyConsumables;
                    if (isSalesIncomeEmployee) return false;
                    return false;
                  }).map(rt => {
                    const isSelected = selectedReceiptType.id === rt.id;
                    return (
                      <TouchableOpacity
                        key={rt.id}
                        style={[
                          styles.receiptTypeCard,
                          isLight && styles.receiptTypeCardLight,
                          isSelected && styles.receiptTypeCardActive,
                          isSelected && isLight && styles.receiptTypeCardActiveLight,
                          isMobile && { width: '100%' }
                        ]}
                        onPress={() => setSelectedReceiptType(rt)}
                      >
                        <View style={styles.receiptTypeHeader}>
                          <Text style={[styles.receiptTypeName, isLight && styles.receiptTypeNameLight, isSelected && styles.receiptTypeNameActive]}>
                            {rt.name}
                          </Text>
                          {isSelected && <CheckCircle2 size={16} color={isLight ? '#059669' : '#34d399'} />}
                        </View>
                        <Text style={[styles.receiptTypeDesc, isLight && styles.receiptTypeDescLight]} numberOfLines={2}>{rt.description}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                          <View style={[styles.receiptEntityBadge, isLight && styles.receiptEntityBadgeLight]}>
                            <Text style={[styles.receiptEntityBadgeText, isLight && styles.receiptEntityBadgeTextLight]}>{rt.category} • {rt.entity}</Text>
                          </View>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Step B: Intelligent Camera & OCR Capture Triggers */}
                <View style={{ marginTop: 18, marginBottom: 8 }}>
                  <Text style={[styles.scanSectionHeading, isLight && { color: p.primary }]}>
                    Capture Receipt
                  </Text>
                </View>

                {/* Native mobile camera input */}
                <input
                  type="file"
                  id="mobileCameraInput"
                  accept="image/*"
                  capture="environment"
                  style={{ display: 'none' }}
                  onChange={handleReceiptPhotoSelect}
                />

                {/* Standard file picker input */}
                <input
                  type="file"
                  id="receiptPhotoUploadInput"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleReceiptPhotoSelect}
                />

                {isOcrProcessing ? (
                  /* OCR Processing Screen */
                  <View style={[styles.ocrScanningCard, isLight && { backgroundColor: '#f8fafc', borderColor: p.primary }]}>
                    <ActivityIndicator size="large" color={p.primary} />
                    <View style={{ alignItems: 'center', gap: 4 }}>
                      <Text style={[styles.ocrScanningTitle, isLight && { color: p.primary }]}>Scanning receipt...</Text>
                      <Text style={[styles.ocrScanningSub, isLight && { color: '#64748b' }]}>{ocrStatusText || 'Extracting receipt details...'}</Text>
                    </View>
                    <View style={styles.ocrProgressBarBg}>
                      <View style={[styles.ocrProgressBarFill, { width: `${Math.round((ocrProgress || 0.4) * 100)}%` }]} />
                    </View>
                  </View>
                ) : ocrValidationError ? (
                  /* OCR Error Screen: Non-Receipt Rejected or Processing Error */
                  <View style={[styles.ocrErrorCard, isLight && styles.ocrErrorCardLight]}>
                    <View style={styles.ocrErrorHeader}>
                      <View style={styles.ocrErrorIconBox}>
                        <AlertTriangle size={24} color="#ef4444" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.ocrErrorTitle, isLight && { color: '#b91c1c' }]}>
                          Receipt Scan Error
                        </Text>
                        <Text style={[styles.ocrErrorSubtitle, isLight && { color: '#64748b' }]}>
                          The scanned document could not be processed.
                        </Text>
                      </View>
                    </View>

                    {/* Photo Thumbnail + Reason */}
                    <View style={[styles.ocrErrorBody, isLight && { backgroundColor: '#fef2f2', borderColor: '#fecaca' }]}>
                      {capturedReceiptPhoto && (
                        <Image
                          source={{ uri: capturedReceiptPhoto }}
                          style={{ width: 60, height: 75, borderRadius: 8, borderWidth: 2, borderColor: '#ef4444' }}
                          resizeMode="cover"
                        />
                      )}
                      <View style={{ flex: 1, gap: 4 }}>
                        <Text style={{ fontSize: 12, fontWeight: '700', color: isLight ? '#991b1b' : '#f87171' }}>
                          Reason:
                        </Text>
                        <Text style={{ fontSize: 12, color: isLight ? '#7f1d1d' : '#fca5a5', lineHeight: 16 }}>
                          {ocrValidationError}
                        </Text>
                        <Text style={{ fontSize: 11, color: isLight ? '#78716c' : '#94a3b8', marginTop: 4 }}>
                          Please ensure the document is a clearly lit and valid receipt.
                        </Text>
                      </View>
                    </View>

                    {/* Action buttons to retake or pick file */}
                    <View style={[styles.ocrActionsRow, isMobile && { flexDirection: 'column' }]}>
                      <TouchableOpacity
                        style={[styles.btnRetakeOcr, { flex: 1, backgroundColor: p.primary, borderColor: p.primary }]}
                        onPress={() => {
                          setOcrValidationError('');
                          setCapturedReceiptPhoto(null);
                          startCamera();
                        }}
                      >
                        <Camera size={16} color="#ffffff" />
                        <Text style={{ color: '#ffffff', fontWeight: '700', fontSize: 13 }}>
                          Retake Photo with Camera
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.btnRetakeOcr, isLight && styles.btnRetakeOcrLight, { flex: 1 }]}
                        onPress={() => {
                          setOcrValidationError('');
                          setCapturedReceiptPhoto(null);
                          document.getElementById('receiptPhotoUploadInput')?.click();
                        }}
                      >
                        <UploadCloud size={16} color={isLight ? '#334155' : '#cbd5e1'} />
                        <Text style={[styles.btnRetakeOcrText, isLight && styles.btnRetakeOcrTextLight]}>
                          Upload Different File
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : isOcrVerifiedView ? (
                  /* OCR Verification & Review Screen */
                  <View style={[styles.ocrVerificationContainer, isLight && styles.ocrVerificationContainerLight]}>
                    <View style={[styles.ocrVerificationHeader, isLight && { borderBottomColor: '#e2e8f0' }]}>
                      <View style={styles.ocrVerificationTitleRow}>
                        <Receipt size={18} color={p.primary} />
                        <Text style={[styles.ocrVerificationTitle, isLight && styles.ocrVerificationTitleLight]}>Receipt Details</Text>
                      </View>
                      <View style={[styles.receiptEntityBadge, { backgroundColor: isLight ? 'rgba(16, 185, 129, 0.12)' : 'rgba(52, 211, 153, 0.15)', borderColor: isLight ? 'rgba(16, 185, 129, 0.3)' : 'rgba(52, 211, 153, 0.3)', borderWidth: 1 }]}>
                        <Text style={[styles.receiptEntityBadgeText, { color: isLight ? '#059669' : '#34d399' }]}>Scanned Details</Text>
                      </View>
                    </View>

                    {/* Receipt thumbnail + preview & Upright Controls */}
                    <View style={[styles.ocrPreviewRow, isLight && styles.ocrPreviewRowLight]}>
                      {capturedReceiptPhoto && (
                        <TouchableOpacity
                          activeOpacity={0.88}
                          onPress={() => setPreviewZoomed(true)}
                          style={{ position: 'relative', cursor: 'zoom-in' }}
                          title="Click to maximize receipt photo"
                        >
                          <Image
                            source={{ uri: capturedReceiptPhoto }}
                            style={{ width: 68, height: 85, borderRadius: 8, borderWidth: 1, borderColor: isLight ? '#d6d2c9' : '#334155' }}
                            resizeMode="cover"
                          />
                          <View style={{
                            position: 'absolute',
                            bottom: 2,
                            right: 2,
                            backgroundColor: 'rgba(15, 23, 42, 0.85)',
                            borderRadius: 4,
                            padding: 2
                          }}>
                            <Maximize2 size={10} color={p.primary} />
                          </View>
                        </TouchableOpacity>
                      )}
                      <View style={{ flex: 1, minWidth: 0, gap: 5 }}>
                        <Text style={{ fontSize: 13, color: isLight ? '#252525' : '#f8fafc', fontWeight: '700' }} numberOfLines={1}>
                          {ocrEstablishment || selectedReceiptType.name}
                        </Text>
                        <Text style={{ fontSize: 11, color: isLight ? '#78716c' : '#94a3b8' }} numberOfLines={1}>
                          Classification: <Text style={{ color: isLight ? '#252525' : '#cbd5e1', fontWeight: '600' }}>{selectedReceiptType.name}</Text>
                        </Text>

                        {capturedReceiptPhoto && (
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2, flexWrap: 'wrap' }}>
                            {/* Rotate Left Button */}
                            <TouchableOpacity
                              onPress={() => handleRotateCapturedPhoto(-90)}
                              disabled={isRotatingPhoto}
                              style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 4,
                                backgroundColor: isLight ? '#f5f3ef' : 'rgba(255, 255, 255, 0.08)',
                                borderColor: isLight ? '#d6d2c9' : 'rgba(255, 255, 255, 0.15)',
                                borderWidth: 1,
                                paddingHorizontal: 8,
                                paddingVertical: 4,
                                borderRadius: 8,
                                cursor: isRotatingPhoto ? 'not-allowed' : 'pointer',
                                opacity: isRotatingPhoto ? 0.6 : 1
                              }}
                              title="Rotate receipt 90° counter-clockwise to keep it upright"
                            >
                              <RotateCcw size={12} color={p.primary} />
                              <Text style={{ fontSize: 11, color: p.primary, fontWeight: '600' }}>
                                Rotate Left
                              </Text>
                            </TouchableOpacity>

                            {/* Rotate Right Button */}
                            <TouchableOpacity
                              onPress={() => handleRotateCapturedPhoto(90)}
                              disabled={isRotatingPhoto}
                              style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 4,
                                backgroundColor: isLight ? '#f5f3ef' : 'rgba(255, 255, 255, 0.08)',
                                borderColor: isLight ? '#d6d2c9' : 'rgba(255, 255, 255, 0.15)',
                                borderWidth: 1,
                                paddingHorizontal: 8,
                                paddingVertical: 4,
                                borderRadius: 8,
                                cursor: isRotatingPhoto ? 'not-allowed' : 'pointer',
                                opacity: isRotatingPhoto ? 0.6 : 1
                              }}
                              title="Rotate receipt 90° clockwise to keep it upright"
                            >
                              <RotateCw size={12} color={p.primary} />
                              <Text style={{ fontSize: 11, color: p.primary, fontWeight: '600' }}>
                                Rotate Right
                              </Text>
                            </TouchableOpacity>

                            {/* Maximize Photo Pill */}
                            <TouchableOpacity
                              onPress={() => setPreviewZoomed(true)}
                              style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 4,
                                backgroundColor: isLight ? p.soft : `rgba(${p.rgb}, 0.12)`,
                                borderColor: isLight ? p.softBorder : `rgba(${p.rgb}, 0.25)`,
                                borderWidth: 1,
                                paddingHorizontal: 8,
                                paddingVertical: 4,
                                borderRadius: 8,
                                cursor: 'pointer'
                              }}
                              title="Maximize photo in full screen"
                            >
                              <Maximize2 size={11} color={p.primary} />
                              <Text style={{ fontSize: 11, color: p.primary, fontWeight: '700' }}>
                                Expand
                              </Text>
                            </TouchableOpacity>

                            {/* Upright badge */}
                            <View style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: 3,
                              backgroundColor: 'rgba(52, 211, 153, 0.1)',
                              borderColor: 'rgba(52, 211, 153, 0.25)',
                              borderWidth: 1,
                              paddingHorizontal: 6,
                              paddingVertical: 3,
                              borderRadius: 8
                            }}>
                              <Check size={10} color="#34d399" />
                              <Text style={{ fontSize: 10, color: '#34d399', fontWeight: '700' }}>
                                Upright
                              </Text>
                            </View>
                          </View>
                        )}
                      </View>
                    </View>

                    {/* Form fields: Document Name, Establishment, Date, Description, Amount, OR No */}
                    <View style={styles.ocrFieldsGrid}>
                      {/* Document Name */}
                      <View style={styles.ocrFieldItem}>
                        <View style={styles.ocrFieldLabelRow}>
                          <Edit3 size={13} color={p.primary} />
                          <Text style={[styles.ocrFieldLabel, isLight && styles.ocrFieldLabelLight]}>Document Name:</Text>
                        </View>
                        <TextInput
                          style={[styles.ocrFieldInput, isLight && styles.ocrFieldInputLight, { fontWeight: '700' }]}
                          value={ocrReceiptName}
                          onChangeText={setOcrReceiptName}
                          placeholder="e.g. Scanned_REC_1001 or Custom Receipt Name"
                          placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                          accessibilityLabel="Receipt or file name"
                          autoComplete="off"
                          autoCorrect={false}
                          spellCheck={false}
                        />
                      </View>

                      {/* Establishment */}
                      <View style={styles.ocrFieldItem}>
                        <View style={styles.ocrFieldLabelRow}>
                          <Building2 size={13} color={p.primary} />
                          <Text style={[styles.ocrFieldLabel, isLight && styles.ocrFieldLabelLight]}>Establishment:</Text>
                        </View>
                        <TextInput
                          style={[styles.ocrFieldInput, isLight && styles.ocrFieldInputLight]}
                          value={ocrEstablishment}
                          onChangeText={setOcrEstablishment}
                          placeholder="e.g. Store or Business Name"
                          placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                          accessibilityLabel="Establishment or business name"
                          autoComplete="off"
                          autoCorrect={false}
                          spellCheck={false}
                        />
                      </View>

                      {/* Receipt Date */}
                      <View style={styles.ocrFieldItem}>
                        <View style={styles.ocrFieldLabelRow}>
                          <Calendar size={13} color={p.primary} />
                          <Text style={[styles.ocrFieldLabel, isLight && styles.ocrFieldLabelLight]}>Receipt Date:</Text>
                        </View>
                        <TextInput
                          style={[styles.ocrFieldInput, isLight && styles.ocrFieldInputLight]}
                          value={ocrReceiptDate}
                          onChangeText={setOcrReceiptDate}
                          placeholder="YYYY-MM-DD"
                          placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                          accessibilityLabel="Receipt issue date"
                          autoComplete="off"
                          autoCorrect={false}
                          spellCheck={false}
                        />
                      </View>

                      {/* Description */}
                      <View style={styles.ocrFieldItem}>
                        <View style={styles.ocrFieldLabelRow}>
                          <FileText size={13} color={p.primary} />
                          <Text style={[styles.ocrFieldLabel, isLight && styles.ocrFieldLabelLight]}>Description:</Text>
                        </View>
                        <TextInput
                          style={[styles.ocrFieldInput, isLight && styles.ocrFieldInputLight]}
                          value={ocrDescription}
                          onChangeText={setOcrDescription}
                          placeholder="e.g. Service or Item Details"
                          placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                          accessibilityLabel="Description of receipt or items"
                          autoComplete="off"
                          autoCorrect={false}
                          spellCheck={false}
                        />
                      </View>

                      {/* Amount */}
                      <View style={styles.ocrFieldItem}>
                        <View style={styles.ocrFieldLabelRow}>
                          <CreditCard size={13} color={isLight ? '#059669' : '#34d399'} />
                          <Text style={[styles.ocrFieldLabel, isLight && styles.ocrFieldLabelLight]}>Total Amount (PHP):</Text>
                        </View>
                        <TextInput
                          style={[styles.ocrFieldInput, isLight && styles.ocrFieldInputLight, { color: isLight ? '#059669' : '#34d399', fontWeight: '700' }]}
                          value={ocrAmount}
                          onChangeText={setOcrAmount}
                          placeholder="0.00"
                          placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                          keyboardType="numeric"
                          accessibilityLabel="Total receipt amount in Philippine Pesos"
                          autoComplete="off"
                          autoCorrect={false}
                          spellCheck={false}
                        />
                      </View>

                      {/* Invoice / OR Number */}
                      <View style={styles.ocrFieldItem}>
                        <View style={styles.ocrFieldLabelRow}>
                          <CheckCircle2 size={13} color={p.primary} />
                          <Text style={[styles.ocrFieldLabel, isLight && styles.ocrFieldLabelLight]}>Invoice / OR Number:</Text>
                        </View>
                        <TextInput
                          style={[styles.ocrFieldInput, isLight && styles.ocrFieldInputLight]}
                          value={ocrOrNumber}
                          onChangeText={setOcrOrNumber}
                          placeholder="e.g. 0002254722"
                          placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                          accessibilityLabel="Official receipt or invoice number"
                          autoComplete="off"
                          autoCorrect={false}
                          spellCheck={false}
                        />
                      </View>
                    </View>

                    {/* Listed Items / Line Items Dropdown Accordion with Inline Editing */}
                    <View style={{
                      marginTop: 12,
                      marginBottom: 10,
                      borderRadius: 8,
                      borderWidth: 1,
                      borderColor: isLight ? '#d6d2c9' : '#334155',
                      backgroundColor: isLight ? '#ffffff' : '#252525',
                      overflow: 'hidden'
                    }}>
                      {/* Dropdown Header Toggle Button */}
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => setIsLineItemsExpanded(prev => !prev)}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingVertical: 10,
                          paddingHorizontal: 12,
                          backgroundColor: isLight ? '#f5f3ef' : '#1e293b',
                          borderBottomWidth: isLineItemsExpanded ? 1 : 0,
                          borderBottomColor: isLight ? '#e5e2dc' : '#334155'
                        }}
                        accessibilityRole="button"
                        accessibilityLabel="Toggle listed items in receipt"
                        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
                          <ListFilter size={15} color={p.primary} />
                          <Text style={{ fontSize: 12, fontWeight: '700', color: isLight ? '#252525' : '#f8fafc' }} numberOfLines={1}>
                            Listed Items in Receipt
                          </Text>
                          <View style={{
                            backgroundColor: isLight ? p.soft : `rgba(${p.rgb}, 0.15)`,
                            paddingHorizontal: 7,
                            paddingVertical: 2,
                            borderRadius: 8,
                            borderWidth: 1,
                            borderColor: isLight ? p.softBorder : `rgba(${p.rgb}, 0.3)`
                          }}>
                            <Text style={{ fontSize: 10, fontWeight: '800', color: p.primaryDark }}>
                              {(ocrLineItems || []).length} {(ocrLineItems || []).length === 1 ? 'item' : 'items'}
                            </Text>
                          </View>
                        </View>

                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          {/* Edit Mode Toggle Button */}
                          <TouchableOpacity
                            onPress={(e) => {
                              if (e && e.stopPropagation) e.stopPropagation();
                              setIsEditingLineItems(prev => !prev);
                              if (!isLineItemsExpanded) setIsLineItemsExpanded(true);
                            }}
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: 4,
                              paddingHorizontal: 8,
                              paddingVertical: 4,
                              borderRadius: 8,
                              backgroundColor: isEditingLineItems ? p.primary : (isLight ? '#f5f3ef' : 'rgba(255, 255, 255, 0.08)'),
                              borderColor: isEditingLineItems ? p.primary : (isLight ? '#d6d2c9' : 'rgba(255, 255, 255, 0.15)'),
                              borderWidth: 1
                            }}
                            title={isEditingLineItems ? 'Done editing items' : 'Edit item names, quantities, and prices'}
                          >
                            {isEditingLineItems ? (
                              <>
                                <Check size={11} color="#ffffff" />
                                <Text style={{ fontSize: 11, fontWeight: '700', color: '#ffffff' }}>Done</Text>
                              </>
                            ) : (
                              <>
                                <Edit2 size={11} color={p.primary} />
                                <Text style={{ fontSize: 11, fontWeight: '700', color: p.primary }}>Edit</Text>
                              </>
                            )}
                          </TouchableOpacity>

                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, marginLeft: 2 }}>
                            <Text style={{ fontSize: 11, color: isLight ? '#78716c' : '#94a3b8' }}>
                              {isLineItemsExpanded ? 'Hide' : 'Review'}
                            </Text>
                            {isLineItemsExpanded ? (
                              <ChevronUp size={16} color={isLight ? '#78716c' : '#94a3b8'} />
                            ) : (
                              <ChevronDown size={16} color={isLight ? '#78716c' : '#94a3b8'} />
                            )}
                          </View>
                        </View>
                      </TouchableOpacity>

                      {/* Expanded Breakdown Table & Editor */}
                      {isLineItemsExpanded && (
                        <View style={{ padding: 10 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text style={{ fontSize: 11, color: isLight ? '#78716c' : '#94a3b8' }}>
                              {isEditingLineItems ? 'Edit item names, quantities, unit prices, or amounts:' : 'Verify or edit detected entries before saving:'}
                            </Text>
                            {!isEditingLineItems && (
                              <TouchableOpacity
                                onPress={() => setIsEditingLineItems(true)}
                                style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}
                              >
                                <Edit2 size={11} color={p.primary} />
                                <Text style={{ fontSize: 11, color: p.primary, fontWeight: '700' }}>
                                  Edit Items
                                </Text>
                              </TouchableOpacity>
                            )}
                          </View>

                          {(!ocrLineItems || ocrLineItems.length === 0) ? (
                            <View style={{
                              padding: 14,
                              alignItems: 'center',
                              justifyContent: 'center',
                              backgroundColor: isLight ? '#f5f3ef' : '#1e293b',
                              borderRadius: 8,
                              borderWidth: 1,
                              borderStyle: 'dashed',
                              borderColor: isLight ? '#d6d2c9' : '#475569',
                              gap: 6
                            }}>
                              <Text style={{ fontSize: 12, color: isLight ? '#78716c' : '#94a3b8' }}>
                                No itemized entries currently listed.
                              </Text>
                              <TouchableOpacity
                                onPress={handleAddLineItem}
                                style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  gap: 5,
                                  backgroundColor: p.primary,
                                  paddingHorizontal: 10,
                                  paddingVertical: 5,
                                  borderRadius: 8
                                }}
                              >
                                <Plus size={13} color="#ffffff" />
                                <Text style={{ fontSize: 11, fontWeight: '700', color: '#ffffff' }}>
                                  Add First Item Entry
                                </Text>
                              </TouchableOpacity>
                            </View>
                          ) : (
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ width: '100%' }}>
                              <View style={{ minWidth: isMobile ? 360 : '100%', width: '100%' }}>
                                {/* Table Columns Header */}
                                <View style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  backgroundColor: isLight ? '#f5f3ef' : '#1e293b',
                                  paddingVertical: 6,
                                  paddingHorizontal: 8,
                                  borderRadius: 4,
                                  marginBottom: 4
                                }}>
                                  <Text style={{ width: 85, fontSize: 10, fontWeight: '700', color: isLight ? '#57534e' : '#94a3b8' }}>QTY & UNIT</Text>
                                  <Text style={{ flex: 2.2, minWidth: 120, fontSize: 10, fontWeight: '700', color: isLight ? '#57534e' : '#94a3b8' }}>ARTICLES / ITEM</Text>
                                  <Text style={{ width: 75, fontSize: 10, fontWeight: '700', color: isLight ? '#57534e' : '#94a3b8', textAlign: 'right' }}>UNIT PRICE</Text>
                                  <Text style={{ width: 85, fontSize: 10, fontWeight: '700', color: isLight ? '#57534e' : '#94a3b8', textAlign: 'right' }}>AMOUNT</Text>
                                  {isEditingLineItems && (
                                    <Text style={{ width: 28, textAlign: 'center', fontSize: 10, fontWeight: '700', color: isLight ? '#94a3b8' : '#64748b' }}></Text>
                                  )}
                                </View>

                                {/* Item Rows (Editable or Readonly) */}
                                {ocrLineItems.map((item, idx) => (
                                  <View
                                    key={idx}
                                    style={{
                                      flexDirection: 'row',
                                      alignItems: 'center',
                                      paddingVertical: isEditingLineItems ? 4 : 6,
                                      paddingHorizontal: 8,
                                      backgroundColor: idx % 2 === 1 ? (isLight ? '#f5f3ef' : 'rgba(30, 41, 59, 0.4)') : 'transparent',
                                      borderBottomWidth: 1,
                                      borderBottomColor: isLight ? '#f5f3ef' : '#1e293b',
                                      gap: 4
                                    }}
                                  >
                                    {isEditingLineItems ? (
                                      <>
                                        {/* Editable Qty & Unit */}
                                        <View style={{ flexDirection: 'row', gap: 3, width: 85 }}>
                                          <TextInput
                                            style={{
                                              width: 38,
                                              backgroundColor: isLight ? '#ffffff' : '#1e293b',
                                              borderColor: isLight ? '#d6d2c9' : '#475569',
                                              borderWidth: 1,
                                              borderRadius: 4,
                                              paddingHorizontal: 4,
                                              paddingVertical: 3,
                                              fontSize: 11,
                                              color: isLight ? '#252525' : '#f8fafc',
                                              textAlign: 'center'
                                            }}
                                            value={String(item.qty || '')}
                                            onChangeText={(val) => handleUpdateLineItem(idx, 'qty', val)}
                                            placeholder="Qty"
                                            placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                                          />
                                          <TextInput
                                            style={{
                                              width: 44,
                                              backgroundColor: isLight ? '#ffffff' : '#1e293b',
                                              borderColor: isLight ? '#d6d2c9' : '#475569',
                                              borderWidth: 1,
                                              borderRadius: 4,
                                              paddingHorizontal: 4,
                                              paddingVertical: 3,
                                              fontSize: 11,
                                              color: isLight ? '#252525' : '#f8fafc',
                                              textAlign: 'center'
                                            }}
                                            value={String(item.unit || '')}
                                            onChangeText={(val) => handleUpdateLineItem(idx, 'unit', val)}
                                            placeholder="Unit"
                                            placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                                          />
                                        </View>

                                        {/* Editable Item Name */}
                                        <TextInput
                                          style={{
                                            flex: 2.2,
                                            minWidth: 120,
                                            backgroundColor: isLight ? '#ffffff' : '#1e293b',
                                            borderColor: isLight ? '#d6d2c9' : '#475569',
                                            borderWidth: 1,
                                            borderRadius: 4,
                                            paddingHorizontal: 6,
                                            paddingVertical: 3,
                                            fontSize: 11,
                                            fontWeight: '600',
                                            color: isLight ? '#252525' : '#f8fafc'
                                          }}
                                          value={item.name}
                                          onChangeText={(val) => handleUpdateLineItem(idx, 'name', val)}
                                          placeholder="Item description"
                                          placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                                        />

                                        {/* Editable Unit Price */}
                                        <TextInput
                                          style={{
                                            width: 75,
                                            backgroundColor: isLight ? '#ffffff' : '#1e293b',
                                            borderColor: isLight ? '#d6d2c9' : '#475569',
                                            borderWidth: 1,
                                            borderRadius: 4,
                                            paddingHorizontal: 4,
                                            paddingVertical: 3,
                                            fontSize: 11,
                                            color: isLight ? '#252525' : '#f8fafc',
                                            textAlign: 'right'
                                          }}
                                          value={item.unitPrice !== undefined && item.unitPrice !== null ? String(item.unitPrice) : ''}
                                          onChangeText={(val) => handleUpdateLineItem(idx, 'unitPrice', val)}
                                          placeholder="0.00"
                                          placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                                          keyboardType="numeric"
                                        />

                                        {/* Editable Amount */}
                                        <TextInput
                                          style={{
                                            width: 85,
                                            backgroundColor: isLight ? '#ffffff' : '#1e293b',
                                            borderColor: isLight ? '#d6d2c9' : '#475569',
                                            borderWidth: 1,
                                            borderRadius: 4,
                                            paddingHorizontal: 4,
                                            paddingVertical: 3,
                                            fontSize: 11,
                                            fontWeight: '700',
                                            color: p.primary,
                                            textAlign: 'right'
                                          }}
                                          value={item.amount !== undefined && item.amount !== null ? String(item.amount) : ''}
                                          onChangeText={(val) => handleUpdateLineItem(idx, 'amount', val)}
                                          placeholder="0.00"
                                          placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                                          keyboardType="numeric"
                                        />

                                        {/* Delete Item Button */}
                                        <TouchableOpacity
                                          onPress={() => handleRemoveLineItem(idx)}
                                          style={{ width: 28, height: 26, alignItems: 'center', justifyContent: 'center' }}
                                          title="Delete entry"
                                        >
                                          <Trash2 size={13} color="#ef4444" />
                                        </TouchableOpacity>
                                      </>
                                    ) : (
                                      <>
                                        {/* Readonly View Row */}
                                        <Text style={{ width: 85, fontSize: 11, color: isLight ? '#334155' : '#cbd5e1', fontWeight: '600' }}>
                                          {item.qty || '1'} {item.unit || ''}
                                        </Text>
                                        <Text style={{ flex: 2.2, minWidth: 120, fontSize: 11, color: isLight ? '#252525' : '#f8fafc', fontWeight: '600' }} numberOfLines={1}>
                                          {item.name}
                                        </Text>
                                        <Text style={{ width: 75, fontSize: 11, color: isLight ? '#78716c' : '#94a3b8', textAlign: 'right' }}>
                                          {item.unitPrice > 0 ? `₱${parseFloat(item.unitPrice).toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '-'}
                                        </Text>
                                        <Text style={{ width: 85, fontSize: 11, color: p.primary, fontWeight: '700', textAlign: 'right' }}>
                                          ₱{parseFloat(item.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </Text>
                                      </>
                                    )}
                                  </View>
                                ))}

                                {/* Total Verification & Subtotal Footer */}
                                <View style={{
                                  flexDirection: 'row',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  paddingTop: 8,
                                  paddingHorizontal: 8,
                                  marginTop: 4,
                                  borderTopWidth: 1.5,
                                  borderTopColor: isLight ? '#d6d2c9' : '#334155'
                                }}>
                                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                    <CheckCircle2 size={13} color="#10b981" />
                                    <Text style={{ fontSize: 11, fontWeight: '700', color: isLight ? '#57534e' : '#94a3b8' }}>
                                      Subtotal ({ocrLineItems.length} items):
                                    </Text>
                                  </View>
                                  <Text style={{ fontSize: 12, fontWeight: '800', color: isLight ? '#059669' : '#34d399' }}>
                                    ₱{ocrLineItems.reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                  </Text>
                                </View>
                              </View>
                            </ScrollView>
                          )}

                          {/* Edit Mode Action Toolbar */}
                          {isEditingLineItems && (
                            <View style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              marginTop: 10,
                              paddingTop: 8,
                              borderTopWidth: 1,
                              borderTopColor: isLight ? '#f5f3ef' : '#1e293b',
                              flexWrap: 'wrap',
                              gap: 8
                            }}>
                              <TouchableOpacity
                                onPress={handleAddLineItem}
                                style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  gap: 5,
                                  paddingHorizontal: 10,
                                  paddingVertical: 5,
                                  borderRadius: 8,
                                  backgroundColor: isLight ? '#f0fdf4' : 'rgba(16, 185, 129, 0.15)',
                                  borderColor: isLight ? '#bbf7d0' : 'rgba(16, 185, 129, 0.3)',
                                  borderWidth: 1
                                }}
                              >
                                <Plus size={12} color="#10b981" />
                                <Text style={{ fontSize: 11, fontWeight: '700', color: isLight ? '#15803d' : '#34d399' }}>
                                  Add Entry
                                </Text>
                              </TouchableOpacity>

                              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                <TouchableOpacity
                                  onPress={handleSyncTotalFromLineItems}
                                  style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    gap: 4,
                                    paddingHorizontal: 9,
                                    paddingVertical: 5,
                                    borderRadius: 8,
                                    backgroundColor: isLight ? p.soft : `rgba(${p.rgb}, 0.15)`,
                                    borderColor: isLight ? p.softBorder : `rgba(${p.rgb}, 0.3)`,
                                    borderWidth: 1
                                  }}
                                  title="Sync calculated items sum with Total Amount field"
                                >
                                  <RefreshCw size={11} color={p.primary} />
                                  <Text style={{ fontSize: 11, fontWeight: '700', color: p.primaryDark }}>
                                    Sync Total Amount
                                  </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                  onPress={() => setIsEditingLineItems(false)}
                                  style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    gap: 4,
                                    paddingHorizontal: 10,
                                    paddingVertical: 5,
                                    borderRadius: 8,
                                    backgroundColor: p.primary
                                  }}
                                >
                                  <Check size={12} color="#ffffff" />
                                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#ffffff' }}>
                                    Done
                                  </Text>
                                </TouchableOpacity>
                              </View>
                            </View>
                          )}
                        </View>
                      )}
                    </View>

                    {/* Actions */}
                    <View style={[styles.ocrActionsRow, isMobile && { flexDirection: 'column' }]}>
                      <TouchableOpacity
                        style={styles.btnSaveVerified}
                        onPress={saveVerifiedReceiptToDatabase}
                        disabled={isSavingScan}
                      >
                        {isSavingScan ? (
                          <ActivityIndicator size="small" color="#fff" />
                        ) : (
                          <>
                            <CheckCircle2 size={16} color="#fff" />
                            <Text style={styles.btnSaveVerifiedText}>
                              Save as {selectedReceiptType.name}
                            </Text>
                          </>
                        )}
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.btnRetakeOcr, isLight && styles.btnRetakeOcrLight]}
                        onPress={() => {
                          setIsOcrVerifiedView(false);
                          setCapturedReceiptPhoto(null);
                        }}
                      >
                        <RefreshCw size={14} color={isLight ? '#57534e' : '#94a3b8'} />
                        <Text style={[styles.btnRetakeOcrText, isLight && styles.btnRetakeOcrTextLight]}>Retake Photo</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : cameraActive ? (
                  /* Live Camera Viewfinder with Scanner Frame (Full-screen on mobile) */
                  <View style={isMobile ? {
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 9999,
                    backgroundColor: '#000000',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  } : styles.cameraContainer}>
                    {/* Short vs Long Receipt Mode Selector */}
                    <View style={{
                      flexDirection: 'row',
                      backgroundColor: isMobile ? 'rgba(15, 23, 42, 0.85)' : (isLight ? '#e5e2dc' : '#0f172a'),
                      borderRadius: isMobile ? 0 : 8,
                      padding: isMobile ? 8 : 3,
                      paddingTop: isMobile ? 12 : 3,
                      marginBottom: isMobile ? 0 : 8,
                      gap: 6,
                      zIndex: 10
                    }}>
                      <TouchableOpacity
                        style={{
                          flex: 1,
                          paddingVertical: 8,
                          paddingHorizontal: 10,
                          borderRadius: 8,
                          alignItems: 'center',
                          backgroundColor: receiptLengthMode === 'short' ? p.primary : 'transparent'
                        }}
                        onPress={() => {
                          setReceiptLengthMode('short');
                          setLongReceiptShots([]);
                        }}
                      >
                        <Text style={{
                          fontSize: 12,
                          fontWeight: '700',
                          color: receiptLengthMode === 'short' ? '#ffffff' : (isMobile ? '#cbd5e1' : (isLight ? '#57534e' : '#94a3b8'))
                        }}>
                          Short Receipt (1 Shot)
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={{
                          flex: 1,
                          paddingVertical: 8,
                          paddingHorizontal: 10,
                          borderRadius: 8,
                          alignItems: 'center',
                          backgroundColor: receiptLengthMode === 'long' ? p.primary : 'transparent'
                        }}
                        onPress={() => setReceiptLengthMode('long')}
                      >
                        <Text style={{
                          fontSize: 12,
                          fontWeight: '700',
                          color: receiptLengthMode === 'long' ? '#ffffff' : (isMobile ? '#cbd5e1' : (isLight ? '#57534e' : '#94a3b8'))
                        }}>
                          Long Receipt (Multi-Shot)
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={{ flex: isMobile ? 1 : undefined, position: 'relative', width: '100%', overflow: 'hidden' }}>
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        style={{
                          width: '100%',
                          height: isMobile ? '100%' : 360,
                          objectFit: 'cover',
                          borderRadius: isMobile ? 0 : 8,
                          backgroundColor: '#000'
                        }}
                      />
                      <View style={[
                        styles.cameraOverlayFrame,
                        isMobile && {
                          position: 'absolute',
                          top: 12,
                          bottom: 12,
                          left: 14,
                          right: 14,
                          width: undefined,
                          height: undefined,
                          borderWidth: 2,
                          borderColor: 'rgba(34, 197, 94, 0.55)',
                          borderRadius: 12
                        }
                      ]}>
                        <View style={[styles.scannerCornerTL, isMobile && { width: 34, height: 34, borderTopWidth: 4, borderLeftWidth: 4, borderColor: '#22c55e' }]} />
                        <View style={[styles.scannerCornerTR, isMobile && { width: 34, height: 34, borderTopWidth: 4, borderRightWidth: 4, borderColor: '#22c55e' }]} />
                        <View style={[styles.scannerCornerBL, isMobile && { width: 34, height: 34, borderBottomWidth: 4, borderLeftWidth: 4, borderColor: '#22c55e' }]} />
                        <View style={[styles.scannerCornerBR, isMobile && { width: 34, height: 34, borderBottomWidth: 4, borderRightWidth: 4, borderColor: '#22c55e' }]} />
                        <Text style={styles.scannerGuideText}>
                          {receiptLengthMode === 'long'
                            ? `Long Receipt: Shoot top-to-bottom (${longReceiptShots.length} captured)`
                            : 'Center receipt inside frame'}
                        </Text>
                      </View>
                    </View>

                    {/* Bottom Controls + Thumbnail Strip */}
                    <View style={isMobile ? {
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      paddingHorizontal: 12,
                      paddingTop: 8,
                      paddingBottom: 16
                    } : undefined}>
                      {receiptLengthMode === 'long' && longReceiptShots.length > 0 && (
                        <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          style={{ marginTop: isMobile ? 0 : 8, marginBottom: isMobile ? 8 : 0, maxHeight: 74 }}
                          contentContainerStyle={{ gap: 8, paddingHorizontal: 2, alignItems: 'center' }}
                        >
                          {longReceiptShots.map((shot, idx) => (
                            <View key={idx} style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: '#34d399' }}>
                              <Image source={{ uri: shot.dataUrl }} style={{ width: 52, height: 68 }} resizeMode="cover" />
                              <TouchableOpacity
                                style={{
                                  position: 'absolute',
                                  top: 2,
                                  right: 2,
                                  backgroundColor: 'rgba(15,23,42,0.8)',
                                  borderRadius: 8,
                                  width: 18,
                                  height: 18,
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}
                                onPress={() => setLongReceiptShots(prev => prev.filter((_, i) => i !== idx))}
                              >
                                <X size={11} color="#ffffff" />
                              </TouchableOpacity>
                            </View>
                          ))}
                        </ScrollView>
                      )}

                      <View style={[styles.cameraActionRow, { flexWrap: 'wrap', position: isMobile ? 'relative' : undefined, bottom: isMobile ? 0 : undefined }]}>
                        {receiptLengthMode === 'short' ? (
                          <TouchableOpacity
                            style={styles.btnCaptureShutter}
                            onPress={() => captureCameraSnapshotAndAutoSave()}
                            disabled={isSavingScan || isOcrProcessing}
                          >
                            <Camera size={18} color="#fff" />
                            <Text style={styles.btnCaptureShutterText}>{isSmallMobile ? 'Capture' : 'Capture & Read Receipt'}</Text>
                          </TouchableOpacity>
                        ) : (
                          <>
                            <TouchableOpacity
                              style={styles.btnCaptureShutter}
                              onPress={captureLongReceiptShot}
                              disabled={isSavingScan || isOcrProcessing}
                            >
                              <Camera size={18} color="#fff" />
                              <Text style={styles.btnCaptureShutterText}>
                                {`Add Shot (${longReceiptShots.length})`}
                              </Text>
                            </TouchableOpacity>

                            {longReceiptShots.length > 0 && (
                              <TouchableOpacity
                                style={[styles.btnCaptureShutter, { backgroundColor: '#10b981' }]}
                                onPress={finishLongReceiptCapture}
                                disabled={isSavingScan || isOcrProcessing}
                              >
                                <CheckCircle2 size={18} color="#fff" />
                                <Text style={styles.btnCaptureShutterText}>
                                  {isSmallMobile ? `Done (${longReceiptShots.length})` : `Finish & Read (${longReceiptShots.length})`}
                                </Text>
                              </TouchableOpacity>
                            )}
                          </>
                        )}

                        <TouchableOpacity style={styles.btnFlipCamera} onPress={flipCamera}>
                          <RefreshCw size={14} color="#cbd5e1" />
                          <Text style={styles.btnFlipCameraText}>Flip</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.btnCancelCamera} onPress={() => { setLongReceiptShots([]); stopCamera(); }}>
                          <Text style={styles.btnCancelCameraText}>Close</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ) : (
                  /* Scan Mode Options */
                  <View style={[styles.scanTriggerGrid, isMobile && { flexDirection: 'column' }]}>
                    {/* Option 1: Take Photo with Camera (opens laptop/device camera directly) */}
                    <TouchableOpacity
                      style={[styles.scanOptionBtn, styles.scanOptionBtnNative]}
                      onPress={() => {
                        if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
                          startCamera('environment');
                        } else {
                          document.getElementById('mobileCameraInput')?.click();
                        }
                      }}
                    >
                      <View style={[styles.scanOptionIconBox, { backgroundColor: `rgba(${p.rgb}, 0.1)`, borderColor: `rgba(${p.rgb}, 0.3)` }]}>
                        <Camera size={26} color={p.primary} />
                      </View>
                      <Text style={styles.scanOptionTitle}>Take Photo with Phone Camera</Text>
                      <Text style={styles.scanOptionSub}>Open laptop or device camera to capture & auto-read receipt</Text>
                    </TouchableOpacity>

                    {/* Option 3: Upload Existing Photo */}
                    <TouchableOpacity
                      style={[styles.scanOptionBtn, styles.scanOptionBtnUpload]}
                      onPress={() => document.getElementById('receiptPhotoUploadInput')?.click()}
                    >
                      <View style={[styles.scanOptionIconBox, { backgroundColor: 'rgba(148, 163, 184, 0.1)', borderColor: 'rgba(148, 163, 184, 0.3)' }]}>
                        <UploadCloud size={26} color="#94a3b8" />
                      </View>
                      <Text style={styles.scanOptionTitle}>Upload Receipt Photo</Text>
                      <Text style={styles.scanOptionSub}>Upload receipt image from gallery or phone storage</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </ScrollView>

              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={styles.btnSecondary}
                  onPress={() => {
                    stopCamera();
                    setAddMode('options');
                  }}
                >
                  <Text style={styles.btnSecondaryText}>Back</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </View>

      {/* Fullscreen Photo Lightbox Preview */}
      {previewZoomed && capturedReceiptPhoto && (
        <Modal
          visible={previewZoomed}
          transparent
          animationType="fade"
          onRequestClose={() => setPreviewZoomed(false)}
        >
          <View style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(2, 6, 23, 0.96)',
            zIndex: 999999,
            display: 'flex',
            flexDirection: 'column'
          }}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: isMobile ? 12 : 24,
              paddingVertical: 12,
              backgroundColor: 'rgba(15, 23, 42, 0.96)',
              borderBottomWidth: 1,
              borderBottomColor: 'rgba(255, 255, 255, 0.1)'
            }}>
              <View style={{ flex: 1, minWidth: 160 }}>
                <Text style={{ color: '#f8fafc', fontSize: isMobile ? 13 : 15, fontWeight: '700' }} numberOfLines={1}>
                  {ocrEstablishment || selectedReceiptType.name} — Scanned Receipt Photo
                </Text>
                <Text style={{ color: '#94a3b8', fontSize: 11 }}>
                  Orient Upright & Inspect Quality
                </Text>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <TouchableOpacity
                  onPress={() => handleRotateCapturedPhoto(-90)}
                  disabled={isRotatingPhoto}
                  style={{
                    padding: 8,
                    borderRadius: 8,
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    borderWidth: 1,
                    borderColor: 'rgba(255, 255, 255, 0.15)',
                    cursor: isRotatingPhoto ? 'not-allowed' : 'pointer'
                  }}
                  title="Rotate Left 90°"
                >
                  <RotateCcw size={16} color="#f8fafc" />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleRotateCapturedPhoto(90)}
                  disabled={isRotatingPhoto}
                  style={{
                    padding: 8,
                    borderRadius: 8,
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    borderWidth: 1,
                    borderColor: 'rgba(255, 255, 255, 0.15)',
                    cursor: isRotatingPhoto ? 'not-allowed' : 'pointer'
                  }}
                  title="Rotate Right 90°"
                >
                  <RotateCw size={16} color="#f8fafc" />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setPreviewZoomed(false)}
                  style={{
                    padding: 8,
                    borderRadius: 8,
                    backgroundColor: 'rgba(239, 68, 68, 0.2)',
                    borderWidth: 1,
                    borderColor: 'rgba(239, 68, 68, 0.4)',
                    cursor: 'pointer',
                    marginLeft: 4
                  }}
                  title="Close Full Screen"
                >
                  <X size={18} color="#f87171" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={{
              flex: 1,
              overflow: 'auto',
              alignItems: 'center',
              justifyContent: 'center',
              padding: isMobile ? 12 : 24
            }}>
              <img
                src={capturedReceiptPhoto}
                alt="Scanned Receipt Photo"
                style={{
                  maxWidth: isMobile ? '95vw' : '90vw',
                  maxHeight: isMobile ? '82vh' : '85vh',
                  objectFit: 'contain',
                  borderRadius: 8,
                  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.08)',
                  imageRendering: 'auto'
                }}
              />
            </View>
          </View>
        </Modal>
      )}
    </Modal>
  );
}
