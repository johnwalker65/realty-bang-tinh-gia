import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityLogEntry,
  ApartmentUnit,
  ConsultantProfile,
  DiscountItem,
  GiftItem,
  ProjectConfig,
  SaleUser,
  UNIT_STATUS_META,
  UnitStatus,
} from './types';
import {
  DEFAULT_CONSULTANT,
  INITIAL_PROJECTS,
  INITIAL_UNITS,
} from './data/sampleData';
import { normalizeWinCityUnitFloorPlan } from './utils/winCityFloorMap';
import { normalizeCollection688Unit } from './utils/collection688FloorMap';
import {
  canNativeShareFile,
  isMobileDevice,
  RenderedPhotoResult,
  renderSheetToPhotoFile,
} from './utils/exportPhoto';
import {
  calculatePricing,
  formatVND,
  resolveDiscountDisplayName,
  resolveDiscountValue,
} from './utils/calculator';
import {
  deleteRemoteUnitState,
  fetchAllRemoteUnitStates,
  fetchRecentActivityLogs,
  getSupabaseClient,
  insertRemoteActivityLog,
  pushBulkUnitsToRemote,
  RemoteUnitStateRow,
  subscribeRealtimeSync,
  upsertRemoteUnitState,
} from './lib/supabaseSync';
import { PricingSheet } from './components/PricingSheet';
import { InventoryManager } from './components/InventoryManager';
import { ProjectManager } from './components/ProjectManager';
import { FloorPlanPinEditor } from './components/FloorPlanPinEditor';
import { SaleGateModal } from './components/SaleGateModal';
import { formatTimeVN, SyncAndLogModal } from './components/SyncAndLogModal';
import { brandVars, getProjectTheme } from './data/themes';
import { FESTIVE_PREFIX } from './data/collection688Festive';
import { AdminLoginModal } from './components/AdminLoginModal';
import { signOutAdmin, useAdmin } from './lib/adminAuth';
import { PhotoSaveModal } from './components/PhotoSaveModal';
import {
  Building2,
  Cloud,
  CloudOff,
  Crosshair,
  Download,
  FileSpreadsheet,
  FileText,
  History,
  Lock,
  LockOpen,
  Image as ImageIcon,
  RotateCcw,
  Save,
  Search,
  Settings,
  Upload,
  User,
  UserCheck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

const STORAGE_KEY = 'bds_bang_tinh_gia_v9';
// Tắt một lần ưu đãi Win City "Cọc 50tr 05–06/12" (đã quá ngày) trên dữ liệu đã lưu
const WINCITY_OFF_ONCE_KEY = 'bds_wincity_coc_0612_off_v1';
// Bổ sung một lần quà miễn phí quản lý (TB 02) vào dữ liệu đã lưu
const GIFT_ONCE_KEY = 'bds_tc688_gift_mgmt_v1';
// Tắt một lần các ưu đãi 688 chưa xác nhận còn hiệu lực trên dữ liệu đã lưu (sau đó người dùng tự bật lại được)
const OFF_ONCE_KEY = 'bds_tc688_discounts_off_v1';
const OFF_ONCE_IDS = ['tc688-disc-lucky', 'tc688-disc-bk3', 'tc688-disc-happy', 'tc688-disc-24h-1'];
const SALE_USER_KEY = 'bds_sale_user_v1';
const LOCAL_LOGS_KEY = 'bds_activity_logs_v1';

type ActiveTab = 'quote' | 'inventory' | 'projects';
type CustomerType = 'vn' | 'foreign';

interface SavedState {
  projects: ProjectConfig[];
  units: ApartmentUnit[];
  consultant: ConsultantProfile;
}

function normalizeUnitAllProjects(u: ApartmentUnit): ApartmentUnit {
  return normalizeCollection688Unit(normalizeWinCityUnitFloorPlan(u));
}

function loadSavedState(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        projects: INITIAL_PROJECTS,
        units: INITIAL_UNITS,
        consultant: DEFAULT_CONSULTANT,
      };
    }
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    const loadedProjects =
      Array.isArray(parsed.projects) && parsed.projects.length > 0
        ? [...parsed.projects]
        : [...INITIAL_PROJECTS];
    const loadedUnits = Array.isArray(parsed.units)
      ? parsed.units.map((u) => normalizeUnitAllProjects(u))
      : [...INITIAL_UNITS];

    // Đảm bảo dự án hệ thống mới (VD: The Collection 688) luôn có mặt
    for (const sysProj of INITIAL_PROJECTS) {
      const index = loadedProjects.findIndex((p) => p.id === sysProj.id);
      if (index === -1) {
        loadedProjects.push(sysProj);
        const sysUnits = INITIAL_UNITS.filter((u) => u.projectId === sysProj.id);
        loadedUnits.push(...sysUnits);
        continue;
      }
      // Dữ liệu đã lưu trên máy: bổ sung phương thức của chương trình mới
      const saved = loadedProjects[index];
      const added = sysProj.paymentMethods.filter(
        (pm) =>
          pm.id.startsWith(FESTIVE_PREFIX) && !saved.paymentMethods.some((x) => x.id === pm.id)
      );
      if (added.length > 0) {
        loadedProjects[index] = { ...saved, paymentMethods: [...saved.paymentMethods, ...added] };
      }
      if (!localStorage.getItem(OFF_ONCE_KEY)) {
        loadedProjects[index] = {
          ...loadedProjects[index],
          discounts: loadedProjects[index].discounts.map((d) =>
            OFF_ONCE_IDS.includes(d.id) ? { ...d, enabled: false } : d
          ),
        };
      }
      if (sysProj.id === 'proj-win-city' && !localStorage.getItem(WINCITY_OFF_ONCE_KEY)) {
        loadedProjects[index] = {
          ...loadedProjects[index],
          discounts: loadedProjects[index].discounts.map((d) =>
            d.id === 'disc-3' ? { ...d, enabled: false } : d
          ),
        };
      }
      const mgmtGift = sysProj.gifts.find((g) => g.id === 'tc688-gift-mgmt');
      const current = loadedProjects[index];
      if (
        mgmtGift &&
        !localStorage.getItem(GIFT_ONCE_KEY) &&
        !current.gifts.some((g) => g.id === mgmtGift.id)
      ) {
        loadedProjects[index] = { ...current, gifts: [...current.gifts, mgmtGift] };
      }
    }

    return {
      projects: loadedProjects,
      units: loadedUnits,
      consultant: parsed.consultant || DEFAULT_CONSULTANT,
    };
  } catch {
    return {
      projects: INITIAL_PROJECTS,
      units: INITIAL_UNITS,
      consultant: DEFAULT_CONSULTANT,
    };
  }
}

