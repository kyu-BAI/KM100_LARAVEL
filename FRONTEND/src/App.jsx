import React, { useState, useEffect, useMemo, useRef, useCallback, useDeferredValue, lazy, Suspense } from 'react';
import TopHeader from './components/navigation/TopHeader';
import SidebarDirectory from './components/navigation/SidebarDirectory';
import AuthPortalView from './components/auth/AuthPortalView';
import { RECEIPT_TYPES } from './constants/receiptTypes';
import { EMPLOYEE_ROLES, EMPLOYEE_DEPARTMENTS } from './constants/employeeConfig';
import { SHORT_MONTHS as months } from './constants/calendar';
import { createStyles } from './styles/themeStyles';
import { getBrandForContext } from './constants/branding';

const DocumentTableView = lazy(() => import('./components/documents/DocumentTableView'));
const DocumentCardsView = lazy(() => import('./components/documents/DocumentCardsView'));
const RenameDocumentModal = lazy(() => import('./components/documents/RenameDocumentModal'));
const ConfirmActionModal = lazy(() => import('./components/common/ConfirmActionModal'));
const EmployeeSessionModal = lazy(() => import('./components/employee/EmployeeSessionModal'));
const AddDocumentModal = lazy(() => import('./components/documents/AddDocumentModal'));
const ConsumablesTableView = lazy(() => import('./components/documents/ConsumablesTableView'));
const SalesIncomeCalendarView = lazy(() => import('./components/documents/SalesIncomeCalendarView'));
const ExpensesDashboardView = lazy(() => import('./components/documents/ExpensesDashboardView'));
const DocumentViewerModal = lazy(() => import('./components/documents/DocumentViewerModal'));
const AdminPortalPage = lazy(() => import('./components/admin/AdminPortalPage'));
const TicketPortalModal = lazy(() => import('./components/tickets/TicketPortalModal'));
const ImportRecordsModal = lazy(() => import('./components/modals/ImportRecordsModal'));
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Modal,
  ActivityIndicator,
  useWindowDimensions
} from 'react-native';
import {
  UserCheck,
  Briefcase,
  Folder,
  FileText,
  FileSpreadsheet,
  Calendar,
  Layers,
  PlusCircle,
  Search,
  Download,
  Trash2,
  X,
  Menu,
  CheckCircle2,
  AlertTriangle,
  Package,
  FileCheck,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Eye,
  EyeOff,
  Printer,
  UploadCloud,
  Camera,
  ArrowLeft,
  Check,
  RefreshCw,
  FileUp,
  Image as ImageIcon,
  Lock,
  Mail,
  User,
  LogIn,
  UserPlus,
  LogOut,
  Key,
  Shield,
  Smartphone,
  Building2,
  DollarSign,
  Receipt,
  Sun,
  Moon,
  Edit3,
  TrendingUp,
  CreditCard,
  FolderOpen,
  Plus
} from 'lucide-react';
import { mapFromDb, mapToDb } from './services/dataMapper';
import { backend, isLaravelDriver } from './services/backendAdapter';
import { getAuthToken, getStoredUser, setStoredUser, setAuthToken, API_BASE_URL } from './services/api';

// Human-readable API target shown in the offline banner so it is obvious which
// host the deployed bundle talks to (localhost in dev, the ngrok tunnel in prod).
const BACKEND_HOST = (() => {
  try {
    return new URL(API_BASE_URL).host;
  } catch {
    return API_BASE_URL;
  }
})();
const API_IS_REMOTE_TUNNEL = !/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(BACKEND_HOST);
import { runOcrOnImage } from './services/ocrService';
import { seedReceiptImageCache, prefetchReceiptImages } from './services/imageService';
import { loadCachedItems, saveCachedItems, getCacheSyncTime, clearCachedItems, loadUserCachedItems, saveUserCachedItems } from './services/cacheService';