function formatTodayVN(): string {
  const now = new Date();
  return `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
}

function loadSaleUser(): SaleUser | null {
  try {
    const raw = localStorage.getItem(SALE_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SaleUser>;
    if (parsed.name && parsed.phone) {
      return { name: parsed.name, phone: parsed.phone };
    }
  } catch {
    // ignore
  }
  return null;
}

function loadLocalLogs(): ActivityLogEntry[] {
  try {
    const raw = localStorage.getItem(LOCAL_LOGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function App() {
  const initial = useMemo(() => loadSavedState(), []);
  const [projects, setProjects] = useState<ProjectConfig[]>(initial.projects);
  const [units, setUnits] = useState<ApartmentUnit[]>(initial.units);
  const [consultant, setConsultant] = useState<ConsultantProfile>(initial.consultant);

  // Sale identity gate
  const [saleUser, setSaleUser] = useState<SaleUser | null>(() => loadSaleUser());
  const [showSaleModal, setShowSaleModal] = useState<boolean>(false);

  // Activity logs & Supabase Realtime sync
  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>(() =>
    loadLocalLogs()
  );
  const [showSyncModal, setShowSyncModal] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<
    'disconnected' | 'connecting' | 'connected' | 'error'
  >('disconnected');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncNonce, setSyncNonce] = useState(0);
  const isAdmin = useAdmin(syncNonce);
  useEffect(() => {
    if (!isAdmin) setActiveTab('quote');
  }, [isAdmin]);

  const [activeTab, setActiveTab] = useState<ActiveTab>('quote');
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initial.projects[0]?.id || ''
  );

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || projects[0],
    [projects, selectedProjectId]
  );
  const theme = getProjectTheme(selectedProject);

  // Màu thanh trạng thái trên điện thoại theo dự án
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.primary);
  }, [theme.primary]);

  const projectUnits = useMemo(
    () => units.filter((u) => u.projectId === selectedProject.id),
    [units, selectedProject.id]
  );

  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    initial.units.find((u) => u.code === 'C1.3-06-12')?.id ||
      initial.units.find((u) => u.projectId === initial.projects[0]?.id)?.id ||
      ''
  );
  const [customerType, setCustomerType] = useState<CustomerType>('vn');

  const [quoteDate, setQuoteDate] = useState<string>(formatTodayVN);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<string>(
    selectedProject.paymentMethods[0]?.id || ''
  );

  // Override discounts & gifts per quote (defaults synced when switching project)
  const [quoteDiscounts, setQuoteDiscounts] = useState<DiscountItem[]>(
    selectedProject.discounts
  );
  const [quoteGifts, setQuoteGifts] = useState<GiftItem[]>(selectedProject.gifts);

  const [quoteUnitSearch, setQuoteUnitSearch] = useState('');
  const [showPinEditorInline, setShowPinEditorInline] = useState(false);
  const [previewScale, setPreviewScale] = useState(() => {
    if (typeof window === 'undefined') return 0.85;
    if (window.innerWidth < 860) {
      return Number(Math.max(0.42, Math.min(0.85, (window.innerWidth - 48) / 780)).toFixed(2));
    }
    return 0.85;
  });
  const [isExporting, setIsExporting] = useState(false);
  const [savedPhotoModal, setSavedPhotoModal] = useState<RenderedPhotoResult | null>(null);

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  // Persist to localStorage
  useEffect(() => {
    try {
      const payload: SavedState = { projects, units, consultant };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      localStorage.setItem(OFF_ONCE_KEY, '1');
      localStorage.setItem(GIFT_ONCE_KEY, '1');
      localStorage.setItem(WINCITY_OFF_ONCE_KEY, '1');
    } catch {
      // Ignore quota exceeded
    }
  }, [projects, units, consultant]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_LOGS_KEY, JSON.stringify(activityLogs.slice(0, 150)));
    } catch {
      // ignore
    }
  }, [activityLogs]);

  // Apply remote unit row into local units state
  const mergeRemoteRow = useCallback((row: RemoteUnitStateRow) => {
    setUnits((prev) => {
      const idx = prev.findIndex((u) => u.id === row.unit_id);
      if (idx >= 0) {
        const next = [...prev];
        const base = row.unit_payload ? { ...prev[idx], ...row.unit_payload } : prev[idx];
        next[idx] = normalizeUnitAllProjects({
          ...base,
          status: row.status || 'available',
          updatedByName: row.updated_by_name || base.updatedByName,
          updatedByPhone: row.updated_by_phone || base.updatedByPhone,
          updatedAt: row.updated_at || base.updatedAt,
        });
        return next;
      }
      if (row.unit_payload) {
        return [
          ...prev,
          normalizeUnitAllProjects({
            ...row.unit_payload,
            status: row.status || 'available',
            updatedByName: row.updated_by_name,
            updatedByPhone: row.updated_by_phone,
            updatedAt: row.updated_at,
          }),
        ];
      }
      return prev;
    });
  }, []);

  // Connect to Supabase & subscribe Realtime
  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      setSyncStatus('disconnected');
      setSyncError(null);
      return;
    }

    let cancelled = false;
    setSyncStatus('connecting');
    setSyncError(null);

    (async () => {
      try {
        const [remoteUnits, remoteLogs] = await Promise.all([
          fetchAllRemoteUnitStates(),
          fetchRecentActivityLogs(120),
        ]);
        if (cancelled) return;
        remoteUnits.forEach((row) => mergeRemoteRow(row));
        if (remoteLogs.length > 0) {
          setActivityLogs(remoteLogs);
        }
        setSyncStatus('connected');
      } catch (err: unknown) {
        if (cancelled) return;
        setSyncStatus('error');
        const e = err as { message?: string; code?: string; details?: string; hint?: string };
        const detail = [e?.code, e?.message, e?.hint].filter(Boolean).join(' — ');
        setSyncError(detail || 'Không thể kết nối tới bảng dữ liệu Supabase.');
      }
    })();

    const channel = subscribeRealtimeSync({
      onUnitStateUpsert: (row) => mergeRemoteRow(row),
      onUnitStateDelete: (unitId) =>
        setUnits((prev) => prev.filter((u) => u.id !== unitId)),
      onActivityInsert: (entry) =>
        setActivityLogs((prev) => {
          if (prev.some((x) => x.id === entry.id)) return prev;
          return [entry, ...prev].slice(0, 150);
        }),
    });

    return () => {
      cancelled = true;
      if (channel) {
        client.removeChannel(channel);
      }
    };
  }, [syncNonce, mergeRemoteRow]);

  const recordLogAndSyncUnit = useCallback(
    (
      updatedUnit: ApartmentUnit,
      action: string,
      fromStatus?: UnitStatus,
      toStatus?: UnitStatus
    ) => {
      const actor: SaleUser = saleUser || { name: 'Chưa khai báo', phone: '' };
      const now = new Date().toISOString();
      const stampedUnit: ApartmentUnit = {
        ...updatedUnit,
        updatedByName: actor.name,
        updatedByPhone: actor.phone,
        updatedAt: now,
      };

      const logEntry: ActivityLogEntry = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        projectId: stampedUnit.projectId,
        unitId: stampedUnit.id,
        unitCode: stampedUnit.code,
        action,
        fromStatus,
        toStatus,
        saleName: actor.name,
        salePhone: actor.phone,
        createdAt: now,
      };

      setActivityLogs((prev) => [logEntry, ...prev].slice(0, 150));

      // Push async to Supabase if connected
      if (getSupabaseClient()) {
        upsertRemoteUnitState(stampedUnit, actor).catch((e) =>
          console.error('Sync unit failed:', e)
        );
        insertRemoteActivityLog(logEntry).catch((e) =>
          console.error('Sync log failed:', e)
        );
      }

      return stampedUnit;
    },
    [saleUser]
  );

  const handleQuickStatusChange = useCallback(
    (unitId: string, nextStatus: UnitStatus) => {
      const target = units.find((u) => u.id === unitId);
      if (!target) return;
      const prevStatus: UnitStatus = target.status || 'available';
      if (prevStatus === nextStatus) return;

      const stamped = recordLogAndSyncUnit(
        { ...target, status: nextStatus },
        `Đổi trạng thái từ ${UNIT_STATUS_META[prevStatus].label} sang ${UNIT_STATUS_META[nextStatus].label}`,
        prevStatus,
        nextStatus
      );
      setUnits((prev) => prev.map((u) => (u.id === unitId ? stamped : u)));
    },
    [units, recordLogAndSyncUnit]
  );

  const handleConfirmSaleUser = (user: SaleUser, fillConsultant: boolean) => {
    setSaleUser(user);
    localStorage.setItem(SALE_USER_KEY, JSON.stringify(user));
    if (fillConsultant) {
      setConsultant((prev) => ({ ...prev, name: user.name, phone: user.phone }));
    }
    setShowSaleModal(false);
  };

  const handlePushAllToServer = async () => {
    const actor: SaleUser = saleUser || { name: 'Admin', phone: '' };
    await pushBulkUnitsToRemote(units, actor);
    alert(`Đã đẩy thành công ${units.length} căn hộ lên Server chung!`);
  };

  // Keep selected unit / payment method / discounts synced when switching project
  useEffect(() => {
    const validUnit = projectUnits.find((u) => u.id === selectedUnitId);
    if (!validUnit) {
      setSelectedUnitId(projectUnits[0]?.id || '');
    }
    const validPm = selectedProject.paymentMethods.find(
      (pm) => pm.id === selectedPaymentMethodId
    );
    if (!validPm) {
      setSelectedPaymentMethodId(selectedProject.paymentMethods[0]?.id || '');
    }
    setQuoteUnitSearch('');
    setQuoteDiscounts(selectedProject.discounts);
    setQuoteGifts(selectedProject.gifts);
  }, [selectedProject.id]);

  const filteredQuoteUnits = useMemo(() => {
    const q = quoteUnitSearch.trim().toLowerCase();
    if (!q) return projectUnits;
    const matches = projectUnits.filter(
      (u) =>
        u.code.toLowerCase().includes(q) ||
        u.floor.toLowerCase().includes(q) ||
        u.unitType.toLowerCase().includes(q) ||
        u.direction.toLowerCase().includes(q)
    );
    return matches.length > 0 ? matches : projectUnits;
  }, [projectUnits, quoteUnitSearch]);

  // Keep discounts & gifts updated if user edits them in ProjectManager
  useEffect(() => {
    setQuoteDiscounts(selectedProject.discounts);
    setQuoteGifts(selectedProject.gifts);
  }, [selectedProject.discounts, selectedProject.gifts]);

  const currentUnit: ApartmentUnit = useMemo(() => {
    const found = projectUnits.find((u) => u.id === selectedUnitId) || projectUnits[0];
    if (found) return found;
    return {
      id: 'temp-unit',
      projectId: selectedProject.id,
      code: 'A1-01-01',
      building: 'TOWER 1',
      block: 'Block A',
      floor: 'Tầng 01',
      unitNumber: 'Căn 01',
      unitType: '2PN – 2WC',
      direction: 'ĐÔNG NAM',
      view: 'Nội khu',
      builtArea: 70,
      usableArea: 64,
      listPriceBeforeVat: 2_500_000_000,
      layoutId: selectedProject.layouts[0]?.id,
      floorPlanId: selectedProject.floorPlans[0]?.id,
    };
  }, [projectUnits, selectedUnitId, selectedProject]);

  const currentPaymentMethod = useMemo(
    () =>
      selectedProject.paymentMethods.find((pm) => pm.id === selectedPaymentMethodId) ||
      selectedProject.paymentMethods[0],
    [selectedProject, selectedPaymentMethodId]
  );

  const currentLayout = useMemo(
    () => selectedProject.layouts.find((l) => l.id === currentUnit.layoutId),
    [selectedProject.layouts, currentUnit.layoutId]
  );

  const currentFloorPlan = useMemo(
    () => selectedProject.floorPlans.find((fp) => fp.id === currentUnit.floorPlanId),
    [selectedProject.floorPlans, currentUnit.floorPlanId]
  );

  const effectiveUnit: ApartmentUnit = useMemo(() => {
    if (customerType === 'foreign') {
      return {
        ...currentUnit,
        listPriceBeforeVat:
          currentUnit.foreignPriceBeforeVat ||
          Math.round(currentUnit.listPriceBeforeVat * 1.05),
      };
    }
    return currentUnit;
  }, [currentUnit, customerType]);

  const effectiveGifts = useMemo(() => {
    // Dòng "đồng mức 168 triệu" chỉ hiện với phương thức thuộc chương trình Lễ Hội
    const festive = currentPaymentMethod.id.startsWith(FESTIVE_PREFIX);
    return quoteGifts.map((g) => {
      const hidden =
        (currentPaymentMethod.excludesFurnitureGift && /nội thất|an cường/i.test(g.text)) ||
        (g.id === 'tc688-gift-168' && !festive);
      return hidden ? { ...g, enabled: false } : g;
    });
  }, [quoteGifts, currentPaymentMethod]);

  const pricing = useMemo(
    () =>
      calculatePricing(
        selectedProject,
        effectiveUnit,
        currentPaymentMethod,
        quoteDiscounts
      ),
    [selectedProject, effectiveUnit, currentPaymentMethod, quoteDiscounts]
  );

  const handleCustomerTypeChange = (nextType: CustomerType) => {
    setCustomerType(nextType);
    // Tự động chuyển sang PTTT 30% nếu chọn Người Nước Ngoài (hoặc về 20% cho Người VN)
    if (nextType === 'foreign') {
      const foreignPm = selectedProject.paymentMethods.find((pm) =>
        /30%|nước ngoài/i.test(pm.name)
      );
      if (foreignPm) setSelectedPaymentMethodId(foreignPm.id);
    } else {
      const vnPm = selectedProject.paymentMethods.find((pm) => /20%/i.test(pm.name));
      if (vnPm) setSelectedPaymentMethodId(vnPm.id);
    }
  };

  const updateCurrentUnit = (patch: Partial<ApartmentUnit>) => {
    setUnits((prev) => {
      const exists = prev.some((u) => u.id === currentUnit.id);
      if (exists) {
        return prev.map((u) => (u.id === currentUnit.id ? { ...u, ...patch } : u));
      }
      return [...prev, { ...currentUnit, ...patch }];
    });
  };

  // Xuất & Lưu ảnh chuẩn Photo (tự động nhận diện ảnh & lưu vào Thư viện Ảnh trên điện thoại)
  const handleSavePhoto = async () => {
    if (!sheetRef.current) return;
    setIsExporting(true);
    try {
      if (savedPhotoModal?.blobUrl) {
        URL.revokeObjectURL(savedPhotoModal.blobUrl);
      }
      const photo = await renderSheetToPhotoFile(sheetRef.current, currentUnit.code);

      if (isMobileDevice()) {
        // Trên iPhone / Android: gọi trực tiếp bảng Lưu hình ảnh (Save Image -> Photos) nếu trình duyệt còn giữ user-gesture
        if (canNativeShareFile(photo.file)) {
          try {
            await navigator.share({ files: [photo.file] });
            URL.revokeObjectURL(photo.blobUrl);
            return;
          } catch (shareErr: unknown) {
            const errName = (shareErr as { name?: string })?.name;
            if (errName === 'AbortError') {
              URL.revokeObjectURL(photo.blobUrl);
              return;
            }
            // Nếu iOS hết thời gian gesture sau khi vẽ canvas -> mở hộp thoại 1 chạm Lưu vào Ảnh (0ms)
          }
        }
        setSavedPhotoModal(photo);
      } else {
        // Trên máy tính: tải trực tiếp file .jpg chuẩn HD
        const link = document.createElement('a');
        link.download = photo.filename;
        link.href = photo.blobUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(photo.blobUrl), 10000);
      }
    } catch (err) {
      console.error('Export photo failed:', err);
      alert('Không thể tạo file ảnh. Vui lòng tải lại trang và thử lại.');
    } finally {
      setIsExporting(false);
    }
  };

  // Export JSON backup
  const handleBackupJson = () => {
    const data = JSON.stringify({ projects, units, consultant }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BDS_SaoLuu_${formatTodayVN().replace(/\//g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRestoreJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SavedState;
      if (Array.isArray(parsed.projects) && parsed.projects.length > 0) {
        setProjects(parsed.projects);
        setUnits(Array.isArray(parsed.units) ? parsed.units : []);
        if (parsed.consultant) setConsultant(parsed.consultant);
        setSelectedProjectId(parsed.projects[0].id);
        alert('Khôi phục dữ liệu thành công!');
      }
    } catch {
      alert('File sao lưu không hợp lệ.');
    } finally {
      e.target.value = '';
    }
  };

  const handleResetDemo = () => {
    if (
      window.confirm(
        'Khôi phục lại toàn bộ dữ liệu mặc định ban đầu (The Win City & The Collection 688)?'
      )
    ) {
      setProjects(INITIAL_PROJECTS);
      setUnits(INITIAL_UNITS);
      setConsultant(DEFAULT_CONSULTANT);
      setSelectedProjectId(INITIAL_PROJECTS[0].id);
      setSelectedUnitId(INITIAL_UNITS[0].id);
      setQuoteDate(formatTodayVN());
    }
  };

  const handleAddProject = () => {
    const newId = `proj-${Date.now()}`;
    const template = INITIAL_PROJECTS[0];
    const newProj: ProjectConfig = {
      ...template,
      id: newId,
      name: 'DỰ ÁN MỚI',
      subdivision: 'PHÂN KHU MỚI',
      discounts: template.discounts.map((d, i) => ({ ...d, id: `${newId}-d-${i}` })),
      gifts: template.gifts.map((g, i) => ({ ...g, id: `${newId}-g-${i}` })),
      paymentMethods: template.paymentMethods.map((pm, i) => ({
        ...pm,
        id: `${newId}-pm-${i}`,
        installments: pm.installments.map((ins, j) => ({
          ...ins,
          id: `${newId}-ins-${i}-${j}`,
        })),
      })),
    };
    setProjects((prev) => [...prev, newProj]);
    setSelectedProjectId(newId);
  };

  const handleDeleteProject = (projId: string) => {
    setProjects((prev) => {
      const next = prev.filter((p) => p.id !== projId);
      if (selectedProjectId === projId && next[0]) {
        setSelectedProjectId(next[0].id);
      }
      return next;
    });
    setUnits((prev) => prev.filter((u) => u.projectId !== projId));
  };

  return (
    <div
      className="min-h-screen text-stone-900"
      style={{ backgroundColor: theme.pageBg, ...(brandVars(theme.primary) as React.CSSProperties) }}
    >
      {/* TOP NAVIGATION */}
      <header
        className="no-print sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur"
        style={
          theme.brand
            ? { background: theme.brand.headerBg, borderBottom: `3px solid ${theme.brand.rule}` }
            : undefined
        }
      >
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex items-center gap-3">
            {theme.brand ? (
              <img src={theme.brand.logo} alt={selectedProject.name} className="h-12 w-auto" />
            ) : (
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl text-white font-extrabold shadow-sm"
                style={{ backgroundColor: theme.primary }}
              >
                BĐS
              </div>
            )}
            <div className={theme.brand ? 'text-white' : 'text-stone-900'}>
              <div
                className="text-sm font-extrabold tracking-tight"
                style={{ fontFamily: theme.headingFont }}
              >
                Bảng Tính Giá &amp; Tiến Độ Thanh Toán
              </div>
              <div className="text-[11px] opacity-80">
                {selectedProject.name} · Lưu ảnh HD vào Photos
              </div>
            </div>
          </div>

          {/* Tabs */}
          <nav className="flex items-center gap-1 rounded-xl bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('quote')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                activeTab === 'quote'
                  ? 'bg-white text-brand-700 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Tạo phiếu &amp; Xuất ảnh
            </button>
            {isAdmin && (
              <>
              <button
                type="button"
                onClick={() => setActiveTab('inventory')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  activeTab === 'inventory'
                    ? 'bg-white text-brand-700 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Bảng hàng &amp; Excel ({projectUnits.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('projects')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  activeTab === 'projects'
                    ? 'bg-white text-brand-700 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Settings className="h-3.5 w-3.5" />
                Quản lý Dự án ({projects.length})
              </button>
              </>
            )}
          </nav>

          {/* Sale User, Sync/Logs, Backup */}
          <div className="flex flex-wrap items-center gap-1.5">
            {saleUser && (
              <button
                type="button"
                onClick={() => setShowSaleModal(true)}
                title="Đổi thông tin Sale đang đăng nhập"
                className="inline-flex items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-bold text-brand-900 hover:bg-brand-100"
              >
                <UserCheck className="h-3.5 w-3.5 text-brand-700" />
                <span className="max-w-[120px] truncate">{saleUser.name}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowSyncModal(true)}
              title="Xem Nhật ký cập nhật & Cài đặt đồng bộ Realtime"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
                syncStatus === 'connected'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
              }`}
            >
              {syncStatus === 'connected' ? (
                <Cloud className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <CloudOff className="h-3.5 w-3.5 text-brand-600" />
              )}
              <History className="h-3.5 w-3.5" />
              <span>Nhật ký</span>
            </button>

            {isAdmin && (
              <>
              <button
                type="button"
                onClick={handleBackupJson}
                title="Sao lưu toàn bộ dữ liệu ra file JSON"
                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
              >
                <Save className="h-3.5 w-3.5" /> Sao lưu
              </button>
              <button
                type="button"
                onClick={() => backupInputRef.current?.click()}
                title="Khôi phục dữ liệu từ file JSON"
                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
              >
                <Upload className="h-3.5 w-3.5" /> Nạp JSON
              </button>
              <input
                ref={backupInputRef}
                type="file"
                accept="application/json"
                onChange={handleRestoreJson}
                className="hidden"
              />
              <button
                type="button"
                onClick={handleResetDemo}
                title="Khôi phục dữ liệu mẫu"
                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Mẫu
              </button>
              </>
            )}
            <button
              type="button"
              onClick={() => (isAdmin ? signOutAdmin() : setShowAdminLogin(true))}
              title={isAdmin ? 'Thoát quyền Admin' : 'Đăng nhập Admin'}
              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              {isAdmin ? <LockOpen className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
              {isAdmin ? 'Thoát Admin' : 'Admin'}
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-[1440px] p-4">
        {activeTab === 'quote' && (
          <div className="grid grid-cols-1 xl:grid-cols-[420px_1fr] gap-5 items-start">
            {/* LEFT CONTROL PANEL */}
            <aside className="no-print space-y-4">
              {/* 1. Chọn dự án & căn */}
              <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-1.5 text-sm font-bold text-stone-900">
                    <Building2 className="h-4 w-4 text-brand-700" />
                    Chọn Dự án &amp; Căn hộ
                  </h2>
                  <button
                    type="button"
                    onClick={() => setQuoteDate(formatTodayVN())}
                    className="text-[11px] font-semibold text-brand-700 hover:underline"
                  >
                    Ngày hôm nay
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <label className="block col-span-2">
                    <span className="font-semibold text-stone-700">Dự án</span>
                    <select
                      value={selectedProject.id}
                      onChange={(e) => setSelectedProjectId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm font-bold"
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {p.subdivision}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="col-span-2 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-stone-700">
                        Chọn căn từ bảng hàng ({projectUnits.length} căn)
                      </span>
                      {quoteUnitSearch && (
                        <span className="text-[11px] font-semibold text-emerald-700">
                          Khớp {filteredQuoteUnits.length} căn
                        </span>
                      )}
                    </div>
                    {projectUnits.length > 25 && (
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                        <input
                          type="text"
                          value={quoteUnitSearch}
                          onChange={(e) => {
                            const val = e.target.value;
                            setQuoteUnitSearch(val);
                            const q = val.trim().toLowerCase();
                            if (q) {
                              const first = projectUnits.find((u) =>
                                u.code.toLowerCase().includes(q)
                              );
                              if (first) setSelectedUnitId(first.id);
                            }
                          }}
                          placeholder="Gõ nhanh mã căn (VD: 29-18, 5A-12, 15-08...)"
                          className="w-full rounded-lg border border-stone-300 bg-stone-50 py-1.5 pl-8 pr-2.5 text-xs font-medium focus:border-brand-700 focus:bg-white focus:outline-none"
                        />
                      </div>
                    )}
                    <select
                      value={currentUnit.id}
                      onChange={(e) => setSelectedUnitId(e.target.value)}
                      className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm font-semibold"
                    >
                      {filteredQuoteUnits.map((u) => (
                        <option key={u.id} value={u.id}>
                          {UNIT_STATUS_META[u.status || 'available'].shortTag}
                          {u.code} ({u.floor} · {u.unitType} ·{' '}
                          {formatVND(
                            customerType === 'foreign'
                              ? u.foreignPriceBeforeVat || Math.round(u.listPriceBeforeVat * 1.05)
                              : u.listPriceBeforeVat
                          )}{' '}
                          đ)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quick Unit Status Switcher */}
                  <div className="col-span-2 rounded-lg border border-stone-200 bg-stone-50/80 p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-stone-700">
                        Trạng thái căn {currentUnit.code}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          UNIT_STATUS_META[currentUnit.status || 'available'].badgeClass
                        }`}
                      >
                        {UNIT_STATUS_META[currentUnit.status || 'available'].label}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {(
                        [
                          ['available', 'Còn hàng'],
                          ['booking', 'Giữ chỗ'],
                          ['deposited', 'Đã cọc'],
                          ['signed', 'Ký HĐ'],
                        ] as Array<[UnitStatus, string]>
                      ).map(([st, label]) => {
                        const active = (currentUnit.status || 'available') === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleQuickStatusChange(currentUnit.id, st)}
                            className={`rounded-md border py-1 text-[11px] font-bold transition ${
                              active
                                ? UNIT_STATUS_META[st].badgeClass
                                : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-100'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                    {currentUnit.updatedByName && (
                      <div className="text-[10.5px] text-stone-500">
                        Cập nhật bởi:{' '}
                        <strong className="text-stone-800">{currentUnit.updatedByName}</strong>
                        {currentUnit.updatedByPhone ? ` (${currentUnit.updatedByPhone})` : ''}
                        {currentUnit.updatedAt ? ` · ${formatTimeVN(currentUnit.updatedAt)}` : ''}
                      </div>
                    )}
                  </div>

                  {/* Customer Type Switcher */}
                  <div className="col-span-2">
                    <span className="font-semibold text-stone-700">Đối tượng khách hàng</span>
                    <div className="mt-1 grid grid-cols-2 gap-1.5 rounded-lg bg-stone-100 p-1">
                      <button
                        type="button"
                        onClick={() => handleCustomerTypeChange('vn')}
                        className={`rounded-md py-1.5 text-xs font-bold transition ${
                          customerType === 'vn'
                            ? 'bg-white text-brand-700 shadow-sm'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        Người Việt Nam
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCustomerTypeChange('foreign')}
                        className={`rounded-md py-1.5 text-xs font-bold transition ${
                          customerType === 'foreign'
                            ? 'bg-white text-brand-700 shadow-sm'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        Người Nước Ngoài (+5%)
                      </button>
                    </div>
                  </div>

                  <label className="block">
                    <span className="font-semibold text-stone-700">Ngày báo giá</span>
                    <input
                      value={quoteDate}
                      onChange={(e) => setQuoteDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm"
                    />
                  </label>

                  <label className="block">
                    <span className="font-semibold text-stone-700">
                      Giá CĐT {customerType === 'foreign' ? '(NN)' : '(VN)'}
                    </span>
                    <input
                      type="number"
                      step="1000000"
                      value={effectiveUnit.listPriceBeforeVat}
                      readOnly={!isAdmin}
                      onChange={(e) =>
                        updateCurrentUnit(
                          customerType === 'foreign'
                            ? { foreignPriceBeforeVat: Number(e.target.value) }
                            : { listPriceBeforeVat: Number(e.target.value) }
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm font-bold"
                    />
                  </label>
                </div>

                {/* Quick Edit Details */}
                {isAdmin && (
                  <details className="rounded-lg border border-stone-200 bg-stone-50/70 p-2.5 text-xs">
                    <summary className="cursor-pointer font-semibold text-stone-700">
                      Chỉnh nhanh thông số căn &amp; vị trí mặt bằng
                    </summary>
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      <label>
                        <span className="text-stone-600">Mã căn</span>
                        <input
                          value={currentUnit.code}
                          onChange={(e) => updateCurrentUnit({ code: e.target.value })}
                          className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                        />
                      </label>
                      <label>
                        <span className="text-stone-600">Tòa</span>
                        <input
                          value={currentUnit.building}
                          onChange={(e) => updateCurrentUnit({ building: e.target.value })}
                          className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                        />
                      </label>
                      <label>
                        <span className="text-stone-600">Block</span>
                        <input
                          value={currentUnit.block}
                          onChange={(e) => updateCurrentUnit({ block: e.target.value })}
                          className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                        />
                      </label>
                      <label>
                        <span className="text-stone-600">Tầng</span>
                        <input
                          value={currentUnit.floor}
                          onChange={(e) => updateCurrentUnit({ floor: e.target.value })}
                          className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                        />
                      </label>
                      <label>
                        <span className="text-stone-600">Số căn</span>
                        <input
                          value={currentUnit.unitNumber}
                          onChange={(e) => updateCurrentUnit({ unitNumber: e.target.value })}
                          className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                        />
                      </label>
                      <label>
                        <span className="text-stone-600">Loại căn</span>
                        <input
                          value={currentUnit.unitType}
                          onChange={(e) => updateCurrentUnit({ unitType: e.target.value })}
                          className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                        />
                      </label>
                      <label>
                        <span className="text-stone-600">Hướng</span>
                        <input
                          value={currentUnit.direction}
                          onChange={(e) => updateCurrentUnit({ direction: e.target.value })}
                          className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                        />
                      </label>
                      <label>
                        <span className="text-stone-600">View</span>
                        <input
                          value={currentUnit.view}
                          onChange={(e) => updateCurrentUnit({ view: e.target.value })}
                          className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                        />
                      </label>
                      <label>
                        <span className="text-stone-600">DT tim tường (m²)</span>
                        <input
                          type="number"
                          step="0.1"
                          value={currentUnit.builtArea}
                          onChange={(e) =>
                            updateCurrentUnit({ builtArea: Number(e.target.value) })
                          }
                          className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                        />
                      </label>
                      <label>
                        <span className="text-stone-600">DT thông thủy (m²)</span>
                        <input
                          type="number"
                          step="0.1"
                          value={currentUnit.usableArea}
                          onChange={(e) =>
                            updateCurrentUnit({ usableArea: Number(e.target.value) })
                          }
                          className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                        />
                      </label>
                      <label>
                        <span className="text-stone-600">Layout 3D</span>
                        <select
                          value={currentUnit.layoutId || ''}
                          onChange={(e) =>
                            updateCurrentUnit({ layoutId: e.target.value || undefined })
                          }
                          className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                        >
                          <option value="">-- Không --</option>
                          {selectedProject.layouts.map((l) => (
                            <option key={l.id} value={l.id}>
                              {l.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        <span className="text-stone-600">Mặt bằng tầng</span>
                        <select
                          value={currentUnit.floorPlanId || ''}
                          onChange={(e) =>
                            updateCurrentUnit({ floorPlanId: e.target.value || undefined })
                          }
                          className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                        >
                          <option value="">-- Không --</option>
                          {selectedProject.floorPlans.map((fp) => (
                            <option key={fp.id} value={fp.id}>
                              {fp.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    {currentFloorPlan && (
                      <div className="mt-2.5">
                        <button
                          type="button"
                          onClick={() => setShowPinEditorInline((v) => !v)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                        >
                          <Crosshair className="h-3.5 w-3.5" />
                          {showPinEditorInline
                            ? 'Ẩn khung chấm vị trí mặt bằng'
                            : 'Chấm / chỉnh vị trí căn trên mặt bằng'}
                        </button>
                        {showPinEditorInline && (
                          <div className="mt-2">
                            <FloorPlanPinEditor
                              imageDataUrl={currentFloorPlan.imageDataUrl}
                              unitCode={currentUnit.code}
                              pin={currentUnit.pin}
                              onChange={(pin) => updateCurrentUnit({ pin })}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </details>
                )}
              </div>

              {/* 2. Phương thức thanh toán & Ưu đãi */}
              <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
                <h2 className="text-sm font-bold text-stone-900">
                  Phương thức thanh toán &amp; Ưu đãi
                </h2>

                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">Chọn tiến độ thanh toán</span>
                  <select
                    value={currentPaymentMethod.id}
                    onChange={(e) => setSelectedPaymentMethodId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm font-semibold"
                  >
                    {selectedProject.paymentMethods.map((pm) => (
                      <option key={pm.id} value={pm.id}>
                        {pm.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-stone-700">
                    Bật / tắt ưu đãi áp dụng:
                  </div>
                  {quoteDiscounts.map((d) => {
                    const effName = resolveDiscountDisplayName(d, effectiveUnit.unitType);
                    const effVal = resolveDiscountValue(d, effectiveUnit.unitType);
                    return (
                    <label
                      key={d.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 bg-stone-50/70 px-2.5 py-1.5 text-xs cursor-pointer hover:bg-emerald-50/50"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={d.enabled}
                          onChange={(e) =>
                            setQuoteDiscounts((prev) =>
                              prev.map((item) =>
                                item.id === d.id
                                  ? { ...item, enabled: e.target.checked }
                                  : item
                              )
                            )
                          }
                          className="h-4 w-4 accent-emerald-700"
                        />
                        <span className="font-medium text-stone-800">{effName}</span>
                      </span>
                      <span className="font-bold text-emerald-700 whitespace-nowrap">
                        {d.type === 'percent' ? `-${effVal}%` : `-${formatVND(effVal)} đ`}
                      </span>
                    </label>
                  );
                  })}
                  {currentPaymentMethod.discountPercent &&
                    currentPaymentMethod.discountPercent > 0 && (
                      <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs">
                        <span className="font-semibold text-emerald-900">
                          ✓{' '}
                          {currentPaymentMethod.discountLabel ||
                            `Chiết khấu PTTT ${currentPaymentMethod.discountPercent}%`}
                        </span>
                        <span className="font-bold text-emerald-800">
                          -{currentPaymentMethod.discountPercent}%
                        </span>
                      </div>
                    )}
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="text-xs font-semibold text-stone-700">Quà tặng &amp; Lưu ý:</div>
                  {quoteGifts.map((g) => (
                    <label
                      key={g.id}
                      className="flex items-start gap-2 rounded-lg border border-stone-200 bg-stone-50/70 px-2.5 py-1.5 text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={g.enabled}
                        onChange={(e) =>
                          setQuoteGifts((prev) =>
                            prev.map((item) =>
                              item.id === g.id ? { ...item, enabled: e.target.checked } : item
                            )
                          )
                        }
                        className="mt-0.5 h-4 w-4 accent-emerald-700"
                      />
                      <span className="text-stone-700">
                        {g.icon} {g.text}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 3. Thông tin tư vấn viên */}
              <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-stone-900">
                  <User className="h-4 w-4 text-brand-700" />
                  Thông tin Tư vấn viên &amp; Watermark
                </h2>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <label className="block">
                    <span className="font-semibold text-stone-700">Họ tên tư vấn viên</span>
                    <input
                      value={consultant.name}
                      onChange={(e) =>
                        setConsultant({ ...consultant, name: e.target.value })
                      }
                      placeholder="Để trống nếu không hiển thị"
                      className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-stone-700">Số điện thoại</span>
                    <input
                      value={consultant.phone}
                      onChange={(e) =>
                        setConsultant({ ...consultant, phone: e.target.value })
                      }
                      placeholder="VD: 0909xxxxxx"
                      className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm"
                    />
                  </label>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consultant.showWatermark}
                    onChange={(e) =>
                      setConsultant({ ...consultant, showWatermark: e.target.checked })
                    }
                    className="h-4 w-4 accent-brand-700"
                  />
                  Hiển thị Watermark chéo mờ tên &amp; SĐT trên phiếu (chống sao chép)
                </label>
              </div>
            </aside>

            {/* RIGHT LIVE SHEET PREVIEW */}
            <section className="space-y-3">
              {/* Export Action Bar */}
              <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 shadow-sm">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-stone-600">Thu phóng:</span>
                  <button
                    type="button"
                    onClick={() => setPreviewScale((s) => Math.max(0.5, Number((s - 0.1).toFixed(2))))}
                    className="rounded-lg border border-stone-200 p-1.5 hover:bg-stone-100"
                    title="Thu nhỏ"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <span className="w-12 text-center text-xs font-bold tabular-nums">
                    {Math.round(previewScale * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreviewScale((s) => Math.min(1.2, Number((s + 0.1).toFixed(2))))}
                    className="rounded-lg border border-stone-200 p-1.5 hover:bg-stone-100"
                    title="Phóng to"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSavePhoto}
                    disabled={isExporting}
                    className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
                    style={{ background: theme.totalBg }}
                  >
                    {isExporting ? (
                      <Download className="h-4 w-4 animate-bounce" />
                    ) : (
                      <ImageIcon className="h-4 w-4" />
                    )}
                    {isExporting ? 'Đang tạo ảnh HD...' : 'Lưu ảnh vào máy (Photos / Zalo)'}
                  </button>
                </div>
              </div>

              {/* Sheet Container */}
              <div className="print-sheet-wrapper flex justify-center overflow-x-auto rounded-2xl border border-stone-200 bg-stone-200/70 p-4 sm:p-6">
                <div
                  style={{
                    transform: `scale(${previewScale})`,
                    transformOrigin: 'top center',
                    marginBottom: `${(previewScale - 1) * 1180}px`,
                  }}
                >
                  <PricingSheet
                    sheetRef={sheetRef}
                    project={selectedProject}
                    unit={effectiveUnit}
                    paymentMethod={currentPaymentMethod}
                    pricing={pricing}
                    consultant={consultant}
                    quoteDate={quoteDate}
                    gifts={effectiveGifts}
                    layout={currentLayout}
                    floorPlan={currentFloorPlan}
                  />
                </div>
              </div>
            </section>
          </div>
        )}

        {isAdmin && activeTab === 'inventory' && (
          <InventoryManager
            project={selectedProject}
            units={projectUnits}
            onAddUnit={(newUnit) => {
              const stamped = recordLogAndSyncUnit(newUnit, 'Thêm căn mới vào bảng hàng');
              setUnits((prev) => [...prev, stamped]);
            }}
            onUpdateUnit={(updated) => {
              const prevUnit = units.find((u) => u.id === updated.id);
              const prevSt = prevUnit?.status || 'available';
              const nextSt = updated.status || 'available';
              const stamped = recordLogAndSyncUnit(
                updated,
                prevSt !== nextSt
                  ? `Đổi trạng thái sang ${UNIT_STATUS_META[nextSt].label}`
                  : 'Cập nhật thông tin căn',
                prevSt !== nextSt ? prevSt : undefined,
                prevSt !== nextSt ? nextSt : undefined
              );
              setUnits((prev) => prev.map((u) => (u.id === stamped.id ? stamped : u)));
            }}
            onQuickStatusChange={handleQuickStatusChange}
            onDeleteUnit={(unitId) => {
              setUnits((prev) => prev.filter((u) => u.id !== unitId));
              if (getSupabaseClient()) {
                deleteRemoteUnitState(unitId).catch((e) =>
                  console.error('Delete remote unit failed:', e)
                );
              }
            }}
            onImportUnits={(imported, replace) => {
              setUnits((prev) => {
                if (replace) {
                  return [
                    ...prev.filter((u) => u.projectId !== selectedProject.id),
                    ...imported,
                  ];
                }
                // Merge by code within project
                const existingMap = new Map(
                  prev
                    .filter((u) => u.projectId === selectedProject.id)
                    .map((u) => [u.code.toLowerCase(), u])
                );
                const others = prev.filter((u) => u.projectId !== selectedProject.id);
                imported.forEach((imp) => {
                  const prevUnit = existingMap.get(imp.code.toLowerCase());
                  if (prevUnit) {
                    existingMap.set(imp.code.toLowerCase(), {
                      ...prevUnit,
                      ...imp,
                      id: prevUnit.id,
                      pin: prevUnit.pin,
                      layoutId: prevUnit.layoutId || imp.layoutId,
                      floorPlanId: prevUnit.floorPlanId || imp.floorPlanId,
                    });
                  } else {
                    existingMap.set(imp.code.toLowerCase(), imp);
                  }
                });
                return [...others, ...Array.from(existingMap.values())];
              });
            }}
            onSelectForQuote={(unitId) => {
              setSelectedUnitId(unitId);
              setActiveTab('quote');
            }}
          />
        )}

        {isAdmin && activeTab === 'projects' && (
          <ProjectManager
            projects={projects}
            selectedProject={selectedProject}
            onSelectProject={(id) => setSelectedProjectId(id)}
            onUpdateProject={(updated) =>
              setProjects((prev) =>
                prev.map((p) => (p.id === updated.id ? updated : p))
              )
            }
            onAddProject={handleAddProject}
            onDeleteProject={handleDeleteProject}
          />
        )}
      </main>
      {/* Mandatory Sale Identity Gate or Edit Sale Info */}
      {(!saleUser || showSaleModal) && (
        <SaleGateModal
          initialUser={saleUser}
          canClose={Boolean(saleUser)}
          onConfirm={handleConfirmSaleUser}
          onClose={() => setShowSaleModal(false)}
        />
      )}

      {/* Activity Logs & Team Sync Modal */}
      {showSyncModal && (
        <SyncAndLogModal
          isAdmin={isAdmin}
          logs={activityLogs}
          syncStatus={syncStatus}
          syncError={syncError}
          onReconnect={() => setSyncNonce((n) => n + 1)}
          onPushAllToServer={handlePushAllToServer}
          onClose={() => setShowSyncModal(false)}
        />
      )}

      {showAdminLogin && <AdminLoginModal onClose={() => setShowAdminLogin(false)} />}

      {/* Mobile Photo Save Sheet */}
      {savedPhotoModal && (
        <PhotoSaveModal
          photo={savedPhotoModal}
          onClose={() => {
            URL.revokeObjectURL(savedPhotoModal.blobUrl);
            setSavedPhotoModal(null);
          }}
        />
      )}
    </div>
  );
}

export default App;