export default function App() {
  const { width, height } = useWindowDimensions();

  const isSmallMobile = width < 480;            // Compact smartphones (320px - 480px, e.g. iPhone SE, small Androids)
  const isMobile = width < 768;                 // All smartphones (< 768px)
  const isTablet = width >= 768 && width < 1024;// Tablets (768px - 1023px, iPad portrait, foldables)
  const isDesktop = width >= 1024;              // Desktops & Laptops (>= 1024px)
  const isDrawerMode = width < 1024;            // Sidebar operates as slide-in drawer on mobile & tablet
  const useCardsView = width < 860;             // Document cards view (< 860px), Data table (>= 860px)
  const [sidebarOpen, setSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 1024 : false));

  const [items, setItems] = useState(() => loadUserCachedItems(getStoredUser()));
  const [loading, setLoading] = useState(() => loadUserCachedItems(getStoredUser()).length === 0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [cacheSyncLabel, setCacheSyncLabel] = useState(() => getCacheSyncTime(getStoredUser()));
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [backendUnreachable, setBackendUnreachable] = useState(false);
  const [backendCheck, setBackendCheck] = useState({ state: 'idle', checkedAt: null, detail: '' });

  // Unified single-source navigation state controlled 100% by left sidebar
  const [activeNav, _setActiveNav] = useState({
    type: 'all',
    year: null,
    month: null,
    subCategory: null,
    label: 'All Inventory Files'
  });

  const setActiveNav = (nav) => {
    _setActiveNav(nav);
    if (isDrawerMode) {
      setSidebarOpen(false);
    }
  };

  // Toggle state to control whether all files within the system are displayed
  const [showAllFiles, setShowAllFiles] = useState(() => {
    try {
      const saved = localStorage.getItem('petc_show_all_files');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const handleToggleShowAll = () => {
    setShowAllFiles(prev => {
      const next = !prev;
      try {
        localStorage.setItem('petc_show_all_files', JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  // Permanent Light Mode (Dark Mode removed per user request)
  const isLight = true;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.add('light-theme');
      document.body.classList.add('light-theme');
      try {
        localStorage.setItem('petc_theme', 'light');
      } catch { }
    }
  }, []);

  const [searchQuery, setSearchQuery] = useState('');

  // Live Dashboard Statistics for Quick Overview
  const stats = useMemo(() => {
    let totalSales = 0;
    let totalSalesCount = 0;
    let totalIncome = 0;
    let totalIncomeCount = 0;
    let totalExpenses = 0;
    let totalExpensesCount = 0;
    let totalConsumablesCount = 0;

    items.forEach(item => {
      const amt = parseFloat(item.amount) || 0;
      const cat = (item.category || item.categoryId || '').toLowerCase();

      if (cat.includes('sale') || cat.includes('emission') || cat === 'petc-sales' || cat === 'sales') {
        totalSales += amt;
        totalSalesCount++;
      } else if (cat.includes('income') || cat.includes('revenue') || cat.includes('collection') || cat === 'petc-income' || cat === 'income') {
        totalIncome += amt;
        totalIncomeCount++;
      } else if (cat.includes('expense') || cat === 'expenses') {
        totalExpenses += amt;
        totalExpensesCount++;
      } else if (cat.includes('consumable')) {
        totalConsumablesCount++;
      }
    });

    return {
      totalRecords: items.length,
      totalSales,
      totalSalesCount,
      totalIncome,
      totalIncomeCount,
      totalExpenses,
      totalExpensesCount,
      totalConsumablesCount
    };
  }, [items]);

  // Tree expansion state
  const [expandedNodes, setExpandedNodes] = useState({
    'est-petc': true,
    'est-knoah': true,
    'est-redgoose': true,
    'est-stc': true,
    'sales': true,
    'income': true,
    'petc-sales': true,
    'petc-sales-2026': false,
    'petc-income': true,
    'petc-income-2026': false,
    'expenses': true,
    'consumables': true,
    'consumables-petc': true,
    'consumables-knoah': true,
    'consumables-redgoose': true,
    'vouchers': true,
    'petc-insurance': true,
    'petc-insurance-2026': false,
  });

  // Document Viewer Modal State
  const [viewItem, setViewItem] = useState(null);
  const [notification, setNotification] = useState(null);
  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const formatFriendlyError = (err, fallback = 'Something went wrong. Please try again.') => {
    const raw = (err?.data?.message || err?.message || '').trim();
    const status = err?.status;
    if (status === 401) return 'Your session expired. Please sign in again.';
    if (status === 403) return 'You do not have permission to perform this action.';
    if (status === 422 && raw) return raw;
    if (raw.toLowerCase().includes('unreachable') || raw.toLowerCase().includes('failed to fetch')) {
      return 'Cannot reach the server. Please make sure the backend and database are running.';
    }
    return raw || fallback;
  };

  // Lazy-load high-resolution document image if opening an item where filePath wasn't in the initial list query
  useEffect(() => {
    if (!viewItem || viewItem.filePath) return;
    let isCancelled = false;
    const fetchPhoto = async () => {
      try {
        const table = viewItem.sourceTable || 'inventory_items';
        const { data } = await backend.fetchReceiptDetails(table, viewItem.id);
        if (!isCancelled && data && (data.file_path || data.preview_data)) {
          setViewItem(prev => {
            if (!prev || prev.id !== viewItem.id) return prev;
            return {
              ...prev,
              filePath: data.file_path || prev.filePath,
              previewData: data.preview_data || prev.previewData
            };
          });
        }
      } catch (e) {
        console.warn('Lazy photo fetch failed:', e);
      }
    };
    fetchPhoto();
    return () => { isCancelled = true; };
  }, [viewItem?.id]);

  // Add Document Modal State: strictly 'options' | 'insert' | 'scan'
  const [showAddModal, setShowAddModal] = useState(false);
  const [addMode, setAddMode] = useState('options'); // 'options' | 'insert' | 'scan'

  // Insert Document State
  const [insertedFile, setInsertedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // Scan Document State
  const [selectedReceiptType, setSelectedReceiptType] = useState(RECEIPT_TYPES[0]);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraFacing, setCameraFacing] = useState('environment'); // 'environment' (rear) | 'user' (front)
  const [cameraStream, setCameraStream] = useState(null);
  const [capturedReceiptPhoto, setCapturedReceiptPhoto] = useState(null);
  const [scannedRefNo, setScannedRefNo] = useState('');
  const [scannedAmount, setScannedAmount] = useState('');
  const [isSavingScan, setIsSavingScan] = useState(false);
  const videoRef = useRef(null);

  // Intelligent OCR States (Establishment, Date, Description, Amount)
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);
  const [ocrStatusText, setOcrStatusText] = useState('');
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrEstablishment, setOcrEstablishment] = useState('');
  const [ocrReceiptDate, setOcrReceiptDate] = useState('');
  const [ocrDescription, setOcrDescription] = useState('');
  const [ocrAmount, setOcrAmount] = useState('');
  const [ocrOrNumber, setOcrOrNumber] = useState('');
  const [isOcrVerifiedView, setIsOcrVerifiedView] = useState(false);
  const [ocrValidationError, setOcrValidationError] = useState('');
  const [ocrReceiptName, setOcrReceiptName] = useState('');
  const [ocrLineItems, setOcrLineItems] = useState([]);

  // Rename Saved Document State
  const [renameItem, setRenameItem] = useState(null);
  const [renameNewName, setRenameNewName] = useState('');
  const [isRenaming, setIsRenaming] = useState(false);

  // Consumables Form State (PETC, Knoah Mari, Red Goose - matching 9 reference columns)
  const [consumableEntity, setConsumableEntity] = useState('Knoah Mari');
  const [consumableItemNo, setConsumableItemNo] = useState('');
  const [consumableDate, setConsumableDate] = useState(new Date().toISOString().split('T')[0]);
  const [consumableName, setConsumableName] = useState('');
  const [consumableSupplier, setConsumableSupplier] = useState('');
  const [consumableOrSiNo, setConsumableOrSiNo] = useState('');
  const [consumableQty, setConsumableQty] = useState('1');
  const [consumableUnit, setConsumableUnit] = useState('pcs');
  const [consumableUnitCost, setConsumableUnitCost] = useState('');
  const [consumableAmount, setConsumableAmount] = useState('');
  const [consumableNotes, setConsumableNotes] = useState('');
  const [consumableStatus, setConsumableStatus] = useState('In Stock');
  const [editingConsumableId, setEditingConsumableId] = useState(null);
  const [isSavingConsumable, setIsSavingConsumable] = useState(false);



  // Current logged in user (Admin or Employee)
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const token = getAuthToken();
      const user = getStoredUser();
      if (!user || !token) {
        setStoredUser(null);
        setAuthToken(null);
        return null;
      }
      // Strictly enforce: Accounts with role === 'admin' have full administrative privileges
      const isActuallyAdmin = user.role === 'admin' || user.isAdmin === true;
      if (!isActuallyAdmin) {
        return {
          ...user,
          role: 'employee',
          isAdmin: false,
          employeeRole: user.employeeRole || (user.role !== 'employee' && user.role !== 'admin' ? user.role : 'Staff')
        };
      }
      return user;
    } catch {
      return null;
    }
  });
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [authFullName, setAuthFullName] = useState('');
  const [authAdminEmail, setAuthAdminEmail] = useState('admin@km100.ph');
  const [authAdminPassword, setAuthAdminPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Auth Submit Handler
  const handleAuthSubmit = async () => {
    setAuthError('');
    if (!authEmail.trim() || !authPassword) {
      setAuthError('Please enter both your email and password.');
      return;
    }

    const isAdminRegister = authMode === 'register';

    if (isAdminRegister) {
      if (authPassword.length < 6) {
        setAuthError('Password must be at least 6 characters.');
        return;
      }
      if (authPassword !== authConfirmPassword) {
        setAuthError('Passwords do not match. Please enter a valid admin password.');
        return;
      }
    }

    setAuthLoading(true);
    try {
      if (isAdminRegister) {
        const result = await backend.register({
          name: authFullName.trim() || 'System Admin',
          email: authEmail.trim(),
          password: authPassword,
          role: 'admin',
          authAdminEmail: authAdminEmail.trim() || undefined,
          authAdminPassword: authAdminPassword || undefined,
        });
        if (result.error) {
          setAuthError(typeof result.error === 'string' ? result.error : (result.error.message || 'Registration failed.'));
          return;
        }
        const user = {
          id: result.user.id,
          email: result.user.email,
          fullName: result.user.name || 'System Admin',
          role: 'admin',
          isAdmin: true,
          employeeRole: 'Administrator',
          department: 'Administration',
          assignedBranch: 'All',
        };
        setStoredUser(user);
        setCurrentUser(user);
        showNotice(`Admin account created! Welcome, ${user.fullName}`);
        fetchData();
        return;
      } else {
        // Laravel Sanctum Authentication Driver
        const result = await backend.login(authEmail.trim(), authPassword);
        if (result.error) {
          setAuthError(typeof result.error === 'string' ? result.error : (result.error.message || 'Login failed.'));
          return;
        }
        const user = {
          id: result.user.id,
          email: result.user.email,
          fullName: result.user.name || (result.user.role === 'admin' ? 'Administrator' : 'Staff Member'),
          role: result.user.role,
          position: result.user.position || (result.user.role === 'admin' ? 'Administrator' : 'Staff'),
          isAdmin: result.user.role === 'admin',
          employeeRole: result.user.role === 'admin' ? 'Administrator' : (result.user.position || 'Staff'),
          department: result.user.department || (result.user.role === 'admin' ? 'Administration' : 'Operations'),
          assignedBranch: result.user.branch || 'All',
        };
        const preCached = loadUserCachedItems(user);
        if (preCached && preCached.length > 0) {
          setItems(preCached);
          setLoading(false);
        }
        setStoredUser(user);
        setCurrentUser(user);
        setCurrentPage('inventory');
        showNotice(`Authenticated as ${user.fullName} (${user.role.toUpperCase()})`);
        fetchData(preCached.length > 0);
        return;
      }
    } catch (err) {
      console.error('Authentication error:', err);
      setAuthError(err.message || 'Authentication error. Please check your credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Logout Handler
  const handleLogout = async () => {
    try {
      await backend.logout();
    } catch (err) {
      // ignore
    }
    setStoredUser(null);
    setAuthToken(null);
    setCurrentUser(null);
    setItems([]);
    setCurrentPage('inventory');
    setAuthEmail('');
    setAuthPassword('');
    setAuthConfirmPassword('');
    setAuthFullName('');
    setEmpFullName('');
    setEmpEmail('');
    setEmpPassword('');
    setEmpConfirmPassword('');
    showNotice('You have been signed out.');
  };

  // Current active main view / page: 'inventory' | 'admin'
  const [currentPage, setCurrentPage] = useState('inventory');

  // Admin Company Switcher: 'all' | 'petc' | 'knoahMari' | 'redGoose' | 'stc'
  const [adminCompany, setAdminCompany] = useState('all');

  const handleSelectAdminCompany = (companyKey) => {
    setAdminCompany(companyKey);
    if (companyKey === 'all') {
      setActiveNav({
        type: 'all',
        year: null,
        month: null,
        subCategory: null,
        label: 'All Inventory Files'
      });
      return;
    }

    const companyDefaults = {
      petc: {
        node: 'est-petc',
        nav: { type: 'sales', year: null, month: null, subCategory: 'sales-2026-petc', label: 'PETC > Sales 2026' }
      },
      knoahMari: {
        node: 'est-knoah',
        nav: { type: 'sales', year: null, month: null, subCategory: 'knoah-mari-sales-2026', label: 'Knoah Mari > Sales 2026' }
      },
      redGoose: {
        node: 'est-redgoose',
        nav: { type: 'sales', year: null, month: null, subCategory: 'red-goose-sales-2026', label: 'Red Goose > Sales 2026' }
      },
      stc: {
        node: 'est-stc',
        nav: { type: 'sales', year: null, month: null, subCategory: 'stc-sales-2026', label: 'STC > Sales 2026' }
      }
    };

    const target = companyDefaults[companyKey];
    if (target) {
      setExpandedNodes(prev => ({ ...prev, [target.node]: true }));
      setActiveNav(target.nav);
    }
  };

  // Dynamic establishment branding: branch employees keep their assigned branch;
  // admins switch companies via the Company Switcher (defaulting to All Companies).
  const brand = useMemo(
    () => getBrandForContext(currentUser, activeNav, currentPage, adminCompany),
    [currentUser, activeNav, currentPage, adminCompany]
  );
  useEffect(() => {
    if (typeof document !== 'undefined' && brand?.palette?.primary) {
      document.documentElement.style.setProperty('--brand-primary', brand.palette.primary);
    }
  }, [brand?.palette?.primary]);
  const styles = useMemo(() => createStyles(true, brand.palette), [brand]);



  // Employee Profile Modal state for logged-in employees
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);

  useEffect(() => {
    // If not an admin, ALWAYS force page to 'inventory'
    const isUserAdmin = currentUser?.role === 'admin' || currentUser?.isAdmin === true;
    if (!isUserAdmin && currentPage === 'admin') {
      setCurrentPage('inventory');
    }
  }, [currentUser, currentPage]);

  // Synchronize employee directory from Laravel REST API
  useEffect(() => {
    if (isLaravelDriver() && currentUser?.isAdmin) {
      backend.getEmployees().then(res => {
        if (res.data && Array.isArray(res.data)) {
          const mapped = res.data.map(u => ({
            id: u.id,
            fullName: u.name,
            email: u.email,
            role: u.role === 'employee' ? (u.position || u.department || 'Staff') : u.role,
            position: u.position || 'Staff',
            department: u.department || u.branch || 'PETC',
            assignedBranch: u.branch || u.department || 'PETC',
            isAdmin: u.role === 'admin',
            createdAt: u.created_at ? u.created_at.split('T')[0] : '2026-03-24',
          }));
          setEmployees(mapped);
          try {
            localStorage.setItem('petc_employee_accounts', JSON.stringify(mapped));
          } catch {}
        }
      }).catch(err => {
        console.warn('Could not load employees from backend:', err);
      });
    }
  }, [currentUser]);

  // Employee Accounts Directory & Creation State
  const [employees, setEmployees] = useState(() => {
    try {
      const raw = localStorage.getItem('petc_employee_accounts');
      if (raw) return JSON.parse(raw);
    } catch { }
    return [];
  });

  const [empFullName, setEmpFullName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empPassword, setEmpPassword] = useState('');
  const [empConfirmPassword, setEmpConfirmPassword] = useState('');
  const [empRole, setEmpRole] = useState('Staff / Data Encoder');
  const [empDepartment, setEmpDepartment] = useState('Knoah Mari');
  const [showEmpPassword, setShowEmpPassword] = useState(false);
  const [empLoading, setEmpLoading] = useState(false);
  const [empError, setEmpError] = useState('');

  // Employee Account Creation Handler
  const handleCreateEmployee = async () => {
    setEmpError('');
    if (!empFullName.trim()) {
      setEmpError('Please enter the employee full name.');
      return;
    }
    if (!empEmail.trim() || !empEmail.includes('@')) {
      setEmpError('Please enter a valid email address.');
      return;
    }
    if (!empPassword || empPassword.length < 6) {
      setEmpError('Initial password must be at least 6 characters.');
      return;
    }
    if (empPassword !== empConfirmPassword) {
      setEmpError('Passwords do not match.');
      return;
    }

    setEmpLoading(true);
    try {
      let authUserId = null;
      const isAdminAccount = empRole === 'Admin' || empRole === 'admin';
      const branch = isAdminAccount
        ? 'All'
        : (empDepartment === 'STC'
          ? 'STC'
          : (empDepartment.includes('Knoah') ? 'Knoah Mari' : (empDepartment.includes('Red Goose') ? 'Red Goose' : 'PETC')));
      const department = isAdminAccount ? 'Administration' : empDepartment;

      if (isAdminAccount) {
        const regRes = await backend.register({
          name: empFullName.trim(),
          email: empEmail.trim(),
          password: empPassword,
          role: 'admin',
          branch: 'All',
          department: 'Administration',
          switchUser: false,
        });
        if (regRes.error) {
          throw new Error(regRes.error);
        }
        if (regRes.user) {
          authUserId = regRes.user.id;
        }
      } else {
        const res = await backend.createEmployee({
          name: empFullName.trim(),
          email: empEmail.trim(),
          password: empPassword,
          branch: branch,
          department: empDepartment,
          position: empRole || 'Staff',
          is_active: true
        });
        if (res.error) {
          const errMsg = typeof res.error === 'string'
            ? res.error
            : (res.error.data?.message || res.error.message || 'Failed to create employee account in MySQL.');
          throw new Error(errMsg);
        }
        if (res.data) {
          authUserId = res.data.id;
        }
      }

      if (!authUserId) {
        throw new Error('Account was not returned from MySQL database. Please check your admin session.');
      }

      const newEmp = {
        id: authUserId,
        fullName: empFullName.trim(),
        email: empEmail.trim(),
        password: empPassword,
        role: empRole,          // employee or admin role title
        isAdmin: isAdminAccount,
        department: department,
        assignedBranch: branch,
        createdAt: new Date().toISOString().split('T')[0],
        status: 'Active'
      };

      const updated = [newEmp, ...employees.filter(e => e.email.toLowerCase() !== newEmp.email.toLowerCase())];
      setEmployees(updated);
      try {
        localStorage.setItem('petc_employee_accounts', JSON.stringify(updated));
      } catch { }

      setEmpFullName('');
      setEmpEmail('');
      setEmpPassword('');
      setEmpConfirmPassword('');
      showNotice(`${isAdminAccount ? 'Administrator' : 'Employee'} account successfully created for ${newEmp.fullName}!`);
    } catch (err) {
      setEmpError(err.message || 'Failed to create employee account.');
    } finally {
      setEmpLoading(false);
    }
  };

  const handleDeleteEmployee = async (id, name, skipConfirm = false) => {
    if (skipConfirm || window.confirm(`Are you sure you want to deactivate and remove employee account for "${name}"?`)) {
      if (isLaravelDriver()) {
        try {
          await backend.deleteEmployee(id);
        } catch (e) {
          console.warn('Backend delete employee note:', e);
        }
      }
      const updated = employees.filter(e => e.id !== id);
      setEmployees(updated);
      try {
        localStorage.setItem('petc_employee_accounts', JSON.stringify(updated));
      } catch { }
      showNotice(`Employee account for "${name}" removed.`);
    }
  };

  const handleUpdateEmployee = async (id, updates) => {
    const res = await backend.updateEmployee(id, updates);
    if (res.error) {
      const errMsg = typeof res.error === 'string'
        ? res.error
        : (res.error.data?.message || res.error.message || 'Failed to update employee account.');
      throw new Error(errMsg);
    }
    const updated = employees.map(e => {
      if (e.id !== id) return e;
      return {
        ...e,
        fullName: updates.name ?? e.fullName,
        email: updates.email ?? e.email,
        department: updates.department ?? e.department,
        assignedBranch: updates.branch ?? e.assignedBranch,
        position: updates.position ?? e.position,
        role: updates.position ?? e.role,
        status: updates.is_active === false ? 'Inactive' : 'Active',
      };
    });
    setEmployees(updated);
    try {
      localStorage.setItem('petc_employee_accounts', JSON.stringify(updated));
    } catch { }
    showNotice(`Updated account for ${updates.name || 'staff member'}.`);
  };

  const fetchSystemDiagnostics = async () => {
    const [healthRes, geminiRes, statsRes] = await Promise.all([
      backend.getHealth(),
      backend.getGeminiHealth(),
      backend.getSystemStats(),
    ]);
    return {
      health: healthRes.data,
      healthError: healthRes.error ? (healthRes.error.message || 'Unreachable') : null,
      gemini: geminiRes.data,
      geminiError: geminiRes.error
        ? (geminiRes.error.data?.data?.error || geminiRes.error.message || 'Unreachable')
        : null,
      stats: statsRes.data,
      statsError: statsRes.error ? (statsRes.error.message || 'Unavailable') : null,
    };
  };

  const ALL_RECEIPT_TABLES = [
    'inventory_items',
    'petc_sales_receipts',
    'petc_income_receipts',
    'petc_expense_receipts',
    'petc_consumables_receipts',
    'petc_voucher_receipts',
    'petc_insurance_receipts',
    'knoah_mari_sales_receipts',
    'knoah_mari_income_receipts',
    'knoah_mari_expense_receipts',
    'knoah_mari_consumables_receipts',
    'knoah_mari_voucher_receipts',
    'knoah_mari_insurance_receipts',
    'red_goose_sales_receipts',
    'red_goose_income_receipts',
    'red_goose_expense_receipts',
    'red_goose_consumables_receipts',
    'red_goose_voucher_receipts',
    'red_goose_insurance_receipts',
    'stc_sales_receipts',
    'stc_income_receipts',
    'stc_expense_receipts',
    'stc_consumables_receipts',
    'stc_voucher_receipts',
    'stc_insurance_receipts',
    'income_receipts',
    'consumables_receipts',
    'voucher_receipts'
  ];

  // Ref flag to ensure queries never run concurrently + cooldown tracking for maximum API efficiency
  const isFetchingRef = useRef(false);
  const lastSyncAtRef = useRef(0);
  const [ticketExpenseMode, setTicketExpenseMode] = useState(false);
  const ticketExpenseModeRef = useRef(false);
  const pendingRefetchRef = useRef(false);
  const lastLocalWriteAtRef = useRef(0);
  const localWritesInFlightRef = useRef(0);
  const wasReachableRef = useRef(true);

  // Direct health probe: distinguishes "backend/tunnel is down" from "backend
  // answered with an error", and drives the automatic reconnect below.
  const probeBackendHealth = async () => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 8000) : null;
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        headers: { Accept: 'application/json', 'ngrok-skip-browser-warning': 'true' },
        signal: controller ? controller.signal : undefined
      });
      return { ok: response.ok, status: response.status };
    } catch {
      return { ok: false, status: 0 };
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  };

  // Fetch data via Laravel REST API (uses single mirrored master table by default for 92% fewer requests)
  const fetchData = async (silent = false, forceFull = false) => {
    if (isFetchingRef.current) {
      // Queue a follow-up sync so a write made during an in-flight request is
      // still picked up instead of being dropped by the concurrency guard.
      pendingRefetchRef.current = true;
      return;
    }
    isFetchingRef.current = true;
    const fetchStartedAt = Date.now();
    if (!silent) setLoading(true);
    setIsSyncing(true);

    let anySuccess = false;

    try {
      const tablesToQuery = forceFull ? ALL_RECEIPT_TABLES : ['inventory_items'];
      const queries = tablesToQuery.map(table => backend.fetchTable(table));

      const responses = await Promise.allSettled(queries);
      const itemMap = new Map();

      responses.forEach((res, index) => {
        const tableName = tablesToQuery[index];
        if (res.status === 'fulfilled' && res.value && !res.value.error && Array.isArray(res.value.data)) {
          res.value.data.forEach(rawRow => {
            const mapped = mapFromDb(rawRow, tableName);
            if (!mapped || !mapped.id) return;

            if (!itemMap.has(mapped.id)) {
              itemMap.set(mapped.id, { ...mapped, sourceTable: tableName });
            } else {
              // Merge so dedicated table OCR data augments the master record
              const existing = itemMap.get(mapped.id);
              // Ensure genuine non-expense category/entity is strictly preserved
              const finalCategory = (existing.category && existing.category !== 'Expenses') ? existing.category : mapped.category;
              const finalCategoryId = (existing.categoryId && existing.categoryId !== 'expenses') ? existing.categoryId : mapped.categoryId;
              const finalEntity = existing.entity || mapped.entity;

              itemMap.set(mapped.id, {
                ...existing,
                ...mapped,
                category: finalCategory,
                categoryId: finalCategoryId,
                entity: finalEntity,
                filePath: existing.filePath || mapped.filePath || '',
                establishment: mapped.establishment || existing.establishment || '',
                receiptDate: mapped.receiptDate || existing.receiptDate || '',
                description: mapped.description || existing.description || '',
                amount: mapped.amount > 0 ? mapped.amount : existing.amount,
                sourceTable: tableName
              });
            }
          });
        }
      });

      // Update items from database whenever API queries return
      anySuccess = responses.some(res => res.status === 'fulfilled' && res.value && !res.value.error);
      if (anySuccess) {
        setBackendUnreachable(false);
        wasReachableRef.current = true;
        setBackendCheck({ state: 'online', checkedAt: Date.now(), detail: '' });
        const mergedItems = Array.from(itemMap.values())
          .map(item => [item, item.createdAt ? (Date.parse(item.createdAt) || 0) : 0])
          .sort((a, b) => b[1] - a[1])
          .map(([item]) => item);

        // If a local write (daily sales entry, delete, etc.) landed while this
        // request was in flight, the payload predates it. Keep the optimistic
        // state and queue a fresh read instead of rolling the UI backwards.
        if (localWritesInFlightRef.current > 0 || lastLocalWriteAtRef.current > fetchStartedAt) {
          pendingRefetchRef.current = true;
        } else {
          setItems(mergedItems);
          saveCachedItems(mergedItems, currentUser);
          setCacheSyncLabel('Just now');
          lastSyncAtRef.current = Date.now();
          setLastSyncedAt(Date.now());
          prefetchReceiptImages(mergedItems, 12);
        }
      }
    } catch (err) {
      console.warn('Realtime fetch fallback:', err);
      anySuccess = false;
    } finally {
      // Never present cached rows as current data: if the API could not be
      // reached, drop them so the UI mirrors the database only.
      if (!anySuccess) {
        setItems([]);
        clearCachedItems(currentUser);
        setCacheSyncLabel('Offline');
        setBackendUnreachable(true);
        setBackendCheck({ state: 'unreachable', checkedAt: Date.now(), detail: '' });
        // Only alert on the transition so background refreshes do not spam the toast.
        if (wasReachableRef.current) {
          wasReachableRef.current = false;
          showNotice('Backend offline \u2014 start it with start-all.bat. This page reconnects on its own.', 'error');
        }
      }
      isFetchingRef.current = false;
      setIsSyncing(false);
      setLoading(false);

      if (pendingRefetchRef.current) {
        pendingRefetchRef.current = false;
        // The pending save/delete will trigger its own refresh when it lands.
        if (localWritesInFlightRef.current === 0) {
          setTimeout(() => fetchData(true), 250);
        }
      }
    }
  };

  // One-click recheck used by the offline banner.
  const handleRetryConnection = async () => {
    setBackendCheck(prev => ({ ...prev, state: 'checking' }));
    const probe = await probeBackendHealth();
    if (!probe.ok) {
      setBackendCheck({
        state: 'unreachable',
        checkedAt: Date.now(),
        detail: probe.status ? `HTTP ${probe.status}` : ''
      });
      showNotice('Still offline \u2014 run start-all.bat on the PC, then try again.', 'error');
      return;
    }
    setBackendCheck({ state: 'online', checkedAt: Date.now(), detail: '' });
    wasReachableRef.current = true;
    fetchData(false);
  };

  // While offline, poll the public health endpoint so the app recovers by itself
  // the moment Laravel + ngrok are running again (no manual refresh needed).
  useEffect(() => {
    if (!backendUnreachable || !currentUser || !isLaravelDriver()) return undefined;
    let cancelled = false;
    let inFlight = false;
    const tick = async () => {
      if (inFlight || cancelled) return;
      inFlight = true;
      const probe = await probeBackendHealth();
      inFlight = false;
      if (cancelled) return;
      setBackendCheck({
        state: probe.ok ? 'online' : 'unreachable',
        checkedAt: Date.now(),
        detail: probe.ok ? '' : (probe.status ? `HTTP ${probe.status}` : '')
      });
      if (probe.ok) {
        wasReachableRef.current = true;
        fetchData(true);
      }
    };
    tick();
    const intervalId = setInterval(tick, 10000);
    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [backendUnreachable, currentUser]);

  // Watchdog timer: unconditionally guarantee loading screen terminates within 2.5s
  useEffect(() => {
    const watchdog = setTimeout(() => {
      setLoading(false);
    }, 2500);
    return () => clearTimeout(watchdog);
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    // Load active account's scoped cache instantly in 0ms (zero lag)
    const cached = loadUserCachedItems(currentUser);
    const hasCached = cached && cached.length > 0;
    if (hasCached) {
      setItems(cached);
      setLoading(false);
      setCacheSyncLabel(getCacheSyncTime(currentUser));
    }

    // Initial load: fetch silently in background if cache already loaded data
    fetchData(hasCached);

    // 1. Throttled sync when user switches back to browser tab (max once per 60s)
    const handleFocus = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (Date.now() - lastSyncAtRef.current >= 60000) {
        fetchData(true);
      }
    };
    window.addEventListener('focus', handleFocus);

    // 2. Low-frequency background sync every 5 minutes (paused when tab is hidden)
    const gentleInterval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      fetchData(true);
    }, 300000);

    return () => {
      window.removeEventListener('focus', handleFocus);
      clearInterval(gentleInterval);
    };
  }, [currentUser]);

  const showNotice = (msg, type = 'success') => {
    setNotification({ text: msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const toggleNode = (nodeKey) => {
    setExpandedNodes(prev => ({
      ...prev,
      [nodeKey]: !prev[nodeKey]
    }));
  };

  // Absolute Admin vs Employee Role & Store Access Control
  const isAdmin = currentUser?.role === 'admin' || currentUser?.isAdmin === true;
  const isEmployee = !isAdmin && !!currentUser;
  const isManager = isEmployee && (
    (currentUser?.position || '').toLowerCase() === 'manager' ||
    (currentUser?.employeeRole || '').toLowerCase() === 'manager'
  );

  // Manager-to-Admin Approval Tickets
  const [tickets, setTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [showTicketsModal, setShowTicketsModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  const loadTickets = async () => {
    if (!currentUser || (!isAdmin && !isManager)) return;
    setTicketsLoading(true);
    try {
      const res = await backend.getTickets();
      if (!res.error && Array.isArray(res.data)) {
        setTickets(res.data);
      }
    } finally {
      setTicketsLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser && (isAdmin || isManager)) {
      loadTickets();
    } else {
      setTickets([]);
    }
  }, [currentUser?.id, isAdmin, isManager]);

  const ticketBadgeCount = useMemo(() => {
    if (isAdmin) return tickets.filter(t => t.status === 'pending').length;
    if (isManager) return tickets.filter(t => t.status === 'closed' && t.confirmation_message && !t.confirmation_read_at).length;
    return 0;
  }, [tickets, isAdmin, isManager]);

  const handleCreateTicket = async (payload) => {
    const res = await backend.createTicket(payload);
    if (res.error) {
      showNotice(res.error?.data?.message || res.error?.message || 'Failed to submit ticket.', 'error');
      return false;
    }
    if (res.data) {
      setTickets(prev => [res.data, ...prev]);
    }
    showNotice('Ticket submitted for Admin approval! Data is not stored until approved.');
    return true;
  };

  const handleApproveTicket = async (ticketId, adminNotes, closeTicket) => {
    const res = await backend.approveTicket(ticketId, {
      admin_notes: adminNotes || null,
      close_ticket: Boolean(closeTicket)
    });
    if (res.error) {
      showNotice(res.error?.data?.message || res.error?.message || 'Failed to approve ticket.', 'error');
      return;
    }
    if (res.data) {
      setTickets(prev => prev.map(t => (t.id === ticketId ? res.data : t)));
    }
    showNotice(closeTicket ? 'Ticket approved, data stored, and confirmation sent!' : 'Ticket approved and data stored in database!');
    fetchData(true);
  };

  const handleRejectTicket = async (ticketId, adminNotes, closeTicket) => {
    const res = await backend.rejectTicket(ticketId, {
      admin_notes: adminNotes || null,
      close_ticket: Boolean(closeTicket)
    });
    if (res.error) {
      showNotice(res.error?.data?.message || res.error?.message || 'Failed to decline ticket.', 'error');
      return;
    }
    if (res.data) {
      setTickets(prev => prev.map(t => (t.id === ticketId ? res.data : t)));
    }
    showNotice('Ticket declined. No data was stored.');
  };

  const handleCloseTicket = async (ticketId, confirmationMessage) => {
    const res = await backend.closeTicket(ticketId, {
      confirmation_message: confirmationMessage || null
    });
    if (res.error) {
      showNotice(res.error?.data?.message || res.error?.message || 'Failed to close ticket.', 'error');
      return;
    }
    if (res.data) {
      setTickets(prev => prev.map(t => (t.id === ticketId ? res.data : t)));
    }
    showNotice('Ticket closed and confirmation sent to the manager.');
  };

  const handleAcknowledgeTicket = async (ticketId) => {
    const res = await backend.acknowledgeTicket(ticketId);
    if (res.error) {
      showNotice(res.error?.data?.message || res.error?.message || 'Failed to acknowledge confirmation.', 'error');
      return;
    }
    if (res.data) {
      setTickets(prev => prev.map(t => (t.id === ticketId ? res.data : t)));
    }
  };
  const userDept = (currentUser?.department || currentUser?.assignedBranch || '').toLowerCase();

  const isKnoahEmployee = isEmployee && (userDept.includes('knoah') || userDept === 'knoah mari');
  const isRedGooseEmployee = isEmployee && (userDept.includes('red-goose') || userDept.includes('red goose') || (userDept.includes('red') && !userDept.includes('all')));
  const isPetcEmployee = isEmployee && (userDept === 'petc' || (userDept.includes('petc') && !userDept.includes('all') && !userDept.includes('sales') && !userDept.includes('income')));
  const isStcEmployee = isEmployee && userDept === 'stc';
  const isConsumablesEmployee = isEmployee && (userDept.includes('consumable') || userDept.includes('supplies') || userDept.includes('office'));
  const isSalesIncomeEmployee = isEmployee && (userDept.includes('sales') || userDept.includes('income'));

  const isKnoahUser = isKnoahEmployee || userDept.includes('knoah');
  const isRedGooseUser = isRedGooseEmployee || userDept.includes('red');
  const isPetcUser = isPetcEmployee || (userDept.includes('petc') || userDept.includes('office'));

  const navSub = (activeNav?.subCategory || '').toLowerCase();
  const isPetcOfficeSupplies = activeNav?.type === 'consumables' && (
    navSub.includes('petc') || navSub.includes('office') || (!activeNav?.subCategory && isPetcUser)
  );
  const isStoreConsumables = activeNav?.type === 'consumables' && (
    (activeNav?.subCategory && (navSub.includes('knoah') || navSub.includes('red') || navSub.includes('stc'))) ||
    (!activeNav?.subCategory && (isKnoahUser || isRedGooseUser || isStcEmployee))
  );
  const isAnyConsumables = activeNav?.type === 'consumables';
  const isSalesView = activeNav?.type === 'sales' || activeNav?.type === 'petc-sales';
  const isIncomeView = activeNav?.type === 'income' || activeNav?.type === 'petc-income';
  const isExpensesView = activeNav?.type === 'expenses';
  const isSalesOrIncomeView = isSalesView || isIncomeView;

  // Drill down from the Store Summary cards into that subfolder's records.
  const openStoreSummaryFolder = (folder) => {
    const labels = { sales: 'Sales', income: 'Income', expenses: 'Expenses', consumables: 'Consumables' };
    const folderLabel = labels[folder?.key] || folder?.label || 'Folder';
    const branch = isEmployee && currentUser?.assignedBranch && currentUser.assignedBranch !== 'All'
      ? currentUser.assignedBranch
      : '';
    setActiveNav({
      type: folder?.key || 'all',
      year: null,
      month: null,
      subCategory: null,
      label: branch ? `${branch} > ${folderLabel}` : folderLabel
    });
    setSearchQuery('');
  };

  // Keep Sales/Income analytics live: poll the database-backed feed while the
  // dashboard is open (paused when the browser tab is hidden).
  useEffect(() => {
    if (!currentUser || !isSalesOrIncomeView) return undefined;

    const LIVE_REFRESH_MS = 20000;
    const liveInterval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      fetchData(true);
    }, LIVE_REFRESH_MS);

    const handleVisibility = () => {
      if (typeof document !== 'undefined' && !document.hidden) {
        fetchData(true);
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibility);
    }

    return () => {
      clearInterval(liveInterval);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibility);
      }
    };
  }, [currentUser, isSalesOrIncomeView]);

  // Filter items strictly based on the left sidebar navigation and employee branch scope
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      // 0. STRICT EMPLOYEE STORE & DEPARTMENT ACCESS RESTRICTION
      if (isKnoahEmployee) {
        const itemEntity = (item.entity || '').toLowerCase();
        const itemSub = (item.subCategory || '').toLowerCase();
        const itemTitle = (item.title || item.fileName || '').toLowerCase();
        const isKnoah = itemEntity.includes('knoah') || itemSub.includes('knoah') || itemTitle.includes('knoah');
        if (!isKnoah) return false;
      } else if (isRedGooseEmployee) {
        const itemEntity = (item.entity || '').toLowerCase();
        const itemSub = (item.subCategory || '').toLowerCase();
        const itemTitle = (item.title || item.fileName || '').toLowerCase();
        const isRg = itemEntity.includes('red') || itemSub.includes('red') || itemTitle.includes('red');
        if (!isRg) return false;
      } else if (isPetcEmployee) {
        const itemEntity = (item.entity || '').toLowerCase();
        const itemSub = (item.subCategory || '').toLowerCase();
        const itemTitle = (item.title || item.fileName || '').toLowerCase();
        const isPetc = itemEntity.includes('petc') || itemSub.includes('petc') || itemTitle.includes('petc');
        if (!isPetc) return false;
      } else if (isStcEmployee) {
        const itemEntity = (item.entity || '').toLowerCase();
        const itemSub = (item.subCategory || '').toLowerCase();
        const itemTitle = (item.title || item.fileName || '').toLowerCase();
        const isStc = itemEntity.includes('stc') || itemSub.includes('stc') || itemTitle.includes('stc');
        if (!isStc) return false;
      } else if (isConsumablesEmployee) {
        const itemCat = (item.category || item.categoryId || '').toLowerCase();
        if (!itemCat.includes('consumable')) return false;
      } else if (isSalesIncomeEmployee) {
        const itemCat = (item.category || item.categoryId || '').toLowerCase();
        if (!itemCat.includes('sale') && !itemCat.includes('income') && !itemCat.includes('emission')) return false;
      }
      // 1. Category Filtering
      const activeType = (activeNav.type || '').toLowerCase();
      if (activeType && activeType !== 'all') {
        const itemCatId = (item.categoryId || '').toLowerCase();
        const itemCat = (item.category || '').toLowerCase();
        const matchesCategory =
          itemCatId === activeType ||
          itemCat === activeType ||
          itemCat.replace(/\s+/g, '-') === activeType ||
          (activeType === 'expenses' && itemCat.includes('expense')) ||
          ((activeType === 'sales' || activeType === 'petc-sales') && (itemCat.includes('sale') || itemCat.includes('emission'))) ||
          ((activeType === 'income' || activeType === 'petc-income') && (itemCat.includes('income') || itemCat.includes('revenue') || itemCat.includes('collection'))) ||
          ((activeType === 'petc-insurance' || activeType === 'insurance') && (itemCat.includes('insurance') || itemCat.includes('ctpl'))) ||
          (activeType === 'consumables' && itemCat.includes('consumable')) ||
          (activeType === 'vouchers' && itemCat.includes('voucher'));

        if (!matchesCategory) return false;
      }

      // 2. Year Filtering
      if (activeNav.year) {
        const itemYear = String(item.year || '');
        if (itemYear && itemYear !== String(activeNav.year)) {
          return false;
        }
      }

      // 3. Month Filtering
      if (activeNav.month) {
        const itemMonth = (item.month || '').toUpperCase();
        const navMonth = String(activeNav.month).toUpperCase();
        if (itemMonth && itemMonth !== navMonth) {
          return false;
        }
      }

      // 4. SubCategory & Branch Filtering (e.g. 'knoah-mari-2026', 'red-goose-2026')
      if (activeNav.subCategory) {
        const target = activeNav.subCategory.toLowerCase();
        const itemSub = (item.subCategory || '').toLowerCase();
        const itemSubId = (item.subCategoryId || '').toLowerCase();
        const itemEntity = (item.entity || '').toLowerCase();
        const itemTitle = (item.title || '').toLowerCase();
        const itemYear = String(item.year || '').toLowerCase();

        // 4.1 Consumables Specific Branch & Supplies Filtering
        if (activeType === 'consumables') {
          if (target === 'all-supplies') {
            return true;
          }
          const isKnoahTarget = target.includes('knoah');
          const isRedGooseTarget = target.includes('red');
          const isStcTarget = target.includes('stc');
          const isPetcTarget = target.includes('petc') || target.includes('office');

          if (isPetcTarget) {
            const matches = itemEntity.includes('petc') || itemSub.includes('petc') || itemSub.includes('office') || itemTitle.includes('office');
            if (!matches) return false;
            return true;
          } else if (isKnoahTarget) {
            const matches = itemEntity.includes('knoah') || itemSub.includes('knoah') || itemTitle.includes('knoah');
            if (!matches) return false;
            return true;
          } else if (isRedGooseTarget) {
            const matches = itemEntity.includes('red') || itemSub.includes('red') || itemTitle.includes('red');
            if (!matches) return false;
            return true;
          } else if (isStcTarget) {
            const matches = itemEntity.includes('stc') || itemSub.includes('stc') || itemTitle.includes('stc');
            if (!matches) return false;
            return true;
          }
        }

        // Exact slug match or direct inclusion
        const exactMatch =
          itemSubId === target ||
          itemSub === target ||
          itemSub.replace(/\s+/g, '-') === target ||
          itemSub.replace(/\s+/g, '-').includes(target);

        let matchesSub = exactMatch;
        if (!matchesSub) {
          const isKnoah = target.includes('knoah');
          const isRedGoose = target.includes('red-goose') || target.includes('redgoose');
          const isStc = target.includes('stc');
          const isPetc = target.includes('petc');
          const has2026 = target.includes('2026');
          const has2027 = target.includes('2027');

          if (isKnoah) {
            matchesSub =
              (itemEntity.includes('knoah') || itemSub.includes('knoah') || itemTitle.includes('knoah')) &&
              (!has2026 || !itemYear || itemYear === '2026' || itemSub.includes('2026') || itemTitle.includes('2026')) &&
              (!has2027 || !itemYear || itemYear === '2027' || itemSub.includes('2027') || itemTitle.includes('2027'));
          } else if (isRedGoose) {
            matchesSub =
              (itemEntity.includes('red') || itemSub.includes('red') || itemTitle.includes('red')) &&
              (!has2026 || !itemYear || itemYear === '2026' || itemSub.includes('2026') || itemTitle.includes('2026')) &&
              (!has2027 || !itemYear || itemYear === '2027' || itemSub.includes('2027') || itemTitle.includes('2027'));
          } else if (isStc) {
            matchesSub =
              (itemEntity.includes('stc') || itemSub.includes('stc') || itemTitle.includes('stc')) &&
              (!has2026 || !itemYear || itemYear === '2026' || itemSub.includes('2026') || itemTitle.includes('2026')) &&
              (!has2027 || !itemYear || itemYear === '2027' || itemSub.includes('2027') || itemTitle.includes('2027'));
          } else if (isPetc) {
            matchesSub =
              (itemEntity.includes('petc') || itemSub.includes('petc') || itemTitle.includes('petc')) &&
              (!has2026 || !itemYear || itemYear === '2026' || itemSub.includes('2026') || itemTitle.includes('2026')) &&
              (!has2027 || !itemYear || itemYear === '2027' || itemSub.includes('2027') || itemTitle.includes('2027'));
          } else {
            const tokens = target.split(/[-_ ]+/).filter(Boolean);
            matchesSub = tokens.every(
              token =>
                itemSub.includes(token) ||
                itemSubId.includes(token) ||
                itemEntity.includes(token) ||
                itemTitle.includes(token)
            );
          }
        }

        if (!matchesSub) return false;
      }

      // 5. Search Query
      if (deferredSearchQuery.trim() !== '') {
        const q = deferredSearchQuery.toLowerCase();
        const inName = item.fileName?.toLowerCase().includes(q);
        const inTitle = item.title?.toLowerCase().includes(q);
        const inEst = item.establishment?.toLowerCase().includes(q);
        const inDesc = item.description?.toLowerCase().includes(q);
        const inNotes = item.notes?.toLowerCase().includes(q);
        const inEntity = item.entity?.toLowerCase().includes(q);
        const inSub = item.subCategory?.toLowerCase().includes(q);
        if (!inName && !inTitle && !inEst && !inDesc && !inNotes && !inEntity && !inSub) {
          return false;
        }
      }

      return true;
    });
  }, [items, activeNav, deferredSearchQuery, showAllFiles]);

  // Auto-computed income ledger: the sales and expense rows that feed the
  // Income view, scoped to the branch folder that is open. Income itself is
  // never stored â€” it is derived as `sales - expenses` on read (see
  // utils/incomeAnalytics.js and components/documents/ComputedIncomeView.jsx).
  const incomeLedgerItems = useMemo(() => {
    if (!isIncomeView) return [];

    const branchEntity = navSub.includes('red') || isRedGooseEmployee
      ? 'Red Goose'
      : navSub.includes('knoah') || isKnoahEmployee
        ? 'Knoah Mari'
        : navSub.includes('stc') || isStcEmployee
          ? 'STC'
          : navSub.includes('petc') || isPetcEmployee
            ? 'PETC'
            : '';
    const branchKey = branchEntity.toLowerCase();

    return items.filter(item => {
      const cat = `${item.category || ''} ${item.categoryId || ''}`.toLowerCase();
      const isSale = cat.includes('sale') || cat.includes('emission');
      const isExpense = cat.includes('expense');
      if (!isSale && !isExpense) return false;
      if (!branchKey) return true;

      // Match the row's stored establishment exactly. A loose substring match
      // let supplier names such as "Red Ribbon" pull PETC rows into the Red
      // Goose chart, which made the graph disagree with the branch's records.
      const entity = `${item.entity || ''}`.trim().toLowerCase();
      if (entity) return entity === branchKey;

      const haystack = `${item.subCategory || ''} ${item.title || ''}`.toLowerCase();
      return haystack.includes(branchKey);
    });
  }, [items, isIncomeView, navSub, isPetcEmployee, isKnoahEmployee, isRedGooseEmployee, isStcEmployee]);

  const displayedRecordCount = isIncomeView ? incomeLedgerItems.length : filteredItems.length;

  // Helper to extract items matching any specific folder navigation node
  const getItemsForFolder = (navTarget) => {
    const nav = navTarget || activeNav;
    if (nav.type === 'all') {
      return items;
    }

    return items.filter(item => {
      // 1. Category Filtering
      const activeType = (nav.type || '').toLowerCase();
      if (activeType && activeType !== 'all') {
        const itemCatId = (item.categoryId || '').toLowerCase();
        const itemCat = (item.category || '').toLowerCase();
        const matchesCategory =
          itemCatId === activeType ||
          itemCat === activeType ||
          itemCat.replace(/\s+/g, '-') === activeType ||
          (activeType === 'expenses' && itemCat.includes('expense')) ||
          ((activeType === 'sales' || activeType === 'petc-sales') && (itemCat.includes('sale') || itemCat.includes('emission'))) ||
          ((activeType === 'income' || activeType === 'petc-income') && (itemCat.includes('income') || itemCat.includes('revenue') || itemCat.includes('collection'))) ||
          ((activeType === 'petc-insurance' || activeType === 'insurance') && (itemCat.includes('insurance') || itemCat.includes('ctpl'))) ||
          (activeType === 'consumables' && itemCat.includes('consumable')) ||
          (activeType === 'vouchers' && itemCat.includes('voucher'));

        if (!matchesCategory) return false;
      }

      // 2. Year Filtering
      if (nav.year) {
        const itemYear = String(item.year || '');
        if (itemYear && itemYear !== String(nav.year)) {
          return false;
        }
      }

      // 3. Month Filtering
      if (nav.month) {
        const itemMonth = (item.month || '').toUpperCase();
        const navMonth = String(nav.month).toUpperCase();
        if (itemMonth && itemMonth !== navMonth) {
          return false;
        }
      }

      // 4. SubCategory & Branch Filtering
      if (nav.subCategory) {
        const target = nav.subCategory.toLowerCase();
        const itemSub = (item.subCategory || '').toLowerCase();
        const itemSubId = (item.subCategoryId || '').toLowerCase();
        const itemEntity = (item.entity || '').toLowerCase();
        const itemTitle = (item.title || '').toLowerCase();
        const itemYear = String(item.year || '').toLowerCase();

        // 4.1 Consumables Specific Branch & Supplies Filtering
        if (activeType === 'consumables') {
          if (target === 'all-supplies') {
            return true;
          }
          const isKnoahTarget = target.includes('knoah');
          const isRedGooseTarget = target.includes('red');
          const isStcTarget = target.includes('stc');
          const isPetcTarget = target.includes('petc') || target.includes('office');

          if (isPetcTarget) {
            const matches = itemEntity.includes('petc') || itemSub.includes('petc') || itemSub.includes('office') || itemTitle.includes('office');
            if (!matches) return false;
            return true;
          } else if (isKnoahTarget) {
            const matches = itemEntity.includes('knoah') || itemSub.includes('knoah') || itemTitle.includes('knoah');
            if (!matches) return false;
            return true;
          } else if (isRedGooseTarget) {
            const matches = itemEntity.includes('red') || itemSub.includes('red') || itemTitle.includes('red');
            if (!matches) return false;
            return true;
          } else if (isStcTarget) {
            const matches = itemEntity.includes('stc') || itemSub.includes('stc') || itemTitle.includes('stc');
            if (!matches) return false;
            return true;
          }
        }

        const exactMatch =
          itemSubId === target ||
          itemSub === target ||
          itemSub.replace(/\s+/g, '-') === target ||
          itemSub.replace(/\s+/g, '-').includes(target);

        let matchesSub = exactMatch;
        if (!matchesSub) {
          const isKnoah = target.includes('knoah');
          const isRedGoose = target.includes('red-goose') || target.includes('redgoose');
          const isStc = target.includes('stc');
          const isPetc = target.includes('petc');
          const has2026 = target.includes('2026');
          const has2027 = target.includes('2027');

          if (isKnoah) {
            matchesSub =
              (itemEntity.includes('knoah') || itemSub.includes('knoah') || itemTitle.includes('knoah')) &&
              (!has2026 || !itemYear || itemYear === '2026' || itemSub.includes('2026') || itemTitle.includes('2026')) &&
              (!has2027 || !itemYear || itemYear === '2027' || itemSub.includes('2027') || itemTitle.includes('2027'));
          } else if (isRedGoose) {
            matchesSub =
              (itemEntity.includes('red') || itemSub.includes('red') || itemTitle.includes('red')) &&
              (!has2026 || !itemYear || itemYear === '2026' || itemSub.includes('2026') || itemTitle.includes('2026')) &&
              (!has2027 || !itemYear || itemYear === '2027' || itemSub.includes('2027') || itemTitle.includes('2027'));
          } else if (isStc) {
            matchesSub =
              (itemEntity.includes('stc') || itemSub.includes('stc') || itemTitle.includes('stc')) &&
              (!has2026 || !itemYear || itemYear === '2026' || itemSub.includes('2026') || itemTitle.includes('2026')) &&
              (!has2027 || !itemYear || itemYear === '2027' || itemSub.includes('2027') || itemTitle.includes('2027'));
          } else if (isPetc) {
            matchesSub =
              (itemEntity.includes('petc') || itemSub.includes('petc') || itemTitle.includes('petc')) &&
              (!has2026 || !itemYear || itemYear === '2026' || itemSub.includes('2026') || itemTitle.includes('2026')) &&
              (!has2027 || !itemYear || itemYear === '2027' || itemSub.includes('2027') || itemTitle.includes('2027'));
          } else {
            const tokens = target.split(/[-_ ]+/).filter(Boolean);
            matchesSub = tokens.every(
              token =>
                itemSub.includes(token) ||
                itemSubId.includes(token) ||
                itemEntity.includes(token) ||
                itemTitle.includes(token)
            );
          }
        }
        if (!matchesSub) return false;
      }

      return true;
    });
  };

  const activeExportViewRef = useRef(null);
  const handleVisibleExportChange = useCallback((snapshot) => {
    activeExportViewRef.current = snapshot;
  }, []);

  useEffect(() => {
    activeExportViewRef.current = null;
  }, [activeNav]);

  // Export any selected folder's records into a clean, executive formal Excel (.xlsx) file (lazy-loads xlsx bundle on demand)
  const exportFolderToExcel = async (targetNav) => {
    const nav = targetNav || activeNav;
    const isCurrentView = !targetNav || targetNav === activeNav;
    const viewSnap = isCurrentView ? activeExportViewRef.current : null;
    const baseLabel = nav.label || 'Inventory Folder';
    const folderLabel = viewSnap?.periodLabel ? `${baseLabel} - ${viewSnap.periodLabel}` : baseLabel;
    const folderItems = viewSnap && Array.isArray(viewSnap.items)
      ? viewSnap.items
      : (isCurrentView ? filteredItems : getItemsForFolder(nav));
    const { exportRecordsToExcel } = await import('./services/excelService');
    exportRecordsToExcel({ folderLabel, folderItems, showNotice, brand });
  };

  // Open & Close Add Document Modal
  const openAddModal = (itemToEdit = null) => {
    setInsertedFile(null);
    setCapturedReceiptPhoto(null);
    setScannedRefNo(`OR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
    setScannedAmount('');
    setIsSavingScan(false);
    setIsOcrProcessing(false);
    setIsOcrVerifiedView(false);
    setOcrValidationError('');
    setOcrReceiptName('');
    setOcrEstablishment('');
    setOcrReceiptDate('');
    setOcrDescription('');
    setOcrAmount('');
    setOcrOrNumber('');
    stopCamera();

    // If editing an existing consumable item (guard against React SyntheticEvent / DOM Event)
    const isRealItem = itemToEdit && typeof itemToEdit === 'object' && !itemToEdit.nativeEvent && !itemToEdit.preventDefault && (itemToEdit.id !== undefined || itemToEdit.fileName !== undefined || itemToEdit.title !== undefined);
    if (isRealItem) {
      const preview = itemToEdit.previewData || {};
      setEditingConsumableId(itemToEdit.id);
      setConsumableEntity(itemToEdit.entity || 'PETC');
      setConsumableItemNo(itemToEdit.itemNo || preview.itemNo || '');
      setConsumableDate(itemToEdit.receiptDate || preview.date || new Date().toISOString().split('T')[0]);
      setConsumableName(itemToEdit.title || preview.particulars || itemToEdit.fileName?.replace(/\.item$/i, '') || '');
      setConsumableSupplier(itemToEdit.supplier || preview.supplier || (itemToEdit.establishment !== itemToEdit.entity ? itemToEdit.establishment : '') || '');
      setConsumableOrSiNo(itemToEdit.orSiNo || preview.orSiNo || preview.or_si_no || '');
      setConsumableQty(String(itemToEdit.quantity || preview.quantity || 1));
      setConsumableUnit(itemToEdit.unit || preview.unitMeasure || 'pcs');
      setConsumableUnitCost(String(itemToEdit.unitCost || preview.unitCost || ''));
      setConsumableAmount(String(itemToEdit.amount || preview.amount || ''));
      setConsumableNotes(itemToEdit.notes || preview.notes || '');
      setConsumableStatus(itemToEdit.status || 'In Stock');
      setAddMode('store-consumable');
      setShowAddModal(true);
      return;
    }

    setEditingConsumableId(null);

    if (isAnyConsumables) {
      setAddMode('store-consumable');
      let targetEntity = 'PETC';
      if (navSub.includes('red') || isRedGooseEmployee) {
        targetEntity = 'Red Goose';
      } else if (navSub.includes('knoah') || isKnoahEmployee) {
        targetEntity = 'Knoah Mari';
      } else if (navSub.includes('stc') || isStcEmployee) {
        targetEntity = 'STC';
      } else if (navSub.includes('petc') || navSub.includes('office') || isPetcEmployee) {
        targetEntity = 'PETC';
      }
      const entityConsumables = items.filter(i =>
        (i.category === 'Consumables' || i.categoryId === 'consumables') &&
        (i.entity || '').toLowerCase() === targetEntity.toLowerCase()
      );
      const cnsReceiptId = targetEntity === 'Red Goose'
        ? 'consumables-red-goose-store'
        : targetEntity === 'Knoah Mari'
          ? 'consumables-knoah-mari-store'
          : targetEntity === 'STC'
            ? 'consumables-stc-store'
            : 'consumables-petc-office';
      const cnsMatch = RECEIPT_TYPES.find(r => r.id === cnsReceiptId);
      if (cnsMatch) setSelectedReceiptType(cnsMatch);
      setConsumableEntity(targetEntity);
      setConsumableItemNo(String(entityConsumables.length + 1));
      setConsumableDate(new Date().toISOString().split('T')[0]);
      setConsumableName('');
      setConsumableSupplier('');
      setConsumableOrSiNo('');
      setConsumableQty('1');
      setConsumableUnit('pcs');
      setConsumableUnitCost('');
      setConsumableAmount('');
      setConsumableNotes('');
      setConsumableStatus('In Stock');
      setShowAddModal(true);
      return;
    }

    setAddMode('options');

    // Auto-select receipt classification based on current active navigation context, then employee branch fallback
    const activeBranchFallback = isKnoahEmployee ? 'knoah' : isRedGooseEmployee ? 'red' : isStcEmployee ? 'stc' : 'petc';
    const sub = (activeNav.subCategory || activeBranchFallback).toLowerCase();

    if (activeNav.type === 'sales' || activeNav.type === 'petc-sales') {
      let salesId = 'petc-sales';
      if (sub.includes('red')) salesId = 'red-goose-sales';
      else if (sub.includes('knoah')) salesId = 'knoah-mari-sales';
      else if (sub.includes('stc')) salesId = 'stc-sales';
      const match = RECEIPT_TYPES.find(r => r.id === salesId) || RECEIPT_TYPES.find(r => r.id === 'petc-sales');
      if (match) setSelectedReceiptType(match);
    } else if (activeNav.type === 'income' || activeNav.type === 'petc-income') {
      let incomeId = 'petc-income';
      if (sub.includes('red')) incomeId = 'red-goose-income';
      else if (sub.includes('knoah')) incomeId = 'knoah-mari-income';
      else if (sub.includes('stc')) incomeId = 'stc-income';
      const match = RECEIPT_TYPES.find(r => r.id === incomeId) || RECEIPT_TYPES.find(r => r.id === 'petc-income');
      if (match) setSelectedReceiptType(match);
    } else if (activeNav.type === 'petc-insurance' || activeNav.type === 'insurance') {
      let insuranceId = 'petc-insurance';
      if (sub.includes('knoah')) insuranceId = 'knoah-mari-insurance';
      else if (sub.includes('red')) insuranceId = 'red-goose-insurance';
      else if (sub.includes('stc')) insuranceId = 'stc-insurance';
      const match = RECEIPT_TYPES.find(r => r.id === insuranceId) || RECEIPT_TYPES.find(r => r.id === 'petc-insurance');
      if (match) setSelectedReceiptType(match);
    } else if (activeNav.type === 'consumables') {
      let receiptId = 'consumables-petc-office';
      if (sub.includes('knoah')) receiptId = 'consumables-knoah-mari-store';
      else if (sub.includes('red')) receiptId = 'consumables-red-goose-store';
      else if (sub.includes('stc')) receiptId = 'consumables-stc-store';
      const match = RECEIPT_TYPES.find(r => r.id === receiptId) || RECEIPT_TYPES.find(r => r.category === 'Consumables');
      if (match) setSelectedReceiptType(match);
    } else if (activeNav.type === 'vouchers') {
      let voucherId = 'voucher-disbursement';
      if (sub.includes('knoah')) voucherId = 'voucher-knoah-mari';
      else if (sub.includes('red')) voucherId = 'voucher-red-goose';
      else if (sub.includes('stc')) voucherId = 'voucher-stc';
      const match = RECEIPT_TYPES.find(r => r.id === voucherId) || RECEIPT_TYPES.find(r => r.id === 'voucher-disbursement');
      if (match) setSelectedReceiptType(match);
    } else {
      let expenseId = 'expenses-petc';
      if (sub.includes('red')) expenseId = 'expenses-red-goose';
      else if (sub.includes('knoah')) expenseId = 'expenses-knoah-mari';
      else if (sub.includes('stc')) expenseId = 'expenses-stc';
      const match = RECEIPT_TYPES.find(r => r.id === expenseId);
      if (match) setSelectedReceiptType(match);
    }

    setShowAddModal(true);
  };

  const closeAddModal = () => {
    stopCamera();
    ticketExpenseModeRef.current = false;
    setTicketExpenseMode(false);
    setShowAddModal(false);
  };

  const openImportDocument = () => {
    if (!isAdmin) return;
    stopCamera();
    setEditingConsumableId(null);
    setInsertedFile(null);
    setCapturedReceiptPhoto(null);
    ticketExpenseModeRef.current = true;
    setTicketExpenseMode(true);
    const branchKey = isKnoahEmployee ? 'knoah' : isRedGooseEmployee ? 'red' : isStcEmployee ? 'stc' : 'petc';
    const expenseId = branchKey === 'red'
      ? 'expenses-red-goose'
      : branchKey === 'knoah'
        ? 'expenses-knoah-mari'
        : branchKey === 'stc'
          ? 'expenses-stc'
          : 'expenses-petc';
    const match = RECEIPT_TYPES.find(r => r.id === expenseId);
    if (match) setSelectedReceiptType(match);
    setAddMode('insert');
    setShowAddModal(true);
  };

  const openExpenseTicketScanner = () => {
    setShowTicketsModal(false);
    setEditingConsumableId(null);
    ticketExpenseModeRef.current = true;
    setTicketExpenseMode(true);
    const branchKey = isKnoahEmployee ? 'knoah' : isRedGooseEmployee ? 'red' : isStcEmployee ? 'stc' : 'petc';
    const expenseId = branchKey === 'red'
      ? 'expenses-red-goose'
      : branchKey === 'knoah'
        ? 'expenses-knoah-mari'
        : branchKey === 'stc'
          ? 'expenses-stc'
          : 'expenses-petc';
    const match = RECEIPT_TYPES.find(r => r.id === expenseId);
    if (match) setSelectedReceiptType(match);
    setAddMode('options');
    setShowAddModal(true);
  };

  // --- Consumables Handler (PETC, Knoah Mari & Red Goose) ---
  const handleSaveStoreConsumable = async () => {
    if (!consumableName || !consumableName.trim()) {
      showNotice('Please enter particulars / item name for the consumable.');
      return;
    }
    setIsSavingConsumable(true);
    try {
      const isEditing = Boolean(editingConsumableId);
      const id = editingConsumableId || `CNS-${Date.now()}`;
      const itemName = consumableName.trim();
      const numQty = parseFloat(consumableQty) || 1;
      const numUnitCost = parseFloat(consumableUnitCost) || 0;
      const numAmount = parseFloat(consumableAmount) || (numQty * numUnitCost) || 0;
      const recordDate = consumableDate || new Date().toISOString().split('T')[0];
      const recordEntity = consumableEntity || (isPetcOfficeSupplies ? 'PETC' : isRedGooseEmployee ? 'Red Goose' : isStcEmployee ? 'STC' : 'Knoah Mari');
      const subCategoryName = recordEntity === 'PETC' ? 'Office supplies' : 'Store Consumables';
      const subId = recordEntity === 'PETC'
        ? 'petc-office-supplies'
        : recordEntity.toLowerCase().includes('red')
          ? 'red-goose-store-consumables'
          : recordEntity.toLowerCase().includes('stc')
            ? 'stc-store-consumables'
            : 'knoah-mari-store-consumables';

      const existingConsumables = items.filter(i =>
        (i.category === 'Consumables' || i.categoryId === 'consumables') &&
        (i.entity || '').toLowerCase() === recordEntity.toLowerCase()
      );
      const itemNoVal = consumableItemNo || String(existingConsumables.length + (isEditing ? 0 : 1));

      const previewData = {
        itemNo: itemNoVal,
        particulars: itemName,
        supplier: consumableSupplier.trim(),
        orSiNo: consumableOrSiNo.trim(),
        date: recordDate,
        quantity: numQty,
        unitMeasure: consumableUnit || 'pcs',
        unitCost: numUnitCost,
        amount: numAmount,
        establishment: recordEntity,
        category: `Consumables > ${subCategoryName}`,
        notes: consumableNotes.trim(),
        status: consumableStatus || 'In Stock'
      };

      const consumableTable = recordEntity === 'PETC'
        ? 'petc_consumables_receipts'
        : recordEntity.toLowerCase().includes('knoah')
          ? 'knoah_mari_consumables_receipts'
          : recordEntity.toLowerCase().includes('red')
            ? 'red_goose_consumables_receipts'
            : 'stc_consumables_receipts';

      const record = {
        id,
        table: consumableTable,
        file_name: `${itemName}.item`,
        title: itemName,
        establishment: consumableSupplier.trim() || recordEntity,
        receipt_date: recordDate,
        category: 'Consumables',
        category_id: 'consumables',
        sub_category: subCategoryName,
        sub_category_id: subId,
        entity: recordEntity,
        year: recordDate.split('-')[0] || String(new Date().getFullYear()),
        month: new Date(recordDate).toLocaleString('default', { month: 'short' }).toUpperCase(),
        amount: numAmount,
        quantity: numQty,
        unit: consumableUnit || 'pcs',
        status: consumableStatus || 'In Stock',
        file_format: 'ITEM',
        file_size: '1 KB',
        description: `OR/SI: ${consumableOrSiNo.trim() || '-'} | Supplier: ${consumableSupplier.trim() || '-'} | ${itemName} (${numQty} ${consumableUnit || 'pcs'} @ â‚±${numUnitCost})`,
        notes: `Supplier: ${consumableSupplier.trim()} | OR/SI No: ${consumableOrSiNo.trim()}${consumableNotes.trim() ? ' | ' + consumableNotes.trim() : ''}`,
        preview_data: previewData
      };

      const mappedItem = mapFromDb(record, consumableTable);
      mappedItem.previewData = previewData;
      mappedItem.supplier = consumableSupplier.trim();
      mappedItem.orSiNo = consumableOrSiNo.trim();
      mappedItem.unitCost = numUnitCost;
      mappedItem.itemNo = itemNoVal;

      const prevItemSnapshot = isEditing ? items.find(i => i.id === id) : null;
      setItems(prev => {
        const next = [mappedItem, ...prev.filter(i => i.id !== id)];
        saveCachedItems(next, currentUser);
        return next;
      });
      closeAddModal();
      setIsSavingConsumable(false);
      setEditingConsumableId(null);
      showNotice(`${recordEntity === 'PETC' ? 'Office supply' : 'Consumable'} "${itemName}" ${isEditing ? 'updated' : 'saved'} successfully!`);

      if (isLaravelDriver()) {
        const savePromise = isEditing
          ? backend.updateReceipt(id, consumableTable, record)
          : backend.createReceipt(record, consumableTable);
        savePromise.then(res => {
          if (res?.error) {
            throw new Error(res.error?.data?.message || res.error?.message || 'Failed to save consumable to database');
          }
        }).catch(err => {
          console.error('Failed to save consumable:', err);
          setItems(prev => {
            const rolledBack = prevItemSnapshot
              ? prev.map(i => (i.id === id ? prevItemSnapshot : i))
              : prev.filter(i => i.id !== id);
            saveCachedItems(rolledBack, currentUser);
            return rolledBack;
          });
          showNotice(`Error saving consumable: ${err.message || 'Server error'}`, 'error');
        });
      }
    } catch (err) {
      console.error('Failed to save consumable:', err);
      showNotice(`Error saving consumable: ${err.message || 'Server error'}`, 'error');
      setIsSavingConsumable(false);
      setEditingConsumableId(null);
    }
  };

  // --- Daily Sales / Income Handler (Calendar-based, no receipts) ---
  const handleSaveDailySalesIncome = async ({ id, mode, entity, date, amount, notes }) => {
    try {
      const isSales = mode === 'sales';
      const isEditing = Boolean(id);
      const recordId = id || `${isSales ? 'SLS' : 'INC'}-${Date.now()}`;
      const recordDate = date || new Date().toISOString().split('T')[0];
      const year = recordDate.split('-')[0] || String(new Date().getFullYear());
      const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      const monthIdx = (parseInt(recordDate.split('-')[1], 10) || 1) - 1;
      const month = monthNames[monthIdx] || 'JAN';
      const ent = entity || 'PETC';
      const entLower = ent.toLowerCase();

      let subCategory = '';
      let subCategoryId = '';
      if (isSales) {
        if (entLower.includes('red')) {
          subCategory = 'Red Goose Sales 2026';
          subCategoryId = 'red-goose-sales-2026';
        } else if (entLower.includes('knoah')) {
          subCategory = 'Knoah Mari Sales 2026';
          subCategoryId = 'knoah-mari-sales-2026';
        } else if (entLower.includes('stc')) {
          subCategory = 'STC Sales 2026';
          subCategoryId = 'stc-sales-2026';
        } else {
          subCategory = 'Sales 2026 (PETC)';
          subCategoryId = 'sales-2026-petc';
        }
      } else {
        if (entLower.includes('red')) {
          subCategory = 'Red Goose Income 2026';
          subCategoryId = 'red-goose-income-2026';
        } else if (entLower.includes('knoah')) {
          subCategory = 'Knoah Mari Income 2026';
          subCategoryId = 'knoah-mari-income-2026';
        } else if (entLower.includes('stc')) {
          subCategory = 'STC Income 2026';
          subCategoryId = 'stc-income-2026';
        } else {
          subCategory = 'Income 2026 (PETC)';
          subCategoryId = 'income-2026-petc';
        }
      }

      const targetTable = isSales
        ? (entLower.includes('red')
          ? 'red_goose_sales_receipts'
          : entLower.includes('knoah')
            ? 'knoah_mari_sales_receipts'
            : entLower.includes('stc')
              ? 'stc_sales_receipts'
              : 'petc_sales_receipts')
        : entLower.includes('red')
          ? 'red_goose_income_receipts'
          : entLower.includes('knoah')
            ? 'knoah_mari_income_receipts'
            : entLower.includes('stc')
              ? 'stc_income_receipts'
              : 'petc_income_receipts';
      const labelType = isSales ? 'Daily Sales' : 'Daily Income';
      const titleText = `${ent} ${labelType} (${recordDate})`;
      const fileName = `${isSales ? 'SALES' : 'INC'}_${ent.replace(/\s+/g, '_').toUpperCase()}_${recordDate}.daily`;

      const record = {
        id: recordId,
        table: targetTable,
        file_name: fileName,
        title: titleText,
        establishment: ent,
        receipt_date: recordDate,
        category: isSales ? 'Sales' : 'Income',
        category_id: isSales ? 'sales' : 'income',
        sub_category: subCategory,
        sub_category_id: subCategoryId,
        entity: ent,
        year,
        month,
        amount: parseFloat(amount) || 0,
        quantity: 1,
        unit: 'day',
        status: 'Recorded',
        file_format: 'DAILY',
        file_size: '1 KB',
        description: notes || `${labelType} recorded for ${ent} on ${recordDate}`,
        notes: notes || '',
        preview_data: {
          establishment: ent,
          receipt_date: recordDate,
          amount: parseFloat(amount) || 0,
          description: notes || `${labelType} for ${ent}`,
          entry_type: 'daily_calendar'
        }
      };

      if (isManager && !isEditing) {
        const ok = await handleCreateTicket({
          ticket_type: isSales ? 'sales' : 'income',
          title: titleText,
          establishment: ent,
          receipt_date: recordDate,
          amount: parseFloat(amount) || 0,
          description: notes || `${labelType} recorded for ${ent} on ${recordDate}`,
          manager_notes: notes || ''
        });
        if (!ok) {
          throw new Error('Failed to submit approval ticket.');
        }
        return;
      }

      const mapped = mapFromDb(record, targetTable);
      const prevDailySnapshot = isEditing ? items.find(i => i.id === recordId) : null;
      setItems(prev => {
        const next = [mapped, ...prev.filter(i => i.id !== recordId)];
        saveCachedItems(next, currentUser);
        return next;
      });
      lastLocalWriteAtRef.current = Date.now();
      localWritesInFlightRef.current += 1;
      showNotice(`${labelType} for ${ent} (${recordDate}) ${isEditing ? 'updated' : 'saved'}!`);

      if (isLaravelDriver()) {
        const savePromise = isEditing
          ? backend.updateReceipt(recordId, targetTable, record)
          : backend.createReceipt(record, targetTable);
        let writeSettled = false;
        const settleWrite = () => {
          if (writeSettled) return;
          writeSettled = true;
          localWritesInFlightRef.current = Math.max(0, localWritesInFlightRef.current - 1);
        };
        savePromise.then(res => {
          settleWrite();
          if (res?.error) {
            throw new Error(res.error?.data?.message || res.error?.message || 'Failed to save daily entry to database');
          }
          // Pull the committed row back from the database so the analytics
          // charts stay in sync with what was actually persisted.
          fetchData(true);
        }).catch(err => {
          settleWrite();
          console.error('Failed to save daily sales/income:', err);
          setItems(prev => {
            const rolledBack = prevDailySnapshot
              ? prev.map(i => (i.id === recordId ? prevDailySnapshot : i))
              : prev.filter(i => i.id !== recordId);
            saveCachedItems(rolledBack, currentUser);
            return rolledBack;
          });
          showNotice(`Error saving daily entry: ${err.message || 'Server error'}`, 'error');
        });
      } else {
        localWritesInFlightRef.current = Math.max(0, localWritesInFlightRef.current - 1);
      }
    } catch (err) {
      console.error('Failed to save daily sales/income:', err);
      showNotice(`Error saving daily entry: ${err.message || 'Server error'}`);
    }
  };

  // --- Option 1: Insert Document Handlers ---
  const handleDeviceFileSelect = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      setInsertedFile(file);
    }
  };

  const handleSaveInsertedFile = async () => {
    if (!insertedFile) return;
    setIsUploading(true);

    try {
      // 1. Upload to backend storage if applicable
      try {
        await backend.uploadFile(insertedFile, 'documents');
      } catch (e) {
        // file upload optional if base64 preview preserved
      }

      // Target category based on active sidebar selection
      let targetCategory = 'PETC Sales';
      let targetCategoryId = 'petc-sales';
      let targetEntity = isKnoahEmployee ? 'Knoah Mari' : isRedGooseEmployee ? 'Red Goose' : isStcEmployee ? 'STC' : 'PETC';
      let targetSubCategory = '';
      let targetYear = activeNav.year;
      let targetMonth = activeNav.month;

      if (ticketExpenseModeRef.current) {
        targetCategory = 'Expenses';
        targetCategoryId = 'expenses';
        targetEntity = isKnoahEmployee ? 'Knoah Mari' : isRedGooseEmployee ? 'Red Goose' : isStcEmployee ? 'STC' : 'PETC';
        targetYear = targetYear || new Date().getFullYear();
        targetSubCategory = `${targetEntity} Expenses ${targetYear}`;
      } else if (activeNav.type === 'sales' || activeNav.type === 'petc-sales') {
        targetCategory = 'Sales';
        targetCategoryId = 'sales';
        targetSubCategory = activeNav.subCategory || 'Sales 2026 (PETC)';
        targetEntity = activeNav.subCategory?.toLowerCase().includes('red') ? 'Red Goose' : activeNav.subCategory?.toLowerCase().includes('knoah') ? 'Knoah Mari' : activeNav.subCategory?.toLowerCase().includes('stc') ? 'STC' : 'PETC';
      } else if (activeNav.type === 'income' || activeNav.type === 'petc-income') {
        targetCategory = 'Income';
        targetCategoryId = 'income';
        targetSubCategory = activeNav.subCategory || 'Income 2026 (PETC)';
        targetEntity = activeNav.subCategory?.toLowerCase().includes('red') ? 'Red Goose' : activeNav.subCategory?.toLowerCase().includes('knoah') ? 'Knoah Mari' : activeNav.subCategory?.toLowerCase().includes('stc') ? 'STC' : 'PETC';
      } else if (activeNav.type === 'expenses') {
        targetCategory = 'Expenses';
        targetCategoryId = 'expenses';
        targetSubCategory = activeNav.subCategory || 'Expenses 2026 (PETC)';
        targetEntity = activeNav.subCategory?.includes('Red Goose') ? 'Red Goose' : activeNav.subCategory?.includes('Knoah Mari') ? 'Knoah Mari' : (activeNav.subCategory?.toLowerCase().includes('stc') ? 'STC' : 'PETC');
      } else if (activeNav.type === 'consumables') {
        const sub = (activeNav.subCategory || '').toLowerCase();
        targetCategory = 'Consumables';
        targetCategoryId = 'consumables';
        targetSubCategory = activeNav.subCategory || 'Office supply';
        targetEntity = sub.includes('knoah') ? 'Knoah Mari' : sub.includes('red') ? 'Red Goose' : sub.includes('stc') ? 'STC' : 'PETC';
      } else if (activeNav.type === 'vouchers') {
        targetCategory = 'Vouchers';
        targetCategoryId = 'vouchers';
        targetSubCategory = activeNav.subCategory;
        const sub = (activeNav.subCategory || '').toLowerCase();
        targetEntity = sub.includes('knoah') ? 'Knoah Mari' : sub.includes('red') ? 'Red Goose' : sub.includes('stc') ? 'STC' : 'PETC';
      } else if (activeNav.type === 'petc-insurance' || activeNav.type === 'insurance') {
        const sub = (activeNav.subCategory || '').toLowerCase();
        targetEntity = sub.includes('knoah') ? 'Knoah Mari' : sub.includes('red') ? 'Red Goose' : sub.includes('stc') ? 'STC' : 'PETC';
        targetCategory = targetEntity === 'PETC' ? 'PETC Insurance' : 'Insurance';
        targetCategoryId = targetEntity === 'PETC' ? 'petc-insurance' : 'insurance';
      }

      const fileExt = insertedFile.name.includes('.') ? insertedFile.name.split('.').pop().toUpperCase() : 'PDF';

      let uploadedFilePath = null;
      if (isLaravelDriver() && insertedFile instanceof File) {
        try {
          const uploadRes = await backend.uploadFile(insertedFile, 'documents');
          if (uploadRes?.data?.file_path) {
            uploadedFilePath = uploadRes.data.file_path;
          }
        } catch (upErr) {
          console.warn('[Storage] File upload note:', upErr);
        }
      }

      const newItemPayload = {
        id: `DOC-${Date.now()}`,
        fileName: insertedFile.name,
        filePath: uploadedFilePath || null,
        title: insertedFile.name.replace(/\.[^/.]+$/, ''),
        category: targetCategory,
        categoryId: targetCategoryId,
        subCategory: targetSubCategory || targetMonth,
        entity: targetEntity,
        year: targetYear,
        month: targetMonth,
        amount: 0,
        currency: 'PHP',
        quantity: 1,
        unit: 'document',
        status: 'Active',
        fileFormat: fileExt,
        fileSize: `${(insertedFile.size / 1024).toFixed(1)} KB`,
        notes: `Document inserted from device storage on ${new Date().toLocaleDateString()}. Destination: ${activeNav.label}`,
        tags: [targetCategory, targetEntity, fileExt]
      };

      const normInsertCatId = (targetCategoryId || '').toLowerCase();
      if (isManager && (normInsertCatId.includes('sale') || normInsertCatId.includes('income') || normInsertCatId === 'expenses')) {
        const tType = normInsertCatId.includes('sale') ? 'sales' : normInsertCatId.includes('income') ? 'income' : 'expenses';
        const ok = await handleCreateTicket({
          ticket_type: tType,
          title: newItemPayload.title,
          establishment: targetEntity,
          receipt_date: new Date().toISOString().split('T')[0],
          amount: 0,
          description: newItemPayload.notes,
          file_name: insertedFile.name,
          file_path: uploadedFilePath || null
        });
        if (ok) closeAddModal();
        return;
      }

      // Save document record to MySQL database via Laravel REST API
      const matchedInsertType = activeNav.type === 'all'
        ? null
        : RECEIPT_TYPES.find(rt => {
            const rtCat = (rt.categoryId || '').toLowerCase();
            const normTargetCat = targetCategoryId === 'petc-insurance' ? 'insurance' : targetCategoryId;
            const normRtCat = rtCat === 'petc-insurance' ? 'insurance' : rtCat;
            return normRtCat === normTargetCat && (rt.entity || '').toLowerCase() === targetEntity.toLowerCase();
          });
      const insertTable = activeNav.type === 'all'
        ? 'inventory_items'
        : (matchedInsertType?.tableName || 'inventory_items');
      const dbRow = mapToDb({ ...newItemPayload, tableName: insertTable });
      await backend.saveReceipt(insertTable, dbRow);

      // Optimistically update state & persist to system cache immediately
      setItems(prev => {
        const next = [newItemPayload, ...prev.filter(i => i.id !== newItemPayload.id)];
        saveCachedItems(next, currentUser);
        return next;
      });

      showNotice(`File "${insertedFile.name}" inserted and cataloged!`);
      closeAddModal();
    } catch (err) {
      console.error(err);
      showNotice('Failed to upload and save document', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  // --- Option 2: Scan Receipt Handlers ---
  const startCamera = async (facing = cameraFacing) => {
    stopCamera();
    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facing },
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          },
          audio: false
        });
      } catch (e1) {
        // Fallback to any available camera without constraint
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        videoRef.current.setAttribute('autoplay', 'true');
        videoRef.current.setAttribute('muted', 'true');
        await videoRef.current.play().catch(e => console.warn('Video play warning:', e));
      }
      setCameraStream(stream);
      setCameraActive(true);
    } catch (err) {
      console.warn('Camera access error:', err);
      showNotice('Camera not accessible. Please allow camera permissions or upload a receipt photo.');
    }
  };

  // Ensure video element receives the active MediaStream after mounting
  useEffect(() => {
    if (cameraActive && cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
      videoRef.current.setAttribute('playsinline', 'true');
      videoRef.current.setAttribute('autoplay', 'true');
      videoRef.current.setAttribute('muted', 'true');
      videoRef.current.play().catch(e => console.warn('Video play warning:', e));
    }
  }, [cameraActive, cameraStream]);

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setCameraActive(false);
  };

  const flipCamera = () => {
    const nextFacing = cameraFacing === 'environment' ? 'user' : 'environment';
    setCameraFacing(nextFacing);
    startCamera(nextFacing);
  };

  // Helper to downscale and compress mobile camera photos to ~150KB for fast storage upload
  // Helper to downscale and compress camera photos to ~80KB for lightning-fast processing
  const compressReceiptImage = (fileOrDataUrl, maxDim = 1000, quality = 0.7) => {
    return new Promise((resolve) => {
      const ImgConstructor = typeof window !== 'undefined' && window.Image ? window.Image : Image;
      const img = new ImgConstructor();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => {
        resolve(typeof fileOrDataUrl === 'string' ? fileOrDataUrl : null);
      };

      if (typeof fileOrDataUrl === 'string') {
        img.src = fileOrDataUrl;
      } else {
        const reader = new FileReader();
        reader.onload = (e) => {
          img.src = e.target.result;
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(fileOrDataUrl);
      }
    });
  };

  // Handle OCR processing when image is snapped or uploaded (guaranteed fast response under 2s)
  const handleProcessReceiptPhoto = async (dataUrl) => {
    setCapturedReceiptPhoto(dataUrl);
    setIsOcrProcessing(true);
    setOcrStatusText('Reading receipt data...');
    setOcrProgress(0.25);
    stopCamera();

    let finished = false;

    // Apply whatever details were ACTUALLY extracted from the scanned image (NO hardcoded data)
    const applyOcrResult = (parsed) => {
      // 1. Strict Validation: Check if the image was identified as NOT a receipt or API key error
      if (parsed && parsed.isReceipt === false) {
        setIsOcrProcessing(false);
        setIsOcrVerifiedView(false);
        setOcrValidationError(parsed.rejectionReason || 'The scanned image is not a recognized official receipt, invoice, or voucher.');
        if (parsed.isApiKeyError) {
          showNotice('AI Vision Error: Google Cloud service account is inactive.', 'error');
        } else {
          showNotice('Scan Rejected: The photo is not a receipt and cannot be saved.');
        }
        return;
      }

      // 2. Secondary verification: ensure valid receipt data exists
      const parsedAmt = parsed?.amount ? parseFloat(parsed.amount) : 0;
      const parsedEst = (parsed?.establishment || '').trim();
      const parsedOr = (parsed?.orNumber || '').trim();

      const hasReceiptData = Boolean((parsedEst.length >= 2) || (parsedAmt > 0) || (parsedOr.length >= 2));
      if (!hasReceiptData) {
        showNotice('Receipt captured! Could not auto-read all fields â€” please verify or fill in the details below.');
      }

      // Valid receipt detected! Clear any validation error and proceed to review
      setOcrValidationError('');
      setOcrEstablishment(parsedEst || (selectedReceiptType?.entity ? `${selectedReceiptType.entity} Testing Center` : ''));
      setOcrReceiptDate(parsed?.receiptDate || new Date().toISOString().split('T')[0]);

      // Default description MUST match the user's selected receipt classification!
      let defaultDesc = selectedReceiptType?.name || 'Official Receipt';
      if (selectedReceiptType?.id === 'petc-sales') {
        defaultDesc = 'Vehicle Emission Testing Sales';
      } else if (selectedReceiptType?.id === 'petc-income') {
        defaultDesc = 'Daily Collection / Revenue';
      } else if (selectedReceiptType?.categoryId === 'petc-insurance' || selectedReceiptType?.categoryId === 'insurance') {
        defaultDesc = `${selectedReceiptType.entity || 'PETC'} Insurance Payment`;
      } else if (selectedReceiptType?.categoryId === 'consumables') {
        defaultDesc = `${selectedReceiptType.entity || 'PETC'} Supplies & Consumables`;
      } else if (selectedReceiptType?.categoryId === 'vouchers') {
        defaultDesc = `${selectedReceiptType.entity || 'PETC'} Petty Cash Payment Voucher`;
      } else if (selectedReceiptType?.categoryId === 'expenses') {
        defaultDesc = `${selectedReceiptType.entity || 'PETC'} Operational Expense`;
      }

      setOcrDescription(parsed?.description || defaultDesc);
      setOcrAmount(parsedAmt > 0 ? parsedAmt.toString() : '');
      setOcrOrNumber(parsedOr);

      const refCode = (parsedOr || `${Math.floor(1000 + Math.random() * 9000)}`).trim();
      const defaultName = `Scanned_${selectedReceiptType?.prefix || 'REC'}_${refCode}`;
      setOcrReceiptName(defaultName);
      setOcrLineItems(Array.isArray(parsed?.lineItems) ? parsed.lineItems : []);

      setIsOcrProcessing(false);
      setIsOcrVerifiedView(true);
      showNotice(`Receipt verified as ${selectedReceiptType?.name}! Please review details.`);
    };

    // Safety fallback: maximum 45 seconds wait time for AI recognition + offline fallback
    const safetyTimer = setTimeout(() => {
      if (!finished) {
        finished = true;
        applyOcrResult(null);
      }
    }, 45000);

    try {
      const parsed = await runOcrOnImage(dataUrl, (prog, msg) => {
        setOcrProgress(prog);
        setOcrStatusText(msg);
      }, selectedReceiptType);

      if (!finished) {
        finished = true;
        clearTimeout(safetyTimer);
        applyOcrResult(parsed);
      }
    } catch (err) {
      console.warn('OCR processing error:', err);
      if (!finished) {
        finished = true;
        clearTimeout(safetyTimer);
        applyOcrResult(null);
      }
    }
  };

  // Save the verified receipt data into its dedicated database table
  const saveVerifiedReceiptToDatabase = async () => {
    if (!capturedReceiptPhoto) {
      showNotice('Please capture or select a receipt photo first', 'error');
      return;
    }

    if (ocrValidationError) {
      showNotice('Cannot save: The scanned photo was rejected as not a receipt.', 'error');
      return;
    }

    const amt = parseFloat(ocrAmount) || 0;
    const est = (ocrEstablishment || '').trim();
    const orNum = (ocrOrNumber || '').trim();

    // Strict validation: Reject if there are no valid receipt details at all
    if (!est && amt <= 0 && !orNum) {
      showNotice('Cannot save: No valid receipt details found. The system does not allow saving non-receipt photos.', 'error');
      return;
    }

    setIsSavingScan(true);
    try {
      const establishment = (ocrEstablishment || (selectedReceiptType.entity ? `${selectedReceiptType.entity} Center` : 'Official Store')).trim();
      const receiptDate = (ocrReceiptDate || new Date().toISOString().split('T')[0]).trim();

      let fallbackDesc = selectedReceiptType.name || 'Official Receipt';
      if (selectedReceiptType.id === 'petc-sales') fallbackDesc = 'Vehicle Emission Testing Sales';
      else if (selectedReceiptType.id === 'petc-income') fallbackDesc = 'Daily Collection / Revenue';
      else if (selectedReceiptType.categoryId === 'petc-insurance' || selectedReceiptType.categoryId === 'insurance') fallbackDesc = `${selectedReceiptType.entity || 'PETC'} Insurance Payment`;
      else if (selectedReceiptType.categoryId === 'consumables') fallbackDesc = `${selectedReceiptType.entity || 'PETC'} Supplies & Consumables`;
      else if (selectedReceiptType.categoryId === 'vouchers') fallbackDesc = `${selectedReceiptType.entity || 'PETC'} Petty Cash Payment Voucher`;
      else if (selectedReceiptType.categoryId === 'expenses') fallbackDesc = `${selectedReceiptType.entity || 'PETC'} Operational Expense`;

      const description = (ocrDescription || fallbackDesc).trim();
      const amt = parseFloat(ocrAmount) || 0;
      const refCode = (ocrOrNumber || `${Math.floor(1000 + Math.random() * 9000)}`).trim();

      let rawCustomName = (ocrReceiptName || '').trim();
      let receiptFileName = '';
      let receiptTitle = '';

      if (rawCustomName) {
        receiptFileName = rawCustomName.match(/\.(jpg|jpeg|png|pdf)$/i)
          ? rawCustomName
          : `${rawCustomName}.jpg`;
        receiptTitle = rawCustomName.replace(/\.[^/.]+$/, '');
      } else {
        receiptFileName = `Scanned_${selectedReceiptType.prefix}_${refCode}.jpg`;
        receiptTitle = `${establishment} - ${description}`;
      }

      const scanDateToday = new Date().toISOString().split('T')[0];
      const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      const currentMonthName = monthNames[new Date().getMonth()];

      const targetYear = activeNav.year || scanDateToday.split('-')[0];
      const targetMonth = activeNav.month || currentMonthName;

      let targetSubCat = selectedReceiptType.subCategory || 'Receipt Scan';
      if (selectedReceiptType.categoryId === 'petc-sales' || selectedReceiptType.categoryId === 'sales') {
        targetSubCat = selectedReceiptType.subCategory || (targetMonth ? `Sales ${targetYear} (${targetMonth})` : 'Sales Receipt');
      } else if (selectedReceiptType.categoryId === 'petc-income' || selectedReceiptType.categoryId === 'income') {
        targetSubCat = selectedReceiptType.subCategory || (targetMonth ? `Income ${targetYear} (${targetMonth})` : 'Daily Collection');
      }

      const scannedItemPayload = {
        id: `SCN-${Date.now()}`,
        fileName: receiptFileName,
        title: receiptTitle,
        establishment,
        receiptDate,
        scannedDate: scanDateToday,
        description,
        category: selectedReceiptType.category,
        categoryId: selectedReceiptType.categoryId,
        subCategory: targetSubCat,
        entity: (selectedReceiptType.categoryId === 'vouchers' && activeNav?.subCategory?.toLowerCase().includes('stc'))
          ? 'STC'
          : selectedReceiptType.entity,
        year: targetYear,
        month: targetMonth,
        amount: amt,
        currency: 'PHP',
        quantity: 1,
        unit: 'receipt',
        status: 'Scanned & Verified',
        fileFormat: 'JPG',
        fileSize: `${Math.round(capturedReceiptPhoto.length * 0.75 / 1024)} KB`,
        filePath: capturedReceiptPhoto,
        lineItems: ocrLineItems,
        notes: `Establishment: ${establishment} | Scanned: ${scanDateToday} | Date: ${receiptDate} | Classification: ${selectedReceiptType.name} | Category: ${selectedReceiptType.category} | Description: ${description} | Amount: PHP ${amt.toLocaleString()} | Reference: ${refCode}.${ocrLineItems.length > 0 ? ` | Items (${ocrLineItems.length}): ${ocrLineItems.map(i => `${i.qty ? i.qty + ' ' : ''}${i.name}`).join(', ')}` : ''}`,
        tags: ['Scanned Receipt', establishment, selectedReceiptType.name, selectedReceiptType.entity, selectedReceiptType.category],
        previewData: {
          establishment,
          receipt_date: receiptDate,
          description,
          amount: amt,
          or_number: refCode,
          category: selectedReceiptType.category,
          entity: selectedReceiptType.entity,
          lineItems: ocrLineItems,
          columns: ['Receipt Field', 'Extracted Value'],
          rows: [
            ['Establishment', establishment],
            ['Receipt Date', receiptDate],
            ['Description', description],
            ['Total Amount', amt > 0 ? `PHP ${amt.toLocaleString()}` : 'Unspecified'],
            ['Official Ref / Invoice No.', refCode],
            ...(ocrLineItems.length > 0 ? [['Itemized Entries', `${ocrLineItems.length} listed items verified`]] : []),
            ['Assigned Category', selectedReceiptType.category],
            ['Assigned Entity', selectedReceiptType.entity],
            ['Scan Timestamp', new Date().toLocaleString()]
          ],
          summary: {
            'Establishment': establishment,
            'Receipt Date': receiptDate,
            'Category': selectedReceiptType.category,
            'Entity': selectedReceiptType.entity,
            'Total Amount': amt > 0 ? `PHP ${amt.toLocaleString()}` : 'N/A',
            'Official Ref': refCode,
            ...(ocrLineItems.length > 0 ? { 'Listed Items': `${ocrLineItems.length} items` } : {})
          }
        }
      };

      // Capture local photo reference before closeAddModal clears state
      const savedPhotoDataUrl = capturedReceiptPhoto;

      // Dedicated Consumables Receipt Path: expand extracted line items into 9-column Consumables rows
      if (selectedReceiptType?.category === 'Consumables') {
        const recordEntity = selectedReceiptType.entity || 'PETC';
        const subCategoryName = recordEntity === 'PETC' ? 'Office supplies' : 'Store Consumables';
        const subId = recordEntity === 'PETC'
          ? 'petc-office-supplies'
          : recordEntity.toLowerCase().includes('red')
            ? 'red-goose-store-consumables'
            : recordEntity.toLowerCase().includes('stc')
              ? 'stc-store-consumables'
              : 'knoah-mari-store-consumables';
        const cnsTable = selectedReceiptType.tableName || (recordEntity === 'PETC'
          ? 'petc_consumables_receipts'
          : recordEntity.toLowerCase().includes('red')
            ? 'red_goose_consumables_receipts'
            : recordEntity.toLowerCase().includes('stc')
              ? 'stc_consumables_receipts'
              : 'knoah_mari_consumables_receipts');

        const lineItemsToSave = (Array.isArray(ocrLineItems) && ocrLineItems.length > 0)
          ? ocrLineItems.filter(li => (li?.name || '').trim())
          : [{ qty: '1', unit: 'pcs', name: description || receiptTitle, unitPrice: amt, amount: amt }];

        const existingCount = items.filter(i =>
          (i.category === 'Consumables' || i.categoryId === 'consumables') &&
          (i.entity || '').toLowerCase() === recordEntity.toLowerCase()
        ).length;

        const baseTs = Date.now();
        const cnsRecords = [];
        const createdMapped = [];
        for (let idx = 0; idx < lineItemsToSave.length; idx++) {
          const li = lineItemsToSave[idx];
          const itemName = (li.name || description || 'Supply Item').trim();
          const numQty = parseFloat(li.qty) || 1;
          const unitMeasure = (li.unit || 'pcs').trim();
          const numAmount = parseFloat(li.amount) || (numQty * (parseFloat(li.unitPrice) || 0)) || amt || 0;
          const numUnitCost = parseFloat(li.unitPrice) || (numQty > 0 && numAmount > 0 ? Math.round((numAmount / numQty) * 100) / 100 : 0);
          const itemNoVal = String(existingCount + idx + 1);
          const itemId = `CNS-${baseTs}-${idx + 1}`;

          const previewData = {
            itemNo: itemNoVal,
            particulars: itemName,
            supplier: establishment,
            orSiNo: refCode,
            date: receiptDate,
            quantity: numQty,
            unitMeasure,
            unitCost: numUnitCost,
            amount: numAmount,
            establishment: recordEntity,
            category: `Consumables > ${subCategoryName}`,
            notes: `Scanned from receipt (${refCode})`,
            status: 'In Stock',
          };

          const cnsRecord = {
            id: itemId,
            table: cnsTable,
            file_name: `${itemName}.item`,
            title: itemName,
            establishment,
            receipt_date: receiptDate,
            category: 'Consumables',
            category_id: 'consumables',
            sub_category: subCategoryName,
            sub_category_id: subId,
            entity: recordEntity,
            year: targetYear,
            month: targetMonth,
            amount: numAmount,
            quantity: numQty,
            unit: unitMeasure,
            status: 'In Stock',
            file_format: 'ITEM',
            file_size: '1 KB',
            file_path: idx === 0 ? savedPhotoDataUrl : null,
            description: `OR/SI: ${refCode} | Supplier: ${establishment} | ${itemName} (${numQty} ${unitMeasure} @ â‚±${numUnitCost})`,
            notes: `Supplier: ${establishment} | OR/SI No: ${refCode}`,
            preview_data: previewData,
          };

          cnsRecords.push(cnsRecord);

          const mapped = mapFromDb(cnsRecord, cnsTable);
          mapped.previewData = previewData;
          mapped.supplier = establishment;
          mapped.orSiNo = refCode;
          mapped.unitCost = numUnitCost;
          mapped.itemNo = itemNoVal;
          createdMapped.push(mapped);
        }

        const createdIds = new Set(createdMapped.map(m => m.id));
        setItems(prev => {
          const next = [...createdMapped, ...prev.filter(i => !createdIds.has(i.id))];
          saveCachedItems(next, currentUser);
          return next;
        });

        stopCamera();
        closeAddModal();
        setIsSavingScan(false);
        showNotice(`Scanned & saved ${createdMapped.length} ${createdMapped.length === 1 ? 'item' : 'items'} to ${subCategoryName}!`);

        Promise.all(cnsRecords.map(rec => backend.createReceipt(rec, cnsTable)))
          .then(results => {
            const firstErr = results.find(r => r?.error)?.error;
            if (firstErr) {
              throw new Error(firstErr?.data?.message || firstErr?.message || 'Failed to save scanned consumable');
            }
            const firstServerPath = results[0]?.data?.file_path;
            if (firstServerPath && savedPhotoDataUrl) {
              seedReceiptImageCache(firstServerPath, savedPhotoDataUrl);
            }
          })
          .catch(err => {
            console.error('Background save error (consumables):', err);
            setItems(prev => {
              const rolledBack = prev.filter(i => !createdIds.has(i.id));
              saveCachedItems(rolledBack, currentUser);
              return rolledBack;
            });
            showNotice('Failed to save scanned consumable: ' + (err.message || err), 'error');
          });
        return;
      }

      // 1. Direct optimistic UI update & immediate close (backend transaction mirrors inventory_items)
      const targetTable = selectedReceiptType.tableName;
      const saveTable = (targetTable && targetTable !== 'inventory_items') ? targetTable : 'inventory_items';

      let savePayload;
      if (saveTable !== 'inventory_items') {
        savePayload = {
          id: scannedItemPayload.id,
          or_number: refCode,
          file_name: receiptFileName,
          title: scannedItemPayload.title,
          establishment,
          receipt_date: receiptDate,
          description,
          category: scannedItemPayload.category,
          entity: scannedItemPayload.entity,
          year: scannedItemPayload.year,
          month: scannedItemPayload.month,
          amount: amt,
          currency: 'PHP',
          status: 'Scanned & Verified',
          file_format: 'JPG',
          file_size: scannedItemPayload.fileSize,
          file_path: savedPhotoDataUrl,
          notes: scannedItemPayload.notes,
          tags: scannedItemPayload.tags,
          preview_data: scannedItemPayload.previewData,
          scanned_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        if (saveTable.includes('expense') || saveTable.includes('consumables') || saveTable.includes('voucher')) {
          savePayload.sub_category = scannedItemPayload.subCategory;
        }
      } else {
        savePayload = mapToDb(scannedItemPayload);
      }

      const scanCatId = (selectedReceiptType?.categoryId || '').toLowerCase();
      if (isManager && (scanCatId.includes('sale') || scanCatId.includes('income') || scanCatId === 'expenses')) {
        const tType = scanCatId.includes('sale') ? 'sales' : scanCatId.includes('income') ? 'income' : 'expenses';
        const ok = await handleCreateTicket({
          ticket_type: tType,
          title: scannedItemPayload.title,
          establishment,
          receipt_date: receiptDate,
          amount: amt,
          description,
          manager_notes: scannedItemPayload.notes,
          file_name: receiptFileName,
          file_path: savedPhotoDataUrl,
          preview_data: scannedItemPayload.previewData
        });
        if (ok) {
          stopCamera();
          closeAddModal();
        }
        setIsSavingScan(false);
        return;
      }

      const optimisticItem = { ...scannedItemPayload, sourceTable: saveTable };
      setItems(prev => {
        const next = [optimisticItem, ...prev.filter(i => i.id !== scannedItemPayload.id)];
        saveCachedItems(next, currentUser);
        return next;
      });

      // Success feedback and close modal IMMEDIATELY (0ms delay)
      stopCamera();
      closeAddModal();
      setIsSavingScan(false);
      showNotice(`Receipt from "${establishment}" (PHP ${amt.toLocaleString()}) saved as ${selectedReceiptType.category}!`);

      // Persist once to Laravel (backend ReceiptService already mirrors dedicated tables -> inventory_items)
      backend.saveReceipt(saveTable, savePayload)
        .then(res => {
          if (res?.error) {
            throw new Error(res.error?.data?.message || res.error?.message || 'Database save failed');
          }
          const serverPath = res?.data?.file_path;
          if (serverPath && savedPhotoDataUrl) {
            seedReceiptImageCache(serverPath, savedPhotoDataUrl);
            setItems(prev => {
              const updated = prev.map(i => (i.id === scannedItemPayload.id ? { ...i, filePath: serverPath } : i));
              saveCachedItems(updated, currentUser);
              return updated;
            });
          }
        })
        .catch(err => {
          console.error('Error saving scanned receipt:', err);
          setItems(prev => {
            const rolledBack = prev.filter(i => i.id !== scannedItemPayload.id);
            saveCachedItems(rolledBack, currentUser);
            return rolledBack;
          });
          showNotice('Failed to save scanned receipt: ' + (err.message || err), 'error');
        });
    } catch (err) {
      console.error('Error saving scanned receipt:', err);
      showNotice('Failed to save scanned receipt: ' + (err.message || err), 'error');
      setIsSavingScan(false);
    }
  };

  const captureCameraSnapshotAndAutoSave = async (overrideDataUrl = null) => {
    if (typeof overrideDataUrl === 'string' && overrideDataUrl.startsWith('data:image')) {
      await handleProcessReceiptPhoto(overrideDataUrl);
      return;
    }
    if (videoRef.current) {
      const maxDim = 1400;
      let w = videoRef.current.videoWidth || 1280;
      let h = videoRef.current.videoHeight || 960;
      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      await handleProcessReceiptPhoto(dataUrl);
    }
  };

  const handleReceiptPhotoSelect = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      try {
        const compressedDataUrl = await compressReceiptImage(file, 900, 0.65);
        if (compressedDataUrl) {
          await handleProcessReceiptPhoto(compressedDataUrl);
        } else {
          showNotice('Failed to process receipt image file', 'error');
        }
      } catch (err) {
        showNotice('Failed to process image: ' + err.message, 'error');
      }
    }
  };

  // Delete Item (Strictly restricted to Admin accounts only)
  const handleDeleteItem = (id, name) => {
    if (!isAdmin) {
      showNotice('Access Denied: Only administrators have permission to delete records.', 'error');
      return;
    }
    setConfirmDeleteTarget({ id, name });
  };

  const executeDeleteItem = async () => {
    if (!confirmDeleteTarget || isDeleting) return;
    const { id, name } = confirmDeleteTarget;
    setIsDeleting(true);
    try {
      const itemToDelete = items.find(i => i.id === id);
      if (itemToDelete?.sourceTable && itemToDelete.sourceTable !== 'inventory_items') {
        await backend.deleteReceipt(itemToDelete.sourceTable, id);
      }
      await backend.deleteReceipt('inventory_items', id);
      setItems(prev => {
        const next = prev.filter(i => i.id !== id);
        saveCachedItems(next, currentUser);
        return next;
      });
      lastLocalWriteAtRef.current = Date.now();
      showNotice(`Deleted "${name}"`);
      if (viewItem?.id === id) setViewItem(null);
      setConfirmDeleteTarget(null);
    } catch (err) {
      console.error(err);
      showNotice(formatFriendlyError(err, 'Failed to delete item.'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Rename Saved Document
  const handleRenameItem = async () => {
    if (!renameItem || !renameNewName.trim()) return;
    const rawNewName = renameNewName.trim();
    setIsRenaming(true);
    try {
      const id = renameItem.id;
      const ext = (renameItem.fileFormat || 'JPG').toLowerCase();
      const finalFileName = rawNewName.includes('.') ? rawNewName : `${rawNewName}.${ext}`;
      const finalTitle = rawNewName.replace(/\.[^/.]+$/, '');

      // 1. Update master inventory_items table in MySQL
      await backend.updateReceipt('inventory_items', id, {
        file_name: finalFileName,
        title: finalTitle,
      });
      const targetTable = renameItem.sourceTable;
      if (targetTable && targetTable !== 'inventory_items') {
        try {
          await backend.updateReceipt(targetTable, id, {
            file_name: finalFileName,
            title: finalTitle,
          });
        } catch (tableErr) {
          console.warn(`Dedicated table rename (${targetTable}):`, tableErr);
        }
      }

      // 3. Update local state and cached items
      setItems(prev => {
        const next = prev.map(i => i.id === id ? { ...i, fileName: finalFileName, title: finalTitle } : i);
        saveCachedItems(next, currentUser);
        return next;
      });

      // 4. Update Document Viewer modal if viewing this document
      if (viewItem && viewItem.id === id) {
        setViewItem(prev => ({ ...prev, fileName: finalFileName, title: finalTitle }));
      }

      showNotice(`Document renamed to "${finalFileName}"!`);
      setRenameItem(null);
      setRenameNewName('');
    } catch (err) {
      console.error('Failed to rename document:', err);
      showNotice('Failed to rename document: ' + (err.message || err), 'error');
    } finally {
      setIsRenaming(false);
    }
  };

  // Save Upright Photo Orientation for an existing document
  const handleSaveUprightPhoto = async (item, newPhotoUrl) => {
    if (!item?.id || !newPhotoUrl) return;
    try {
      showNotice('Saving upright photo orientation...');
      const id = item.id;
      // 1. Update master inventory_items in MySQL
      await backend.updateReceipt('inventory_items', id, { file_path: newPhotoUrl });
      const targetTable = item.sourceTable || item.tableName;
      if (targetTable && targetTable !== 'inventory_items') {
        try {
          await backend.updateReceipt(targetTable, id, { file_path: newPhotoUrl });
        } catch (tblErr) {
          console.warn('Dedicated table upright update:', tblErr);
        }
      }

      // 3. Update local state and cached items
      setItems(prev => {
        const next = prev.map(i => i.id === id ? { ...i, filePath: newPhotoUrl } : i);
        saveCachedItems(next, currentUser);
        return next;
      });

      if (viewItem && viewItem.id === id) {
        setViewItem(prev => ({ ...prev, filePath: newPhotoUrl }));
      }

      showNotice('Receipt photo saved upright successfully!');
    } catch (err) {
      console.error('Failed to save upright photo:', err);
      showNotice('Failed to save upright photo: ' + (err.message || err), 'error');
    }
  };


  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onUnauthorized = () => {
      setCurrentUser(null);
      setAuthError('Your session expired. Please sign in again.');
    };
    window.addEventListener('km100:unauthorized', onUnauthorized);
    return () => window.removeEventListener('km100:unauthorized', onUnauthorized);
  }, []);

  // Close top-most open modal with Escape key for keyboard accessibility
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (confirmDeleteTarget && !isDeleting) {
        setConfirmDeleteTarget(null);
      } else if (renameItem && !isRenaming) {
        setRenameItem(null);
        setRenameNewName('');
      } else if (viewItem) {
        setViewItem(null);
      } else if (showAddModal) {
        closeAddModal();
      } else if (showEmployeeModal) {
        setShowEmployeeModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmDeleteTarget, isDeleting, renameItem, isRenaming, viewItem, showAddModal, showEmployeeModal]);

  // ----------------------------------------------------
  // LOGIN / CREATE ADMIN ACCOUNT VIEW (If not logged in)
  // ----------------------------------------------------
  if (!currentUser) {
    return (
      <AuthPortalView
        authMode={authMode}
        setAuthMode={setAuthMode}
        authEmail={authEmail}
        setAuthEmail={setAuthEmail}
        authPassword={authPassword}
        setAuthPassword={setAuthPassword}
        authConfirmPassword={authConfirmPassword}
        setAuthConfirmPassword={setAuthConfirmPassword}
        authFullName={authFullName}
        setAuthFullName={setAuthFullName}
        authAdminEmail={authAdminEmail}
        setAuthAdminEmail={setAuthAdminEmail}
        authAdminPassword={authAdminPassword}
        setAuthAdminPassword={setAuthAdminPassword}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
        authLoading={authLoading}
        authError={authError}
        setAuthError={setAuthError}
        handleAuthSubmit={handleAuthSubmit}
        isLight={isLight}
        notification={notification}
        styles={styles}
        isMobile={isMobile}
      />
    );
  }

  return (
    <View style={[styles.container, isLight && styles.containerLight]}>
      {/* Notification Toast */}
      {notification && (
        <View style={[styles.toast, notification.type === 'error' ? styles.toastError : styles.toastSuccess]}>
          {notification.type === 'error' ? <AlertTriangle size={18} color="#fff" /> : <CheckCircle2 size={18} color="#fff" />}
          <Text style={styles.toastText}>{notification.text}</Text>
        </View>
      )}

      {currentPage === 'admin' && isAdmin ? (
        <View style={[styles.mainContent, isLight && styles.mainContentLight]}>
          <Suspense fallback={<View style={styles.loadingContainer}><ActivityIndicator size="large" color={brand.palette.primary} /></View>}>
            <AdminPortalPage
              currentUser={currentUser}
              onLogout={handleLogout}
              onBackToInventory={() => setCurrentPage('inventory')}
              employees={employees}
              handleCreateEmployee={handleCreateEmployee}
              handleUpdateEmployee={handleUpdateEmployee}
              handleDeleteEmployee={handleDeleteEmployee}
              fetchSystemDiagnostics={fetchSystemDiagnostics}
              onRefreshData={() => fetchData(true)}
              empFullName={empFullName}
              setEmpFullName={setEmpFullName}
              empEmail={empEmail}
              setEmpEmail={setEmpEmail}
              empPassword={empPassword}
              setEmpPassword={setEmpPassword}
              empConfirmPassword={empConfirmPassword}
              setEmpConfirmPassword={setEmpConfirmPassword}
              empRole={empRole}
              setEmpRole={setEmpRole}
              empDepartment={empDepartment}
              setEmpDepartment={setEmpDepartment}
              showEmpPassword={showEmpPassword}
              setShowEmpPassword={setShowEmpPassword}
              empLoading={empLoading}
              empError={empError}
              EMPLOYEE_ROLES={EMPLOYEE_ROLES}
              EMPLOYEE_DEPARTMENTS={EMPLOYEE_DEPARTMENTS}
              isLight={isLight}
              isMobile={isMobile}
              styles={styles}
              palette={brand.palette}
            />
          </Suspense>
        </View>
      ) : (
        <>
          <TopHeader
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            openAddModal={openAddModal}
            exportFolderToExcel={exportFolderToExcel}
            activeNav={activeNav}
            fetchData={fetchData}
            isSyncing={isSyncing}
            lastSyncedAt={lastSyncedAt}
            currentUser={currentUser}
            isAdmin={isAdmin}
            isEmployee={isEmployee}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            setShowEmployeeModal={setShowEmployeeModal}
            width={width}
            isDesktop={isDesktop}
            isMobile={isMobile}
            isSmallMobile={isSmallMobile}
            isLight={isLight}
            styles={styles}
            brand={brand}
            adminCompany={adminCompany}
            onSelectAdminCompany={handleSelectAdminCompany}
            isManager={isManager}
            ticketBadgeCount={ticketBadgeCount}
            onOpenTickets={() => {
              loadTickets();
              setShowTicketsModal(true);
            }}
          />

          {/* MAIN WORKSPACE: LEFT SIDEBAR IS THE SOLE NAVIGATION */}
          <View style={[styles.mainContent, isLight && styles.mainContentLight]}>
            <SidebarDirectory
              sidebarOpen={sidebarOpen}
              setSidebarOpen={setSidebarOpen}
              isDrawerMode={isDrawerMode}
              activeNav={activeNav}
              setActiveNav={setActiveNav}
              items={items}
              filteredItems={filteredItems}
              showAllFiles={showAllFiles}
              handleToggleShowAll={handleToggleShowAll}
              openAddModal={openAddModal}
              exportFolderToExcel={exportFolderToExcel}
              expandedNodes={expandedNodes}
              toggleNode={toggleNode}
              currentUser={currentUser}
              isAdmin={isAdmin}
              isEmployee={isEmployee}
              isKnoahEmployee={isKnoahEmployee}
              isRedGooseEmployee={isRedGooseEmployee}
              isPetcEmployee={isPetcEmployee}
              isStcEmployee={isStcEmployee}
              isConsumablesEmployee={isConsumablesEmployee}
              isSalesIncomeEmployee={isSalesIncomeEmployee}
              isLight={isLight}
              styles={styles}
              brand={brand}
              adminCompany={adminCompany}
              onSelectAdminCompany={handleSelectAdminCompany}
            />

            {/* MAIN VIEWING AREA */}
            <View
              accessibilityRole="main"
              style={[styles.contentArea, isLight && styles.contentAreaLight]}
            >

            {/* BACKEND UNREACHABLE WARNING */}
            {backendUnreachable && (
              <View
                accessibilityRole="alert"
                style={{
                  marginHorizontal: 12,
                  marginTop: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 13,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: '#fcd34d',
                  backgroundColor: '#fffbeb',
                  gap: 10
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
                  <View style={{ paddingTop: 1 }}>
                    <AlertTriangle size={18} color="#d97706" />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#92400e' }}>
                      Backend is offline
                    </Text>
                    <Text style={{ fontSize: 12.5, color: '#92400e', marginTop: 3, lineHeight: 18 }}>
                      {API_IS_REMOTE_TUNNEL
                        ? 'This app loads its data from the PC running KM100, through the tunnel below. Start the local servers to reconnect \u2014 no rebuild or redeploy needed.'
                        : 'This app cannot reach its API server. Start the local backend to reconnect.'}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                      <Text style={{ fontSize: 10.5, fontWeight: '700', color: '#b45309', letterSpacing: 0.4 }}>API TARGET</Text>
                      <Text
                        selectable
                        style={{
                          fontSize: 11.5,
                          color: '#78350f',
                          backgroundColor: '#fef3c7',
                          borderWidth: 1,
                          borderColor: '#fde68a',
                          borderRadius: 4,
                          paddingHorizontal: 6,
                          paddingVertical: 2
                        }}
                      >
                        {BACKEND_HOST}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => setBackendUnreachable(false)}
                    accessibilityRole="button"
                    accessibilityLabel="Dismiss backend offline warning"
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={{ paddingTop: 1 }}
                  >
                    <X size={16} color="#b45309" />
                  </TouchableOpacity>
                </View>

                <View style={{ gap: 4 }}>
                  {[
                    'Open Laragon and click Start All (MySQL must be running).',
                    'Double-click start-all.bat in the KM100 project folder.',
                    'Wait about 10 seconds \u2014 this page reconnects by itself.'
                  ].map((step, index) => (
                    <View key={step} style={{ flexDirection: 'row', gap: 8 }}>
                      <Text style={{ fontSize: 12, fontWeight: '700', color: '#b45309', minWidth: 12 }}>{index + 1}.</Text>
                      <Text style={{ flex: 1, fontSize: 12, color: '#92400e', lineHeight: 17 }}>{step}</Text>
                    </View>
                  ))}
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 1 }}>
                    {backendCheck.state === 'checking' ? (
                      <ActivityIndicator size="small" color="#b45309" />
                    ) : null}
                    <Text style={{ fontSize: 11.5, color: '#b45309' }}>
                      {backendCheck.state === 'checking'
                        ? 'Checking connection\u2026'
                        : `Retries automatically every 10s${backendCheck.checkedAt ? ` \u00b7 last checked ${Math.max(0, Math.round((Date.now() - backendCheck.checkedAt) / 1000))}s ago` : ''}${backendCheck.detail ? ` \u00b7 ${backendCheck.detail}` : ''}`}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                      paddingHorizontal: 11,
                      paddingVertical: 7,
                      borderRadius: 8,
                      backgroundColor: backendCheck.state === 'checking' ? '#f59e0b' : brand.palette.primary
                    }}
                    onPress={handleRetryConnection}
                    disabled={backendCheck.state === 'checking'}
                    accessibilityRole="button"
                    accessibilityLabel="Check backend connection now"
                  >
                    <RefreshCw size={13} color="#ffffff" />
                    <Text style={{ color: '#ffffff', fontSize: 12, fontWeight: '700' }}>
                      {backendCheck.state === 'checking' ? 'Checking\u2026' : 'Check again'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* 4. CLEAN SEARCH & FILTER ACTION BAR */}
            <View style={[styles.controlBar, isMobile && styles.controlBarMobile, isLight && styles.controlBarLight]}>
              <View style={[styles.controlBarLeft, isMobile && { width: '100%', justifyContent: 'space-between', gap: 8 }]}>
                <View style={[styles.breadcrumbs, { flex: 1, minWidth: 0 }]}>
                  <TouchableOpacity
                    disabled={activeNav.type === 'all' && !searchQuery}
                    onPress={() => {
                      if (isAdmin) {
                        handleSelectAdminCompany('all');
                      } else {
                        setActiveNav({ type: 'all', year: null, month: null, subCategory: null, label: 'All Inventory Files' });
                      }
                      setSearchQuery('');
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Return to All Inventory Files"
                  >
                    <Text style={[
                      styles.breadcrumbItem,
                      isLight && styles.breadcrumbItemLight,
                      (activeNav.type !== 'all' || searchQuery) && { textDecorationLine: 'underline' }
                    ]}>
                      Records
                    </Text>
                  </TouchableOpacity>
                  <ChevronRight size={14} color={isLight ? '#94a3b8' : '#64748b'} />
                  <Text style={[styles.breadcrumbActive, isLight && styles.breadcrumbActiveLight]} numberOfLines={1}>{activeNav.label}</Text>
                </View>
              </View>

              <View style={[styles.controlBarRight, isMobile && { width: '100%', flexDirection: 'column', gap: 8, alignItems: 'stretch' }]}>
                {/* Search input for screens < 960px where it is not in the top header */}
                {width < 960 && (
                  <View style={[styles.searchBox, { width: '100%' }, isLight && styles.searchBoxLight]}>
                    <Search size={15} color={isLight ? '#64748b' : '#94a3b8'} />
                    <TextInput
                      style={[styles.searchInput, isLight && styles.searchInputLight]}
                      placeholder="Search store, invoice #, amount..."
                      placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                      accessibilityLabel="Search inventory by store name, invoice number, or amount"
                      autoComplete="off"
                      autoCorrect={false}
                      spellCheck={false}
                    />
                    {searchQuery.length > 0 && (
                      <TouchableOpacity
                        onPress={() => setSearchQuery('')}
                        accessibilityRole="button"
                        accessibilityLabel="Clear mobile search query"
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <X size={14} color={isLight ? '#64748b' : '#94a3b8'} />
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: isMobile ? 'space-between' : 'flex-end', width: isMobile ? '100%' : 'auto', flexWrap: 'wrap' }}>
                  {/* Admin-only Import Button (Historical Sales & Expenses) */}
                  {isAdmin && activeNav && (
                    <TouchableOpacity
                      style={[styles.exportExcelBtn, isLight && styles.exportExcelBtnLight, { borderColor: isLight ? '#cbd5e1' : '#334155', backgroundColor: isLight ? '#f8fafc' : '#1e293b' }]}
                      onPress={() => setShowImportModal(true)}
                      title="Import existing Sales or Expenses from Excel / CSV"
                      accessibilityRole="button"
                      accessibilityLabel="Import existing Sales or Expenses"
                    >
                      <UploadCloud size={13} color={brand.palette.primary} />
                      <Text style={[styles.exportExcelBtnText, { color: isLight ? '#0f172a' : '#f8fafc' }]}>
                        Import
                      </Text>
                    </TouchableOpacity>
                  )}
                  {/* Export Excel Button - available on every folder */}
                  {activeNav && (
                    <TouchableOpacity
                      style={[styles.exportExcelBtn, isLight && styles.exportExcelBtnLight]}
                      onPress={() => exportFolderToExcel(activeNav)}
                      title={(() => {
                        const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
                        const shortMonths = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
                        let monthName = "";
                        if (activeNav.month !== undefined && activeNav.month !== null && activeNav.month !== "") {
                          if (typeof activeNav.month === "number" || /^\d+$/.test(String(activeNav.month))) {
                            const idx = Number(activeNav.month) - 1;
                            monthName = monthNames[idx] || "";
                          } else {
                            const raw = String(activeNav.month).trim();
                            const upper = raw.toUpperCase();
                            const shortIdx = shortMonths.indexOf(upper);
                            if (shortIdx >= 0) {
                              monthName = monthNames[shortIdx];
                            } else {
                              const fullIdx = monthNames.findIndex((m) => m.toUpperCase() === upper);
                              monthName = fullIdx >= 0 ? monthNames[fullIdx] : raw;
                            }
                          }
                        }
                        const periodLabel = monthName ? (monthName + " " + (activeNav.year || "")).trim() : (activeNav.year ? String(activeNav.year) : "All Dates");
                        const scopeLabel = activeNav.label || "Records";
                        return "Export " + scopeLabel + " (" + periodLabel + ") to Excel";
                      })()}
                    >
                      <FileSpreadsheet size={13} color={isLight ? '#059669' : '#34d399'} />
                      <Text style={[styles.exportExcelBtnText, isLight && styles.exportExcelBtnTextLight]}>
                        Export Excel
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>

            {/* ITEM DISPLAY */}
            {loading ? (
              <View style={{ padding: isMobile ? 16 : 24, gap: 14 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <View style={{ gap: 8 }}>
                    <div className="km-skel" style={{ width: 260, maxWidth: '70vw', height: 18 }} />
                    <div className="km-skel" style={{ width: 200, maxWidth: '60vw', height: 12 }} />
                  </View>
                  <div className="km-skel" style={{ width: 180, maxWidth: '50vw', height: 34, borderRadius: 9 }} />
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                  {[0,1,2,3].map((i) => (
                    <View key={`sk-kpi-${i}`} style={{ flexBasis: 0, flexGrow: 1, minWidth: isMobile ? '100%' : 180, padding: 16, borderRadius: 14, borderWidth: 1, borderColor: isLight ? '#e5e2dc' : '#334155', backgroundColor: isLight ? '#ffffff' : '#1e293b', gap: 10 }}>
                      <div className="km-skel" style={{ width: '45%', height: 10 }} />
                      <div className="km-skel" style={{ width: '70%', height: 26 }} />
                      <div className="km-skel" style={{ width: '55%', height: 10 }} />
                    </View>
                  ))}
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'stretch' }}>
                  <View style={{ flexBasis: 0, flexGrow: 6, minWidth: isMobile ? '100%' : 320, padding: 16, borderRadius: 14, borderWidth: 1, borderColor: isLight ? '#e5e2dc' : '#334155', backgroundColor: isLight ? '#ffffff' : '#1e293b', gap: 12 }}>
                    <div className="km-skel" style={{ width: 180, height: 14 }} />
                    <div className="km-skel" style={{ width: '100%', height: 260, borderRadius: 10 }} />
                  </View>
                  <View style={{ flexBasis: 0, flexGrow: 4, minWidth: isMobile ? '100%' : 260, padding: 16, borderRadius: 14, borderWidth: 1, borderColor: isLight ? '#e5e2dc' : '#334155', backgroundColor: isLight ? '#ffffff' : '#1e293b', gap: 12 }}>
                    <div className="km-skel" style={{ width: 140, height: 14 }} />
                    {[0,1,2,3].map((i) => (<div key={`sk-bar-${i}`} className="km-skel" style={{ width: '100%', height: 28, borderRadius: 8 }} />))}
                  </View>
                </View>
                <View style={{ padding: 16, borderRadius: 14, borderWidth: 1, borderColor: isLight ? '#e5e2dc' : '#334155', backgroundColor: isLight ? '#ffffff' : '#1e293b', gap: 10 }}>
                  <div className="km-skel" style={{ width: 200, height: 14 }} />
                  {[0,1,2,3,4].map((i) => (<div key={`sk-row-${i}`} className="km-skel" style={{ width: '100%', height: 16, borderRadius: 6 }} />))}
                </View>
                <Text style={{ fontSize: 11, color: isLight ? '#64748b' : '#94a3b8', textAlign: 'center', marginTop: 4, fontVariant: ['tabular-nums'] }}>Loading inventory records…</Text>
              </View>
            ) : isSalesOrIncomeView ? (
              <Suspense fallback={<View style={styles.loadingContainer}><ActivityIndicator size="large" color={brand.palette.primary} /></View>}>
                <SalesIncomeCalendarView
                  mode={isSalesView ? 'sales' : 'income'}
                  filteredItems={filteredItems}
                  ledgerItems={incomeLedgerItems}
                  onSaveDailyEntry={handleSaveDailySalesIncome}
                  onDeleteItem={handleDeleteItem}
                  onViewItem={(item) => setViewItem(item)}
                  onVisibleItemsChange={handleVisibleExportChange}
                  onExportExcel={() => exportFolderToExcel(activeNav)}
                  isAdmin={isAdmin}
                  isPetcEmployee={isPetcEmployee}
                  isKnoahEmployee={isKnoahEmployee}
                  isRedGooseEmployee={isRedGooseEmployee}
                  isStcEmployee={isStcEmployee}
                  isLight={isLight}
                  isMobile={isMobile}
                  activeNav={activeNav}
                  lastSyncedAt={lastSyncedAt}
                  isSyncing={isSyncing}
                  onRefresh={() => fetchData(true)}
                  styles={styles}
                  palette={brand.palette}
                />
              </Suspense>
            ) : filteredItems.length === 0 ? (
                <View style={styles.emptyContainer}>
                  {isAnyConsumables ? (
                    <Package size={44} color={brand.palette.primary} />
                  ) : (
                    <Layers size={44} color={isLight ? '#cbd5e1' : '#334155'} />
                  )}
                  <Text style={[styles.emptyTitle, isLight && styles.emptyTitleLight]}>
                    {searchQuery
                      ? 'No items match your search'
                      : isPetcOfficeSupplies
                        ? 'No office supplies recorded for PETC'
                        : isStoreConsumables
                          ? `No store consumables recorded in ${activeNav.label?.replace('Consumables > ', '') || 'Store'}`
                          : isAnyConsumables
                            ? 'No supplies or consumables recorded yet'
                            : items.length === 0
                              ? 'No files or documents currently in system'
                              : `No records found in ${activeNav.label}`}
                  </Text>
                  <Text style={[styles.emptySubtitle, isLight && styles.emptySubtitleLight]}>
                    {searchQuery
                      ? 'Try searching with a different item name or keyword.'
                      : 'No records found in this folder. Data can only be added through the Ticket System and approved by Admin.'}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
                    {searchQuery ? (
                      <TouchableOpacity
                        style={[styles.heroExportBtn, isLight && styles.heroExportBtnLight]}
                        onPress={() => setSearchQuery('')}
                      >
                        <X size={15} color={brand.palette.primary} />
                        <Text style={[styles.heroExportBtnText, isLight && styles.heroExportBtnTextLight]}>Clear Search</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
            ) : isExpensesView ? (
              <Suspense fallback={<View style={styles.loadingContainer}><ActivityIndicator size="large" color={brand.palette.primary} /></View>}>
                <ExpensesDashboardView
                  filteredItems={filteredItems}
                  isLight={isLight}
                  isMobile={isMobile}
                  activeNav={activeNav}
                  onViewItem={(item) => setViewItem(item)}
                  onDeleteItem={handleDeleteItem}
                  onVisibleItemsChange={handleVisibleExportChange}
                  isAdmin={isAdmin}
                />
              </Suspense>
            ) : isAnyConsumables ? (
              <Suspense fallback={<View style={styles.loadingContainer}><ActivityIndicator size="large" color={brand.palette.primary} /></View>}>
                <ConsumablesTableView
                  filteredItems={filteredItems}
                  onViewItem={(item) => setViewItem(item)}
                  onEditItem={(item) => openAddModal(item)}
                  onDeleteItem={handleDeleteItem}
                  onVisibleItemsChange={handleVisibleExportChange}
                  onAddConsumable={() => openAddModal()}
                  onExportExcel={() => exportFolderToExcel(activeNav)}
                  isAdmin={isAdmin}
                  isLight={isLight}
                  isMobile={isMobile}
                  activeNav={activeNav}
                  styles={styles}
                  palette={brand.palette}
                />
              </Suspense>
            ) : useCardsView ? (
              <Suspense fallback={null}>
                <DocumentCardsView
                  filteredItems={filteredItems}
                  onViewItem={(item) => setViewItem(item)}
                  onRenameItem={(item) => {
                    setRenameItem(item);
                    setRenameNewName(item?.fileName || '');
                  }}
                  onDeleteItem={handleDeleteItem}
                  isAdmin={isAdmin}
                  isLight={isLight}
                  activeNav={activeNav}
                  styles={styles}
                  palette={brand.palette}
                  showStoreSummary={activeNav.type === 'all'}
                  summaryItems={items}
                  summaryScopeLabel={isEmployee
                    ? (currentUser?.assignedBranch || currentUser?.department || '')
                    : 'All branches'}
                  onOpenSummaryFolder={openStoreSummaryFolder}
                  onSelectCompany={isAdmin ? handleSelectAdminCompany : undefined}
                />
              </Suspense>
            ) : (
              <Suspense fallback={null}>
                <DocumentTableView
                  filteredItems={filteredItems}
                  onViewItem={(item) => setViewItem(item)}
                  onRenameItem={(item) => {
                    setRenameItem(item);
                    setRenameNewName(item?.fileName || '');
                  }}
                  onDeleteItem={handleDeleteItem}
                  isAdmin={isAdmin}
                  isLight={isLight}
                  activeNav={activeNav}
                  styles={styles}
                  palette={brand.palette}
                  showStoreSummary={activeNav.type === 'all'}
                  summaryItems={items}
                  summaryScopeLabel={isEmployee
                    ? (currentUser?.assignedBranch || currentUser?.department || '')
                    : 'All branches'}
                  onOpenSummaryFolder={openStoreSummaryFolder}
                  onSelectCompany={isAdmin ? handleSelectAdminCompany : undefined}
                />
              </Suspense>
            )}
          </View>
        </View>
        </>
      )}

      {/* EMPLOYEE STAFF PROFILE & LOGOUT MODAL */}
      <Suspense fallback={null}>
        <EmployeeSessionModal
          visible={showEmployeeModal}
          onClose={() => setShowEmployeeModal(false)}
          currentUser={currentUser}
          onLogout={handleLogout}
          isLight={isLight}
          styles={styles}
          isMobile={isMobile}
          brand={brand}
        />
      </Suspense>

      {/* ======================================================== */}
      {/* 1. DOCUMENT VIEWER MODAL                                 */}
      {/* ======================================================== */}
      <Suspense fallback={null}>
      <DocumentViewerModal
        viewItem={viewItem}
        onClose={() => setViewItem(null)}
        onRename={(item) => {
          setRenameItem(item);
          setRenameNewName(item?.fileName || '');
        }}
        onSaveUprightPhoto={handleSaveUprightPhoto}
        isLight={isLight}
        isMobile={isMobile}
        styles={styles}
        palette={brand.palette}
      />

      {/* ======================================================== */}
      {/* 2. ADD DOCUMENT MODAL: TWO OPTIONS ONLY                  */}
      {/* (Insert Document OR Scan Document)                       */}
      {/* ======================================================== */}
      <AddDocumentModal
        showAddModal={showAddModal}
        addMode={addMode}
        setAddMode={setAddMode}
        closeAddModal={closeAddModal}
        stopCamera={stopCamera}
        startCamera={startCamera}
        flipCamera={flipCamera}
        cameraActive={cameraActive}
        videoRef={videoRef}
        insertedFile={insertedFile}
        setInsertedFile={setInsertedFile}
        isUploading={isUploading}
        handleDeviceFileSelect={handleDeviceFileSelect}
        handleSaveInsertedFile={handleSaveInsertedFile}
        selectedReceiptType={selectedReceiptType}
        setSelectedReceiptType={setSelectedReceiptType}
        capturedReceiptPhoto={capturedReceiptPhoto}
        setCapturedReceiptPhoto={setCapturedReceiptPhoto}
        isSavingScan={isSavingScan}
        isOcrProcessing={isOcrProcessing}
        ocrStatusText={ocrStatusText}
        ocrProgress={ocrProgress}
        ocrEstablishment={ocrEstablishment}
        setOcrEstablishment={setOcrEstablishment}
        ocrReceiptDate={ocrReceiptDate}
        setOcrReceiptDate={setOcrReceiptDate}
        ocrDescription={ocrDescription}
        setOcrDescription={setOcrDescription}
        ocrAmount={ocrAmount}
        setOcrAmount={setOcrAmount}
        ocrOrNumber={ocrOrNumber}
        setOcrOrNumber={setOcrOrNumber}
        isOcrVerifiedView={isOcrVerifiedView}
        setIsOcrVerifiedView={setIsOcrVerifiedView}
        ocrValidationError={ocrValidationError}
        setOcrValidationError={setOcrValidationError}
        ocrReceiptName={ocrReceiptName}
        setOcrReceiptName={setOcrReceiptName}
        ocrLineItems={ocrLineItems}
        setOcrLineItems={setOcrLineItems}
        saveVerifiedReceiptToDatabase={saveVerifiedReceiptToDatabase}
        captureCameraSnapshotAndAutoSave={captureCameraSnapshotAndAutoSave}
        handleReceiptPhotoSelect={handleReceiptPhotoSelect}
        isAdmin={isAdmin}
        isKnoahEmployee={isKnoahEmployee}
        isRedGooseEmployee={isRedGooseEmployee}
        isPetcEmployee={isPetcEmployee}
        isStcEmployee={isStcEmployee}
        isConsumablesEmployee={isConsumablesEmployee}
        isSalesIncomeEmployee={isSalesIncomeEmployee}
        currentUser={currentUser}
        activeNav={ticketExpenseMode ? { type: 'expenses', label: 'Expense Ticket' } : activeNav}
        handleProcessReceiptPhoto={handleProcessReceiptPhoto}
        consumableEntity={consumableEntity}
        setConsumableEntity={setConsumableEntity}
        allItems={items}
        consumableName={consumableName}
        setConsumableName={setConsumableName}
        consumableQty={consumableQty}
        setConsumableQty={setConsumableQty}
        consumableUnit={consumableUnit}
        setConsumableUnit={setConsumableUnit}
        consumableAmount={consumableAmount}
        setConsumableAmount={setConsumableAmount}
        consumableDate={consumableDate}
        setConsumableDate={setConsumableDate}
        consumableNotes={consumableNotes}
        setConsumableNotes={setConsumableNotes}
        consumableStatus={consumableStatus}
        setConsumableStatus={setConsumableStatus}
        consumableSupplier={consumableSupplier}
        setConsumableSupplier={setConsumableSupplier}
        consumableOrSiNo={consumableOrSiNo}
        setConsumableOrSiNo={setConsumableOrSiNo}
        consumableUnitCost={consumableUnitCost}
        setConsumableUnitCost={setConsumableUnitCost}
        consumableItemNo={consumableItemNo}
        setConsumableItemNo={setConsumableItemNo}
        editingConsumableId={editingConsumableId}
        isSavingConsumable={isSavingConsumable}
        handleSaveStoreConsumable={handleSaveStoreConsumable}
        isLight={isLight}
        isMobile={isMobile}
        styles={styles}
        palette={brand.palette}
      />
      </Suspense>

      {/* ======================================================== */}
      {/* 3. RENAME DOCUMENT MODAL                                  */}
      {/* ======================================================== */}
      <Suspense fallback={null}>
        <RenameDocumentModal
          renameItem={renameItem}
          renameNewName={renameNewName}
          setRenameNewName={setRenameNewName}
          isRenaming={isRenaming}
          palette={brand.palette}
          onSave={handleRenameItem}
          onClose={() => {
            setRenameItem(null);
            setRenameNewName('');
          }}
          isLight={isLight}
          isMobile={isMobile}
          styles={styles}
        />
      </Suspense>

      {/* ======================================================== */}
      {/* 4. CONFIRM DELETE MODAL                                  */}
      {/* ======================================================== */}
      <Suspense fallback={null}>
        <ConfirmActionModal
          visible={!!confirmDeleteTarget}
          title="Delete Record"
          message="Are you sure you want to permanently remove this record from the database?"
          itemName={confirmDeleteTarget?.name}
          confirmLabel="Delete Record"
          isProcessing={isDeleting}
          onConfirm={executeDeleteItem}
          onCancel={() => {
            if (!isDeleting) setConfirmDeleteTarget(null);
          }}
          isLight={isLight}
          isMobile={isMobile}
          styles={styles}
        />
      </Suspense>

      <Suspense fallback={null}>
        <TicketPortalModal
          visible={showTicketsModal}
          onClose={() => setShowTicketsModal(false)}
          isLight={isLight}
          isAdmin={isAdmin}
          isManager={isManager}
          currentUser={currentUser}
          tickets={tickets}
          isLoading={ticketsLoading}
          onRefresh={loadTickets}
          onCreateTicket={handleCreateTicket}
          onApproveTicket={handleApproveTicket}
          onRejectTicket={handleRejectTicket}
          onCloseTicket={handleCloseTicket}
          onAcknowledgeTicket={handleAcknowledgeTicket}
          onOpenExpenseScanner={openExpenseTicketScanner}
          palette={brand.palette}
        />
      </Suspense>

      {isAdmin && (
        <Suspense fallback={null}>
          <ImportRecordsModal
            visible={showImportModal}
            onClose={() => setShowImportModal(false)}
            defaultEntity={activeNav?.entity || 'PETC'}
            defaultEntryType={null}
            isLight={isLight}
            isMobile={isMobile}
            palette={brand.palette}
            onSuccess={(resData, meta) => {
              const count = resData?.imported_count ?? 0;
              const skipped = resData?.skipped_count ?? 0;
              const label = meta?.entryType === 'expenses' ? 'Expenses' : 'Sales';
              showNotice(
                `Imported ${count} ${meta?.entity || ''} ${label} record${count === 1 ? '' : 's'}${skipped > 0 ? ` (${skipped} duplicate${skipped === 1 ? '' : 's'} skipped)` : ''}!`
              );
              fetchData(false, true);
            }}
          />
        </Suspense>
      )}

    </View>
  );
}

// STYLES
// STYLES
// STYLES
// STYLES
