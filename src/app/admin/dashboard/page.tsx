"use client";

import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import QRCode from "qrcode";
import { useRouter } from "next/navigation";
import ImageModal from "@/components/common/ImageModal";
import SearchableSelect from "@/components/common/SearchableSelect";
import Image from "next/image";
import LesSdParentTab from "@/components/les-sd/LesSdParentTab";
import LesSdAdminTab from "@/components/les-sd/LesSdAdminTab";
import LesSdTeacherTab from "@/components/les-sd/LesSdTeacherTab";
import {
  DOCUMENT_UPLOAD_ACCEPT,
  IMAGE_UPLOAD_ACCEPT,
  type UploadCategory,
  validateUploadFile,
} from "@/lib/upload-config";
import {
  Users,
  BookOpen,
  Image as ImageIcon,
  MessageSquare,
  MessageCircle,
  Settings,
  LogOut,
  Plus,
  Trash2,
  Edit,
  CheckCircle,
  XCircle,
  Upload,
  Search,
  Eye,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Building,
  Sparkles,
  School as SchoolIcon,
  TrendingUp,
  Award,
  Calendar,
  Layers,
  Filter,
  ArrowUpRight,
  Clock,
  Video,
  GraduationCap,
  Bell,
  CreditCard,
  FileCheck,
  FileText,
  Key,
  Copy,
  Send,
  QrCode,
  Camera,
  Check,
  X,
  UserCheck,
  Download,
  Printer,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Sun,
  Moon,
} from "lucide-react";

function PaginationControls({
  currentPage,
  totalItems,
  itemsPerPage,
  onPageChange,
  itemLabel = "data",
}: {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
}) {
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  if (totalItems === 0) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-950/90 border border-slate-800 rounded-2xl text-xs w-full shadow-lg">
      <div className="text-slate-400">
        Menampilkan{" "}
        <span className="font-bold text-white">
          {(currentPage - 1) * itemsPerPage + 1}
        </span>{" "}
        -{" "}
        <span className="font-bold text-white">
          {Math.min(currentPage * itemsPerPage, totalItems)}
        </span>{" "}
        dari{" "}
        <span className="font-bold text-emerald-400">{totalItems}</span> {itemLabel}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
          className="px-3.5 py-1.5 bg-slate-900 border border-slate-700 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all cursor-pointer"
        >
          ← Sebelumnya
        </button>
        <span className="px-3 py-1.5 bg-slate-900 text-slate-300 rounded-xl font-mono text-[11px] border border-slate-800 font-semibold">
          Halaman <strong className="text-emerald-400">{currentPage}</strong> dari <strong>{totalPages}</strong>
        </span>
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
          className="px-3.5 py-1.5 bg-slate-900 border border-slate-700 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all cursor-pointer"
        >
          Selanjutnya →
        </button>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<
    | "overview"
    | "schools"
    | "classes"
    | "users"
    | "ppdb"
    | "programs"
    | "teachers"
    | "students"
    | "attendance"
    | "teacher-attendance"
    | "teacher-progress"
    | "spp"
    | "additional-fees"
    | "payment-settings"
    | "announcements"
    | "leave-requests"
    | "schedules"
    | "gallery"
    | "testimonials"
    | "profile"
    | "les-sd"
    | "student-grades"
  >("overview");
  const mainContentRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      mainContentRef.current?.scrollTo({ top: 0, behavior: "auto" });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [activeTab]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Theme state (Dark / Light Theme)
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const savedTheme = localStorage.getItem("admin_theme");
        if (savedTheme === "light" || savedTheme === "dark") {
          setTheme(savedTheme);
        }
      } catch (e) {}
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("admin_theme", nextTheme);
      } catch (e) {}
    }
  };

  // Helper YouTube embed URL formatter
  const getYoutubeEmbedUrl = (url?: string) => {
    if (!url) return "https://www.youtube.com/embed/dQw4w9WgXcQ";
    let trimmed = url.trim();
    if (trimmed.includes("embed/")) return trimmed;
    if (trimmed.includes("watch?v=")) {
      const id = trimmed.split("watch?v=")[1]?.split("&")[0];
      return id ? `https://www.youtube.com/embed/${id}` : trimmed;
    }
    if (trimmed.includes("youtu.be/")) {
      const id = trimmed.split("youtu.be/")[1]?.split("?")[0];
      return id ? `https://www.youtube.com/embed/${id}` : trimmed;
    }
    if (trimmed.includes("shorts/")) {
      const id = trimmed.split("shorts/")[1]?.split("?")[0];
      return id ? `https://www.youtube.com/embed/${id}` : trimmed;
    }
    return trimmed;
  };

  // Image & Document Modal Preview State
  const [previewModal, setPreviewModal] = useState<{ isOpen: boolean; src: string | null; title: string }>({
    isOpen: false,
    src: null,
    title: "Pratinjau Berkas",
  });

  const handleOpenPreview = (src: string | null, title: string = "Pratinjau Berkas") => {
    if (src) {
      setPreviewModal({ isOpen: true, src, title });
    }
  };

  // Video YouTube Edit Modal State
  const [editingVideoModal, setEditingVideoModal] = useState(false);
  const [videoInputUrl, setVideoInputUrl] = useState("");

  // Presensi Guru Filter States
  const [teacherAttDateFilter, setTeacherAttDateFilter] = useState("");
  const [teacherAttTeacherFilter, setTeacherAttTeacherFilter] = useState("ALL");
  const [teacherAttStatusFilter, setTeacherAttStatusFilter] = useState("ALL");

  // Kelola Siswa Class Placement & Branch Filter State
  const [selectedClassStatusFilter, setSelectedClassStatusFilter] = useState<"ALL" | "UNASSIGNED" | "ASSIGNED">("ALL");
  const [selectedStudentBranchFilter, setSelectedStudentBranchFilter] = useState<string>("ALL");
  const [modalClassesList, setModalClassesList] = useState<any[]>([]);

  // Multi-School & Admin Users States
  const [schoolsList, setSchoolsList] = useState<any[]>([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>("ALL");
  const [editingSchool, setEditingSchool] = useState<any | null>(null);

  // Master Kelas & Class Filter States
  const [classesList, setClassesList] = useState<any[]>([]);
  const [editingClassRoom, setEditingClassRoom] = useState<any | null>(null);
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>("ALL");

  const [adminUsersList, setAdminUsersList] = useState<any[]>([]);
  const [editingAdminUser, setEditingAdminUser] = useState<any | null>(null);

  // Data States & Pagination
  const [ppdbList, setPpdbList] = useState<any[]>([]);
  const [ppdbStatusFilter, setPpdbStatusFilter] = useState("ALL");
  const [ppdbSchoolFilter, setPpdbSchoolFilter] = useState("ALL");
  const [ppdbSearch, setPpdbSearch] = useState("");
  const [selectedPpdb, setSelectedPpdb] = useState<any | null>(null);
  const [ppdbPage, setPpdbPage] = useState(1);
  const [ppdbItemsPerPage, setPpdbItemsPerPage] = useState(10);

  // Pagination States for All Admin & Finance Sections
  const [sppPage, setSppPage] = useState(1);
  const sppItemsPerPage = 12;

  const [sppRecordsPage, setSppRecordsPage] = useState(1);
  const sppRecordsItemsPerPage = 12;

  const [studentsPage, setStudentsPage] = useState(1);
  const studentsItemsPerPage = 12;

  const [additionalFeesPage, setAdditionalFeesPage] = useState(1);
  const additionalFeesItemsPerPage = 12;

  const [attendancePage, setAttendancePage] = useState(1);
  const attendanceItemsPerPage = 15;

  const [teacherAttPage, setTeacherAttPage] = useState(1);
  const teacherAttItemsPerPage = 15;

  const [teachersPage, setTeachersPage] = useState(1);
  const teachersItemsPerPage = 12;

  const [schedulesPage, setSchedulesPage] = useState(1);
  const schedulesItemsPerPage = 12;

  const [leaveRequestsPage, setLeaveRequestsPage] = useState(1);
  const leaveRequestsItemsPerPage = 10;

  const [announcementsPage, setAnnouncementsPage] = useState(1);
  const announcementsItemsPerPage = 10;

  const [usersPage, setUsersPage] = useState(1);
  const usersItemsPerPage = 10;

  const [programsList, setProgramsList] = useState<any[]>([]);
  const [editingProgram, setEditingProgram] = useState<any | null>(null);

  const [teachersList, setTeachersList] = useState<any[]>([]);
  const [editingTeacher, setEditingTeacher] = useState<any | null>(null);

  const [studentsList, setStudentsList] = useState<any[]>([]);
  const [editingStudent, setEditingStudent] = useState<any | null>(null);
  const [studentSearchQuery, setStudentSearchQuery] = useState<string>("");
  const [sppSearchQuery, setSppSearchQuery] = useState<string>("");
  const [selectedHomeroomFilter, setSelectedHomeroomFilter] = useState<string>("ALL");
  const [teacherProgressList, setTeacherProgressList] = useState<any[]>([]);
  const [selectedProgressMonth, setSelectedProgressMonth] = useState<string>("ALL");
  const [teacherProgressModal, setTeacherProgressModal] = useState<{
    isOpen: boolean;
    teacherId: string;
    teacherName: string;
    month: string;
    programTitle: string;
    hoursTaught: number;
    targetHours: number;
    evaluatedStudentsCount: number;
    notes: string;
  }>({
    isOpen: false,
    teacherId: "",
    teacherName: "",
    month: "Juli 2026",
    programTitle: "Program Belajar Sentra TK A",
    hoursTaught: 36,
    targetHours: 40,
    evaluatedStudentsCount: 15,
    notes: "",
  });

  // Modal Detail History Pusat Progresif Fitur Sistem
  const [progressiveHistoryModal, setProgressiveHistoryModal] = useState<{
    isOpen: boolean;
    selectedTeacherId: string;
    selectedSchoolId: string;
    startDate: string;
    endDate: string;
    activeSubTab: "summary" | "attendance_logs" | "monthly_records";
    searchQuery: string;
  }>({
    isOpen: false,
    selectedTeacherId: "ALL",
    selectedSchoolId: "ALL",
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
    activeSubTab: "summary",
    searchQuery: "",
  });

  const [copiedBankNo, setCopiedBankNo] = useState<boolean>(false);
  const handleCopyBankAccount = (accountNo: string) => {
    navigator.clipboard.writeText(accountNo.replace(/\s+/g, ""));
    setCopiedBankNo(true);
    setTimeout(() => setCopiedBankNo(false), 2500);
  };

  const [collapsedSidebarGroups, setCollapsedSidebarGroups] = useState<Record<string, boolean>>({});
  const toggleSidebarGroup = (groupKey: string) => {
    setCollapsedSidebarGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  const [teacherCredentialModal, setTeacherCredentialModal] = useState<{
    isOpen: boolean;
    loading: boolean;
    teacherId: string;
    teacherName: string;
    role: string;
    assignedClass: string;
    schoolName: string;
    username: string;
    password: string;
    passwordAvailable: boolean;
    qrCode: string;
    qrDataUrl?: string;
  }>({
    isOpen: false,
    loading: false,
    teacherId: "",
    teacherName: "",
    role: "",
    assignedClass: "",
    schoolName: "",
    username: "",
    password: "",
    passwordAvailable: false,
    qrCode: "",
    qrDataUrl: "",
  });
  const [dailyGradesList, setDailyGradesList] = useState<any[]>([]);
  const [dailyGradeModal, setDailyGradeModal] = useState<{
    isOpen: boolean;
    studentId: string;
    studentName: string;
    subject: string;
    score: number;
    date: string;
    notes: string;
  }>({
    isOpen: false,
    studentId: "",
    studentName: "",
    subject: "Moral & Agama",
    score: 0,
    date: new Date().toISOString().split("T")[0],
    notes: "",
  });
  const [sendingAccount, setSendingAccount] = useState<boolean>(false);

  // Additional Fees States
  const [additionalFeesList, setAdditionalFeesList] = useState<any[]>([]);
  const [additionalFeeSearch, setAdditionalFeeSearch] = useState<string>("");
  const [additionalFeeStatusFilter, setAdditionalFeeStatusFilter] = useState<string>("ALL");
  const [additionalFeeCategoryFilter, setAdditionalFeeCategoryFilter] = useState<string>("ALL");
  const [editingAdditionalFee, setEditingAdditionalFee] = useState<any | null>(null);
  const [feeComponentsList, setFeeComponentsList] = useState<any[]>([]);
  const [editingFeeComponent, setEditingFeeComponent] = useState<any | null>(null);

  // Bank Accounts & Payment Methods States
  const [bankAccountsList, setBankAccountsList] = useState<any[]>([]);
  const [editingBankAccount, setEditingBankAccount] = useState<any | null>(null);
  const [uploadingQris, setUploadingQris] = useState<boolean>(false);
  const [selectedCredentialModal, setSelectedCredentialModal] = useState<{
    studentName: string;
    username: string;
    password: string;
    parentEmail?: string;
    parentPhone?: string;
    waUrl?: string | null;
    emailSent?: boolean;
    qrCode?: string;
    qrDataUrl?: string;
  } | null>(null);
  const [credentialsCopied, setCredentialsCopied] = useState<boolean>(false);
  const [savingQrisToggle, setSavingQrisToggle] = useState<boolean>(false);
  const [studentQrModal, setStudentQrModal] = useState<{
    isOpen: boolean;
    student: any | null;
    qrDataUrl: string;
  }>({
    isOpen: false,
    student: null,
    qrDataUrl: "",
  });

  const [attendanceList, setAttendanceList] = useState<any[]>([]);
  const [editingAttendance, setEditingAttendance] = useState<any | null>(null);

  const [sppList, setSppList] = useState<any[]>([]);
  const [editingSpp, setEditingSpp] = useState<any | null>(null);
  const [uploadingEditingSppProof, setUploadingEditingSppProof] = useState(false);
  const [uploadingSppProof, setUploadingSppProof] = useState(false);
  const [sppStatusFilter, setSppStatusFilter] = useState<string>("ALL");
  const [sppViewMode, setSppViewMode] = useState<"students" | "records">("students");
  const [studentSppHistoryModal, setStudentSppHistoryModal] = useState<{
    isOpen: boolean;
    student: any | null;
  }>({
    isOpen: false,
    student: null,
  });
  const [kwitansiModal, setKwitansiModal] = useState<{
    isOpen: boolean;
    spp: any | null;
    student: any | null;
  }>({
    isOpen: false,
    spp: null,
    student: null,
  });
  const [sppPaymentModal, setSppPaymentModal] = useState<{
    isOpen: boolean;
    studentId: string;
    studentName: string;
    nisn: string;
    className: string;
    month: string;
    amount: number;
    paymentMethod: string;
    proofUrl: string;
    note: string;
    uploading: boolean;
  }>({
    isOpen: false,
    studentId: "",
    studentName: "",
    nisn: "",
    className: "",
    month: "Juli 2026",
    amount: 350000,
    paymentMethod: "TRANSFER_BCA",
    proofUrl: "",
    note: "",
    uploading: false,
  });

  const [announcementsList, setAnnouncementsList] = useState<any[]>([]);
  const [editingAnnouncement, setEditingAnnouncement] = useState<any | null>(null);

  // Change Password Modal State
  const [changePasswordModal, setChangePasswordModal] = useState<{
    isOpen: boolean;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
    submitting: boolean;
  }>({
    isOpen: false,
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    submitting: false,
  });

  const [leaveRequestsList, setLeaveRequestsList] = useState<any[]>([]);
  const [editingLeaveRequest, setEditingLeaveRequest] = useState<any | null>(null);
  const [leaveStatusFilter, setLeaveStatusFilter] = useState<string>("ALL");
  const [leaveUploading, setLeaveUploading] = useState<boolean>(false);
  const [teacherAttendanceList, setTeacherAttendanceList] = useState<any[]>([]);

  // QR Code Presensi Modal State
  const [qrModal, setQrModal] = useState<{
    isOpen: boolean;
    type: "STUDENT" | "TEACHER";
    inputCode: string;
    scanning: boolean;
    result: any | null;
    error: string | null;
  }>({
    isOpen: false,
    type: "STUDENT",
    inputCode: "",
    scanning: false,
    result: null,
    error: null,
  });

  // Detail Plotting Kelas Modal State
  const [selectedDetailClass, setSelectedDetailClass] = useState<any | null>(null);
  const [addStudentToClassModal, setAddStudentToClassModal] = useState<boolean>(false);
  const [selectedStudentToAdd, setSelectedStudentToAdd] = useState<string>("");

  // =========================================================================
  // SISTEM PENGELOLAAN TOMBOL BACK UNTUK MODAL / POP-UP
  // Mencegah navigasi keluar / logout saat modal sedang terbuka ketika tombol Back ditekan
  // =========================================================================
  const [isChildModalOpen, setIsChildModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const handleChildModalState = (e: any) => {
      setIsChildModalOpen(Boolean(e.detail?.isOpen));
    };
    window.addEventListener("child-modal-state-change", handleChildModalState);
    return () => window.removeEventListener("child-modal-state-change", handleChildModalState);
  }, []);

  const isAnyModalOpen = Boolean(
    previewModal.isOpen ||
    selectedPpdb ||
    selectedDetailClass ||
    addStudentToClassModal ||
    selectedCredentialModal ||
    qrModal.isOpen ||
    teacherProgressModal.isOpen ||
    teacherCredentialModal.isOpen ||
    progressiveHistoryModal.isOpen ||
    studentSppHistoryModal.isOpen ||
    sppPaymentModal.isOpen ||
    dailyGradeModal.isOpen ||
    editingVideoModal ||
    isChildModalOpen
  );

  const isAnyModalOpenRef = useRef(isAnyModalOpen);
  isAnyModalOpenRef.current = isAnyModalOpen;

  const closeAllModals = useCallback(() => {
    let closed = false;
    if (previewModal.isOpen) {
      setPreviewModal((prev) => ({ ...prev, isOpen: false, src: null }));
      closed = true;
    }
    if (selectedPpdb) {
      setSelectedPpdb(null);
      closed = true;
    }
    if (selectedDetailClass) {
      setSelectedDetailClass(null);
      closed = true;
    }
    if (addStudentToClassModal) {
      setAddStudentToClassModal(false);
      closed = true;
    }
    if (selectedCredentialModal) {
      setSelectedCredentialModal(null);
      closed = true;
    }
    if (qrModal.isOpen) {
      setQrModal((prev) => ({ ...prev, isOpen: false }));
      closed = true;
    }
    if (studentQrModal.isOpen) {
      setStudentQrModal((prev) => ({ ...prev, isOpen: false, student: null, qrDataUrl: "" }));
      closed = true;
    }
    if (teacherProgressModal.isOpen) {
      setTeacherProgressModal((prev) => ({ ...prev, isOpen: false }));
      closed = true;
    }
    if (teacherCredentialModal.isOpen) {
      setTeacherCredentialModal((prev) => ({ ...prev, isOpen: false }));
      closed = true;
    }
    if (progressiveHistoryModal.isOpen) {
      setProgressiveHistoryModal((prev) => ({ ...prev, isOpen: false }));
      closed = true;
    }
    if (studentSppHistoryModal.isOpen) {
      setStudentSppHistoryModal((prev) => ({ ...prev, isOpen: false, student: null }));
      closed = true;
    }
    if (kwitansiModal.isOpen) {
      setKwitansiModal({ isOpen: false, spp: null, student: null });
      closed = true;
    }
    if (sppPaymentModal.isOpen) {
      setSppPaymentModal((prev) => ({ ...prev, isOpen: false }));
      closed = true;
    }
    if (dailyGradeModal.isOpen) {
      setDailyGradeModal((prev) => ({ ...prev, isOpen: false }));
      closed = true;
    }
    if (editingVideoModal) {
      setEditingVideoModal(false);
      closed = true;
    }
    if (editingStudent) {
      setEditingStudent(null);
      closed = true;
    }
    if (editingTeacher) {
      setEditingTeacher(null);
      closed = true;
    }
    if (editingClassRoom) {
      setEditingClassRoom(null);
      closed = true;
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("close-child-modals"));
    }

    return closed;
  }, [
    previewModal.isOpen,
    selectedPpdb,
    selectedDetailClass,
    addStudentToClassModal,
    selectedCredentialModal,
    qrModal.isOpen,
    studentQrModal.isOpen,
    teacherProgressModal.isOpen,
    teacherCredentialModal.isOpen,
    progressiveHistoryModal.isOpen,
    studentSppHistoryModal.isOpen,
    sppPaymentModal.isOpen,
    dailyGradeModal.isOpen,
    editingVideoModal,
    editingStudent,
    editingTeacher,
    editingClassRoom,
    editingProgram,
  ]);

  // Tutup modal menggunakan tombol Escape keyboard tanpa memanipulasi history browser
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeAllModals();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeAllModals]);

  // Helper & Memos untuk Hak Akses & Data Akun Orang Tua (ORTU / ORANG_TUA)
  const isParent = admin?.role === "ORTU" || admin?.role === "ORANG_TUA";
  const isBranchAdmin = admin?.role === "ADMIN_CABANG" || admin?.role === "ADMIN_SEKOLAH";
  const isSuperAdmin = admin?.role === "SUPER_ADMIN" || admin?.role === "ADMIN_PUSAT";

  const parentChildren = useMemo(() => {
    if (!isParent || !admin) return [];
    const adminId = admin.id;
    const adminUsername = (admin.username || "").trim().toLowerCase();
    const adminPhone = (admin.phone || (admin as any).parentPhone || "").replace(/\D/g, "");
    const adminEmail = (admin.email || (admin as any).parentEmail || "").trim().toLowerCase();
    const adminName = (admin.name || "").trim().toLowerCase();
    const cleanAdminName = adminName.replace(/^wali\s+/i, "").trim();

    return studentsList.filter((s) => {
      if (adminId && s.id === adminId) return true;
      const sUsername = (s.username || "").trim().toLowerCase();
      const sNisn = (s.nisn || "").trim().toLowerCase();
      if (adminUsername && (sUsername === adminUsername || sNisn === adminUsername)) return true;

      const sPhone = (s.parentPhone || "").replace(/\D/g, "");
      if (adminPhone && sPhone && (adminPhone === sPhone || adminPhone.endsWith(sPhone) || sPhone.endsWith(adminPhone))) {
        return true;
      }

      const sEmail = (s.parentEmail || "").trim().toLowerCase();
      if (adminEmail && sEmail && adminEmail === sEmail) return true;

      const sParentName = (s.parentName || "").trim().toLowerCase();
      if (sParentName && adminName) {
        if (sParentName === adminName || sParentName.includes(adminName) || adminName.includes(sParentName)) {
          return true;
        }
      }

      const sName = (s.name || "").trim().toLowerCase();
      if (cleanAdminName && sName) {
        if (sName === cleanAdminName || sName.includes(cleanAdminName) || cleanAdminName.includes(sName)) {
          return true;
        }
      }

      return false;
    });
  }, [isParent, admin, studentsList]);

  const parentChildrenIds = useMemo(() => parentChildren.map((c) => c.id), [parentChildren]);
  const parentChildrenNames = useMemo(() => parentChildren.map((c) => c.name.toLowerCase()), [parentChildren]);

  const myAttendanceList = useMemo(() => {
    if (!isParent) return attendanceList;
    return attendanceList.filter((att) => {
      const sName = (att.studentName || "").toLowerCase();
      return (
        (att.studentId && parentChildrenIds.includes(att.studentId)) ||
        parentChildrenNames.some((n) => sName.includes(n) || n.includes(sName))
      );
    });
  }, [isParent, attendanceList, parentChildrenIds, parentChildrenNames]);

  const mySppList = useMemo(() => {
    if (!isParent) return sppList;
    return sppList.filter((spp) => {
      const sName = (spp.studentName || "").toLowerCase();
      return (
        (spp.studentId && parentChildrenIds.includes(spp.studentId)) ||
        parentChildren.some((c) => c.nisn === spp.nisn) ||
        parentChildrenNames.some((n) => sName.includes(n) || n.includes(sName))
      );
    });
  }, [isParent, sppList, parentChildren, parentChildrenIds, parentChildrenNames]);

  const myAnnouncementsList = useMemo(() => {
    if (!isParent) return announcementsList;
    return announcementsList.filter((ann) => {
      const target = (ann.targetRole || "Semua").trim().toLowerCase();
      return (
        target === "semua" ||
        target === "siswa" ||
        target.includes("ortu") ||
        target.includes("wali")
      );
    });
  }, [isParent, announcementsList]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (changePasswordModal.newPassword !== changePasswordModal.confirmPassword) {
      showMessage("Konfirmasi password baru tidak cocok!", "error");
      return;
    }
    if (changePasswordModal.newPassword.length < 6) {
      showMessage("Password baru minimal 6 karakter!", "error");
      return;
    }
    setChangePasswordModal((prev) => ({ ...prev, submitting: true }));
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: changePasswordModal.currentPassword,
          newPassword: changePasswordModal.newPassword,
          confirmPassword: changePasswordModal.confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Gagal mengubah password");

      showMessage("Password Anda berhasil diperbarui!", "success");
      setChangePasswordModal({
        isOpen: false,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
        submitting: false,
      });
    } catch (err: any) {
      showMessage(err.message || "Gagal mengubah password", "error");
      setChangePasswordModal((prev) => ({ ...prev, submitting: false }));
    }
  };

  const handlePlotStudent = async (studentId: string, targetClassId: string | null, action?: "REMOVE") => {
    try {
      const res = await fetch("/api/classes/plot-student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, targetClassId, action }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(data.message, "success");
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  // Plotting Wali Kelas Modal State
  const [plottingModal, setPlottingModal] = useState<{
    isOpen: boolean;
    teacherId: string;
    teacherName: string;
    assignedClass: string;
  }>({
    isOpen: false,
    teacherId: "",
    teacherName: "",
    assignedClass: "",
  });

  const [schedulesList, setSchedulesList] = useState<any[]>([]);
  const [editingSchedule, setEditingSchedule] = useState<any | null>(null);

  const [galleryList, setGalleryList] = useState<any[]>([]);
  const [newGalleryTitle, setNewGalleryTitle] = useState("");
  const [newGalleryImage, setNewGalleryImage] = useState("");
  const [newGalleryOrder, setNewGalleryOrder] = useState<number>(0);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  const [testimonialsList, setTestimonialsList] = useState<any[]>([]);
  const [editingTestimonial, setEditingTestimonial] = useState<any | null>(null);

  const [siteProfile, setSiteProfile] = useState<any>({
    heroBadge: "",
    heroTitle: "",
    heroSubtitle: "",
    heroMascotUrl: "",
    ctaTitle: "",
    ctaSubtitle: "",
    phone: "",
    instagram: "",
    facebook: "",
    address: "",
    helpTitle: "Butuh Bantuan?",
    helpSubtitle: "Tim kami siap membantu anda setiap hari!",
    helpHours: "Senin - Sabtu | 08.00 - 17.00 WIB",
    importantNotice: "Pastikan data yang dimasukan pada form pendaftaran sudah sesuai",
  });

  // QR Code Camera scanner integration using html5-qrcode
  useEffect(() => {
    let html5QrCode: any = null;
    let isActive = true;

    if (qrModal.isOpen) {
      const initScanner = () => {
        const readerElement = document.getElementById("reader");
        if (!readerElement) {
          if (isActive) {
            setTimeout(initScanner, 100);
          }
          return;
        }

        import("html5-qrcode").then((module) => {
          if (!isActive) return;
          try {
            html5QrCode = new module.Html5Qrcode("reader");
            html5QrCode.start(
              { facingMode: "environment" },
              {
                fps: 10,
                qrbox: { width: 220, height: 220 },
              },
              (decodedText: string) => {
                setQrModal((prev) => ({ ...prev, inputCode: decodedText }));
                handleScanQr(decodedText, qrModal.type);
                if (html5QrCode && html5QrCode.isScanning) {
                  html5QrCode.stop().catch((err: any) => console.error("Error stopping scanner", err));
                }
              },
              (errorMessage: string) => {
                // Quiet
              }
            ).catch((err: any) => {
              console.error("Error starting Html5Qrcode camera", err);
              setQrModal((prev) => ({ ...prev, error: "Kamera diblokir atau tidak tersedia. Masukkan kode secara manual di bawah." }));
            });
          } catch (e) {
            console.error("Html5Qrcode constructor error", e);
          }
        }).catch((err: any) => {
          console.error("Html5Qrcode dynamic import failed:", err);
        });
      };

      initScanner();
    }

    return () => {
      isActive = false;
      if (html5QrCode) {
        try {
          if (html5QrCode.isScanning) {
            html5QrCode.stop().catch((err: any) => console.error("Error stopping scanner on cleanup", err));
          }
        } catch (e) {
          console.error("Error stopping scanner during cleanup", e);
        }
      }
    };
  }, [qrModal.isOpen, qrModal.type]);

  // Real-time clock display
  const [currentTime, setCurrentTime] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString("id-ID", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }) + " • " + now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Check auth session
  useEffect(() => {
    fetch("/api/admin/me")
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) {
          router.push("/admin/login");
        } else {
          setAdmin(data.admin);
          const userRole = data.admin?.role;
          const isBranch = userRole === "ADMIN_CABANG" || userRole === "ADMIN_SEKOLAH" || userRole === "GURU";
          if (data.admin?.schoolId) {
            setSelectedSchoolId(data.admin.schoolId);
            if (isBranch && typeof window !== "undefined") {
              localStorage.setItem("admin_selectedSchoolId", data.admin.schoolId);
            }
          }
          loadSchools(data.admin);
          loadAdminUsers();
        }
      })
      .catch(() => router.push("/admin/login"));
  }, [router]);

  const loadSchools = async (currentAdmin?: any) => {
    try {
      const res = await fetch("/api/schools?all=true");
      const data = await res.json();
      if (data.success && data.data) {
        setSchoolsList(data.data);
        const activeAdmin = currentAdmin || admin;
        const userRole = activeAdmin?.role;
        const isBranch = userRole === "ADMIN_CABANG" || userRole === "ADMIN_SEKOLAH" || userRole === "GURU";

        if (isBranch && activeAdmin?.schoolId) {
          setSelectedSchoolId(activeAdmin.schoolId);
          if (typeof window !== "undefined") {
            localStorage.setItem("admin_selectedSchoolId", activeAdmin.schoolId);
          }
        } else if (typeof window !== "undefined") {
          try {
            const saved = localStorage.getItem("admin_selectedSchoolId");
            if (saved && (saved === "ALL" || data.data.some((s: any) => s.id === saved))) {
              setSelectedSchoolId(saved);
            }
          } catch (e) {}
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (editingStudent?.schoolId) {
      fetch(`/api/classes?schoolId=${editingStudent.schoolId}`)
        .then((r) => r.json())
        .then((res) => {
          if (res.success && res.data) {
            setModalClassesList(res.data);
          }
        })
        .catch(() => {});
    } else {
      setModalClassesList(classesList);
    }
  }, [editingStudent?.schoolId, classesList]);

  // Reset pagination when filters change
  useEffect(() => {
    setSppPage(1);
    setSppRecordsPage(1);
  }, [sppSearchQuery, sppStatusFilter, selectedHomeroomFilter, selectedSchoolId]);

  useEffect(() => {
    setStudentsPage(1);
  }, [studentSearchQuery, selectedClassStatusFilter, selectedClassFilter, selectedHomeroomFilter, selectedStudentBranchFilter, selectedSchoolId]);

  useEffect(() => {
    setAdditionalFeesPage(1);
  }, [additionalFeeSearch, additionalFeeCategoryFilter, additionalFeeStatusFilter, selectedSchoolId]);

  useEffect(() => {
    setAttendancePage(1);
  }, [selectedHomeroomFilter, selectedSchoolId]);

  useEffect(() => {
    setTeacherAttPage(1);
  }, [teacherAttDateFilter, teacherAttTeacherFilter, teacherAttStatusFilter, selectedSchoolId]);

  useEffect(() => {
    setLeaveRequestsPage(1);
  }, [leaveStatusFilter, selectedSchoolId]);

  const loadAdminUsers = async () => {
    try {
      const res = await fetch("/api/admin-users");
      const data = await res.json();
      if (data.success && data.data) {
        setAdminUsersList(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin User Handlers
  const handleSaveAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = !!editingAdminUser?.id;
      const url = isEdit ? `/api/admin-users/${editingAdminUser.id}` : "/api/admin-users";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingAdminUser),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(isEdit ? "User admin diperbarui" : "User admin baru ditambahkan", "success");
      setEditingAdminUser(null);
      loadAdminUsers();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAdminUser = async (id: string) => {
    if (!confirm("Hapus akun user admin ini?")) return;
    try {
      const res = await fetch(`/api/admin-users/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("User admin dihapus", "success");
      loadAdminUsers();
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  useEffect(() => {
    if (admin) {
      loadDataForSelectedSchool();
    }
  }, [selectedSchoolId, admin]);

  const loadDataForSelectedSchool = async () => {
    setLoading(true);
    try {
      const queryParam = selectedSchoolId && selectedSchoolId !== "ALL" ? `?schoolId=${selectedSchoolId}` : "";

      const [resPpdb, resProg, resTeach, resGal, resTest, resProf, resStud, resSched, resAtt, resLeave, resAnn, resSpp, resTeachAtt, resClasses, resDailyGrades, resTeachProg, resAddFees, resBanks, resFeeComponents] = await Promise.all([
        fetch(`/api/ppdb${queryParam}`).then((r) => r.json()),
        fetch(`/api/programs${queryParam}`).then((r) => r.json()),
        fetch(`/api/teachers${queryParam}`).then((r) => r.json()),
        fetch(`/api/gallery${queryParam}`).then((r) => r.json()),
        fetch(`/api/testimonials${queryParam}`).then((r) => r.json()),
        fetch(`/api/site-profile${queryParam}`).then((r) => r.json()),
        fetch(`/api/students${queryParam}`).then((r) => r.json()),
        fetch(`/api/schedules${queryParam}`).then((r) => r.json()),
        fetch(`/api/attendance${queryParam}`).then((r) => r.json()),
        fetch(`/api/leave-requests${queryParam}`).then((r) => r.json()),
        fetch(`/api/announcements${queryParam}`).then((r) => r.json()),
        fetch(`/api/spp${queryParam}`).then((r) => r.json()),
        fetch(`/api/teacher-attendance${queryParam}`).then((r) => r.json()),
        fetch(`/api/classes${queryParam}`).then((r) => r.json()),
        fetch(`/api/daily-grades${queryParam}`).then((r) => r.json()),
        fetch(`/api/teacher-progress${queryParam}`).then((r) => r.json()),
        fetch(`/api/additional-fees${queryParam}`).then((r) => r.json()),
        fetch(`/api/bank-accounts${queryParam}`).then((r) => r.json()),
        fetch(`/api/fee-components${queryParam}${queryParam ? "&" : "?"}includeInactive=true`).then((r) => r.json()),
      ]);

      if (resPpdb.success) setPpdbList(resPpdb.data || []);
      if (resProg.success) setProgramsList(resProg.data || []);
      if (resTeach.success) setTeachersList(resTeach.data || []);
      if (resGal.success) setGalleryList(resGal.data || []);
      if (resTest.success) setTestimonialsList(resTest.data || []);
      if (resProf.success && resProf.data) setSiteProfile(resProf.data);
      if (resStud.success) setStudentsList(resStud.data || []);
      if (resSched.success) setSchedulesList(resSched.data || []);
      if (resAtt.success) setAttendanceList(resAtt.data || []);
      if (resLeave.success) setLeaveRequestsList(resLeave.data || []);
      if (resAnn.success) setAnnouncementsList(resAnn.data || []);
      if (resSpp.success) setSppList(resSpp.data || []);
      if (resTeachAtt.success) setTeacherAttendanceList(resTeachAtt.data || []);
      if (resClasses.success) setClassesList(resClasses.data || []);
      if (resDailyGrades.success) setDailyGradesList(resDailyGrades.data || []);
      if (resTeachProg && resTeachProg.success) setTeacherProgressList(resTeachProg.data || []);
      if (resAddFees && resAddFees.success) setAdditionalFeesList(resAddFees.data || []);
      if (resBanks && resBanks.success) setBankAccountsList(resBanks.data || []);
      if (resFeeComponents && resFeeComponents.success) setFeeComponentsList(resFeeComponents.data || []);
    } catch (err: any) {
      showMessage("Gagal memuat data", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveClassRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = !!editingClassRoom?.id;
      const url = isEdit ? `/api/classes/${editingClassRoom.id}` : "/api/classes";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingClassRoom),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(isEdit ? "Master kelas diperbarui" : "Master kelas baru ditambahkan", "success");
      setEditingClassRoom(null);
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClassRoom = async (id: string) => {
    if (!confirm("Hapus master kelas ini?")) return;
    try {
      const res = await fetch(`/api/classes/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Master kelas dihapus", "success");
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  // QR Code Presensi Scanner Handlers
  const handleScanQr = async (qrText: string, type: "STUDENT" | "TEACHER") => {
    if (!qrText) return;
    setQrModal((prev) => ({ ...prev, scanning: true, error: null, result: null }));
    try {
      const endpoint = type === "STUDENT" ? "/api/attendance/scan-qr" : "/api/teacher-attendance/scan-qr";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qrData: qrText, adminRole: admin?.role }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      setQrModal((prev) => ({
        ...prev,
        scanning: false,
        result: data,
        inputCode: "",
      }));

      showMessage(data.message, "success");
      loadDataForSelectedSchool();
    } catch (err: any) {
      setQrModal((prev) => ({
        ...prev,
        scanning: false,
        error: err.message,
      }));
    }
  };

  // Batch Attendance for Wali Kelas
  const handleBatchAttendanceWaliKelas = async (targetClassName: string) => {
    const classStudents = studentsList.filter(
      (s) => s.className?.toLowerCase() === targetClassName?.toLowerCase()
    );
    if (classStudents.length === 0) {
      showMessage(`Tidak ada siswa terdaftar pada ${targetClassName}`, "error");
      return;
    }

    if (!confirm(`Tandai HADIR seluruh ${classStudents.length} murid di ${targetClassName}?`)) return;

    try {
      const batchData = classStudents.map((s) => ({
        studentId: s.id,
        studentName: s.name,
        className: s.className,
        status: "hadir",
        time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
        date: new Date().toISOString().split("T")[0],
      }));

      const res = await fetch("/api/attendance/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attendance: batchData }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(`Absensi Wali Kelas Berhasil! ${classStudents.length} murid ${targetClassName} dicatat HADIR.`, "success");
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  // Save Teacher Plotting (Wali Kelas)
  const handleSaveTeacherPlotting = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const teacher = teachersList.find((t) => t.id === plottingModal.teacherId);
      if (!teacher) throw new Error("Guru tidak ditemukan");

      const res = await fetch("/api/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: teacher.id,
          name: teacher.name,
          role: teacher.role,
          assignedClass: plottingModal.assignedClass,
          photoUrl: teacher.photoUrl,
          bio: teacher.bio,
          education: teacher.education,
          orderIndex: teacher.orderIndex,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(`Berhasil plotting ${teacher.name} sebagai Wali Kelas ${plottingModal.assignedClass}`, "success");
      setPlottingModal({ isOpen: false, teacherId: "", teacherName: "", assignedClass: "" });
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const showMessage = (text: string, type: "success" | "error") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  };

  const uploadFile = async (file: File, category: UploadCategory): Promise<string> => {
    const validationError = validateUploadFile(file, category);
    if (validationError) throw new Error(validationError);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("category", category);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 90_000);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || "Gagal mengunggah file");
      }
      return data.url;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new Error("Unggahan terlalu lama. Periksa koneksi lalu coba lagi.");
      }
      throw error;
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  // School Handlers
  const handleSaveSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = !!editingSchool?.id;
      const url = isEdit ? `/api/schools/${editingSchool.id}` : "/api/schools";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingSchool),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(isEdit ? "Cabang sekolah diperbarui" : "Cabang sekolah baru ditambahkan", "success");
      setEditingSchool(null);
      loadSchools();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSchool = async (id: string) => {
    if (!confirm("Hapus cabang sekolah ini beserta seluruh datanya?")) return;
    try {
      const res = await fetch(`/api/schools/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Cabang sekolah dihapus", "success");
      if (selectedSchoolId === id) setSelectedSchoolId("ALL");
      loadSchools();
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  // PPDB Handlers
  const handleUpdatePpdbStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/ppdb/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      setPpdbList((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
      if (selectedPpdb?.id === id) {
        setSelectedPpdb({ ...selectedPpdb, status });
      }

      if (status === "APPROVED") {
        // Automatically reload students list so the new student appears in Kelola Murid immediately
        const queryParam = selectedSchoolId && selectedSchoolId !== "ALL" ? `?schoolId=${selectedSchoolId}` : "";
        const resStud = await fetch(`/api/students${queryParam}`).then((r) => r.json());
        if (resStud.success) setStudentsList(resStud.data || []);

        if (data.accountInfo && data.accountInfo.username) {
          const ppdbItem = ppdbList.find((p) => p.id === id) || selectedPpdb;
          const cleanPhone = (ppdbItem?.noWhatsapp || "").replace(/[^0-9]/g, "");
          const formattedPhone = cleanPhone.startsWith("0") ? `62${cleanPhone.slice(1)}` : cleanPhone;
          const appUrl = window.location.origin;
          const waMsg = `Halo Bapak/Ibu ${ppdbItem?.namaOrtu || "Orang Tua"},\n\nPendaftaran PPDB ananda *${ppdbItem?.namaAnak}* telah DITERIMA!\n\nBerikut akun Portal Orang Tua:\n👤 Username: *${data.accountInfo.username}*\n🔑 Password: *${data.accountInfo.passwordStr}*\n\nSilakan login di: ${appUrl}/login`;

          setSelectedCredentialModal({
            studentName: ppdbItem?.namaAnak || "Siswa",
            username: data.accountInfo.username,
            password: data.accountInfo.passwordStr,
            parentEmail: ppdbItem?.email || "",
            parentPhone: ppdbItem?.noWhatsapp || "",
            emailSent: true,
            waUrl: formattedPhone ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(waMsg)}` : null,
          });
        }
        showMessage("PPDB disetujui & Akun Siswa otomatis dibuat!", "success");
      } else {
        showMessage(`Status PPDB diperbarui menjadi ${status}`, "success");
      }
    } catch (err: any) {
      showMessage(err.message || "Gagal mengubah status PPDB", "error");
    }
  };

  const handleOpenStudentQr = async (student: any) => {
    const code = student.qrCode || `STUDENT:${student.nisn || student.id}`;
    let qrDataUrl = "";
    try {
      qrDataUrl = await QRCode.toDataURL(code, { width: 350, margin: 2 });
    } catch (_) {}
    setStudentQrModal({
      isOpen: true,
      student,
      qrDataUrl,
    });
  };

  const handleToggleQrisActive = async () => {
    const currentVal = siteProfile?.isQrisActive !== false;
    const nextVal = !currentVal;
    setSavingQrisToggle(true);
    try {
      const targetSchoolId = siteProfile?.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id);
      const resProf = await fetch("/api/site-profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolId: targetSchoolId,
          isQrisActive: nextVal,
        }),
      });
      const dataProf = await resProf.json();
      if (!resProf.ok || !dataProf.success) throw new Error(dataProf.error);
      setSiteProfile((prev: any) => ({ ...prev, isQrisActive: nextVal }));
      showMessage(`Metode pembayaran QRIS berhasil ${nextVal ? "diaktifkan (Tampil di PPDB & Portal)" : "dinonaktifkan (Disembunyikan)"}!`, "success");
    } catch (err: any) {
      showMessage(err.message || "Gagal mengubah status QRIS", "error");
    } finally {
      setSavingQrisToggle(false);
    }
  };

  const handleSendStudentCredentials = async (studentId: string) => {
    setSendingAccount(true);
    try {
      const res = await fetch(`/api/students/${studentId}/send-credentials`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      let studentQrUrl = "";
      const codeText = data.data.student?.qrCode || `STUDENT:${data.data.username}`;
      try {
        studentQrUrl = await QRCode.toDataURL(codeText, { width: 300, margin: 2 });
      } catch (_) {}

      setSelectedCredentialModal({
        studentName: data.data.student.name,
        username: data.data.username,
        password: data.data.password,
        parentEmail: data.data.parentEmail || "",
        parentPhone: data.data.parentPhone || "",
        waUrl: data.data.waUrl,
        emailSent: data.data.emailSent,
        qrCode: codeText,
        qrDataUrl: studentQrUrl,
      });
      showMessage("Akun ortu berhasil dibuat & dikirim!", "success");
    } catch (err: any) {
      showMessage(err.message || "Gagal mengirim akun ortu", "error");
    } finally {
      setSendingAccount(false);
    }
  };

  const handleDeletePpdb = async (id: string) => {
    if (!confirm("Hapus data pendaftaran ini?")) return;
    try {
      const res = await fetch(`/api/ppdb/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Data pendaftaran dihapus", "success");
      setPpdbList((prev) => prev.filter((item) => item.id !== id));
      if (selectedPpdb?.id === id) setSelectedPpdb(null);
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  // Program Handlers
  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = !!editingProgram?.id;
      const url = isEdit ? `/api/programs/${editingProgram.id}` : "/api/programs";
      const method = isEdit ? "PUT" : "POST";

      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingProgram,
          schoolId: editingProgram.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(isEdit ? "Program diperbarui" : "Program baru ditambahkan", "success");
      setEditingProgram(null);
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProgram = async (id: string) => {
    if (!confirm("Hapus program ini?")) return;
    try {
      const res = await fetch(`/api/programs/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Program dihapus", "success");
      setProgramsList((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  const handleUploadProgramIcon = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProgram) return;
    if (file.size > 10 * 1024 * 1024) {
      showMessage(`Ukuran file icon (${(file.size / (1024 * 1024)).toFixed(1)} MB) melebihi batas maksimal 10MB`, "error");
      e.target.value = "";
      return;
    }
    try {
      setSaving(true);
      const url = await uploadFile(file, "programs");
      setEditingProgram((prev: any) => ({ ...prev, iconUrl: url }));
      showMessage("Icon program berhasil diunggah!", "success");
    } catch (err: any) {
      showMessage(err.message || "Gagal mengunggah icon program", "error");
    } finally {
      setSaving(false);
    }
  };

  // Teacher Handlers
  const handleSaveTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = !!editingTeacher?.id;
      const url = isEdit ? `/api/teachers/${editingTeacher.id}` : "/api/teachers";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingTeacher,
          schoolId: editingTeacher.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(isEdit ? "Data guru diperbarui" : "Guru baru ditambahkan", "success");
      setEditingTeacher(null);
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTeacher = async (id: string) => {
    if (!confirm("Hapus data guru ini?")) return;
    try {
      const res = await fetch(`/api/teachers/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Data guru dihapus", "success");
      setTeachersList((prev) => prev.filter((t) => t.id !== id));
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  const handleShowTeacherCredentials = async (teacherId: string) => {
    setTeacherCredentialModal({
      isOpen: true,
      loading: true,
      teacherId: "",
      teacherName: "",
      role: "",
      assignedClass: "",
      schoolName: "",
      username: "",
      password: "",
      passwordAvailable: false,
      qrCode: "",
    });

    try {
      const res = await fetch(`/api/teachers/${teacherId}/credentials`);
      const data = await res.json();
      if (data.success && data.data) {
        let teacherQrUrl = "";
        try {
          teacherQrUrl = await QRCode.toDataURL(data.data.qrCode || `TEACHER:${teacherId}`, { width: 300, margin: 2 });
        } catch (_) {}
        setTeacherCredentialModal({
          isOpen: true,
          loading: false,
          ...data.data,
          qrDataUrl: teacherQrUrl,
        });
      } else {
        showMessage(data.error || "Gagal memuat akun guru", "error");
        setTeacherCredentialModal((prev) => ({ ...prev, isOpen: false }));
      }
    } catch (err: any) {
      showMessage("Gagal memuat akun guru", "error");
      setTeacherCredentialModal((prev) => ({ ...prev, isOpen: false }));
    }
  };

  const handleResetTeacherPassword = async () => {
    if (!teacherCredentialModal.teacherId) return;
    if (!confirm("Reset password guru dan buat password sementara baru?")) return;

    setTeacherCredentialModal((prev) => ({ ...prev, loading: true }));
    try {
      const res = await fetch(
        `/api/teachers/${teacherCredentialModal.teacherId}/credentials`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      setTeacherCredentialModal((prev) => ({
        ...prev,
        loading: false,
        username: data.data.username,
        password: data.data.password,
        passwordAvailable: true,
      }));
      showMessage("Password guru berhasil di-reset dengan bcrypt", "success");
    } catch (err: any) {
      showMessage(err.message || "Gagal mereset password guru", "error");
      setTeacherCredentialModal((prev) => ({ ...prev, loading: false }));
    }
  };

  // Student Handlers
  const handleSaveStudent = async (e: React.FormEvent, addAnother = false) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = !!editingStudent?.id;
      const url = isEdit ? `/api/students/${editingStudent.id}` : "/api/students";
      const method = isEdit ? "PUT" : "POST";
      const resolvedSchoolId =
        admin?.role === "ADMIN_CABANG" || admin?.role === "ADMIN_SEKOLAH"
          ? admin.schoolId
          : editingStudent.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id);

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingStudent,
          schoolId: resolvedSchoolId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      if (!isEdit && data.parentAccount?.username) {
        showMessage(
          `Siswa "${data.data?.name}" berhasil ditambahkan! Akun Ortu: ${data.parentAccount.username} / Pass: ${data.parentAccount.password}`,
          "success"
        );
      } else {
        showMessage(isEdit ? "Data siswa diperbarui" : "Siswa baru berhasil ditambahkan", "success");
      }

      if (!isEdit && addAnother) {
        setEditingStudent({
          name: "",
          nisn: "",
          classId: editingStudent.classId || "",
          className: editingStudent.className || "Belum Ada Kelas",
          gender: "L",
          avatarUrl: "https://i.pravatar.cc/150",
          birthPlaceDate: "",
          parentName: "",
          parentPhone: "",
          parentEmail: "",
          address: "",
          username: "",
          password: "",
          createParentAccount: true,
          attendanceRate: 0.0,
          dailyGrade: 0.0,
          semesterGrade: 0.0,
          averageGrade: 0.0,
          schoolId: resolvedSchoolId,
        });
      } else {
        setEditingStudent(null);
      }
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStudent = async (id: string) => {
    if (!confirm("Hapus data siswa ini?")) return;
    try {
      const res = await fetch(`/api/students/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Data siswa dihapus", "success");
      setStudentsList((prev) => prev.filter((s) => s.id !== id));
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  const handleSaveDailyGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/daily-grades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dailyGradeModal),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(`Nilai harian ${dailyGradeModal.studentName} (${dailyGradeModal.subject}: ${dailyGradeModal.score}) berhasil disimpan & Nilai Akhir terkalkulasi!`, "success");
      setDailyGradeModal((prev) => ({ ...prev, isOpen: false, notes: "" }));
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDailyGrade = async (id: string) => {
    if (!confirm("Hapus catatan nilai harian ini?")) return;
    try {
      const res = await fetch(`/api/daily-grades/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Catatan nilai harian dihapus & Nilai Akhir dikalkulasi ulang!", "success");
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };
  // Attendance Handler
  const handleSaveAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingAttendance,
          schoolId: editingAttendance.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Presensi siswa berhasil dicatat!", "success");
      setEditingAttendance(null);
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  // Schedule Handlers
  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = !!editingSchedule?.id;
      const url = isEdit ? `/api/schedules/${editingSchedule.id}` : "/api/schedules";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingSchedule,
          schoolId: editingSchedule.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(isEdit ? "Jadwal diperbarui" : "Jadwal baru ditambahkan", "success");
      setEditingSchedule(null);
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSchedule = async (id: string) => {
    if (!confirm("Hapus jadwal ini?")) return;
    try {
      const res = await fetch(`/api/schedules/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Jadwal dihapus", "success");
      setSchedulesList((prev) => prev.filter((s) => s.id !== id));
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  // Announcement Handlers
  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingAnnouncement,
          schoolId: editingAnnouncement.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Pengumuman berhasil diterbitkan", "success");
      setEditingAnnouncement(null);
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (!confirm("Hapus pengumuman ini?")) return;
    try {
      const res = await fetch(`/api/announcements/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Pengumuman dihapus", "success");
      setAnnouncementsList((prev) => prev.filter((a) => a.id !== id));
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  // Leave Request Handlers
  const handleSaveLeaveRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/leave-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingLeaveRequest,
          schoolId: editingLeaveRequest.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Pengajuan izin/cuti mengajar berhasil dikirim!", "success");
      setEditingLeaveRequest(null);
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleUploadLeaveAttachment = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setLeaveUploading(true);
      const url = await uploadFile(file, "leave");
      setEditingLeaveRequest((prev: any) => ({ ...prev, attachment: url }));
      showMessage("Lampiran berhasil diunggah!", "success");
    } catch (err: any) {
      showMessage(err.message || "Gagal mengunggah lampiran", "error");
    } finally {
      setLeaveUploading(false);
    }
  };

  const handleUpdateLeaveStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/leave-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(`Status izin diubah menjadi ${status}`, "success");
      setLeaveRequestsList((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  const handleDeleteLeaveRequest = async (id: string) => {
    if (!confirm("Hapus pengajuan izin ini?")) return;
    try {
      const res = await fetch(`/api/leave-requests/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Pengajuan izin dihapus", "success");
      setLeaveRequestsList((prev) => prev.filter((l) => l.id !== id));
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  // SPP Handlers
  const handleSaveSpp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = !!editingSpp.id;
      const url = isEdit ? `/api/spp/${editingSpp.id}` : "/api/spp";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingSpp),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(isEdit ? "Detail Pembayaran SPP berhasil diperbarui" : "Catatan SPP berhasil ditambahkan", "success");
      setEditingSpp(null);
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSppStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/spp/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(`Status SPP diperbarui menjadi ${status}`, "success");
      setSppList((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  const handleDeleteSpp = async (id: string) => {
    if (!confirm("Hapus data SPP ini?")) return;
    try {
      const res = await fetch(`/api/spp/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Data SPP dihapus", "success");
      setSppList((prev) => prev.filter((s) => s.id !== id));
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  const handleUploadSppProof = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showMessage(`Ukuran file bukti transfer (${(file.size / (1024 * 1024)).toFixed(1)} MB) melebihi batas maksimal 10MB`, "error");
      e.target.value = "";
      return;
    }
    try {
      setSppPaymentModal((prev) => ({ ...prev, uploading: true }));
      const url = await uploadFile(file, "spp");
      setSppPaymentModal((prev) => ({ ...prev, proofUrl: url, uploading: false }));
      showMessage("Foto bukti transfer berhasil diunggah!", "success");
    } catch (err: any) {
      setSppPaymentModal((prev) => ({ ...prev, uploading: false }));
      showMessage(err.message || "Gagal mengunggah bukti transfer", "error");
    }
  };

  const handleUploadEditingSppProof = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showMessage(`Ukuran file kwitansi/bukti (${(file.size / (1024 * 1024)).toFixed(1)} MB) melebihi batas maksimal 10MB`, "error");
      e.target.value = "";
      return;
    }
    try {
      setUploadingEditingSppProof(true);
      const url = await uploadFile(file, "spp");
      setEditingSpp((prev: any) => (prev ? { ...prev, proofUrl: url } : prev));
      showMessage("Kwitansi / bukti pembayaran berhasil diunggah!", "success");
    } catch (err: any) {
      showMessage(err.message || "Gagal mengunggah kwitansi / bukti pembayaran", "error");
    } finally {
      setUploadingEditingSppProof(false);
      e.target.value = "";
    }
  };

  const handleSubmitSppPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sppPaymentModal.proofUrl && !sppPaymentModal.paymentMethod.includes("TUNAI")) {
      showMessage("Harap unggah foto bukti transfer/pembayaran terlebih dahulu", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/spp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: sppPaymentModal.studentId || undefined,
          studentName: sppPaymentModal.studentName || admin?.name || "Siswa",
          nisn: sppPaymentModal.nisn || "123456789",
          className: sppPaymentModal.className || "TK A",
          month: sppPaymentModal.month,
          amount: Number(sppPaymentModal.amount),
          status: "menunggu_konfirmasi",
          paymentMethod: (() => {
            if (sppPaymentModal.paymentMethod?.startsWith("BANK_")) {
              const bankId = sppPaymentModal.paymentMethod.replace("BANK_", "");
              const b = bankAccountsList.find((item) => item.id === bankId);
              return b ? `TRANSFER_${b.bankName.toUpperCase().replace(/\s+/g, "_")}` : sppPaymentModal.paymentMethod;
            }
            return sppPaymentModal.paymentMethod;
          })(),
          proofUrl: sppPaymentModal.proofUrl || null,
          note: sppPaymentModal.note || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Konfirmasi pembayaran SPP berhasil dikirim! Menunggu verifikasi admin.", "success");
      setSppPaymentModal((prev) => ({ ...prev, isOpen: false, proofUrl: "", note: "" }));
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  // Helper to clean and format Indonesian phone number for WhatsApp
  const cleanPhoneForWa = (phone?: string) => {
    if (!phone) return "";
    let p = phone.replace(/[^0-9]/g, "");
    if (p.startsWith("0")) {
      p = "62" + p.slice(1);
    }
    return p;
  };

  // WhatsApp Reminder Handler
  const handleSendWaReminder = (student: any, latestSpp?: any) => {
    if (!student) return;
    let phone = cleanPhoneForWa(student.parentPhone);
    if (!phone) {
      const inputPhone = prompt(
        `Nomor telepon orang tua untuk siswa "${student.name}" belum terdaftar.\nMasukkan nomor WhatsApp orang tua (contoh: 08123456789):`
      );
      if (!inputPhone) return;
      phone = cleanPhoneForWa(inputPhone);
      if (!phone || phone.length < 9) {
        alert("Nomor telepon tidak valid. Pengingat WA dibatalkan.");
        return;
      }
    }

    const currentMonthName = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(new Date());
    const monthTarget = latestSpp?.month || currentMonthName;
    const amountStr = latestSpp?.amount
      ? `Rp ${Number(latestSpp.amount).toLocaleString("id-ID")}`
      : "Rp 200.000";
    const parentSalutation = student.parentName ? `Bapak/Ibu ${student.parentName}` : "Bapak/Ibu Orang Tua / Wali";

    let statusNote = "Mohon untuk segera melakukan pembayaran SPP bulanan.";
    if (latestSpp?.status === "menunggu_konfirmasi") {
      statusNote = "Bukti transfer telah diterima dan saat ini sedang menunggu verifikasi oleh bagian administrasi.";
    } else if (latestSpp?.status === "lunas") {
      statusNote = "Status pembayaran SPP bulan ini tercatat: Lunas. Terima kasih atas partisipasi aktif Bapak/Ibu!";
    }

    const message = `Halo ${parentSalutation}, wali dari ananda *${student.name}* (Kelas: ${student.className || "TK"}).

Pemberitahuan dari Administrasi & Keuangan Sekolah:
📌 *Perihal:* Pengingat Pembayaran SPP Sekolah
📅 *Periode:* ${monthTarget}
💰 *Nominal:* ${amountStr}
ℹ️ *Keterangan:* ${statusNote}

Pembayaran dapat ditransfer melalui rekening resmi yayasan atau tunai di kantor tata usaha sekolah. Bukti pembayaran dapat diunggah melalui portal aplikasi sekolah atau langsung dikirimkan membalas pesan ini.

Terima kasih atas perhatian dan kerjasamanya. 🙏✨
_Tata Usaha & Keuangan Sekolah_`;

    const waUrl = `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank");
  };

  // Helper to group SPP records by month for the SPP History Modal
  const getStudentMonthlyGroups = (student: any, allSpp: any[]) => {
    if (!student) return [];
    // Find all SPP records for this student
    const studentRecords = allSpp.filter(
      (s) =>
        (s.studentId && s.studentId === student.id) ||
        (s.nisn && student.nisn && s.nisn === student.nisn) ||
        (s.studentName && student.name && s.studentName.trim().toLowerCase() === student.name.trim().toLowerCase())
    );

    // Group by month
    const groups: { [key: string]: any[] } = {};

    studentRecords.forEach((rec) => {
      let m = (rec.month || "").toLowerCase().trim();
      if (!m.startsWith("bulan ")) {
        // e.g. "Agustus 2026" -> "bulan agustus"
        const monthPart = m.split(" ")[0];
        m = `bulan ${monthPart || "pembayaran"}`;
      }
      if (!groups[m]) groups[m] = [];
      groups[m].push(rec);
    });

    // If no records in database yet, return empty array
    if (Object.keys(groups).length === 0) {
      return [];
    }

    return Object.keys(groups).map((monthLabel) => ({
      monthLabel,
      records: groups[monthLabel],
    }));
  };

  // Teacher Progress Handlers
  const handleSaveTeacherProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/teacher-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...teacherProgressModal,
          schoolId: selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id,
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        showMessage("Record raihan mengajar guru berhasil disimpan!", "success");
        setTeacherProgressList((prev) => [data.data, ...prev]);
        setTeacherProgressModal((prev) => ({ ...prev, isOpen: false }));
      } else {
        showMessage(data.error || "Gagal menyimpan raihan mengajar", "error");
      }
    } catch (err: any) {
      showMessage("Terjadi kesalahan jaringan", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTeacherProgress = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus record raihan mengajar ini?")) return;
    try {
      const res = await fetch(`/api/teacher-progress/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        showMessage("Record raihan mengajar berhasil dihapus", "success");
        setTeacherProgressList((prev) => prev.filter((item) => item.id !== id));
      } else {
        showMessage(data.error || "Gagal menghapus record", "error");
      }
    } catch (err) {
      showMessage("Gagal menghapus record", "error");
    }
  };

  // Gallery Handlers
  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGalleryImage) {
      showMessage("Pilih gambar terlebih dahulu", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolId: selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id,
          title: newGalleryTitle || "Kegiatan Belajar",
          imageUrl: newGalleryImage,
          folder: "gallery",
          orderIndex: Number(newGalleryOrder) > 0 ? Number(newGalleryOrder) : galleryList.length + 1,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Foto galeri ditambahkan", "success");
      setNewGalleryTitle("");
      setNewGalleryImage("");
      setNewGalleryOrder(0);
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGallery = async (id: string) => {
    if (!confirm("Hapus foto galeri ini?")) return;
    try {
      const res = await fetch(`/api/gallery/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Foto galeri dihapus", "success");
      setGalleryList((prev) => prev.filter((item) => item.id !== id));
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  // Testimonial Handlers
  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = !!editingTestimonial?.id;
      const url = isEdit ? `/api/testimonials/${editingTestimonial.id}` : "/api/testimonials";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingTestimonial,
          schoolId: editingTestimonial.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(isEdit ? "Testimoni diperbarui" : "Testimoni ditambahkan", "success");
      if (data.data) {
        if (isEdit) {
          setTestimonialsList((prev) =>
            prev.map((item) => (item.id === data.data.id ? data.data : item))
          );
        } else {
          setTestimonialsList((prev) => [data.data, ...prev]);
        }
      }
      setEditingTestimonial(null);
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (!confirm("Hapus testimoni ini?")) return;
    try {
      const res = await fetch(`/api/testimonials/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Testimoni dihapus", "success");
      setTestimonialsList((prev) => prev.filter((item) => item.id !== id));
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  // Generic Reorder Swap Handler
  const handleSwapOrder = async (
    type: "testimonials" | "teachers" | "programs" | "gallery",
    item: any,
    direction: "up" | "down"
  ) => {
    try {
      const res = await fetch("/api/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          schoolId: item.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id),
          id: item.id,
          direction,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Gagal mengubah urutan");

      showMessage("Urutan berhasil disesuaikan", "success");
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  // Site Profile Handler
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const targetSchoolId = siteProfile.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id);

      const res = await fetch("/api/site-profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...siteProfile,
          schoolId: targetSchoolId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Pengaturan website cabang sekolah berhasil disimpan!", "success");
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  // Fee component master handlers (soft-disable only; historical snapshots are retained).
  const handleSaveFeeComponent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = !!editingFeeComponent?.id;
      const response = await fetch("/api/fee-components", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingFeeComponent,
          schoolId:
            editingFeeComponent.schoolId ||
            (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error);

      showMessage(data.message || "Komponen biaya berhasil disimpan", "success");
      setEditingFeeComponent(null);
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message || "Gagal menyimpan komponen biaya", "error");
    } finally {
      setSaving(false);
    }
  };

  // Additional Fees Handlers
  const handleSaveAdditionalFee = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = !!editingAdditionalFee?.id;
      const url = "/api/additional-fees";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingAdditionalFee,
          schoolId: editingAdditionalFee.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(data.message || (isEdit ? "Biaya tambahan diperbarui" : "Tagihan biaya tambahan dibuat"), "success");
      setEditingAdditionalFee(null);
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAdditionalFee = async (id: string) => {
    if (!confirm("Hapus tagihan biaya tambahan ini?")) return;
    try {
      const res = await fetch(`/api/additional-fees?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Tagihan biaya tambahan dihapus", "success");
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  const handleUpdateAdditionalFeeStatus = async (id: string, status: string) => {
    try {
      const res = await fetch("/api/additional-fees", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status,
          paymentDate: status === "lunas" ? new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(`Status tagihan diperbarui ke ${status.replace("_", " ")}`, "success");
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  // Bank Account & QRIS Handlers
  const handleSaveBankAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = !!editingBankAccount?.id;
      const url = "/api/bank-accounts";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingBankAccount,
          schoolId: editingBankAccount.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(data.message || (isEdit ? "Rekening bank diperbarui" : "Rekening bank ditambahkan"), "success");
      setEditingBankAccount(null);
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBankAccount = async (id: string) => {
    if (!confirm("Hapus nomor rekening bank ini?")) return;
    try {
      const res = await fetch(`/api/bank-accounts?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage("Rekening bank berhasil dihapus", "success");
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  const handleToggleBankAccountStatus = async (id: string, currentStatus: boolean) => {
    try {
      const res = await fetch("/api/bank-accounts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isActive: !currentStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showMessage(`Rekening bank ${!currentStatus ? "diaktifkan" : "dinonaktifkan"}`, "success");
      loadDataForSelectedSchool();
    } catch (err: any) {
      showMessage(err.message, "error");
    }
  };

  const handleUploadQrisImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showMessage(`Ukuran file barcode QRIS (${(file.size / (1024 * 1024)).toFixed(1)} MB) melebihi batas maksimal 10MB`, "error");
      e.target.value = "";
      return;
    }
    setUploadingQris(true);
    try {
      const newUrl = await uploadFile(file, "qris");
      const targetSchoolId = siteProfile.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id);

      const resProf = await fetch("/api/site-profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...siteProfile,
          schoolId: targetSchoolId,
          qrisImageUrl: newUrl,
        }),
      });
      const dataProf = await resProf.json();
      if (!resProf.ok || !dataProf.success) throw new Error(dataProf.error);

      setSiteProfile((prev: any) => ({ ...prev, qrisImageUrl: newUrl }));
      showMessage("Gambar QRIS barcode berhasil diperbarui!", "success");
    } catch (err: any) {
      showMessage(err.message, "error");
    } finally {
      setUploadingQris(false);
    }
  };

  // Filtered PPDB List & Pagination Calculations
  const filteredPpdb = ppdbList.filter((item) => {
    const matchesStatus =
      ppdbStatusFilter === "ALL" || item.status === ppdbStatusFilter;
    const matchesSchool =
      ppdbSchoolFilter === "ALL" ||
      item.schoolId === ppdbSchoolFilter ||
      item.school?.id === ppdbSchoolFilter ||
      item.school?.code === ppdbSchoolFilter;
    const q = ppdbSearch.toLowerCase();
    const matchesSearch =
      !q ||
      item.namaAnak?.toLowerCase().includes(q) ||
      item.namaOrtu?.toLowerCase().includes(q) ||
      item.registrationNo?.toLowerCase().includes(q) ||
      item.noWhatsapp?.toLowerCase().includes(q);
    return matchesStatus && matchesSchool && matchesSearch;
  });

  const totalPpdbPages = Math.ceil(filteredPpdb.length / ppdbItemsPerPage) || 1;
  const paginatedPpdb = filteredPpdb.slice(
    (ppdbPage - 1) * ppdbItemsPerPage,
    ppdbPage * ppdbItemsPerPage
  );

  const additionalFeeComponents = feeComponentsList.filter(
    (component) => component.category === "ADDITIONAL" && component.isActive !== false
  );
  const defaultAdditionalFeeComponent = additionalFeeComponents[0];

  const activeSchoolName = schoolsList.find((s) => s.id === selectedSchoolId)?.name || "Semua Sekolah (Yayasan Level)";

  if (loading && !admin) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white text-sm space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center animate-pulse">
          <RefreshCw className="w-7 h-7 text-emerald-400 animate-spin" />
        </div>
        <p className="font-extrabold tracking-wider text-slate-300">Memuat Dashboard CMS YAPCHI...</p>
      </div>
    );
  }

  // Define Role-Based Structured Sidebar Menu Groups & Sub-menus
  const getSidebarMenuGroups = () => {
    const role = admin?.role;

    if (role === "ORTU" || role === "ORANG_TUA") {
      return [
        {
          id: "portal_ortu",
          title: "Portal Wali Murid",
          items: [
            { id: "overview", label: "Beranda Ananda", icon: Building, iconColor: "text-emerald-400" },
          ],
        },
        {
          id: "akademik_ananda",
          title: "Perkembangan & Kehadiran",
          items: [
            { id: "student-grades", label: "Monitoring Nilai Ananda", icon: Award, iconColor: "text-amber-400" },
            { id: "attendance", label: "Presensi Kehadiran", icon: CheckCircle, iconColor: "text-emerald-400", badge: myAttendanceList.length },
            { id: "schedules", label: "Jadwal Belajar KBM", icon: Clock, iconColor: "text-cyan-400", badge: schedulesList.length },
          ],
        },
        {
          id: "keuangan_ortu",
          title: "Keuangan & Tagihan SPP",
          items: [
            { id: "spp", label: "Pembayaran SPP TK", icon: CreditCard, iconColor: "text-amber-400", badge: mySppList.length },
          ],
        },
        {
          id: "program_les_sd",
          title: "Bimbingan Belajar SD",
          items: [
            { id: "les-sd", label: "Program Les SD", icon: BookOpen, iconColor: "text-emerald-400" },
          ],
        },
        {
          id: "info_sekolah_ortu",
          title: "Pusat Informasi",
          items: [
            { id: "announcements", label: "Pengumuman Sekolah", icon: Bell, iconColor: "text-purple-400", badge: myAnnouncementsList.length },
          ],
        },
      ];
    }

    if (role === "GURU") {
      return [
        {
          id: "dashboard_guru",
          title: "Dashboard Guru",
          items: [
            { id: "overview", label: "Ringkasan & Stats", icon: Building, iconColor: "text-emerald-400" },
          ],
        },
        {
          id: "kbm_kelas",
          title: "Kegiatan Belajar & Kelas",
          items: [
            { id: "students", label: "Penilaian & Data Murid", icon: GraduationCap, iconColor: "text-amber-400", badge: studentsList.length },
            { id: "attendance", label: "Presensi Siswa", icon: CheckCircle, iconColor: "text-emerald-400", badge: attendanceList.length },
            { id: "schedules", label: "Jadwal Mengajar KBM", icon: Clock, iconColor: "text-cyan-400", badge: schedulesList.length },
            { id: "classes", label: "Master Kelas & Siswa", icon: Layers, iconColor: "text-emerald-400", badge: classesList.length },
          ],
        },
        {
          id: "kepegawaian_guru",
          title: "Kepegawaian & Presensi",
          items: [
            { id: "teacher-attendance", label: "Presensi Mengajar Guru", icon: UserCheck, iconColor: "text-purple-400", badge: teacherAttendanceList.length },
            { id: "leave-requests", label: "Pengajuan Izin & Cuti", icon: FileCheck, iconColor: "text-rose-400", badge: leaveRequestsList.length },
          ],
        },
        {
          id: "bimbel_sd_guru",
          title: "Bimbingan Belajar SD",
          items: [
            { id: "les-sd", label: "Bimbingan Les SD (PIC)", icon: Award, iconColor: "text-purple-400" },
          ],
        },
        {
          id: "informasi_guru",
          title: "Informasi Sekolah",
          items: [
            { id: "announcements", label: "Pengumuman Sekolah", icon: Bell, iconColor: "text-purple-400", badge: myAnnouncementsList.length },
          ],
        },
      ];
    }

    // Default: Admin (SUPER_ADMIN, ADMIN_PUSAT, ADMIN_CABANG / ADMIN_SEKOLAH)
    const groups: Array<{
      id: string;
      title: string;
      items: Array<{
        id: any;
        label: string;
        icon: any;
        iconColor?: string;
        badge?: number;
      }>;
    }> = [
      {
        id: "dashboard_stats",
        title: "Dashboard & Stats",
        items: [
          { id: "overview", label: "Ringkasan & Stats", icon: Building, iconColor: "text-emerald-400" },
        ],
      },
      {
        id: "akademik_kesiswaan",
        title: "Akademik & Kesiswaan",
        items: [
          { id: "ppdb", label: "Pendaftaran PPDB", icon: Users, iconColor: "text-emerald-400", badge: ppdbList.length },
          { id: "students", label: "Kelola Data Siswa", icon: GraduationCap, iconColor: "text-blue-400", badge: studentsList.length },
          { id: "classes", label: "Master Kelas & Plotting", icon: Layers, iconColor: "text-emerald-400", badge: classesList.length },
          { id: "les-sd", label: "Kelola Les SD", icon: BookOpen, iconColor: "text-teal-400" },
          { id: "schedules", label: "Jadwal KBM", icon: Clock, iconColor: "text-cyan-400", badge: schedulesList.length },
          { id: "attendance", label: "Presensi Siswa", icon: CheckCircle, iconColor: "text-emerald-400", badge: attendanceList.length },
        ],
      },
      {
        id: "kepegawaian_guru",
        title: "Kepegawaian & Guru",
        items: [
          { id: "teachers", label: "Kelola Guru & Pengajar", icon: Award, iconColor: "text-emerald-400", badge: teachersList.length },
          { id: "teacher-attendance", label: "Presensi Guru", icon: UserCheck, iconColor: "text-purple-400", badge: teacherAttendanceList.length },
          { id: "teacher-progress", label: "Pusat Progresif Fitur", icon: TrendingUp, iconColor: "text-indigo-400", badge: teacherProgressList.length },
          { id: "leave-requests", label: "Izin & Cuti Guru", icon: FileCheck, iconColor: "text-rose-400", badge: leaveRequestsList.length },
        ],
      },
      {
        id: "keuangan_pembayaran",
        title: "Keuangan & Pembayaran",
        items: [
          { id: "spp", label: "SPP Siswa", icon: CreditCard, iconColor: "text-amber-400", badge: sppList.length },
          { id: "additional-fees", label: "Biaya Tambahan", icon: Layers, iconColor: "text-emerald-400", badge: additionalFeesList.length },
          { id: "payment-settings", label: "Metode Pembayaran", icon: QrCode, iconColor: "text-cyan-400", badge: bankAccountsList.length },
        ],
      },
      {
        id: "konten_publikasi",
        title: "Profil Web & Publikasi",
        items: [
          { id: "announcements", label: "Pengumuman", icon: Bell, iconColor: "text-purple-400", badge: announcementsList.length },
          { id: "programs", label: "Kelola Program Belajar", icon: BookOpen, iconColor: "text-emerald-400", badge: programsList.length },
          { id: "gallery", label: "Kelola Galeri", icon: ImageIcon, iconColor: "text-emerald-400", badge: galleryList.length },
          { id: "testimonials", label: "Kelola Testimoni", icon: MessageSquare, iconColor: "text-emerald-400", badge: testimonialsList.length },
          { id: "profile", label: "Pengaturan Website", icon: Settings, iconColor: "text-slate-400" },
        ],
      },
    ];

    if (role === "ADMIN_PUSAT" || role === "SUPER_ADMIN") {
      groups.push({
        id: "pengaturan_sistem",
        title: "Pengaturan Sistem",
        items: [
          { id: "schools", label: "Kelola Sekolah / Cabang", icon: SchoolIcon, iconColor: "text-emerald-400", badge: schoolsList.length },
          { id: "users", label: "User Admin & Akses", icon: ShieldCheck, iconColor: "text-purple-400", badge: adminUsersList.length },
        ],
      });
    }

    return groups;
  };

  const sidebarMenuGroups = getSidebarMenuGroups();

  const handleExportProgressiveCSV = () => {
    const headers = ["No", "Periode", "Cabang Sekolah", "Nama Guru", "Kelas / Jabatan", "Program Belajar", "Total Hadir (Hari)", "Total Jam Mengajar", "Rasio SPP", "Estimasi Hasil (Rp)"];
    const rows: string[][] = [];
    let no = 1;

    teachersList.forEach((teacher) => {
      if (progressiveHistoryModal.selectedTeacherId !== "ALL" && teacher.id !== progressiveHistoryModal.selectedTeacherId) return;
      if (progressiveHistoryModal.selectedSchoolId !== "ALL" && teacher.schoolId !== progressiveHistoryModal.selectedSchoolId) return;

      const schoolName = schoolsList.find((s) => s.id === teacher.schoolId)?.name || teacher.schoolName || "Smart Kids Sadjati";
      const assignedCls = classesList.find(
        (c) => c.homeroomTeacherId === teacher.id || c.id === teacher.classId
      );
      const plottedClass = assignedCls?.name || teacher.assignedClass || teacher.role;

      const schoolProgs = programsList.filter((p) => !p.schoolId || p.schoolId === teacher.schoolId);
      const sppAmounts = schoolProgs.map((p) => Number(p.sppAmount || 200000)).filter((a) => a > 0);
      const minSpp = sppAmounts.length > 0 ? Math.min(...sppAmounts) : 200000;
      const matchedProgram = schoolProgs[0] || programsList[0];
      const teacherSpp = Number(matchedProgram?.sppAmount || minSpp);
      const sppRatio = Math.max(Math.round((teacherSpp / Math.max(minSpp, 1)) * 100) / 100, 1.0);

      const teacherAtts = teacherAttendanceList.filter(
        (att) => att.teacherId === teacher.id && att.status === "hadir"
      );
      const hadirDays = teacherAtts.length;
      const hoursTaught = hadirDays * 3;
      const monthlyResult = Math.round(hadirDays * 50000 * sppRatio);

      rows.push([
        String(no++),
        `Bulan Berjalan (${new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })})`,
        schoolName,
        teacher.name,
        plottedClass,
        matchedProgram?.title || '-',
        String(hadirDays),
        `${hoursTaught} Jam`,
        `${sppRatio.toFixed(2)}x`,
        monthlyResult.toLocaleString('id-ID'),
      ]);
    });

    const escapeCsv = (val: string) => `"${(val || "").replace(/"/g, '""')}"`;
    const csvRows = [
      headers.map(escapeCsv).join(","),
      ...rows.map((row) => row.map(escapeCsv).join(","))
    ];
    const csvContent = "\uFEFF" + csvRows.join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Laporan_Pusat_Progresif_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showMessage("Data riwayat pusat progresif berhasil diunduh ke format CSV!", "success");
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${
      theme === "light"
        ? "admin-light-mode bg-slate-100 text-slate-800 selection:bg-emerald-600 selection:text-white"
        : "admin-dark-mode bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-white"
    }`}>
      {/* ULTRA-PREMIUM GLASSMORPHISM HEADER */}
      <header className="bg-slate-900/80 border-b border-slate-800/80 sticky top-0 z-30 backdrop-blur-xl px-3.5 sm:px-6 py-2.5 sm:py-3.5 flex flex-col xl:flex-row items-center justify-between gap-3 sm:gap-4 w-full max-w-full shadow-2xl">
        {/* BRAND TITLE & BADGES */}
        <div className="flex items-center gap-3 w-full xl:w-auto shrink-0 justify-between xl:justify-start">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative w-10 h-10 rounded-2xl bg-linear-to-br from-emerald-500 to-teal-700 p-0.5 shadow-lg shadow-emerald-500/20 shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center font-black text-emerald-400 text-xs">
                YAP
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-black text-base sm:text-lg text-white tracking-tight truncate">
                  YAPCHI CMS
                </h1>
                <span className="inline-flex items-center gap-1 bg-linear-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 text-[10px] uppercase font-black px-2 py-0.5 rounded-full border border-emerald-500/30 shrink-0">
                  <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                  Multi-Sekolah
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 truncate">Pusat Pengelolaan Yayasan & Cabang Sekolah</p>
            </div>
          </div>
        </div>

        {/* CENTER: SCHOOL BRANCH SWITCHER PILL (SUPER ADMIN / ADMIN PUSAT ONLY) */}
        {isSuperAdmin && (
          <div className="flex items-center gap-2 bg-slate-950/80 border border-slate-800 rounded-2xl px-3 py-1.5 w-full xl:w-72 2xl:w-80 shadow-inner shrink-0">
            <Building className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <SearchableSelect
                options={[
                  { value: "ALL", label: "🏢 Semua Sekolah (Yayasan Level)" },
                  ...schoolsList.map((sch) => ({
                    value: sch.id,
                    label: `🏫 ${sch.name}`,
                    sublabel: `Kode: ${sch.code}`,
                  })),
                ]}
                value={selectedSchoolId}
                onChange={(val) => {
                  setSelectedSchoolId(val);
                  if (typeof window !== "undefined") {
                    localStorage.setItem("admin_selectedSchoolId", val);
                  }
                }}
                variant={theme === "light" ? "light" : "dark"}
                placeholder="Pilih cabang..."
                searchPlaceholder="Cari sekolah..."
              />
            </div>
          </div>
        )}

        {/* BRANCH LABEL PILL FOR BRANCH ADMIN */}
        {!isSuperAdmin && !isParent && (
          <div className="flex items-center gap-2 bg-slate-950/80 border border-slate-800 rounded-2xl px-3 py-1.5 shadow-inner shrink-0">
            <Building className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-bold text-slate-200">
              {schoolsList.find((s) => s.id === selectedSchoolId)?.name || (admin?.schoolName || "Cabang Sekolah")}
            </span>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">
              Cabang Anda
            </span>
          </div>
        )}

        {/* RIGHT CONTROL ACTIONS */}
        <div className="flex items-center gap-1.5 sm:gap-2 xl:gap-2.5 w-full xl:w-auto justify-end flex-wrap sm:flex-nowrap shrink-0">
          <div className="hidden 2xl:flex items-center gap-2 text-[11px] text-slate-400 bg-slate-900/60 px-3 py-1.5 rounded-xl border border-slate-800 shrink-0">
            <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{currentTime}</span>
          </div>

          {/* THEME TOGGLE BUTTON (DARK / LIGHT) */}
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer shadow-sm bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white border-slate-700 shrink-0"
            title={theme === "dark" ? "Beralih ke Tema Terang (Light Mode)" : "Beralih ke Tema Gelap (Dark Mode)"}
          >
            {theme === "dark" ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="hidden xl:inline">Terang</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="hidden xl:inline">Gelap</span>
              </>
            )}
          </button>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-slate-300 hover:text-white flex items-center gap-1.5 transition-all bg-slate-800/80 hover:bg-slate-800 px-2.5 sm:px-3 py-2 rounded-xl border border-slate-700 hover:border-emerald-500/40 shadow-sm shrink-0"
            title="Buka Website Sekolah di Tab Baru"
          >
            <ExternalLink className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="hidden xl:inline">Lihat Website</span>
            <span className="hidden sm:inline xl:hidden text-[11px]">Website</span>
          </a>

          {/* USER PROFILE BADGE */}
          <div className="flex items-center gap-2 bg-slate-900/90 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-slate-800 shrink-0">
            <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black text-xs shrink-0">
              {admin?.name?.charAt(0) || "A"}
            </div>
            <span className="text-xs font-bold text-slate-200 max-w-[80px] sm:max-w-[120px] 2xl:max-w-[160px] truncate" title={admin?.name || admin?.username}>
              {admin?.name || admin?.username}
            </span>
            <span
              className={`text-[9px] sm:text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider whitespace-nowrap hidden xl:inline-flex items-center shrink-0 ${
                admin?.role === "ADMIN_PUSAT" || admin?.role === "SUPER_ADMIN"
                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                  : admin?.role === "ADMIN_SEKOLAH"
                  ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                  : admin?.role === "GURU"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
              }`}
            >
              {admin?.role === "ADMIN_PUSAT" || admin?.role === "SUPER_ADMIN"
                ? "Super Admin"
                : admin?.role === "ADMIN_SEKOLAH"
                ? "Admin Cabang"
                : admin?.role === "GURU"
                ? "Guru"
                : "Wali Murid"}
            </span>
          </div>

          {/* CHANGE PASSWORD BUTTON */}
          <button
            type="button"
            onClick={() =>
              setChangePasswordModal({
                isOpen: true,
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
                submitting: false,
              })
            }
            className="text-xs bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-bold px-2.5 sm:px-3 py-2 rounded-xl border border-amber-500/30 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer shadow-sm"
            title="Ganti Password Akun Anda"
          >
            <Key className="w-3.5 h-3.5 shrink-0 text-amber-400" />
            <span className="hidden xl:inline">Ganti Password</span>
            <span className="hidden sm:inline xl:hidden text-[11px]">Password</span>
            <span className="sm:hidden text-[11px]">Pass</span>
          </button>

          {/* LOGOUT BUTTON */}
          <button
            type="button"
            onClick={handleLogout}
            className="text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 font-bold px-2.5 sm:px-3 py-2 rounded-xl border border-red-500/20 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
            title="Keluar dari Akun"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>Keluar</span>
          </button>
        </div>
      </header>

      {/* FEEDBACK TOAST NOTIFICATION */}
      {message && (
        <div
          className={`fixed top-20 right-6 z-50 px-5 py-3 rounded-2xl shadow-2xl border text-sm font-semibold flex items-center gap-3 transition-all animate-bounce ${
            message.type === "success"
              ? "bg-emerald-950/95 text-emerald-200 border-emerald-500/40 shadow-emerald-900/30"
              : "bg-red-950/95 text-red-200 border-red-500/40 shadow-red-900/30"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <XCircle className="w-5 h-5 text-red-400 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* MAIN BODY LAYOUT */}
      <div className="flex-1 flex overflow-hidden">
        {/* SIDEBAR NAVIGATION (ROLE-BASED & GROUPED) */}
        <aside className="w-68 bg-slate-900/70 border-r border-slate-800/80 p-3.5 space-y-4 shrink-0 hidden md:block backdrop-blur-md overflow-y-auto max-h-[calc(100vh-73px)] scrollbar-thin">
          {/* User Role Badge in Sidebar */}
          <div className="px-3.5 py-2.5 bg-slate-950/80 border border-slate-800/80 rounded-2xl flex items-center justify-between shadow-inner">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              {admin?.role === "GURU"
                ? "Portal Pengajar"
                : admin?.role === "ORTU" || admin?.role === "ORANG_TUA"
                ? "Portal Wali Murid"
                : "Menu Administrasi"}
            </span>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {admin?.role || "ADMIN"}
            </span>
          </div>

          <nav className="space-y-4 pb-12">
            {sidebarMenuGroups.map((group) => {
              const isCollapsed = collapsedSidebarGroups[group.id];
              return (
                <div key={group.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleSidebarGroup(group.id)}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 text-[11px] font-black tracking-wider uppercase text-slate-400 hover:text-slate-200 transition-colors group cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      <span>{group.title}</span>
                    </span>
                    <span className="text-slate-500 group-hover:text-slate-300">
                      {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </span>
                  </button>

                  {!isCollapsed && (
                    <div className="space-y-1">
                      {group.items.map((item) => {
                        const isActive = activeTab === item.id;
                        const IconComponent = item.icon;
                        return (
                          <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              isActive
                                ? "bg-linear-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/30 font-extrabold"
                                : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <IconComponent className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : item.iconColor || "text-slate-400"}`} />
                              <span className="truncate">{item.label}</span>
                            </div>
                            {item.badge !== undefined && (
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full font-bold border shrink-0 ${
                                  isActive
                                    ? "bg-white/20 text-white border-white/30"
                                    : "bg-slate-800 text-slate-400 border-slate-700"
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </aside>

        {/* FULL-WIDTH BODY DISPLAY */}
        <main ref={mainContentRef} className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 overflow-y-auto w-full space-y-8">
          {/* MOBILE HORIZONTAL NAVIGATION TABS */}
          <div className="md:hidden flex items-center gap-2 overflow-x-auto pb-3 mb-2 scrollbar-none">
            {sidebarMenuGroups.flatMap((g) => g.items).map((item) => {
              const isActive = activeTab === item.id;
              const IconComp = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? "bg-linear-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/30 font-extrabold"
                      : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200"
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-8 w-full">
              {/* HERO BANNER CARD WITH GRADIENT BACKGROUND */}
              <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-emerald-900/60 via-slate-900 to-slate-900 border border-emerald-500/30 p-6 sm:p-8 shadow-2xl">
                <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
                
                <div className="relative z-10 space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Selamat Datang Kembali, {admin?.name}!</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    {admin?.role === "GURU"
                      ? `Portal Pembelajaran & Presensi - ${activeSchoolName}`
                      : isParent
                      ? `Portal Informasi Wali Murid - ${activeSchoolName}`
                      : `Dashboard Pengelolaan ${activeSchoolName}`}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
                    {admin?.role === "GURU"
                      ? "Kelola presensi harian siswa, jadwal kegiatan belajar mengajar, pengumuman kelas, serta permohonan izin/cuti mengajar."
                      : isParent
                      ? "Pantau catatan kehadiran ananda, jadwal belajar harian, pengumuman sekolah, serta informasi status pembayaran SPP."
                      : "Kelola data pendaftaran PPDB, program pembelajaran, presensi murid, data pengajar, serta pengumuman sekolah secara terpadu."}
                  </p>
                </div>
              </div>

              {/* KHUSUS PORTAL ORANG TUA: STAT CARDS & DAFTAR ANANDA */}
              {isParent && (
                <div className="space-y-8 w-full">
                  {/* PARENT QUICK STATS */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 w-full">
                    <div className="bg-slate-900/80 border border-slate-800/90 hover:border-emerald-500/40 rounded-3xl p-6 transition-all shadow-xl">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-400">Total Ananda</span>
                        <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                          <Users className="w-5 h-5" />
                        </div>
                      </div>
                      <p className="text-3xl font-black text-white tracking-tight">{parentChildren.length} Anak</p>
                      <p className="text-[11px] text-emerald-400 mt-1 font-medium">Terdaftar di {activeSchoolName}</p>
                    </div>

                    <div className="bg-slate-900/80 border border-slate-800/90 hover:border-cyan-500/40 rounded-3xl p-6 transition-all shadow-xl">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-400">Presensi Kehadiran</span>
                        <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center border border-cyan-500/20">
                          <CheckCircle className="w-5 h-5" />
                        </div>
                      </div>
                      <p className="text-3xl font-black text-white tracking-tight">{myAttendanceList.length} Record</p>
                      <p className="text-[11px] text-cyan-400 mt-1 font-medium">Riwayat absensi ananda</p>
                    </div>

                    <div className="bg-slate-900/80 border border-slate-800/90 hover:border-emerald-500/40 rounded-3xl p-6 transition-all shadow-xl">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-400">SPP Terbayar (Lunas)</span>
                        <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                          <CreditCard className="w-5 h-5" />
                        </div>
                      </div>
                      <p className="text-3xl font-black text-emerald-400 tracking-tight">
                        {mySppList.filter((s) => s.status === "lunas").length} Bulan
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">Pembayaran SPP terverifikasi</p>
                    </div>

                    <div className="bg-slate-900/80 border border-slate-800/90 hover:border-amber-500/40 rounded-3xl p-6 transition-all shadow-xl">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-400">Tagihan & Menunggu</span>
                        <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
                          <Clock className="w-5 h-5" />
                        </div>
                      </div>
                      <p className="text-3xl font-black text-amber-400 tracking-tight">
                        {mySppList.filter((s) => s.status === "menunggu_konfirmasi" || s.status === "belum_bayar" || s.status === "belum_lunas").length} Record
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">Perlu upload/verifikasi bukti</p>
                    </div>
                  </div>

                  {/* LIST ANANDA TERDAFTAR (DAFTAR ANAK NYA SAJA) */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div>
                        <h3 className="text-xl font-extrabold text-white flex items-center gap-2">
                          <span>👶</span>
                          <span>Daftar Ananda Terdaftar ({parentChildren.length} Siswa)</span>
                        </h3>
                        <p className="text-xs text-slate-400">Informasi profil anak, kelas, dan status administrasi SPP ananda</p>
                      </div>
                    </div>

                    {parentChildren.length === 0 ? (
                      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 text-center space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto text-xl font-bold">
                          ℹ️
                        </div>
                        <h4 className="text-white font-bold text-base">Belum Ada Data Siswa Tertaut</h4>
                        <p className="text-xs text-slate-400 max-w-md mx-auto">
                          Akun Anda ({admin?.name}) belum terhubung dengan data ananda di sistem. Silakan hubungi bagian tata usaha / admin sekolah untuk sinkronisasi.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {parentChildren.map((parentStudent) => {
                          const childSpp = sppList.filter(
                            (s) =>
                              s.studentId === parentStudent.id ||
                              (s.nisn && s.nisn === parentStudent.nisn) ||
                              (s.studentName && s.studentName.toLowerCase().includes(parentStudent.name.toLowerCase()))
                          );
                          const lunasCount = childSpp.filter((s) => s.status === "lunas").length;
                          const pendingCount = childSpp.filter((s) => s.status === "menunggu_konfirmasi").length;

                          return (
                            <div key={parentStudent.id} className="bg-slate-900/90 border border-emerald-500/30 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl w-full">
                              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                                <div className="flex items-center gap-3.5">
                                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black text-xl border border-emerald-500/30 shrink-0">
                                    👶
                                  </div>
                                  <div>
                                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                                      Siswa Terdaftar • {parentStudent.className}
                                    </span>
                                    <h3 className="text-xl font-black text-white mt-1">{parentStudent.name}</h3>
                                  </div>
                                </div>

                                <button
                                  onClick={() => setEditingStudent(parentStudent)}
                                  className="px-4 py-2.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm cursor-pointer"
                                >
                                  <Edit className="w-4 h-4 text-emerald-400" />
                                  <span>Edit Data Siswa & Ortu</span>
                                </button>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* SUB CARD 1: INFORMASI SISWA */}
                                <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-5 space-y-3">
                                  <h4 className="text-xs font-black uppercase text-emerald-400 tracking-wider flex items-center gap-2">
                                    <GraduationCap className="w-4 h-4" />
                                    <span>Informasi Murid / Siswa</span>
                                  </h4>
                                  <div className="space-y-2 text-xs divide-y divide-slate-800/60">
                                    <div className="flex justify-between py-1.5 text-slate-300">
                                      <span className="text-slate-400">Nama Lengkap:</span>
                                      <span className="font-bold text-white">{parentStudent.name}</span>
                                    </div>
                                    <div className="flex justify-between py-1.5 text-slate-300">
                                      <span className="text-slate-400">NISN / No Induk:</span>
                                      <span className="font-mono font-bold text-emerald-300">{parentStudent.nisn}</span>
                                    </div>
                                    <div className="flex justify-between py-1.5 text-slate-300">
                                      <span className="text-slate-400">Master Kelas:</span>
                                      <span className="font-bold text-emerald-400">{parentStudent.className}</span>
                                    </div>
                                    <div className="flex justify-between py-1.5 text-slate-300">
                                      <span className="text-slate-400">Jenis Kelamin:</span>
                                      <span className="font-bold text-slate-200">{parentStudent.gender === "L" ? "Laki-laki (L)" : "Perempuan (P)"}</span>
                                    </div>
                                    <div className="flex justify-between py-1.5 text-slate-300">
                                      <span className="text-slate-400">Tempat, Tgl Lahir:</span>
                                      <span className="font-medium text-slate-300">{parentStudent.birthPlaceDate || "-"}</span>
                                    </div>
                                  </div>
                                </div>

                                {/* SUB CARD 2: INFORMASI ORANG TUA / WALI */}
                                <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-5 space-y-3">
                                  <h4 className="text-xs font-black uppercase text-purple-400 tracking-wider flex items-center gap-2">
                                    <Users className="w-4 h-4" />
                                    <span>Informasi Orang Tua / Wali</span>
                                  </h4>
                                  <div className="space-y-2 text-xs divide-y divide-slate-800/60">
                                    <div className="flex justify-between py-1.5 text-slate-300">
                                      <span className="text-slate-400">Nama Orang Tua:</span>
                                      <span className="font-bold text-white">{parentStudent.parentName || admin?.name || "-"}</span>
                                    </div>
                                    <div className="flex justify-between py-1.5 text-slate-300">
                                      <span className="text-slate-400">No. WhatsApp / HP:</span>
                                      <span className="font-mono font-bold text-emerald-300">{parentStudent.parentPhone || admin?.phone || "-"}</span>
                                    </div>
                                    <div className="flex justify-between py-1.5 text-slate-300">
                                      <span className="text-slate-400">Email Orang Tua:</span>
                                      <span className="font-medium text-slate-300">{parentStudent.parentEmail || admin?.email || "-"}</span>
                                    </div>
                                    <div className="flex justify-between py-1.5 text-slate-300">
                                      <span className="text-slate-400">Alamat Rumah:</span>
                                      <span className="font-medium text-slate-300">{parentStudent.address || "-"}</span>
                                    </div>
                                  </div>
                                </div>

                                {/* SUB CARD 3: STATUS KEUANGAN & SPP */}
                                <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                                  <div className="space-y-3">
                                    <h4 className="text-xs font-black uppercase text-amber-400 tracking-wider flex items-center gap-2">
                                      <CreditCard className="w-4 h-4" />
                                      <span>SPP & Catatan Keuangan</span>
                                    </h4>

                                    <div className="space-y-2 text-xs">
                                      <div className="flex justify-between items-center py-1">
                                        <span className="text-slate-400">Total Record SPP:</span>
                                        <span className="font-bold text-white">{childSpp.length} Bulan</span>
                                      </div>
                                      <div className="flex justify-between items-center py-1">
                                        <span className="text-slate-400">Status Terakhir:</span>
                                        <span className="font-bold text-emerald-400">
                                          {lunasCount} Lunas • {pendingCount > 0 ? `${pendingCount} Menunggu` : "0 Pending"}
                                        </span>
                                      </div>
                                      <p className="text-[11px] text-slate-400 leading-tight pt-1">
                                        Upload bukti transfer untuk verifikasi pembayaran SPP ananda.
                                      </p>
                                    </div>
                                  </div>

                                  <button
                                    onClick={() => {
                                      setActiveTab("spp");
                                      setSppPaymentModal({
                                        isOpen: true,
                                        studentId: parentStudent.id,
                                        studentName: parentStudent.name,
                                        nisn: parentStudent.nisn,
                                        className: parentStudent.className,
                                        month: "Juli 2026",
                                        amount: 200000,
                                        paymentMethod: "TRANSFER_BCA",
                                        proofUrl: "",
                                        note: "",
                                        uploading: false,
                                      });
                                    }}
                                    className="w-full py-2.5 bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                                  >
                                    <Upload className="w-4 h-4 text-amber-400" />
                                    <span>Bayar SPP Ananda ({parentStudent.name.split(" ")[0]})</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* PENGUMUMAN RESMI SEKOLAH UNTUK WALI MURID */}
                    {myAnnouncementsList.length > 0 && (
                      <div className="bg-slate-900/80 border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold border border-purple-500/30 shrink-0">
                              <Bell className="w-4 h-4" />
                            </div>
                            <div>
                              <h3 className="font-extrabold text-white text-base">Pengumuman Resmi Sekolah</h3>
                              <p className="text-[11px] text-slate-400">Informasi dan agenda penting dari sekolah untuk wali murid</p>
                            </div>
                          </div>
                          <button
                            onClick={() => setActiveTab("announcements")}
                            className="text-xs font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1 transition cursor-pointer"
                          >
                            <span>Lihat Semua</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {myAnnouncementsList.slice(0, 2).map((ann) => (
                            <div key={ann.id} className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 space-y-2">
                              <span className="text-[10px] font-black uppercase text-purple-400 bg-purple-500/10 px-2.5 py-0.5 rounded-full border border-purple-500/20">
                                {ann.targetRole || "Wali Murid"}
                              </span>
                              <h4 className="font-bold text-white text-sm">{ann.title}</h4>
                              <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{ann.content}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SEKSI KHUSUS ADMIN & GURU (STAT CARDS, PUSAT PROGRESIF, PPDB TERBARU) */}
              {!isParent && (
                <>
                  {/* STAT CARDS FULL WIDTH GRID */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5 gap-4 sm:gap-5 w-full">
                <button type="button" onClick={() => setActiveTab("schools")} className="bg-slate-900/80 border border-slate-800/90 hover:border-emerald-500/40 rounded-3xl p-6 transition-all shadow-xl group text-left cursor-pointer">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-400">Cabang Sekolah</span>
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform border border-emerald-500/20">
                      <Building className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-black text-white tracking-tight">{schoolsList.length}</p>
                  <p className="text-[11px] text-slate-400 mt-1">Terdaftar di YAPCHI Foundation</p>
                </button>

                <button type="button" onClick={() => setActiveTab("ppdb")} className="bg-slate-900/80 border border-slate-800/90 hover:border-emerald-500/40 rounded-3xl p-6 transition-all shadow-xl group text-left cursor-pointer">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-400">Total Pendaftar PPDB</span>
                    <div className="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform border border-blue-500/20">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-black text-white tracking-tight">{ppdbList.length}</p>
                  <p className="text-[11px] text-slate-400 mt-1">Status verifikasi dokumen & bayar</p>
                </button>

                <button type="button" onClick={() => setActiveTab("ppdb")} className="bg-slate-900/80 border border-slate-800/90 hover:border-emerald-500/40 rounded-3xl p-6 transition-all shadow-xl group text-left cursor-pointer">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-400">Status Menunggu</span>
                    <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform border border-amber-500/20">
                      <RefreshCw className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-black text-amber-400 tracking-tight">
                    {ppdbList.filter((p) => p.status === "PENDING").length}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">Perlu persetujuan admin</p>
                </button>

                <button type="button" onClick={() => setActiveTab("programs")} className="bg-slate-900/80 border border-slate-800/90 hover:border-emerald-500/40 rounded-3xl p-6 transition-all shadow-xl group text-left cursor-pointer">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-400">Total Program</span>
                    <div className="w-10 h-10 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform border border-purple-500/20">
                      <BookOpen className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-black text-white tracking-tight">{programsList.length}</p>
                  <p className="text-[11px] text-slate-400 mt-1">Program belajar aktif</p>
                </button>

                {admin?.role !== "GURU" && admin?.role !== "ORTU" && admin?.role !== "ORANG_TUA" && (
                  <div 
                    onClick={() => setActiveTab("testimonials")}
                    className="bg-slate-900/80 border border-slate-800/90 hover:border-emerald-500/40 rounded-3xl p-6 transition-all shadow-xl group cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-black uppercase tracking-wider text-slate-400">Testimoni Orang Tua</span>
                      <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-400 flex items-center justify-center group-hover:scale-110 transition-transform border border-teal-500/20">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                    </div>
                    <p className="text-3xl font-black text-white tracking-tight">{testimonialsList.length}</p>
                    <p className="text-[11px] text-teal-400 mt-1 font-bold group-hover:underline">Klik untuk kelola &rarr;</p>
                  </div>
                )}
              </div>

              {/* PUSAT PROGRESIF FITUR SISTEM & VIDEO DEMONSTRASI CARD */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
                {/* LEFT (7 COLS): PUSAT PROGRESIF FITUR SISTEM */}
                <div className="lg:col-span-7 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/70 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4 relative z-10">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-black border border-indigo-500/30 shrink-0">
                        🚀
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-base sm:text-lg text-white">Pusat Progresif Fitur Sistem</h3>
                        <p className="text-xs text-slate-400">Analisis progresif skema SPP & alokasi jam program belajar</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={handleExportProgressiveCSV}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-all border border-slate-700 cursor-pointer"
                        title="Unduh Data CSV"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="hidden sm:inline">CSV</span>
                      </button>
                      <button
                        onClick={() =>
                          setProgressiveHistoryModal((prev) => ({
                            ...prev,
                            isOpen: true,
                            selectedTeacherId: "ALL",
                            activeSubTab: "summary",
                          }))
                        }
                        className="px-3.5 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-lg shadow-indigo-600/30 cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Detail History & Analisis Lengkap</span>
                      </button>
                      <span className="hidden xl:inline text-[11px] font-black uppercase text-indigo-400 bg-indigo-500/20 border border-indigo-500/30 px-3 py-1 rounded-full">
                        Realtime Metrics
                      </span>
                    </div>
                  </div>

                  {/* CAPAIAN RAIHAN MENGAJAR GURU PER BULAN (AUTOMATIC TRACKING FROM PRESENSI) */}
                  <div className="space-y-4 relative z-10">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-black uppercase text-emerald-400 tracking-wider flex items-center gap-2">
                          <Award className="w-4 h-4 text-emerald-400" />
                          <span>Capaian Raihan Mengajar Guru Per Bulan (Auto-Tracked Presensi)</span>
                        </h4>
                        <p className="text-[11px] text-slate-400">Otomatis dihitung berdasarkan kehadiran presensi guru & rasio SPP program per bulan.</p>
                      </div>

                      <button
                        onClick={() =>
                          setTeacherProgressModal({
                            isOpen: true,
                            teacherId: teachersList[0]?.id || "",
                            teacherName: teachersList[0]?.name || admin?.name || "Guru",
                            month: "September 2026",
                            programTitle: programsList[0]?.title || "Program TK A",
                            hoursTaught: 36,
                            targetHours: 40,
                            evaluatedStudentsCount: 15,
                            notes: "Diinput manual oleh admin.",
                          })
                        }
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer border border-slate-700"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Input Manual</span>
                      </button>
                    </div>

                    {/* TEACHER PROGRESS CARDS WITH AUTO SPP RATIO & ESTIMATED MONTHLY RESULTS */}
                    {(() => {
                      const sppAmounts = programsList.map((p) => Number(p.sppAmount || 200000)).filter((a) => a > 0);
                      const minSpp = sppAmounts.length > 0 ? Math.min(...sppAmounts) : 200000;

                      return (
                        <div className="space-y-3">
                          {/* DISPLAY PER TEACHER AUTO RESULT CARDS */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {teachersList.map((teacher) => {
                              // Find teacher's progress record or generate real-time metrics from attendance
                              const tpRecord = teacherProgressList.find(
                                (tp) => tp.teacherId === teacher.id || (tp.teacherName && tp.teacherName.toLowerCase() === teacher.name.toLowerCase())
                              );

                              // Find teacher's assigned class/room and matched program SPP
                              const assignedCls = classesList.find(
                                (c) => c.homeroomTeacherId === teacher.id || (c.homeroomTeacherName && c.homeroomTeacherName.toLowerCase() === teacher.name.toLowerCase()) || c.id === teacher.classId
                              );
                              const plottedClass = assignedCls?.name || teacher.classRoom?.name || teacher.assignedClass || teacher.role;
                              const plottedGrade = assignedCls?.gradeLevel || "";

                              const schoolProgs = programsList.filter((p) => !p.schoolId || p.schoolId === teacher.schoolId);

                              const matchedProgram =
                                schoolProgs.find((p) => {
                                  const t = p.title.toLowerCase();
                                  return (
                                    (plottedGrade && t.includes(plottedGrade.toLowerCase())) ||
                                    (plottedClass && (t.includes(plottedClass.toLowerCase()) || plottedClass.toLowerCase().includes(t))) ||
                                    (teacher.assignedClass && (t.includes(teacher.assignedClass.toLowerCase()) || teacher.assignedClass.toLowerCase().includes(t)))
                                  );
                                }) || schoolProgs[0] || programsList[0];

                              const teacherSpp = Number(matchedProgram?.sppAmount || minSpp);
                              const sppRatio = Math.max(Math.round((teacherSpp / Math.max(minSpp, 1)) * 100) / 100, 1.0);

                              // Count teacher attendance
                              const teacherAtts = teacherAttendanceList.filter(
                                (att) => att.teacherId === teacher.id && att.status === "hadir"
                              );
                              const hadirDays = teacherAtts.length > 0 ? teacherAtts.length : (tpRecord && Number(tpRecord.hoursTaught) > 0 ? Math.round(Number(tpRecord.hoursTaught) / 3) : 0);
                              const hoursTaught = tpRecord && Number(tpRecord.hoursTaught) > 0 ? Number(tpRecord.hoursTaught) : hadirDays * 3;
                              const targetHours = tpRecord ? Number(tpRecord.targetHours) : 40;
                              const pct = Math.min(Math.round((hoursTaught / targetHours) * 100), 100);

                              // Monthly progressive result
                              const baseRate = 50000;
                              const monthlyResult = Math.round(hadirDays * baseRate * sppRatio);

                              return (
                                <div
                                  key={teacher.id}
                                  className="bg-slate-950/90 border border-slate-800/90 hover:border-emerald-500/40 p-4 rounded-2xl space-y-3 shadow-xl transition-all relative overflow-hidden group"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2.5">
                                      <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-xs border border-emerald-500/30 shrink-0">
                                        👩‍🏫
                                      </div>
                                      <div>
                                        <h5 className="font-extrabold text-white text-xs leading-tight">{teacher.name}</h5>
                                        <p className="text-[10px] text-slate-400">📍 {plottedClass} • {matchedProgram?.title || "Program Belajar"}</p>
                                      </div>
                                    </div>
                                    <span className="text-[10px] font-mono font-black text-emerald-300 bg-emerald-950/80 border border-emerald-800/80 px-2 py-0.5 rounded-full shrink-0">
                                      {sppRatio.toFixed(2)}x Rasio SPP
                                    </span>
                                  </div>

                                  {/* SPP PROGRESS RATIO DETAILS */}
                                  <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800/80 space-y-1 text-[11px]">
                                    <div className="flex justify-between text-slate-300">
                                      <span>SPP Program Guru: <strong className="text-emerald-400 font-mono">Rp {teacherSpp.toLocaleString("id-ID")}</strong></span>
                                      <span className="text-slate-400 text-[10px]">Basis: Rp {minSpp.toLocaleString("id-ID")}</span>
                                    </div>
                                    <div className="flex justify-between text-slate-300 border-t border-slate-800/80 pt-1 mt-1">
                                      <span>Presensi Hadir Bulan Ini:</span>
                                      <strong className="text-amber-300 font-mono">{hadirDays} Hari ({hoursTaught} Jam)</strong>
                                    </div>
                                  </div>

                                  {/* ESTIMATED MONTHLY PROGRESSIVE RESULT */}
                                  <div className="flex items-center justify-between bg-gradient-to-r from-emerald-950/60 to-teal-950/60 border border-emerald-500/30 p-2.5 rounded-xl">
                                    <div className="text-[10px] text-emerald-200">
                                      <span className="block font-bold">Hasil Progresif Bulanan:</span>
                                      <span className="text-[9px] text-slate-400">({hadirDays} Hari × 50rb × {sppRatio.toFixed(2)}x)</span>
                                    </div>
                                    <span className="text-sm font-black font-mono text-emerald-400">
                                      Rp {monthlyResult.toLocaleString("id-ID")}
                                    </span>
                                  </div>

                                  <div className="space-y-1">
                                    <div className="flex justify-between text-[10px] text-slate-400">
                                      <span>Target Mengajar ({pct}%)</span>
                                      <span>{hoursTaught} / {targetHours} Jam</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                                      <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full" style={{ width: `${pct}%` }} />
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setProgressiveHistoryModal((prev) => ({
                                          ...prev,
                                          isOpen: true,
                                          selectedTeacherId: teacher.id,
                                          activeSubTab: "attendance_logs",
                                        }))
                                      }
                                      className="w-full mt-2 py-1.5 px-2 bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl text-[10px] font-bold border border-slate-800/80 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                      <Eye className="w-3 h-3 text-indigo-400" />
                                      <span>Riwayat & Log Guru Ini</span>
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* RIGHT (5 COLS): VIDEO PLAYER DEMONSTRASI DASHBOARD */}
                <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center font-black border border-red-500/30">
                          ▶️
                        </div>
                        <div>
                          <h3 className="font-extrabold text-base text-white">Video Demonstrasi System</h3>
                          <p className="text-[11px] text-slate-400">Profil & Panduan Fitur Portal Sekolah TK</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {!isParent && (
                          <button
                            type="button"
                            onClick={() => {
                              setVideoInputUrl(siteProfile?.videoUrl || "https://www.youtube.com/embed/dQw4w9WgXcQ");
                              setEditingVideoModal(true);
                            }}
                            className="text-[10px] font-bold uppercase text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 px-2.5 py-1 rounded-xl transition flex items-center gap-1 cursor-pointer"
                            title="Edit Link Video YouTube"
                          >
                            <Edit className="w-3 h-3" />
                            <span>Edit Video</span>
                          </button>
                        )}
                        <span className="text-[10px] font-black uppercase text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-0.5 rounded-full">
                          YouTube Video
                        </span>
                      </div>
                    </div>

                    {/* YOUTUBE IFRAME EMBED PLAYER */}
                    <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-black aspect-video group shadow-xl">
                      <iframe
                        src={getYoutubeEmbedUrl(siteProfile?.videoUrl)}
                        title="Video Demonstrasi System"
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    </div>

                    <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl space-y-2">
                      <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        <Video className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Panduan Lengkap Fitur Portal System</span>
                      </h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Tonton video demonstrasi di atas untuk mempelajari alur pendaftaran PPDB, kelola data murid, presensi QR code, dan pencatatan pembayaran SPP.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* RECENT REGISTRATIONS TABLE CARD */}
              <div className="bg-slate-900/80 border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl w-full">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                  <div>
                    <h3 className="font-extrabold text-lg text-white">
                      Pendaftaran PPDB Terbaru
                    </h3>
                    <p className="text-xs text-slate-400">5 pendaftar terakhir di {activeSchoolName}</p>
                  </div>
                  <button
                    onClick={() => setActiveTab("ppdb")}
                    className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
                  >
                    <span>Kelola Semua ({ppdbList.length})</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider">
                      <tr>
                        <th className="p-4 rounded-l-xl">No. Pendaftaran</th>
                        <th className="p-4">Cabang Sekolah</th>
                        <th className="p-4">Nama Anak</th>
                        <th className="p-4">Program</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right rounded-r-xl">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {ppdbList.slice(0, 5).map((item) => (
                        <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="p-4 font-mono text-emerald-400 font-bold">
                            {item.registrationNo}
                          </td>
                          <td className="p-4 font-bold text-slate-300">
                            {item.school?.name || "Sadjati"}
                          </td>
                          <td className="p-4 font-bold text-white">{item.namaAnak}</td>
                          <td className="p-4">{item.program}</td>
                          <td className="p-4">
                            <span
                              className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                item.status === "APPROVED"
                                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                  : item.status === "REJECTED"
                                  ? "bg-red-500/20 text-red-400 border border-red-500/30"
                                  : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => {
                                setSelectedPpdb(item);
                                setActiveTab("ppdb");
                              }}
                              className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
            </div>
          )}

          {/* TAB: KELOLA MASTER KELAS & PLOTTING */}
          {activeTab === "classes" && (
            <div className="space-y-6 w-full">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight">
                    Master Kelas & Plotting Wali Kelas
                  </h2>
                  <p className="text-xs text-slate-400">
                    Kelola data master kelas per cabang sekolah dan atur penugasan Wali Kelas.
                  </p>
                </div>

                <button
                  onClick={() =>
                    setEditingClassRoom({
                      schoolId: selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id,
                      name: "",
                      gradeLevel: "TK A",
                      academicYear: "2026/2027",
                      capacity: 20,
                      homeroomTeacherId: "",
                      homeroomTeacherName: "",
                    })
                  }
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Master Kelas</span>
                </button>
              </div>

              {/* MODAL TAMBAH / EDIT MASTER KELAS */}
              {editingClassRoom && (
                <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-2xl w-full space-y-4 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                    <form onSubmit={handleSaveClassRoom} className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold border border-emerald-500/30">
                            🏫
                          </div>
                          <div>
                            <h3 className="font-bold text-white text-base">
                              {editingClassRoom.id ? "Edit Master Kelas" : "Tambah Master Kelas Baru"}
                            </h3>
                            <p className="text-xs text-slate-400">Atur nama kelas, cabang sekolah, dan wali kelas</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingClassRoom(null)}
                          className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Pilih Cabang Sekolah
                      </label>
                      <SearchableSelect
                        options={schoolsList.map((s) => ({
                          value: s.id,
                          label: s.name,
                        }))}
                        value={editingClassRoom.schoolId || schoolsList[0]?.id || ""}
                        onChange={(val) => setEditingClassRoom({ ...editingClassRoom, schoolId: val })}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Nama Kelas
                      </label>
                      <input
                        type="text"
                        required
                        value={editingClassRoom.name}
                        onChange={(e) => setEditingClassRoom({ ...editingClassRoom, name: e.target.value })}
                        placeholder="Contoh: Kelas TK A - Melati"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Kelompok / Kelas (TKA & TKB)
                      </label>
                      <SearchableSelect
                        options={[
                          { value: "TK A", label: "TKA (Tingkat TK A - Usia 4-5 Thn)" },
                          { value: "TK B", label: "TKB (Tingkat TK B - Usia 5-6 Thn)" },
                        ]}
                        value={editingClassRoom.gradeLevel || "TK A"}
                        onChange={(val) => setEditingClassRoom({ ...editingClassRoom, gradeLevel: val })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        TA (Tahun Ajaran)
                      </label>
                      <input
                        type="text"
                        required
                        value={editingClassRoom.academicYear || "2026/2027"}
                        onChange={(e) => setEditingClassRoom({ ...editingClassRoom, academicYear: e.target.value })}
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Kapasitas Siswa
                      </label>
                      <input
                        type="number"
                        required
                        value={editingClassRoom.capacity || 20}
                        onChange={(e) => setEditingClassRoom({ ...editingClassRoom, capacity: e.target.value })}
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Plotting Wali Kelas
                      </label>
                      <SearchableSelect
                        options={[
                          { value: "", label: "-- Belum Ditentukan --" },
                          ...teachersList.map((t) => ({
                            value: t.id,
                            label: t.name,
                            sublabel: t.role,
                          })),
                        ]}
                        value={editingClassRoom.homeroomTeacherId || ""}
                        onChange={(teacherId) => {
                          const t = teachersList.find((item) => item.id === teacherId);
                          setEditingClassRoom({
                            ...editingClassRoom,
                            homeroomTeacherId: teacherId,
                            homeroomTeacherName: t ? t.name : "",
                          });
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingClassRoom(null)}
                      className="px-5 py-2.5 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/30 cursor-pointer"
                    >
                      Simpan Master Kelas
                    </button>
                  </div>
                </form>
                  </div>
                </div>
              )}

              {/* LIST OF MASTER CLASSES */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 w-full">
                {classesList.map((cls) => {
                  const studentCount = studentsList.filter((s) => s.className?.toLowerCase() === cls.name?.toLowerCase()).length;
                  const capacity = Number(cls.capacity || 20);
                  const isFull = studentCount >= capacity;
                  return (
                    <div key={cls.id} className={`bg-slate-900/80 border hover:border-emerald-500/40 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl transition-all min-w-0 overflow-hidden ${isFull ? "border-red-500/40 bg-red-950/10" : "border-slate-800"}`}>
                      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800/80 pb-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                              {cls.gradeLevel}
                            </span>
                            {isFull ? (
                              <span className="text-[10px] font-black uppercase tracking-wider text-red-400 bg-red-500/20 px-2.5 py-0.5 rounded-full border border-red-500/40 flex items-center gap-1">
                                🔴 KELAS PENUH
                              </span>
                            ) : (
                              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                                🟢 Tersedia
                              </span>
                            )}
                          </div>
                          <h3 className="text-lg font-black text-white mt-1 break-words">{cls.name}</h3>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => setEditingClassRoom(cls)}
                            className="p-2 bg-slate-800 text-slate-300 hover:text-white rounded-xl"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteClassRoom(cls.id)}
                            className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-xl"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex items-center justify-between text-slate-300">
                          <span className="text-slate-400 font-medium">Wali Kelas:</span>
                          <span className="font-bold text-emerald-300">{cls.homeroomTeacherName || "Belum di-plot"}</span>
                        </div>
                        <div className="flex items-center justify-between text-slate-300">
                          <span className="text-slate-400 font-medium">Jumlah Murid:</span>
                          <span className={`font-bold ${isFull ? "text-red-400 font-mono" : "text-white"}`}>
                            {studentCount} / {capacity} Siswa {isFull && "(Maksimal)"}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-slate-300">
                          <span className="text-slate-400 font-medium">Tahun Ajaran:</span>
                          <span className="font-bold text-slate-400">{cls.academicYear}</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-800 flex justify-end">
                        <button
                          onClick={() => setSelectedDetailClass(cls)}
                          className="w-full py-2.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all"
                        >
                          <Users className="w-4 h-4 text-emerald-400" />
                          <span>Lihat Detail & Plotting Siswa</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* MODAL DETAIL PLOTTING KELAS */}
              {selectedDetailClass && (
                <div className="fixed inset-0 z-100 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl animate-fadeIn">
                    {/* Header */}
                    <div className="flex items-start justify-between border-b border-slate-800 pb-4">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                          {selectedDetailClass.gradeLevel} • {selectedDetailClass.academicYear}
                        </span>
                        <h3 className="text-2xl font-black text-white mt-1">{selectedDetailClass.name}</h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Wali Kelas: <span className="font-bold text-emerald-300">{selectedDetailClass.homeroomTeacherName || "Belum ditentukan"}</span>
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedDetailClass(null)}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold"
                      >
                        Tutup
                      </button>
                    </div>

                    {/* Stats & Add Button */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                      <div>
                        <span className="text-xs text-slate-400">Total Siswa Terdaftar:</span>
                        <h4 className="text-xl font-extrabold text-white">
                          {studentsList.filter((s) => s.classId === selectedDetailClass.id || s.className?.toLowerCase() === selectedDetailClass.name?.toLowerCase()).length} / {selectedDetailClass.capacity} Siswa
                        </h4>
                      </div>
                      <button
                        onClick={() => setAddStudentToClassModal(true)}
                        className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Tambah Siswa ke Kelas Ini</span>
                      </button>
                    </div>

                    {/* Modal Inner: Add Student Picker */}
                    {addStudentToClassModal && (
                      <div className="bg-slate-950 border border-emerald-500/30 p-5 rounded-2xl space-y-4">
                        <h4 className="font-bold text-white text-sm">Pilih Siswa untuk Ditambahkan / Dipindahkan</h4>
                        <SearchableSelect
                          options={studentsList
                            .filter((s) => s.classId !== selectedDetailClass.id && s.className?.toLowerCase() !== selectedDetailClass.name?.toLowerCase())
                            .map((s) => ({
                              value: s.id,
                              label: `${s.name} (NISN: ${s.nisn})`,
                              sublabel: `Kelas Saat Ini: ${s.className || "Belum Berkelas"}`,
                            }))}
                          value={selectedStudentToAdd}
                          onChange={(val) => setSelectedStudentToAdd(val)}
                          placeholder="Cari nama atau NISN siswa..."
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => {
                              setAddStudentToClassModal(false);
                              setSelectedStudentToAdd("");
                            }}
                            className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl"
                          >
                            Batal
                          </button>
                          <button
                            onClick={async () => {
                              if (selectedStudentToAdd) {
                                await handlePlotStudent(selectedStudentToAdd, selectedDetailClass.id);
                                setAddStudentToClassModal(false);
                                setSelectedStudentToAdd("");
                              }
                            }}
                            disabled={!selectedStudentToAdd}
                            className="px-5 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl disabled:opacity-50"
                          >
                            Plotkan ke Kelas Ini
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Student List in Class */}
                    <div className="space-y-3">
                      <h4 className="font-bold text-white text-sm">Daftar Siswa dalam Kelas</h4>
                      {studentsList.filter((s) => s.classId === selectedDetailClass.id || s.className?.toLowerCase() === selectedDetailClass.name?.toLowerCase()).length === 0 ? (
                        <div className="text-center py-8 bg-slate-950/60 rounded-2xl border border-dashed border-slate-800">
                          <p className="text-xs text-slate-400">Belum ada siswa yang terdaftar di kelas ini.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {studentsList
                            .filter((s) => s.classId === selectedDetailClass.id || s.className?.toLowerCase() === selectedDetailClass.name?.toLowerCase())
                            .map((st) => (
                              <div key={st.id} className="bg-slate-950 border border-slate-800 p-4 rounded-2xl space-y-3 flex flex-col justify-between">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 font-extrabold flex items-center justify-center text-sm border border-emerald-500/30">
                                    {st.name?.substring(0, 2).toUpperCase()}
                                  </div>
                                  <div>
                                    <h5 className="font-bold text-white text-sm">{st.name}</h5>
                                    <p className="text-[11px] text-slate-400">NISN: {st.nisn} • Ortu: {st.parentName || "-"} ({st.parentPhone || "-"})</p>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                                  {/* Select target class to move */}
                                  <div className="w-full sm:w-48">
                                    <SearchableSelect
                                      options={[
                                        { value: "", label: "Pindah Kelas..." },
                                        ...classesList
                                          .filter((c) => c.id !== selectedDetailClass.id)
                                          .map((c) => ({ value: c.id, label: c.name })),
                                      ]}
                                      value=""
                                      onChange={(targetClsId) => {
                                        if (targetClsId) {
                                          handlePlotStudent(st.id, targetClsId);
                                        }
                                      }}
                                    />
                                  </div>

                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setDailyGradeModal({
                                          isOpen: true,
                                          studentId: st.id,
                                          studentName: st.name,
                                          subject: "Moral & Agama",
                                          score: 0,
                                          date: new Date().toISOString().split("T")[0],
                                          notes: "",
                                        })
                                      }
                                      className="px-3 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                                      title="Input Nilai Harian Siswa"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                      <span>Input Nilai</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handlePlotStudent(st.id, null, "REMOVE")}
                                      className="px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl text-xs font-bold transition-all border border-red-500/20"
                                    >
                                      Keluarkan
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: KELOLA SEKOLAH */}
          {activeTab === "schools" && (
            <div className="space-y-8 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight">
                    Kelola Cabang Sekolah
                  </h2>
                  <p className="text-xs text-slate-400">
                    Tambah dan atur cabang sekolah di bawah naungan YAPCHI Foundation.
                  </p>
                </div>
                <button
                  onClick={() =>
                    setEditingSchool({
                      code: "",
                      name: "",
                      level: "TK",
                      address: "",
                      phone: "",
                      logoUrl: "/images/smart_kids_logo.png",
                    })
                  }
                  className="bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-5 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Cabang Sekolah</span>
                </button>
              </div>

              {/* MODAL EDIT / CREATE CABANG SEKOLAH */}
              {editingSchool && (
                <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-2xl w-full space-y-6 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                    <form onSubmit={handleSaveSchool} className="space-y-6">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold border border-emerald-500/30">
                            <Building className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-extrabold text-white text-base">
                              {editingSchool.id ? "Edit Cabang Sekolah" : "Tambah Cabang Sekolah Baru"}
                            </h3>
                            <p className="text-xs text-slate-400">Atur profil cabang, kontak, dan alamat sekolah</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingSchool(null)}
                          className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                        Nama Sekolah
                      </label>
                      <input
                        type="text"
                        required
                        value={editingSchool.name}
                        onChange={(e) =>
                          setEditingSchool({ ...editingSchool, name: e.target.value })
                        }
                        placeholder="Smart Kids BCL"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-bold focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                        Kode / Slug Unik
                      </label>
                      <input
                        type="text"
                        required
                        value={editingSchool.code}
                        onChange={(e) =>
                          setEditingSchool({ ...editingSchool, code: e.target.value })
                        }
                        placeholder="bcl"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-emerald-400 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                        Jenjang Sekolah
                      </label>
                      <input
                        type="text"
                        value={editingSchool.level}
                        onChange={(e) =>
                          setEditingSchool({ ...editingSchool, level: e.target.value })
                        }
                        placeholder="TK"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                        No. Telepon / WA Cabang
                      </label>
                      <input
                        type="text"
                        required
                        value={editingSchool.phone}
                        onChange={(e) =>
                          setEditingSchool({ ...editingSchool, phone: e.target.value })
                        }
                        placeholder="0813 9876 5432"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                        Alamat Lengkap Cabang
                      </label>
                      <input
                        type="text"
                        required
                        value={editingSchool.address}
                        onChange={(e) =>
                          setEditingSchool({ ...editingSchool, address: e.target.value })
                        }
                        placeholder="Kawasan Jababeka Cikarang, Bekasi"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setEditingSchool(null)}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/30 cursor-pointer"
                    >
                      {saving ? "Menyimpan..." : "Simpan Cabang Sekolah"}
                    </button>
                  </div>
                </form>
                  </div>
                </div>
              )}

              {/* SCHOOLS CARDS FULL WIDTH GRID */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5 w-full">
                {schoolsList.map((sch) => (
                  <div
                    key={sch.id}
                    className="bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 rounded-3xl p-5 sm:p-6 space-y-4 flex flex-col justify-between transition-all shadow-xl group min-w-0 overflow-hidden"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-2xl bg-slate-950 p-1 flex items-center justify-center border border-slate-800 shrink-0">
                          <Image
                            src={sch.logoUrl || "/images/smart_kids_logo.png"}
                            alt={sch.name}
                            width={40}
                            height={40}
                            className="object-contain"
                          />
                        </div>
                        <div>
                          <h3 className="font-extrabold text-base text-white group-hover:text-emerald-400 transition-colors">
                            {sch.name}
                          </h3>
                          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            code: {sch.code}
                          </span>
                        </div>
                      </div>

                      <div className="bg-slate-950/80 p-3.5 rounded-2xl space-y-1.5 text-xs text-slate-300 border border-slate-800/80">
                        <p>📍 Alamat: {sch.address}</p>
                        <p>📞 Telepon: {sch.phone}</p>
                        <p>🏫 Jenjang: {sch.level}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80">
                      <button
                        onClick={() => {
                          setSelectedSchoolId(sch.id);
                          setActiveTab("overview");
                        }}
                        className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>Kelola Cabang Ini</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => setEditingSchool(sch)}
                          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteSchool(sch.id)}
                          className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: USERS MANAGEMENT */}
          {activeTab === "users" && (
            <div className="space-y-8 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                    <ShieldCheck className="w-7 h-7 text-purple-400" />
                    <span>Pengaturan User Admin</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Tambah, ubah, dan atur akun pengguna admin untuk Yayasan dan Cabang Sekolah.
                  </p>
                </div>
                <button
                  onClick={() =>
                    setEditingAdminUser({
                      name: "",
                      username: "",
                      password: "",
                      role: "SCHOOL_ADMIN",
                      schoolId: schoolsList[0]?.id || "",
                    })
                  }
                  className="bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white px-5 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-purple-600/30 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah User Admin</span>
                </button>
              </div>

              {/* MODAL EDIT / CREATE ADMIN USER */}
              {editingAdminUser && (
                <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-purple-500/40 rounded-3xl p-6 sm:p-8 max-w-3xl w-full space-y-6 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                    <form onSubmit={handleSaveAdminUser} className="space-y-6">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold border border-purple-500/30">
                            <ShieldCheck className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-extrabold text-white text-base">
                              {editingAdminUser.id ? "Edit Akun User Admin" : "Tambah Akun User Admin Baru"}
                            </h3>
                            <p className="text-xs text-slate-400">Kelola akun, role, dan hak akses pengguna</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingAdminUser(null)}
                          className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                        Nama Lengkap Admin
                      </label>
                      <input
                        type="text"
                        required
                        value={editingAdminUser.name}
                        onChange={(e) =>
                          setEditingAdminUser({ ...editingAdminUser, name: e.target.value })
                        }
                        placeholder="Contoh: Budi Santoso"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-bold focus:border-purple-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                        Username Login
                      </label>
                      <input
                        type="text"
                        required
                        value={editingAdminUser.username}
                        onChange={(e) =>
                          setEditingAdminUser({ ...editingAdminUser, username: e.target.value })
                        }
                        placeholder="admin_sadjati"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-purple-300 focus:border-purple-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                        Password {editingAdminUser.id ? "(Kosongkan jika tidak diubah)" : ""}
                      </label>
                      <input
                        type="password"
                        required={!editingAdminUser.id}
                        value={editingAdminUser.password || ""}
                        onChange={(e) =>
                          setEditingAdminUser({ ...editingAdminUser, password: e.target.value })
                        }
                        placeholder="••••••••"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:border-purple-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                        Role / Hak Akses
                      </label>
                      <SearchableSelect
                        options={[
                          { value: "SUPER_ADMIN", label: "👑 Super Admin (Akses Yayasan)" },
                          { value: "ADMIN_CABANG", label: "🏫 Admin Cabang (Khusus Sekolah)" },
                          { value: "GURU", label: "👩‍🏫 Guru (Wali Kelas / Pengajar)" },
                          { value: "ORANG_TUA", label: "👨‍👩‍👧 Orang Tua (Wali Murid)" },
                          { value: "BELUM_MASUK", label: "⏳ Belum Masuk (Akses Dibatasi)" },
                        ]}
                        value={editingAdminUser.role}
                        onChange={(val) => setEditingAdminUser({ ...editingAdminUser, role: val })}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                        Cabang Sekolah (Khusus School Admin)
                      </label>
                      <SearchableSelect
                        disabled={editingAdminUser.role === "SUPER_ADMIN"}
                        options={[
                          { value: "ALL", label: "🏢 Semua Sekolah (Yayasan Level)" },
                          ...schoolsList.map((sch) => ({
                            value: sch.id,
                            label: `🏫 ${sch.name}`,
                          })),
                        ]}
                        value={editingAdminUser.role === "SUPER_ADMIN" ? "ALL" : editingAdminUser.schoolId || ""}
                        onChange={(val) => setEditingAdminUser({ ...editingAdminUser, schoolId: val })}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setEditingAdminUser(null)}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-purple-600/30 cursor-pointer"
                    >
                      {saving ? "Menyimpan..." : "Simpan User Admin"}
                    </button>
                  </div>
                </form>
                  </div>
                </div>
              )}

              {/* ADMIN USERS TABLE FULL WIDTH */}
              {(() => {
                const paginatedUsers = adminUsersList.slice(
                  (usersPage - 1) * usersItemsPerPage,
                  usersPage * usersItemsPerPage
                );

                return (
                  <div className="space-y-4 w-full">
                    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl w-full">
                      <div className="overflow-x-auto w-full">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-bold">
                            <tr>
                              <th className="p-4">Nama Lengkap</th>
                              <th className="p-4">Username</th>
                              <th className="p-4">Role Hak Akses</th>
                              <th className="p-4">Cabang Sekolah Assigned</th>
                              <th className="p-4 text-center">Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60 text-slate-300">
                            {paginatedUsers.map((userItem) => (
                              <tr key={userItem.id} className="hover:bg-slate-800/40 transition-colors">
                                <td className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center font-black text-sm border border-purple-500/30">
                                      {userItem.name?.charAt(0) || "A"}
                                    </div>
                                    <span className="font-extrabold text-white text-sm">{userItem.name}</span>
                                  </div>
                                </td>
                                <td className="p-4 font-mono font-bold text-purple-300">
                                  {userItem.username}
                                </td>
                                <td className="p-4 whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider whitespace-nowrap ${
                                      userItem.role === "SUPER_ADMIN" || userItem.role === "ADMIN_PUSAT"
                                        ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                                        : userItem.role === "GURU"
                                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                        : userItem.role === "ORTU" || userItem.role === "ORANG_TUA"
                                        ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                        : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                    }`}
                                  >
                                    {userItem.role === "SUPER_ADMIN" || userItem.role === "ADMIN_PUSAT"
                                      ? "👑 Super Admin"
                                      : userItem.role === "GURU"
                                      ? "👨‍🏫 Guru / Pengajar"
                                      : userItem.role === "ORTU" || userItem.role === "ORANG_TUA"
                                      ? "👨‍👩‍👧 Wali Murid"
                                      : "🏫 Admin Cabang"}
                                  </span>
                                </td>
                                <td className="p-4 font-bold text-slate-300">
                                  {userItem.role === "SUPER_ADMIN"
                                    ? "🏢 Semua Sekolah (Yayasan Level)"
                                    : userItem.school?.name || "Cabang Belum Diset"}
                                </td>
                                <td className="p-4 text-center">
                                  <div className="flex items-center justify-center gap-2">
                                    <button
                                      onClick={() => setEditingAdminUser(userItem)}
                                      className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-colors"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteAdminUser(userItem.id)}
                                      disabled={admin?.id === userItem.id}
                                      className="p-2 text-red-400 hover:bg-red-500/20 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl transition-colors"
                                      title={admin?.id === userItem.id ? "Tidak dapat menghapus diri sendiri" : "Hapus User Admin"}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    <PaginationControls
                      currentPage={usersPage}
                      totalItems={adminUsersList.length}
                      itemsPerPage={usersItemsPerPage}
                      onPageChange={setUsersPage}
                      itemLabel="user admin"
                    />
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB 3: PPDB REGISTRATIONS */}
          {activeTab === "ppdb" && (
            <div className="space-y-6 w-full">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight">
                    Data Pendaftaran PPDB
                  </h2>
                  <p className="text-xs text-slate-400">
                    Kelola data pendaftaran murid baru. Konteks: <span className="font-bold text-emerald-400">{activeSchoolName}</span>
                  </p>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="flex items-center gap-2 min-w-30">
                    <span className="text-[11px] text-slate-400 font-bold hidden md:inline">Tampilkan:</span>
                    <SearchableSelect
                      options={[
                        { value: "5", label: "5 / hlm" },
                        { value: "10", label: "10 / hlm" },
                        { value: "25", label: "25 / hlm" },
                        { value: "50", label: "50 / hlm" },
                      ]}
                      value={String(ppdbItemsPerPage)}
                      onChange={(val) => {
                        setPpdbItemsPerPage(Number(val));
                        setPpdbPage(1);
                      }}
                    />
                  </div>

                  <div className="min-w-37.5">
                    <SearchableSelect
                      options={[
                        { value: "ALL", label: "Semua Status" },
                        { value: "PENDING", label: "PENDING" },
                        { value: "APPROVED", label: "APPROVED" },
                        { value: "REJECTED", label: "REJECTED" },
                      ]}
                      value={ppdbStatusFilter}
                      onChange={(val) => {
                        setPpdbStatusFilter(val);
                        setPpdbPage(1);
                      }}
                    />
                  </div>

                  {(admin?.role === "SUPER_ADMIN" || admin?.role === "ADMIN_PUSAT") && (
                    <div className="min-w-44">
                      <SearchableSelect
                        options={[
                          { value: "ALL", label: "🏫 Semua Cabang" },
                          ...schoolsList.map((s) => ({ value: s.id, label: s.name })),
                        ]}
                        value={ppdbSchoolFilter}
                        onChange={(val) => {
                          setPpdbSchoolFilter(val);
                          setPpdbPage(1);
                        }}
                      />
                    </div>
                  )}

                  <div className="relative flex-1 sm:w-72">
                    <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Cari nama anak / no reg..."
                      value={ppdbSearch}
                      onChange={(e) => {
                        setPpdbSearch(e.target.value);
                        setPpdbPage(1);
                      }}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 text-xs text-white rounded-2xl focus:outline-none focus:border-emerald-500 font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* TABLE CONTAINER FULL WIDTH */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl w-full">
                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-bold">
                      <tr>
                        <th className="p-4">No. Pendaftaran</th>
                        <th className="p-4">Cabang Sekolah</th>
                        <th className="p-4">Nama Anak</th>
                        <th className="p-4">Program</th>
                        <th className="p-4">Orang Tua / Wali</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {paginatedPpdb.length > 0 ? (
                        paginatedPpdb.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                            <td className="p-4 font-mono font-bold text-emerald-400">
                              {item.registrationNo}
                            </td>
                            <td className="p-4 font-bold text-slate-300">
                              {item.school?.name || "Sadjati"}
                            </td>
                            <td className="p-4 font-bold text-white">{item.namaAnak}</td>
                            <td className="p-4">{item.program}</td>
                            <td className="p-4">{item.namaOrtu}</td>
                            <td className="p-4">
                              <span
                                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                  item.status === "APPROVED"
                                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                    : item.status === "REJECTED"
                                    ? "bg-red-500/20 text-red-400 border border-red-500/30"
                                    : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                                }`}
                              >
                                {item.status}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => setSelectedPpdb(item)}
                                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors"
                                >
                                  <Eye className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>Detail</span>
                                </button>
                                <button
                                  onClick={() => handleDeletePpdb(item.id)}
                                  className="p-2 text-red-400 hover:bg-red-500/20 rounded-xl transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                            Tidak ada data pendaftaran PPDB yang ditemukan.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* PAGINATION CONTROLS FOOTER */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-950/90 border-t border-slate-800 text-xs">
                  <div className="text-slate-400">
                    Menampilkan <span className="font-bold text-white">{filteredPpdb.length > 0 ? (ppdbPage - 1) * ppdbItemsPerPage + 1 : 0}</span> -{" "}
                    <span className="font-bold text-white">{Math.min(ppdbPage * ppdbItemsPerPage, filteredPpdb.length)}</span> dari{" "}
                    <span className="font-bold text-emerald-400">{filteredPpdb.length}</span> pendaftar
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      disabled={ppdbPage === 1}
                      onClick={() => setPpdbPage((p) => Math.max(p - 1, 1))}
                      className="px-3.5 py-1.5 bg-slate-900 border border-slate-700 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all"
                    >
                      ← Sebelumnya
                    </button>
                    <span className="px-3 py-1.5 bg-slate-900 text-slate-300 rounded-xl font-mono text-[11px] border border-slate-800 font-semibold">
                      Halaman <strong className="text-emerald-400">{ppdbPage}</strong> dari <strong>{totalPpdbPages}</strong>
                    </span>
                    <button
                      disabled={ppdbPage >= totalPpdbPages}
                      onClick={() => setPpdbPage((p) => Math.min(p + 1, totalPpdbPages))}
                      className="px-3.5 py-1.5 bg-slate-900 border border-slate-700 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all"
                    >
                      Selanjutnya →
                    </button>
                  </div>
                </div>
              </div>

              {/* DETAIL MODAL */}
              {selectedPpdb && (
                <div
                  onClick={() => setSelectedPpdb(null)}
                  className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
                >
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-3xl p-6 sm:p-8 space-y-6 my-auto max-h-[90vh] flex flex-col text-slate-200 shadow-2xl"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800 pb-4 shrink-0">
                      <div>
                        <h3 className="text-xl font-black text-white flex items-center gap-2">
                          Detail PPDB #{selectedPpdb.registrationNo}
                        </h3>
                        <p className="text-xs text-slate-400">
                          Cabang Sekolah: <span className="font-bold text-emerald-400">{selectedPpdb.school?.name}</span>
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedPpdb(null)}
                        className="text-slate-400 hover:text-white p-2 text-xl font-bold bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                        title="Tutup (Esc)"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="space-y-6 overflow-y-auto flex-1 pr-1">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div className="bg-slate-950 p-4 rounded-2xl space-y-1.5 border border-slate-800">
                          <p className="font-bold text-emerald-400 uppercase text-[10px] tracking-wider">Data Murid</p>
                          <p className="text-sm font-bold text-white">{selectedPpdb.namaAnak}</p>
                          <p>Jenis Kelamin: {selectedPpdb.jenisKelamin}</p>
                          <p>TTL: {selectedPpdb.tempatLahir}, {selectedPpdb.tanggalLahir}</p>
                          <p>Program: <span className="font-bold text-emerald-300">{selectedPpdb.program}</span></p>
                        </div>

                        <div className="bg-slate-950 p-4 rounded-2xl space-y-1.5 border border-slate-800">
                          <p className="font-bold text-blue-400 uppercase text-[10px] tracking-wider">Data Orang Tua</p>
                          <p className="text-sm font-bold text-white">{selectedPpdb.namaOrtu}</p>
                          <p>WhatsApp: {selectedPpdb.noWhatsapp || "-"}</p>
                          <p>Email: {selectedPpdb.email || <span className="text-slate-500 italic">Tidak diisi (opsional)</span>}</p>
                        </div>
                      </div>

                      {/* Snapshot biaya dipertahankan agar perubahan master tidak mengubah histori PPDB. */}
                      <div className="bg-emerald-950/20 p-4 rounded-2xl border border-emerald-500/30 space-y-3 text-xs">
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-bold text-emerald-400 uppercase text-[10px] tracking-wider">
                            Komponen Paket PPDB Terpilih
                          </p>
                          <span className="font-black text-emerald-300 text-sm">
                            Rp {Number(selectedPpdb.totalAmount || 0).toLocaleString("id-ID")}
                          </span>
                        </div>
                        {selectedPpdb.feeSelections?.length ? (
                          <div className="space-y-1.5">
                            {selectedPpdb.feeSelections.map((selection: any) => (
                              <div
                                key={selection.id}
                                className="flex items-center justify-between gap-3 border-b border-emerald-900/50 pb-1.5"
                              >
                                <span className="text-slate-300">{selection.componentName}</span>
                                <span className="font-bold text-white">
                                  Rp {Number(selection.amount).toLocaleString("id-ID")}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-400">
                            Data lama: {selectedPpdb.selectedItems || "Rincian item belum tersimpan"}
                          </p>
                        )}
                      </div>

                      {/* Dokumen Terunggah */}
                      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3 text-xs">
                        <p className="font-bold text-amber-400 uppercase text-[10px] tracking-wider">
                          Dokumen & Berkas Terunggah
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {selectedPpdb.docKkUrl ? (
                            <button
                              type="button"
                              onClick={() => handleOpenPreview(selectedPpdb.docKkUrl, `Kartu Keluarga - ${selectedPpdb.namaAnak}`)}
                              className="p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-emerald-400 font-bold flex items-center gap-1.5 transition-all text-[11px] text-left cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">Kartu Keluarga</span>
                            </button>
                          ) : (
                            <span className="p-2.5 bg-slate-900/50 border border-slate-800 rounded-xl text-slate-500 text-[11px]">
                              KK: Belum ada
                            </span>
                          )}

                          {selectedPpdb.docAktaUrl ? (
                            <button
                              type="button"
                              onClick={() => handleOpenPreview(selectedPpdb.docAktaUrl, `Akta Kelahiran - ${selectedPpdb.namaAnak}`)}
                              className="p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-emerald-400 font-bold flex items-center gap-1.5 transition-all text-[11px] text-left cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">Akta Kelahiran</span>
                            </button>
                          ) : (
                            <span className="p-2.5 bg-slate-900/50 border border-slate-800 rounded-xl text-slate-500 text-[11px]">
                              Akta: Belum ada
                            </span>
                          )}

                          {selectedPpdb.docFotoUrl ? (
                            <button
                              type="button"
                              onClick={() => handleOpenPreview(selectedPpdb.docFotoUrl, `Foto Anak - ${selectedPpdb.namaAnak}`)}
                              className="p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-emerald-400 font-bold flex items-center gap-1.5 transition-all text-[11px] text-left cursor-pointer"
                            >
                              <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">Foto Anak</span>
                            </button>
                          ) : (
                            <span className="p-2.5 bg-slate-900/50 border border-slate-800 rounded-xl text-slate-500 text-[11px]">
                              Foto: Belum ada
                            </span>
                          )}

                          {selectedPpdb.docKtpUrl ? (
                            <button
                              type="button"
                              onClick={() => handleOpenPreview(selectedPpdb.docKtpUrl, `KTP Ortu - ${selectedPpdb.namaOrtu}`)}
                              className="p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-emerald-400 font-bold flex items-center gap-1.5 transition-all text-[11px] text-left cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">KTP Ortu</span>
                            </button>
                          ) : (
                            <span className="p-2.5 bg-slate-900/50 border border-slate-800 rounded-xl text-slate-500 text-[11px]">
                              KTP: Belum ada
                            </span>
                          )}

                          {selectedPpdb.buktiBayarUrl ? (
                            <button
                              type="button"
                              onClick={() => handleOpenPreview(selectedPpdb.buktiBayarUrl, `Bukti Bayar - ${selectedPpdb.namaAnak}`)}
                              className="p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-emerald-400 font-bold flex items-center gap-1.5 transition-all text-[11px] text-left cursor-pointer"
                            >
                              <CreditCard className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">Bukti Bayar</span>
                            </button>
                          ) : (
                            <span className="p-2.5 bg-slate-900/50 border border-slate-800 rounded-xl text-slate-500 text-[11px]">
                              Bukti Bayar: Belum ada
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
                      <div className="text-xs">
                        <span>Status: </span>
                        <span className="font-bold text-white">{selectedPpdb.status}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => handleUpdatePpdbStatus(selectedPpdb.id, "APPROVED")}
                          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30 cursor-pointer"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Setuju (APPROVE)</span>
                        </button>
                        <button
                          onClick={() => handleUpdatePpdbStatus(selectedPpdb.id, "REJECTED")}
                          className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-red-600/30 cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Tolak (REJECT)</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PROGRAM */}
          {activeTab === "programs" && (
            <div className="space-y-6 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight">
                    Kelola Program Pembelajaran
                  </h2>
                  <p className="text-xs text-slate-400">
                    Tambah dan atur program kelas per cabang sekolah.
                  </p>
                </div>
                <button
                  onClick={() => {
                    const targetSch = selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id;
                    const schoolProgs = programsList.filter((p) => !targetSch || p.schoolId === targetSch);
                    const maxOrder = schoolProgs.reduce((max, p) => Math.max(max, Number(p.orderIndex) || 0), 0);
                    setEditingProgram({
                      title: "",
                      ageRange: "",
                      iconUrl: "/images/program_playground.png",
                      features: JSON.stringify(["Materi 1", "Materi 2"]),
                      orderIndex: maxOrder + 1,
                      schoolId: targetSch,
                    });
                  }}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Program</span>
                </button>
              </div>

              {/* MODAL EDIT / TAMBAH PROGRAM */}
              {editingProgram && (
                <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-3xl w-full space-y-4 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                    <form onSubmit={handleSaveProgram} className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold border border-emerald-500/30">
                            🌟
                          </div>
                          <div>
                            <h3 className="font-bold text-white text-base">
                              {editingProgram.id ? "Edit Program" : "Tambah Program Baru"}
                            </h3>
                            <p className="text-xs text-slate-400">Atur program belajar, nominal SPP, dan rentang usia</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingProgram(null)}
                          className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                  <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Pilih Cabang Sekolah
                      </label>
                      <select
                        value={editingProgram.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id)}
                        onChange={(e) =>
                          setEditingProgram({ ...editingProgram, schoolId: e.target.value })
                        }
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      >
                        {schoolsList.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Nama Program
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProgram.title}
                        onChange={(e) =>
                          setEditingProgram({ ...editingProgram, title: e.target.value })
                        }
                        placeholder="Contoh: Playground"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Kategori Usia
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProgram.ageRange}
                        onChange={(e) =>
                          setEditingProgram({ ...editingProgram, ageRange: e.target.value })
                        }
                        placeholder="Contoh: Usia 3-4 Tahun"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Nominal SPP (Rp)
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={editingProgram.sppAmount || 200000}
                        onChange={(e) =>
                          setEditingProgram({ ...editingProgram, sppAmount: Number(e.target.value) })
                        }
                        placeholder="Contoh: 250000"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-emerald-400 font-mono font-bold focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Urutan (No. Urut)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={editingProgram.orderIndex || 1}
                        onChange={(e) =>
                          setEditingProgram({ ...editingProgram, orderIndex: Math.max(1, Number(e.target.value)) })
                        }
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Upload Icon Program
                      </label>
                      <div className="flex items-center gap-2">
                        <label className="flex-1 px-3 py-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold flex items-center justify-between cursor-pointer transition-all">
                          <span className="truncate text-[11px]">
                            {editingProgram.iconUrl ? "Ganti Icon" : "Unggah File"}
                          </span>
                          <Upload className="w-4 h-4 text-emerald-400 shrink-0" />
                          <input
                            type="file"
                            accept={IMAGE_UPLOAD_ACCEPT}
                            onChange={handleUploadProgramIcon}
                            className="hidden"
                          />
                        </label>
                        {editingProgram.iconUrl && (
                          <div className="w-11 h-11 rounded-xl bg-slate-950 p-1 border border-emerald-500/40 relative overflow-hidden shrink-0">
                            <img
                              src={editingProgram.iconUrl}
                              alt="Icon"
                              className="w-full h-full object-contain"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingProgram(null)}
                      className="px-5 py-2.5 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/30 cursor-pointer"
                    >
                      Simpan Program
                    </button>
                  </div>
                </form>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 w-full">
                {[...programsList]
                  .sort((a, b) => (Number(a.orderIndex) || 0) - (Number(b.orderIndex) || 0))
                  .map((prog) => (
                  <div
                    key={prog.id}
                    className="bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 rounded-3xl p-5 sm:p-6 space-y-4 flex flex-col justify-between transition-all shadow-xl group min-w-0 overflow-hidden"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        {prog.iconUrl ? (
                          <div className="w-10 h-10 rounded-2xl bg-slate-950 p-1.5 border border-slate-800 flex items-center justify-center shrink-0">
                            <img src={prog.iconUrl} alt={prog.title} className="w-full h-full object-contain" />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 font-black flex items-center justify-center border border-emerald-500/30 shrink-0">
                            🎨
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 truncate">
                              {prog.school?.name}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              <span className="text-[10px] font-mono font-bold text-slate-300 bg-slate-800/90 px-1.5 py-0.5 rounded border border-slate-700">
                                #{prog.orderIndex || 0}
                              </span>
                              <div className="flex items-center bg-slate-950/80 rounded border border-slate-800 p-0.5">
                                <button
                                  type="button"
                                  onClick={() => handleSwapOrder("programs", prog, "up")}
                                  className="p-0.5 text-slate-400 hover:text-emerald-400 rounded transition cursor-pointer"
                                  title="Geser Urutan Naik (▲)"
                                >
                                  <ChevronUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSwapOrder("programs", prog, "down")}
                                  className="p-0.5 text-slate-400 hover:text-emerald-400 rounded transition cursor-pointer"
                                  title="Geser Urutan Turun (▼)"
                                >
                                  <ChevronDown className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                          <h3 className="font-extrabold text-base text-white group-hover:text-emerald-400 transition-colors mt-0.5 truncate">{prog.title}</h3>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5 pt-1">
                        <span className="inline-block text-xs font-semibold text-slate-300 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
                          👶 Usia: {prog.ageRange}
                        </span>
                        <span className="inline-block text-xs font-extrabold text-emerald-300 font-mono bg-emerald-950/80 px-3 py-1.5 rounded-xl border border-emerald-800/80">
                          💳 SPP: Rp {Number(prog.sppAmount || 200000).toLocaleString("id-ID")}/Bulan
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800/80">
                      <button
                        onClick={() => setEditingProgram(prog)}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteProgram(prog.id)}
                        className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: GURU & PENGAJAR */}
          {activeTab === "teachers" && (
            <div className="space-y-6 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight">
                    Kelola Guru & Tenaga Pendidik
                  </h2>
                  <p className="text-xs text-slate-400">
                    Tambah, perbarui profil, foto, serta informasi guru per cabang sekolah.
                  </p>
                </div>
                <button
                  onClick={() => {
                    const targetSch = selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id;
                    const schoolTeachers = teachersList.filter((t) => !targetSch || t.schoolId === targetSch);
                    const maxOrder = schoolTeachers.reduce((max, t) => Math.max(max, Number(t.orderIndex) || 0), 0);
                    setEditingTeacher({
                      name: "",
                      role: "",
                      photoUrl: "/images/teacher1.png",
                      education: "S1 Pendidikan PAUD",
                      bio: "",
                      orderIndex: maxOrder + 1,
                      schoolId: targetSch,
                    });
                  }}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Guru</span>
                </button>
              </div>

              {/* MODAL EDIT / TAMBAH GURU */}
              {editingTeacher && (
                <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-4xl w-full space-y-4 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                    <form onSubmit={handleSaveTeacher} className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold border border-emerald-500/30">
                            👩‍🏫
                          </div>
                          <div>
                            <h3 className="font-bold text-white text-base">
                              {editingTeacher.id ? "Edit Data Guru" : "Tambah Guru Baru"}
                            </h3>
                            <p className="text-xs text-slate-400">Atur profil guru, kontak, foto, dan cabang mengajar</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingTeacher(null)}
                          className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Pilih Cabang Sekolah
                      </label>
                      <select
                        value={editingTeacher.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id)}
                        onChange={(e) =>
                          setEditingTeacher({ ...editingTeacher, schoolId: e.target.value })
                        }
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      >
                        {schoolsList.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Nama Lengkap & Gelar
                      </label>
                      <input
                        type="text"
                        required
                        value={editingTeacher.name}
                        onChange={(e) =>
                          setEditingTeacher({ ...editingTeacher, name: e.target.value })
                        }
                        placeholder="Bunda Siti Rahma, S.Pd."
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Jabatan / Peran
                      </label>
                      <input
                        type="text"
                        required
                        value={editingTeacher.role}
                        onChange={(e) =>
                          setEditingTeacher({ ...editingTeacher, role: e.target.value })
                        }
                        placeholder="Kepala Sekolah / Wali Kelas Kindergarten"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Email Guru
                      </label>
                      <input
                        type="email"
                        value={editingTeacher.email || ""}
                        onChange={(e) =>
                          setEditingTeacher({ ...editingTeacher, email: e.target.value })
                        }
                        placeholder="guru.ani@gmail.com"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        No. Telepon / WhatsApp
                      </label>
                      <input
                        type="text"
                        value={editingTeacher.phone || ""}
                        onChange={(e) =>
                          setEditingTeacher({ ...editingTeacher, phone: e.target.value })
                        }
                        placeholder="08123456789"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Pendidikan Terakhir
                      </label>
                      <input
                        type="text"
                        value={editingTeacher.education || ""}
                        onChange={(e) =>
                          setEditingTeacher({ ...editingTeacher, education: e.target.value })
                        }
                        placeholder="S1 Pendidikan PAUD"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        URL Foto Profil Guru (atau upload)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editingTeacher.photoUrl || ""}
                          onChange={(e) =>
                            setEditingTeacher({ ...editingTeacher, photoUrl: e.target.value })
                          }
                          placeholder="/images/teacher1.png"
                          className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                        />
                        <label className="px-3 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold cursor-pointer shrink-0 border border-slate-700 flex items-center gap-1">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept={IMAGE_UPLOAD_ACCEPT}
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                try {
                                  const url = await uploadFile(file, "profiles");
                                  setEditingTeacher({ ...editingTeacher, photoUrl: url });
                                  showMessage("Foto guru diunggah!", "success");
                                } catch (err: any) {
                                  showMessage(err.message, "error");
                                }
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Urutan Tampilan (No. Urut)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={editingTeacher.orderIndex || 1}
                        onChange={(e) =>
                          setEditingTeacher({ ...editingTeacher, orderIndex: Math.max(1, Number(e.target.value)) })
                        }
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono font-bold"
                      />
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        * Otomatis digeser jika sama agar tidak kembar.
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">
                      Kutipan / Deskripsi Singkat
                    </label>
                    <textarea
                      rows={2}
                      value={editingTeacher.bio || ""}
                      onChange={(e) =>
                        setEditingTeacher({ ...editingTeacher, bio: e.target.value })
                      }
                      placeholder="Mendidik dengan penuh rasa kasih sayang..."
                      className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingTeacher(null)}
                      className="px-5 py-2.5 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/30 cursor-pointer"
                    >
                      Simpan Data Guru
                    </button>
                  </div>
                </form>
                  </div>
                </div>
              )}

              {teachersList.length === 0 ? (
                <div className="text-center py-12 bg-slate-900/50 rounded-3xl border border-dashed border-slate-800">
                  <p className="text-sm text-slate-400">Belum ada data guru untuk cabang sekolah ini.</p>
                </div>
              ) : (() => {
                const sortedTeachers = [...teachersList].sort(
                  (a, b) => (Number(a.orderIndex) || 0) - (Number(b.orderIndex) || 0) || a.name.localeCompare(b.name)
                );
                const paginatedTeachers = sortedTeachers.slice(
                  (teachersPage - 1) * teachersItemsPerPage,
                  teachersPage * teachersItemsPerPage
                );

                return (
                  <div className="space-y-4 w-full">
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5 w-full">
                      {paginatedTeachers.map((teacher) => (
                        <div
                          key={teacher.id}
                          className="bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 rounded-3xl p-5 sm:p-6 space-y-4 flex flex-col justify-between transition-all shadow-xl group min-w-0 overflow-hidden"
                        >
                          <div className="space-y-3 flex flex-col items-center text-center">
                            <div
                              className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-emerald-500/30 bg-slate-950 flex items-center justify-center select-none"
                              onContextMenu={(e) => e.preventDefault()}
                            >
                              {teacher.photoUrl ? (
                                <>
                                  <Image
                                    src={teacher.photoUrl}
                                    alt={teacher.name}
                                    fill
                                    sizes="96px"
                                    draggable={false}
                                    onContextMenu={(e) => e.preventDefault()}
                                    className="object-cover pointer-events-none select-none"
                                  />
                                  <div
                                    className="absolute inset-0 z-10 select-none cursor-default"
                                    onContextMenu={(e) => e.preventDefault()}
                                    onDragStart={(e) => e.preventDefault()}
                                  />
                                </>
                              ) : (
                                <Users className="w-10 h-10 text-emerald-400" />
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 flex-wrap justify-center">
                              <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                                {teacher.school?.name}
                              </span>
                              <span className="text-[10px] font-mono font-bold text-slate-300 bg-slate-800/90 px-2 py-0.5 rounded-full border border-slate-700">
                                Urutan: #{teacher.orderIndex || 0}
                              </span>
                              <div className="flex items-center bg-slate-950/80 rounded-lg border border-slate-800 p-0.5">
                                <button
                                  type="button"
                                  onClick={() => handleSwapOrder("teachers", teacher, "up")}
                                  className="p-1 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded transition cursor-pointer"
                                  title="Geser Urutan Naik (▲)"
                                >
                                  <ChevronUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSwapOrder("teachers", teacher, "down")}
                                  className="p-1 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded transition cursor-pointer"
                                  title="Geser Urutan Turun (▼)"
                                >
                                  <ChevronDown className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <div>
                              <h3 className="font-extrabold text-base text-white group-hover:text-emerald-400 transition-colors">
                                {teacher.name}
                              </h3>
                              <p className="text-xs text-emerald-300 font-semibold mt-0.5">{teacher.role}</p>
                              {teacher.education && (
                                <p className="text-[11px] text-slate-400 mt-1">{teacher.education}</p>
                              )}
                              {(teacher.email || teacher.phone) && (
                                <div className="flex flex-col gap-0.5 mt-1.5 text-[10px] text-slate-300 font-mono bg-slate-950/60 px-2 py-1 rounded-lg border border-slate-800/80 max-w-full break-all">
                                  {teacher.email && <span>📧 {teacher.email}</span>}
                                  {teacher.phone && <span>📞 {teacher.phone}</span>}
                                </div>
                              )}
                            </div>

                            {teacher.bio && (
                              <p className="text-xs text-slate-300 italic bg-slate-950/80 p-3 rounded-2xl border border-slate-800 w-full">
                                &quot;{teacher.bio}&quot;
                              </p>
                            )}
                          </div>

                          <div className="pt-2 border-t border-slate-800/80">
                            <button
                              onClick={() => handleShowTeacherCredentials(teacher.id)}
                              className="w-full py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer mb-2"
                            >
                              <Key className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Akun Login & QR Presensi</span>
                            </button>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="text-slate-500 text-[11px]">Urutan: #{teacher.orderIndex}</span>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  onClick={() => setEditingTeacher(teacher)}
                                  className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl cursor-pointer"
                                  title="Edit Data Guru"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteTeacher(teacher.id)}
                                  className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl cursor-pointer"
                                  title="Hapus Guru"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <PaginationControls
                      currentPage={teachersPage}
                      totalItems={sortedTeachers.length}
                      itemsPerPage={teachersItemsPerPage}
                      onPageChange={setTeachersPage}
                      itemLabel="guru"
                    />
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB: DATA SISWA & PENILAIAN */}
          {activeTab === "students" && (
            <div className="space-y-6 w-full">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
                    <span>{admin?.role === "GURU" ? "Penilaian & Data Murid" : "Kelola Data Siswa / Murid"}</span>
                    {admin?.role === "GURU" && (
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                        Portal Guru
                      </span>
                    )}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {admin?.role === "GURU"
                      ? "Beri nilai perkembangan aspek belajar, pantau capaian rapor siswa, dan kelola murid kelas."
                      : "Daftar seluruh siswa terdaftar per cabang sekolah & kalkulasi transkrip nilai."}
                  </p>
                </div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() =>
                      setDailyGradeModal({
                        isOpen: true,
                        studentId: studentsList[0]?.id || "",
                        studentName: studentsList[0]?.name || "Siswa",
                        subject: "Moral & Agama",
                        score: 0,
                        date: new Date().toISOString().split("T")[0],
                        notes: "",
                      })
                    }
                    className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-amber-600/30 cursor-pointer transition-all"
                    title="Buka form input nilai harian murid"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Input Nilai Murid</span>
                  </button>
                  {admin?.role !== "GURU" && (
                    <button
                      type="button"
                      onClick={() => {
                        const defaultBranchId =
                          admin?.role === "ADMIN_CABANG" || admin?.role === "ADMIN_SEKOLAH"
                            ? admin.schoolId
                            : selectedSchoolId !== "ALL"
                            ? selectedSchoolId
                            : schoolsList[0]?.id;
                        setEditingStudent({
                          name: "",
                          nisn: "",
                          classId: "",
                          className: "Belum Ada Kelas",
                          gender: "L",
                          avatarUrl: "https://i.pravatar.cc/150",
                          birthPlaceDate: "",
                          parentName: "",
                          parentPhone: "",
                          parentEmail: "",
                          address: "",
                          username: "",
                          password: "",
                          createParentAccount: true,
                          attendanceRate: 0.0,
                          dailyGrade: 0.0,
                          semesterGrade: 0.0,
                          averageGrade: 0.0,
                          schoolId: defaultBranchId,
                        });
                      }}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30 cursor-pointer transition-all"
                      title="Input manual data siswa baru beserta akun orang tua"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Input Manual Siswa</span>
                    </button>
                  )}
                </div>
              </div>

              {/* MODAL EDIT DATA SISWA & ORANG TUA */}
              {editingStudent && (
                <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-4xl w-full space-y-5 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                    <form onSubmit={handleSaveStudent} className="space-y-5">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold border border-emerald-500/30">
                            👶
                          </div>
                          <div>
                            <h3 className="font-bold text-white text-base">
                              {editingStudent.id ? "Edit Data Siswa & Orang Tua" : "Input Manual Siswa Baru"}
                            </h3>
                            <span className="text-xs text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                              {editingStudent.id ? `ID: ${editingStudent.id}` : "Pendaftaran Manual Admin"}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingStudent(null)}
                          className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                  {/* SECTION 1: DATA SISWA */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase text-emerald-400 tracking-wider">👶 Informasi Murid / Siswa</h4>

                    {/* CABANG SEKOLAH SISWA */}
                    {!isParent && (
                      <div className="bg-slate-950/90 p-3.5 rounded-2xl border border-slate-800 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                            <Building className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Cabang Sekolah Siswa</span>
                          </label>
                          <span className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full font-semibold">
                            {admin?.role === "ADMIN_CABANG" || admin?.role === "ADMIN_SEKOLAH"
                              ? "Terkunci sesuai cabang Anda"
                              : editingStudent.id
                              ? "Pilih cabang jika terjadi kesalahan pendaftaran"
                              : "Pilih cabang tempat siswa terdaftar"}
                          </span>
                        </div>
                        {admin?.role === "ADMIN_CABANG" || admin?.role === "ADMIN_SEKOLAH" ? (
                          <div className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs font-bold text-emerald-300 flex items-center gap-2">
                            <span>🏫</span>
                            <span>{schoolsList.find((sch) => sch.id === admin.schoolId)?.name || admin.schoolName || "Cabang Sekolah"}</span>
                          </div>
                        ) : (
                          <SearchableSelect
                            options={schoolsList.map((sch) => ({
                              value: sch.id,
                              label: `🏫 ${sch.name}`,
                              sublabel: `Kode: ${sch.code} • ${sch.address || sch.level || "Cabang"}`,
                            }))}
                            value={editingStudent.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id)}
                            onChange={(newSchoolId) => {
                              setEditingStudent({
                                ...editingStudent,
                                schoolId: newSchoolId,
                                classId: editingStudent.schoolId !== newSchoolId ? "" : editingStudent.classId,
                                className: editingStudent.schoolId !== newSchoolId ? "Belum Ada Kelas" : editingStudent.className,
                              });
                            }}
                            placeholder="Pilih Cabang Sekolah..."
                          />
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">
                          Nama Lengkap Siswa <span className="text-rose-400">*</span>
                        </label>
                        <input type="text" required value={editingStudent.name || ""} onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" placeholder="Contoh: Muhammad Azka Reifansyah" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">
                          NIM / NISN <span className="text-rose-400">*</span>
                        </label>
                        <input type="text" required value={editingStudent.nisn || ""} onChange={(e) => setEditingStudent({ ...editingStudent, nisn: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono" placeholder="Contoh: 041 atau 215" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Master Kelas</label>
                        <SearchableSelect
                          options={(modalClassesList.length > 0 ? modalClassesList : classesList).map((c) => ({
                            value: c.id,
                            label: c.name,
                            sublabel: `Wali: ${c.homeroomTeacherName || "-"}`,
                          }))}
                          value={editingStudent.classId || (modalClassesList.length > 0 ? modalClassesList : classesList).find((c) => c.name === editingStudent.className)?.id || ""}
                          onChange={(selectedClassId) => {
                            const list = modalClassesList.length > 0 ? modalClassesList : classesList;
                            const foundClass = list.find((c) => c.id === selectedClassId);
                            if (foundClass) {
                              setEditingStudent({
                                ...editingStudent,
                                classId: foundClass.id,
                                className: foundClass.name,
                              });
                            }
                          }}
                          placeholder="Pilih Master Kelas..."
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Jenis Kelamin</label>
                        <SearchableSelect
                          options={[
                            { value: "L", label: "Laki-laki (L)" },
                            { value: "P", label: "Perempuan (P)" },
                          ]}
                          value={editingStudent.gender || "L"}
                          onChange={(val) => setEditingStudent({ ...editingStudent, gender: val })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Tempat, Tanggal Lahir Siswa</label>
                        <input type="text" value={editingStudent.birthPlaceDate || ""} onChange={(e) => setEditingStudent({ ...editingStudent, birthPlaceDate: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" placeholder="Karawang, 15 Mei 2021" />
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: DATA ORANG TUA / WALI */}
                  <div className="space-y-3 pt-3 border-t border-slate-800">
                    <h4 className="text-xs font-black uppercase text-purple-400 tracking-wider">👨‍👩‍👧 Data Orang Tua / Wali</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Nama Orang Tua / Wali</label>
                        <input type="text" value={editingStudent.parentName || ""} onChange={(e) => setEditingStudent({ ...editingStudent, parentName: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" placeholder="Bapak Budi Santoso" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">No. WhatsApp / HP Ortu</label>
                        <input type="text" value={editingStudent.parentPhone || ""} onChange={(e) => setEditingStudent({ ...editingStudent, parentPhone: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" placeholder="081234567890" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Email Orang Tua</label>
                        <input type="email" value={editingStudent.parentEmail || ""} onChange={(e) => setEditingStudent({ ...editingStudent, parentEmail: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" placeholder="ortu.budi@gmail.com" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Alamat Rumah Orang Tua / Wali</label>
                        <input type="text" value={editingStudent.address || ""} onChange={(e) => setEditingStudent({ ...editingStudent, address: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" placeholder="Perum Sadjati Garden City Blok C1 No 30" />
                      </div>
                      {editingStudent.id ? (
                        <div>
                          <label className="block text-xs font-bold text-purple-400 mb-1">
                            Kata Sandi Akun Portal Ortu (Kosongkan jika tidak diubah)
                          </label>
                          <input
                            type="password"
                            value={editingStudent.password || ""}
                            onChange={(e) => setEditingStudent({ ...editingStudent, password: e.target.value })}
                            className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:border-purple-500 focus:outline-none"
                            placeholder="••••••••"
                          />
                        </div>
                      ) : (
                        <div className="flex items-end">
                          <label className="flex items-center gap-2.5 w-full p-3.5 bg-purple-950/30 border border-purple-500/30 rounded-xl cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={editingStudent.createParentAccount !== false}
                              onChange={(e) => setEditingStudent({ ...editingStudent, createParentAccount: e.target.checked })}
                              className="w-4 h-4 accent-purple-500 rounded cursor-pointer"
                            />
                            <span className="text-xs font-bold text-purple-200">
                              Otomatis buat akun login orang tua (default: 123456)
                            </span>
                          </label>
                        </div>
                      )}
                    </div>

                    {!editingStudent.id && editingStudent.createParentAccount !== false && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-purple-950/20 p-3.5 rounded-2xl border border-purple-500/20">
                        <div>
                          <label className="block text-xs font-bold text-purple-300 mb-1">
                            Username Akun Ortu (Opsional)
                          </label>
                          <input
                            type="text"
                            value={editingStudent.username || ""}
                            onChange={(e) => setEditingStudent({ ...editingStudent, username: e.target.value })}
                            className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono placeholder-slate-500 focus:border-purple-500 focus:outline-none"
                            placeholder="Kosongkan untuk otomatis dari nama siswa"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-purple-300 mb-1">
                            Password Akun Ortu (Opsional, default: 123456)
                          </label>
                          <input
                            type="password"
                            value={editingStudent.password || ""}
                            onChange={(e) => setEditingStudent({ ...editingStudent, password: e.target.value })}
                            className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none"
                            placeholder="Kosongkan untuk password default 123456"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* SECTION 3: INPUT NILAI HARIAN, SEMESTER, TRANSKRIP NILAI -> NILAI AKHIR (HANYA SAAT EDIT) */}
                  {editingStudent.id && (
                  <div className="space-y-4 pt-3 border-t border-slate-800">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                      <div>
                        <h4 className="text-xs font-black uppercase text-amber-400 tracking-wider flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-amber-400" />
                          <span>Kalkulasi Nilai Akhir & Transkrip Akademik</span>
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Kalkulasi otomatis dari Persentase Kehadiran, Nilai Harian yang tersimpan, dan Nilai Semester.
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setDailyGradeModal({
                              isOpen: true,
                              studentId: editingStudent.id || "",
                              studentName: editingStudent.name || "Siswa",
                              subject: "Moral & Agama",
                              score: 0,
                              date: new Date().toISOString().split("T")[0],
                              notes: "",
                            })
                          }
                          className="px-3.5 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Input Nilai Harian Siswa</span>
                        </button>
                        <span className="text-sm font-black text-emerald-400 bg-emerald-500/10 px-3.5 py-1.5 rounded-xl border border-emerald-500/30 shadow-sm">
                          Nilai Akhir: {editingStudent.averageGrade ?? 0}
                        </span>
                      </div>
                    </div>

                    {/* METRIK RINCIAN KOMPONEN NILAI */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-slate-950/80 p-4 rounded-2xl border border-slate-800/80">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 mb-1">
                          📊 Kehadiran (%) <span className="text-emerald-400 font-mono">[{editingStudent.attendanceRate ?? 0}%]</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={editingStudent.attendanceRate ?? 0.0}
                          onChange={(e) => setEditingStudent({ ...editingStudent, attendanceRate: Number(e.target.value) })}
                          className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 mb-1">
                          📝 Rata-Rata Nilai Harian <span className="text-amber-400 font-mono">[{editingStudent.dailyGrade ?? 0}]</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={editingStudent.dailyGrade ?? 0}
                          onChange={(e) => setEditingStudent({ ...editingStudent, dailyGrade: Number(e.target.value) })}
                          className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 mb-1">
                          🎓 Nilai Semester / Ujian <span className="text-purple-400 font-mono">[{editingStudent.semesterGrade ?? 0}]</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={editingStudent.semesterGrade ?? 0}
                          onChange={(e) => setEditingStudent({ ...editingStudent, semesterGrade: Number(e.target.value) })}
                          className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 mb-1">
                          ⚖️ Komposisi Bobot (%)
                        </label>
                        <div className="flex items-center gap-1 text-[11px] font-mono font-bold text-amber-400 bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                          <span>20% Att</span> + <span>40% Har</span> + <span>40% Sem</span>
                        </div>
                      </div>
                    </div>

                    {/* RIWAYAT CATATAN NILAI HARIAN SISWA TERDAFTAR */}
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-300 pb-2 border-b border-slate-800">
                        <span className="flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4 text-emerald-400" />
                          <span>Riwayat Catatan Nilai Harian Siswa</span>
                        </span>
                        <span className="text-slate-400 text-[11px]">
                          Total {dailyGradesList.filter((g) => g.studentId === editingStudent.id).length} Inputan Harian
                        </span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-300">
                          <thead>
                            <tr className="text-slate-500 border-b border-slate-800/60 uppercase text-[10px] tracking-wider">
                              <th className="py-2.5">Tanggal</th>
                              <th className="py-2.5">Aspek Perkembangan</th>
                              <th className="py-2.5 text-center">Nilai Harian</th>
                              <th className="py-2.5">Catatan Evaluasi</th>
                              <th className="py-2.5 text-right">Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/40 text-[11px]">
                            {dailyGradesList.filter((g) => g.studentId === editingStudent.id).length === 0 ? (
                              <tr>
                                <td colSpan={5} className="py-4 text-center text-slate-500 italic">
                                  Belum ada catatan nilai harian untuk siswa ini. Klik tombol &quot;Input Nilai Harian Siswa&quot; di atas.
                                </td>
                              </tr>
                            ) : (
                              dailyGradesList
                                .filter((g) => g.studentId === editingStudent.id)
                                .map((g) => (
                                  <tr key={g.id} className="hover:bg-slate-900/40 transition">
                                    <td className="py-2.5 font-mono text-slate-400">{g.date}</td>
                                    <td className="py-2.5 font-bold text-white">{g.subject}</td>
                                    <td className="py-2.5 text-center font-extrabold text-amber-400 text-xs">
                                      {g.score}
                                    </td>
                                    <td className="py-2.5 text-slate-300 italic max-w-xs truncate">{g.notes || "-"}</td>
                                    <td className="py-2.5 text-right">
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteDailyGrade(g.id)}
                                        className="p-1 text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition"
                                        title="Hapus Nilai Harian Ini"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </td>
                                  </tr>
                                ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-slate-800">
                    <button type="button" onClick={() => setEditingStudent(null)} className="px-5 py-2.5 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-700 cursor-pointer">Batal</button>
                    {!editingStudent.id && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={(e) => handleSaveStudent(e as any, true)}
                        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-600/20 cursor-pointer"
                      >
                        {saving ? "Menyimpan..." : "Simpan & Input Lagi"}
                      </button>
                    )}
                    <button type="submit" disabled={saving} className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/30 cursor-pointer">
                      {saving ? "Menyimpan..." : editingStudent.id ? "Simpan Data Siswa & Transkrip" : "Simpan Siswa Baru"}
                    </button>
                  </div>
                </form>
                  </div>
                </div>
              )}

              {/* MODAL INPUT NILAI HARIAN (POPUP) */}
              {dailyGradeModal.isOpen && (
                <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-amber-500/40 rounded-3xl p-6 sm:p-8 max-w-2xl w-full space-y-5 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                    <form onSubmit={handleSaveDailyGrade} className="space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold border border-amber-500/30">
                        📝
                      </div>
                      <div>
                        <h3 className="font-extrabold text-white text-base">Input Nilai Harian Siswa</h3>
                        <p className="text-xs text-slate-400">Catat perkembangan harian siswa per tanggal & aspek belajar.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDailyGradeModal((prev) => ({ ...prev, isOpen: false }))}
                      className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Pilih Siswa / Murid</label>
                      <SearchableSelect
                        options={studentsList.map((s) => ({
                          value: s.id,
                          label: s.name,
                          sublabel: `NISN: ${s.nisn} • ${s.className}`,
                        }))}
                        value={dailyGradeModal.studentId}
                        onChange={(selectedId) => {
                          const found = studentsList.find((s) => s.id === selectedId);
                          if (found) {
                            setDailyGradeModal((prev) => ({
                              ...prev,
                              studentId: found.id,
                              studentName: found.name,
                            }));
                          }
                        }}
                        placeholder="Pilih nama siswa..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Tanggal Penilaian</label>
                      <input
                        type="date"
                        required
                        value={dailyGradeModal.date}
                        onChange={(e) => setDailyGradeModal((prev) => ({ ...prev, date: e.target.value }))}
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Aspek Perkembangan / Matpel</label>
                      <SearchableSelect
                        options={[
                          { value: "Moral & Agama", label: "🕋 Moral & Agama" },
                          { value: "Kognitif & Motorik", label: "🧩 Kognitif & Motorik" },
                          { value: "Seni & Bahasa", label: "🎨 Seni & Bahasa" },
                          { value: "Sosial Emosional", label: "🤝 Sosial Emosional" },
                        ]}
                        value={dailyGradeModal.subject}
                        onChange={(val) => setDailyGradeModal((prev) => ({ ...prev, subject: val }))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Nilai Harian (0 - 100) <span className="text-amber-400 font-bold">→ Score: {dailyGradeModal.score}</span>
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        required
                        value={dailyGradeModal.score}
                        onChange={(e) => setDailyGradeModal((prev) => ({ ...prev, score: Number(e.target.value) }))}
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Catatan Evaluasi Guru (Opsional)</label>
                      <input
                        type="text"
                        placeholder="Misal: Sangat antusias dalam mengikuti hafalan surat pendek."
                        value={dailyGradeModal.notes}
                        onChange={(e) => setDailyGradeModal((prev) => ({ ...prev, notes: e.target.value }))}
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setDailyGradeModal((prev) => ({ ...prev, isOpen: false }))}
                      className="px-5 py-2.5 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-700 cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-amber-600/30 flex items-center gap-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{saving ? "Menyimpan..." : "Simpan Nilai Harian & Kalkulasi"}</span>
                    </button>
                  </div>
                </form>
                  </div>
                </div>
              )}

              {/* FILTER & SEARCH BAR SISWA (NIM/NISN, PLOTTING KELAS & WALI KELAS) */}
              {(() => {
                const filteredStudents = studentsList.filter((s) => {
                  const mc = classesList.find(
                    (c) => (s.classId && c.id === s.classId) || (s.className && c.name?.toLowerCase().trim() === s.className?.toLowerCase().trim())
                  );
                  const studentClassName = mc?.name || s.className || "";
                  const studentClassId = mc?.id || s.classId || "";
                  const isUnassigned =
                    !studentClassName ||
                    studentClassName === "Belum Ada Kelas" ||
                    studentClassName === "-" ||
                    studentClassName.toLowerCase().includes("belum") ||
                    (!s.classId && !mc);

                  const studentTeacherName = (mc?.homeroomTeacherName || s.classRoom?.homeroomTeacherName || s.homeroomTeacherName || "").trim();

                  const matchSearch =
                    !studentSearchQuery ||
                    s.name.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
                    (s.nisn && s.nisn.toLowerCase().includes(studentSearchQuery.toLowerCase())) ||
                    (s.parentName && s.parentName.toLowerCase().includes(studentSearchQuery.toLowerCase())) ||
                    (s.username && s.username.toLowerCase().includes(studentSearchQuery.toLowerCase()));

                  if (!matchSearch) return false;
                  if (selectedClassStatusFilter === "UNASSIGNED" && !isUnassigned) return false;
                  if (selectedClassStatusFilter === "ASSIGNED" && isUnassigned) return false;

                  if (selectedClassFilter !== "ALL") {
                    if (selectedClassFilter === "UNASSIGNED") {
                      if (!isUnassigned) return false;
                    } else {
                      const matchCls =
                        studentClassId === selectedClassFilter ||
                        studentClassName.toLowerCase().trim() === selectedClassFilter.toLowerCase().trim();
                      if (!matchCls) return false;
                    }
                  }

                  if (selectedHomeroomFilter !== "ALL") {
                    const targetTeacher = selectedHomeroomFilter.toLowerCase().trim();
                    const matchT =
                      studentTeacherName.toLowerCase().trim() === targetTeacher ||
                      studentTeacherName.toLowerCase().includes(targetTeacher) ||
                      targetTeacher.includes(studentTeacherName.toLowerCase());
                    if (!matchT) return false;
                  }

                  if (selectedStudentBranchFilter !== "ALL") {
                    const sSchoolId = s.schoolId || s.school?.id;
                    if (sSchoolId !== selectedStudentBranchFilter) return false;
                  }

                  return true;
                });

                const paginatedStudents = filteredStudents.slice(
                  (studentsPage - 1) * studentsItemsPerPage,
                  studentsPage * studentsItemsPerPage
                );

                return (
                  <div className="space-y-4 w-full">
                    <div className="bg-slate-900/80 p-4 rounded-3xl border border-slate-800 shadow-lg w-full space-y-3">
                      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                        <div className="relative flex-1 w-full">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      value={studentSearchQuery}
                      onChange={(e) => setStudentSearchQuery(e.target.value)}
                      placeholder="🔍 Cari nama siswa, NIM / NISN, atau nama orang tua..."
                      className="w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* FILTER 1: STATUS PENEMPATAN KELAS */}
                    <select
                      value={selectedClassStatusFilter}
                      onChange={(e) => setSelectedClassStatusFilter(e.target.value as any)}
                      className="p-2.5 bg-slate-950 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500"
                      title="Filter Status Penempatan Kelas"
                    >
                      <option value="ALL">🏫 Semua Status ({studentsList.length})</option>
                      <option value="UNASSIGNED">
                        ⚠️ Belum Masuk Kelas (
                        {
                          studentsList.filter((s) => {
                            const mc = classesList.find(
                              (c) => (s.classId && c.id === s.classId) || (s.className && c.name?.toLowerCase().trim() === s.className?.toLowerCase().trim())
                            );
                            const cName = mc?.name || s.className || "";
                            return !cName || cName === "Belum Ada Kelas" || cName === "-" || cName.toLowerCase().includes("belum") || (!s.classId && !mc);
                          }).length
                        }
                        )
                      </option>
                      <option value="ASSIGNED">
                        ✅ Sudah Masuk Kelas (
                        {
                          studentsList.filter((s) => {
                            const mc = classesList.find(
                              (c) => (s.classId && c.id === s.classId) || (s.className && c.name?.toLowerCase().trim() === s.className?.toLowerCase().trim())
                            );
                            const cName = mc?.name || s.className || "";
                            return cName && cName !== "Belum Ada Kelas" && cName !== "-" && !cName.toLowerCase().includes("belum") && (s.classId || mc);
                          }).length
                        }
                        )
                      </option>
                    </select>

                    {/* FILTER 2: PLOTTING KELAS SPESIFIK */}
                    <select
                      value={selectedClassFilter}
                      onChange={(e) => setSelectedClassFilter(e.target.value)}
                      className="p-2.5 bg-slate-950 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500"
                      title="Filter Berdasarkan Plotting Kelas"
                    >
                      <option value="ALL">📚 Semua Plotting Kelas</option>
                      {classesList.map((c) => {
                        const countInClass = studentsList.filter((s) => {
                          const mc = classesList.find(
                            (item) => (s.classId && item.id === s.classId) || (s.className && item.name?.toLowerCase().trim() === s.className?.toLowerCase().trim())
                          );
                          return mc?.id === c.id || s.classId === c.id || s.className?.toLowerCase().trim() === c.name?.toLowerCase().trim();
                        }).length;
                        return (
                          <option key={c.id} value={c.id}>
                            🏫 {c.name} ({countInClass} Siswa)
                          </option>
                        );
                      })}
                      <option value="UNASSIGNED">
                        ⚠️ Belum Masuk Kelas (
                        {
                          studentsList.filter((s) => {
                            const mc = classesList.find(
                              (item) => (s.classId && item.id === s.classId) || (s.className && item.name?.toLowerCase().trim() === s.className?.toLowerCase().trim())
                            );
                            const cName = mc?.name || s.className || "";
                            return !cName || cName === "Belum Ada Kelas" || cName === "-" || cName.toLowerCase().includes("belum") || (!s.classId && !mc);
                          }).length
                        }
                        )
                      </option>
                    </select>

                    {/* FILTER 3: GURU / WALI KELAS */}
                    <select
                      value={selectedHomeroomFilter}
                      onChange={(e) => setSelectedHomeroomFilter(e.target.value)}
                      className="p-2.5 bg-slate-950 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500"
                      title="Filter Berdasarkan Guru / Wali Kelas"
                    >
                      <option value="ALL">👥 Semua Guru / Wali Kelas</option>
                      {Array.from(
                        new Set(
                          classesList
                            .map((c) => c.homeroomTeacherName)
                            .filter((name): name is string => Boolean(name && name.trim()))
                            .concat(
                              teachersList
                                .map((t) => t.name)
                                .filter((name): name is string => Boolean(name && name.trim()))
                            )
                        )
                      ).map((tName) => {
                        const countForTeacher = studentsList.filter((s) => {
                          const mc = classesList.find(
                            (item) => (s.classId && item.id === s.classId) || (s.className && item.name?.toLowerCase().trim() === s.className?.toLowerCase().trim())
                          );
                          const tFound = mc?.homeroomTeacherName || s.classRoom?.homeroomTeacherName || s.homeroomTeacherName || "";
                          return tFound.toLowerCase().trim() === tName.toLowerCase().trim();
                        }).length;
                        return (
                          <option key={tName} value={tName}>
                            👤 Wali: {tName} ({countForTeacher} Siswa)
                          </option>
                        );
                      })}
                    </select>

                    {/* FILTER 4: CABANG SEKOLAH */}
                    {schoolsList.length > 1 && (
                      <select
                        value={selectedStudentBranchFilter}
                        onChange={(e) => setSelectedStudentBranchFilter(e.target.value)}
                        className="p-2.5 bg-slate-950 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500"
                        title="Filter Berdasarkan Cabang Sekolah"
                      >
                        <option value="ALL">🏢 Semua Cabang Sekolah</option>
                        {schoolsList.map((sch) => {
                          const countForBranch = studentsList.filter(
                            (s) => (s.schoolId || s.school?.id) === sch.id
                          ).length;
                          return (
                            <option key={sch.id} value={sch.id}>
                              🏫 {sch.name} ({countForBranch} Siswa)
                            </option>
                          );
                        })}
                      </select>
                    )}

                    {/* TOMBOL RESET FILTER */}
                    {(studentSearchQuery || selectedClassStatusFilter !== "ALL" || selectedClassFilter !== "ALL" || selectedHomeroomFilter !== "ALL" || selectedStudentBranchFilter !== "ALL") && (
                      <button
                        type="button"
                        onClick={() => {
                          setStudentSearchQuery("");
                          setSelectedClassStatusFilter("ALL");
                          setSelectedClassFilter("ALL");
                          setSelectedHomeroomFilter("ALL");
                          setSelectedStudentBranchFilter("ALL");
                        }}
                        className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                        title="Reset semua filter"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* INDIKATOR STATUS FILTER */}
                <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 pt-1 border-t border-slate-800/60">
                  <div className="flex items-center gap-2">
                    <span>
                      Menampilkan{" "}
                      <strong className="text-white font-bold">{filteredStudents.length}</strong>{" "}
                      dari <strong className="text-white font-bold">{studentsList.length}</strong> siswa
                    </span>
                  </div>

                  {(selectedClassFilter !== "ALL" || selectedHomeroomFilter !== "ALL" || selectedClassStatusFilter !== "ALL" || selectedStudentBranchFilter !== "ALL") && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="text-slate-500">Filter Aktif:</span>
                      {selectedStudentBranchFilter !== "ALL" && (
                        <span className="bg-purple-500/10 text-purple-300 px-2 py-0.5 rounded border border-purple-500/20 font-semibold">
                          Cabang: {schoolsList.find((sch) => sch.id === selectedStudentBranchFilter)?.name || selectedStudentBranchFilter}
                        </span>
                      )}
                      {selectedClassStatusFilter !== "ALL" && (
                        <span className="bg-amber-500/10 text-amber-300 px-2 py-0.5 rounded border border-amber-500/20 font-semibold">
                          Status: {selectedClassStatusFilter === "UNASSIGNED" ? "Belum Berkelas" : "Sudah Berkelas"}
                        </span>
                      )}
                      {selectedClassFilter !== "ALL" && (
                        <span className="bg-emerald-500/10 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/20 font-semibold">
                          Kelas: {classesList.find((c) => c.id === selectedClassFilter)?.name || selectedClassFilter}
                        </span>
                      )}
                      {selectedHomeroomFilter !== "ALL" && (
                        <span className="bg-cyan-500/10 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/20 font-semibold">
                          Wali: {selectedHomeroomFilter}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* DAFTAR KARTU SISWA TERDAFTAR */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full">
                {paginatedStudents.map((s) => {
                    const mc = classesList.find(
                      (c) => (s.classId && c.id === s.classId) || (s.className && c.name?.toLowerCase().trim() === s.className?.toLowerCase().trim())
                    );
                    const studentClassName = mc?.name || s.className || "";
                    const isUnassigned =
                      !studentClassName ||
                      studentClassName === "Belum Ada Kelas" ||
                      studentClassName === "-" ||
                      studentClassName.toLowerCase().includes("belum") ||
                      (!s.classId && !mc);

                    const studentTeacherName = (mc?.homeroomTeacherName || s.classRoom?.homeroomTeacherName || s.homeroomTeacherName || "").trim();

                    return (
                      <div key={s.id} className="bg-slate-900/80 border border-slate-800 rounded-3xl p-4 sm:p-5 space-y-3.5 flex flex-col justify-between min-w-0 overflow-hidden">
                        <div className="flex items-start justify-between gap-3 min-w-0">
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <div
                              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-sm shrink-0 cursor-pointer hover:ring-2 hover:ring-blue-400 transition-all mt-1"
                              onClick={() => handleOpenPreview(s.avatarUrl || "https://i.pravatar.cc/150", `Avatar Siswa: ${s.name}`)}
                              title="Klik untuk melihat foto avatar"
                            >
                              {s.name.charAt(0)}
                            </div>
                            <div className="space-y-1 min-w-0 flex-1">
                              <h4
                                onClick={() => setStudentSppHistoryModal({ isOpen: true, student: s })}
                                className="font-bold text-white text-sm hover:text-emerald-400 hover:underline cursor-pointer transition flex flex-wrap items-center gap-1.5"
                                title="Klik untuk melihat riwayat pembayaran SPP"
                              >
                                <span className="break-words">{s.name}</span>
                                <span className="text-[10px] text-emerald-400 font-normal bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 whitespace-nowrap shrink-0">
                                  Riwayat SPP
                                </span>
                              </h4>
                              <p className="text-xs text-slate-400">
                                NIM/NISN: <span className="font-mono text-emerald-300 font-bold bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800/60">{s.nisn}</span>
                              </p>

                              {/* BADGE PLOTTING KELAS & GURU WALI & CABANG SEKOLAH */}
                              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                <span className="inline-flex items-center gap-1 text-[10px] text-purple-300 font-bold bg-purple-500/10 px-2 py-0.5 rounded-md border border-purple-500/20" title="Cabang Sekolah Siswa">
                                  <Building className="w-3 h-3 text-purple-400 shrink-0" />
                                  <span>{s.school?.name || schoolsList.find((sch) => sch.id === s.schoolId)?.name || "Smart Kids Sadjati"}</span>
                                </span>

                                {isUnassigned ? (
                                  <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                                    ⚠️ Belum Masuk Kelas
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                                    🏫 {studentClassName}
                                  </span>
                                )}

                                <span className="inline-flex items-center gap-1 text-[10px] text-cyan-300 font-medium bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20">
                                  👤 Wali: <strong className="text-white font-bold">{studentTeacherName || "Belum di-plot"}</strong>
                                </span>
                              </div>

                              <p className="text-[11px] text-slate-500 pt-0.5">Ortu: {s.parentName} ({s.parentPhone})</p>
                              {s.username && (
                                <span className="inline-block text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                                  User: {s.username}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* QUICK PLOTTING / UBAH KELAS LANGSUNG */}
                        <div className="bg-slate-950/90 border border-slate-800/90 rounded-2xl p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-w-0">
                          <div className="flex items-center gap-1.5 text-xs text-slate-400 shrink-0">
                            <Layers className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-[11px] font-semibold text-slate-300">Plot Kelas:</span>
                          </div>
                          <select
                            value={mc?.id || (isUnassigned ? "UNASSIGNED" : s.classId || "")}
                            onChange={async (e) => {
                              const targetVal = e.target.value;
                              if (targetVal === "UNASSIGNED") {
                                await handlePlotStudent(s.id, null, "REMOVE");
                              } else if (targetVal) {
                                await handlePlotStudent(s.id, targetVal);
                              }
                            }}
                            className="bg-slate-900 border border-slate-700/70 text-slate-200 text-xs font-semibold rounded-lg px-2 py-1.5 focus:outline-none focus:border-emerald-500 cursor-pointer w-full min-w-0"
                          >
                            {isUnassigned && <option value="UNASSIGNED">⚠️ Belum Masuk Kelas</option>}
                            {classesList.map((c) => (
                              <option key={c.id} value={c.id}>
                                🏫 {c.name} (Wali: {c.homeroomTeacherName || "-"})
                              </option>
                            ))}
                            {!isUnassigned && (
                              <option value="UNASSIGNED" className="text-red-400">
                                🚫 Keluarkan dari Kelas
                              </option>
                            )}
                          </select>
                        </div>

                    <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800/80 grid grid-cols-3 gap-2 text-center text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Presensi</span>
                        <span className="font-extrabold text-emerald-400">{s.attendanceRate ?? 0}%</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Rata Harian</span>
                        <span className="font-extrabold text-amber-400">{s.dailyGrade ?? 0}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Nilai Akhir</span>
                        <span className="font-extrabold text-purple-400">{s.averageGrade ?? 0}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-800/80">
                      <button
                        onClick={() =>
                          setDailyGradeModal({
                            isOpen: true,
                            studentId: s.id,
                            studentName: s.name,
                            subject: "Moral & Agama",
                            score: 0,
                            date: new Date().toISOString().split("T")[0],
                            notes: "",
                          })
                        }
                        className="px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold flex items-center gap-1 transition cursor-pointer whitespace-nowrap"
                        title="Input Nilai Harian Hari Ini"
                      >
                        <Plus className="w-3.5 h-3.5 shrink-0" />
                        <span>Input Nilai</span>
                      </button>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenStudentQr(s)}
                          className="px-2.5 py-1.5 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap"
                          title="Lihat / Cetak QR Presensi Siswa"
                        >
                          <QrCode className="w-3.5 h-3.5 shrink-0" />
                          <span>QR Presensi</span>
                        </button>
                        <button
                          onClick={() => handleSendStudentCredentials(s.id)}
                          disabled={sendingAccount}
                          className="px-2.5 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold flex items-center gap-1 transition-all disabled:opacity-50 cursor-pointer whitespace-nowrap"
                          title="Kirim Akun Login Ortu"
                        >
                          <Key className="w-3.5 h-3.5 shrink-0" />
                          <span>Akun</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const studentSpp = sppList.find((sp) => sp.studentId === s.id || sp.nisn === s.nisn);
                            handleSendWaReminder(s, studentSpp);
                          }}
                          className="p-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 rounded-xl transition cursor-pointer shrink-0"
                          title="Kirim WA Pengingat Pembayaran SPP"
                        >
                          <MessageCircle className="w-4 h-4 text-emerald-400" />
                        </button>
                        <button type="button" onClick={() => setEditingStudent(s)} className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl cursor-pointer shrink-0" title="Edit Data Siswa, Pindah Cabang & Transkrip"><Edit className="w-4 h-4" /></button>
                        {admin?.role !== "GURU" && (
                          <button type="button" onClick={() => handleDeleteStudent(s.id)} className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl cursor-pointer shrink-0" title="Hapus Siswa"><Trash2 className="w-4 h-4" /></button>
                        )}
                      </div>
                    </div>
                  </div>
                      );
                    })}
                    </div>
                    <PaginationControls
                      currentPage={studentsPage}
                      totalItems={filteredStudents.length}
                      itemsPerPage={studentsItemsPerPage}
                      onPageChange={setStudentsPage}
                      itemLabel="siswa"
                    />
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB: PRESENSI SISWA */}
          {activeTab === "attendance" && (
            <div className="space-y-6 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight">
                    {isParent ? "Riwayat Presensi Ananda" : "Presensi Siswa Harian"}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {isParent
                      ? "Catatan dan riwayat kehadiran harian ananda di sekolah."
                      : "Catatan kehadiran murid (Hadir, Sakit, Izin, Alfa)."}
                  </p>
                </div>
                {!isParent && (
                  <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                    {/* Scan QR Murid Button */}
                    <button
                      onClick={() => setQrModal({ isOpen: true, type: "STUDENT", inputCode: "", scanning: false, result: null, error: null })}
                      className="bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg transition-all"
                    >
                      <QrCode className="w-4 h-4 text-emerald-300" />
                      <span>Scan QR Murid</span>
                    </button>

                    {/* Absensi Kolektif Wali Kelas (Khusus Guru) */}
                    {admin?.role === "GURU" && admin?.assignedClass && (
                      <button
                        onClick={() => handleBatchAttendanceWaliKelas(admin.assignedClass)}
                        className="bg-teal-600 hover:bg-teal-500 text-white px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg transition-all"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Absensi Kolektif {admin.assignedClass}</span>
                      </button>
                    )}

                    <button
                      onClick={() =>
                        setEditingAttendance({
                          studentId: studentsList[0]?.id,
                          studentName: studentsList[0]?.name || "Siswa Smart Kids",
                          className: studentsList[0]?.className || "TK A",
                          date: new Date().toISOString().split("T")[0],
                          status: "hadir",
                          reason: "",
                          schoolId: selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id,
                        })
                      }
                      className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Input Manual</span>
                    </button>
                  </div>
                )}
              </div>

              {/* KARTU QR PRESENSI ANANDA (KHUSUS PORTAL WALI MURID) */}
              {isParent && parentChildren.length > 0 && (
                <div className="bg-gradient-to-r from-emerald-950/70 via-slate-900 to-slate-900 border border-emerald-500/40 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="space-y-2 text-center md:text-left">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Kartu QR Presensi Ananda</span>
                    </div>
                    <h3 className="text-xl font-black text-white">
                      {parentChildren[0]?.name}
                    </h3>
                    <p className="text-xs text-slate-300">
                      NISN: <span className="font-mono text-emerald-400 font-bold">{parentChildren[0]?.nisn}</span> • Kelas: <span className="font-bold text-white">{parentChildren[0]?.className}</span>
                    </p>
                    <p className="text-[11px] text-slate-400 max-w-md leading-relaxed">
                      Tunjukkan barcode QR ini kepada guru / scanner di gerbang sekolah saat ananda tiba untuk mencatat presensi kehadiran harian otomatis.
                    </p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => handleOpenStudentQr(parentChildren[0])}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-lg shadow-emerald-600/20 cursor-pointer mx-auto md:mx-0"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Perbesar / Cetak Kartu QR</span>
                      </button>
                    </div>
                  </div>
                  <div className="w-36 h-36 bg-white p-2.5 rounded-2xl shadow-2xl border-2 border-emerald-400 flex items-center justify-center shrink-0">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(parentChildren[0]?.qrCode || `STUDENT:${parentChildren[0]?.nisn || parentChildren[0]?.id}`)}`}
                      alt="QR Presensi Ananda"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
              )}

              {/* MODAL INPUT PRESENSI KEHADIRAN SISWA */}
              {editingAttendance && (
                <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-2xl w-full space-y-4 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                    <form onSubmit={handleSaveAttendance} className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold border border-emerald-500/30">
                            📋
                          </div>
                          <div>
                            <h3 className="font-bold text-white text-base">Input Presensi Kehadiran Siswa</h3>
                            <p className="text-xs text-slate-400">Catat kehadiran harian murid</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingAttendance(null)}
                          className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Pilih Murid / Siswa</label>
                      <SearchableSelect
                        options={studentsList.map((s) => ({
                          value: s.id,
                          label: s.name,
                          sublabel: `NISN: ${s.nisn} • ${s.className}`,
                        }))}
                        value={
                          editingAttendance.studentId ||
                          studentsList.find((s) => s.name === editingAttendance.studentName)?.id ||
                          ""
                        }
                        onChange={(selectedId) => {
                          const found = studentsList.find((s) => s.id === selectedId);
                          if (found) {
                            setEditingAttendance({
                              ...editingAttendance,
                              studentId: found.id,
                              studentName: found.name,
                              className: found.className,
                            });
                          }
                        }}
                        placeholder="Pilih atau cari nama siswa..."
                        searchPlaceholder="Ketik nama siswa..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Tanggal Presensi</label>
                      <input type="date" required value={editingAttendance.date} onChange={(e) => setEditingAttendance({ ...editingAttendance, date: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Status Kehadiran</label>
                      <SearchableSelect
                        options={[
                          { value: "hadir", label: "Hadir (Masuk)" },
                          { value: "sakit", label: "Sakit" },
                          { value: "izin", label: "Izin" },
                          { value: "alfa", label: "Alfa (Tanpa Keterangan)" },
                        ]}
                        value={editingAttendance.status}
                        onChange={(val) => setEditingAttendance({ ...editingAttendance, status: val })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Catatan / Keterangan (Opsional)</label>
                    <input type="text" placeholder="Misal: Demam, Izin acara keluarga, dll" value={editingAttendance.reason || ""} onChange={(e) => setEditingAttendance({ ...editingAttendance, reason: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" />
                  </div>
                  <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
                    <button type="button" onClick={() => setEditingAttendance(null)} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer">Batal</button>
                    <button type="submit" disabled={saving} className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/30 cursor-pointer">Simpan Presensi</button>
                  </div>
                </form>
                  </div>
                </div>
              )}

              {(() => {
                const filteredAttendance = (isParent ? myAttendanceList : attendanceList).filter((att) => {
                  if (isParent) return true;
                  const teacherName = att.student?.classRoom?.homeroomTeacherName || "";
                  const teacherId = att.student?.classRoom?.homeroomTeacherId || "";
                  const matchHomeroom =
                    selectedHomeroomFilter === "ALL" ||
                    teacherId === selectedHomeroomFilter ||
                    teacherName === selectedHomeroomFilter;

                  return matchHomeroom;
                });

                const paginatedAttendance = filteredAttendance.slice(
                  (attendancePage - 1) * attendanceItemsPerPage,
                  attendancePage * attendanceItemsPerPage
                );

                return (
                  <div className="space-y-4 w-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full">
                      {paginatedAttendance.map((att) => (
                        <div key={att.id} className="bg-slate-900/80 border border-slate-800 rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 min-w-0 overflow-hidden">
                          <div className="min-w-0 flex-1">
                            <h4 className="font-bold text-white text-sm">{att.studentName}</h4>
                            <p className="text-xs text-slate-400">{att.className} • Tanggal: {att.date}</p>
                            <p className="text-[11px] text-cyan-300 font-medium mt-0.5">👤 Wali Kelas: <span className="font-bold text-white">{att.student?.classRoom?.homeroomTeacherName || "Guru Wali"}</span></p>
                            {att.reason && <p className="text-[11px] text-amber-400 italic">Keterangan: {att.reason}</p>}
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${att.status === "hadir" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : att.status === "sakit" ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" : "bg-red-500/20 text-red-300 border border-red-500/30"}`}>
                            {att.status}
                          </span>
                        </div>
                      ))}
                    </div>
                    <PaginationControls
                      currentPage={attendancePage}
                      totalItems={filteredAttendance.length}
                      itemsPerPage={attendanceItemsPerPage}
                      onPageChange={setAttendancePage}
                      itemLabel="presensi siswa"
                    />
                  </div>
                );
              })()}

              {isParent && myAttendanceList.length === 0 && (
                <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-10 text-center space-y-3 w-full">
                  <div className="w-14 h-14 rounded-2xl bg-slate-800/80 text-emerald-400 mx-auto flex items-center justify-center text-2xl">
                    📅
                  </div>
                  <h3 className="font-extrabold text-white text-base">Belum Ada Catatan Presensi Ananda</h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                    Riwayat presensi kehadiran ananda akan otomatis tercatat dan tampil di sini setelah guru kelas melakukan absensi harian.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB: PRESENSI GURU */}
          {activeTab === "teacher-attendance" && (
            <div className="space-y-6 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight">Presensi Guru Harian</h2>
                  <p className="text-xs text-slate-400">Catatan kehadiran dan riwayat presensi guru & pengajar sekolah.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                  {/* Scan QR Guru Button */}
                  {(admin?.role === "SUPER_ADMIN" || admin?.role === "ADMIN_PUSAT" || admin?.role === "ADMIN_SEKOLAH" || admin?.role === "ADMIN_CABANG") && (
                    <button
                      onClick={() => setQrModal({ isOpen: true, type: "TEACHER", inputCode: "", scanning: false, result: null, error: null })}
                      className="bg-purple-700 hover:bg-purple-600 text-white px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg transition-all cursor-pointer"
                    >
                      <QrCode className="w-4 h-4 text-purple-300" />
                      <span>Scan QR Guru</span>
                    </button>
                  )}
                  {admin?.role === "GURU" && (
                    <button
                      onClick={async () => {
                        const myTeacher = teachersList.find((t) => t.name?.toLowerCase() === admin.name?.toLowerCase() || t.id === (admin as any).nip);
                        const code = myTeacher?.qrCode || `TEACHER:${myTeacher?.id || admin.id}`;
                        let qrUrl = "";
                        try {
                          qrUrl = await QRCode.toDataURL(code, { width: 350, margin: 2 });
                        } catch (_) {}
                        setTeacherCredentialModal({
                          isOpen: true,
                          loading: false,
                          teacherId: myTeacher?.id || admin.id,
                          teacherName: admin.name,
                          role: "Guru Pengajar",
                          assignedClass: admin.assignedClass || "-",
                          schoolName: admin.schoolName || "Smart Kids",
                          username: admin.username,
                          password: "",
                          passwordAvailable: false,
                          qrCode: code,
                          qrDataUrl: qrUrl,
                        });
                      }}
                      className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-purple-600/30 transition-all cursor-pointer"
                    >
                      <QrCode className="w-4 h-4 text-purple-200" />
                      <span>Tampilkan QR Presensi Saya</span>
                    </button>
                  )}
                </div>
              </div>

              {/* FILTER BAR PRESENSI GURU */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900/80 p-4 rounded-3xl border border-slate-800 shadow-lg w-full">
                <div className="flex flex-wrap items-center gap-2 flex-1">
                  <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 w-full sm:w-auto">
                    <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
                    <input
                      type="date"
                      value={teacherAttDateFilter}
                      onChange={(e) => setTeacherAttDateFilter(e.target.value)}
                      className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
                    />
                    {teacherAttDateFilter && (
                      <button
                        type="button"
                        onClick={() => setTeacherAttDateFilter("")}
                        className="text-[10px] text-slate-400 hover:text-white px-1 font-bold"
                        title="Hapus filter tanggal"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <select
                    value={teacherAttStatusFilter}
                    onChange={(e) => setTeacherAttStatusFilter(e.target.value)}
                    className="p-2.5 bg-slate-950 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500"
                  >
                    <option value="ALL">📋 Semua Status</option>
                    <option value="hadir">✅ Hadir</option>
                    <option value="izin">ℹ️ Izin</option>
                    <option value="sakit">🤒 Sakit</option>
                    <option value="alpa">❌ Alpa / Tanpa Keterangan</option>
                  </select>
                </div>

                {admin?.role !== "GURU" && (
                  <select
                    value={teacherAttTeacherFilter}
                    onChange={(e) => setTeacherAttTeacherFilter(e.target.value)}
                    className="p-2.5 bg-slate-950 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500"
                  >
                    <option value="ALL">👥 Semua Guru & Pengajar</option>
                    {Array.from(
                      new Set(
                        teachersList
                          .map((t) => t.name)
                          .concat(teacherAttendanceList.map((att) => att.teacherName).filter(Boolean))
                      )
                    ).map((tName) => (
                      <option key={tName} value={tName}>
                        👤 Guru: {tName}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {(() => {
                const filteredTeacherAttendance = teacherAttendanceList.filter((att) => {
                  if (admin?.role === "GURU") {
                    const u = (admin?.username || "").toLowerCase();
                    const n = (admin?.name || "").toLowerCase();
                    const tName = (att.teacherName || "").toLowerCase();
                    const matchMe =
                      (u && tName.includes(u)) ||
                      (n && (tName.includes(n) || n.includes(tName))) ||
                      att.teacherId === admin?.id;
                    if (!matchMe) return false;
                  }

                  if (teacherAttDateFilter && att.date !== teacherAttDateFilter) {
                    return false;
                  }

                  if (
                    teacherAttTeacherFilter !== "ALL" &&
                    att.teacherId !== teacherAttTeacherFilter &&
                    att.teacherName !== teacherAttTeacherFilter
                  ) {
                    return false;
                  }

                  if (teacherAttStatusFilter !== "ALL" && att.status !== teacherAttStatusFilter) {
                    return false;
                  }

                  return true;
                });

                const paginatedTeacherAtt = filteredTeacherAttendance.slice(
                  (teacherAttPage - 1) * teacherAttItemsPerPage,
                  teacherAttPage * teacherAttItemsPerPage
                );

                return (
                  <div className="space-y-4 w-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full">
                      {paginatedTeacherAtt.map((att) => (
                        <div key={att.id} className="bg-slate-900/80 border border-slate-800 rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 min-w-0 overflow-hidden">
                          <div className="min-w-0 flex-1">
                            <h4 className="font-bold text-white text-sm">{att.teacherName}</h4>
                            <p className="text-xs text-slate-400">{att.className || "Guru"} • Tanggal: {att.date} • Jam: {att.time}</p>
                            {att.reason && <p className="text-[11px] text-amber-400 italic">Keterangan: {att.reason}</p>}
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${att.status === "hadir" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : att.status === "sakit" ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" : att.status === "izin" ? "bg-blue-500/20 text-blue-300 border border-blue-500/30" : "bg-red-500/20 text-red-300 border border-red-500/30"}`}>
                            {att.status}
                          </span>
                        </div>
                      ))}
                    </div>
                    <PaginationControls
                      currentPage={teacherAttPage}
                      totalItems={filteredTeacherAttendance.length}
                      itemsPerPage={teacherAttItemsPerPage}
                      onPageChange={setTeacherAttPage}
                      itemLabel="presensi guru"
                    />
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB: PUSAT PROGRESIF FITUR SISTEM (SUPER ADMIN & ADMIN CABANG) */}
          {activeTab === "teacher-progress" && (
            <div className="space-y-8 w-full">
              {/* TOP HEADER & ACTION BANNER */}
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-black border border-indigo-500/30 text-lg">
                      🚀
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-2xl font-black text-white tracking-tight">
                          Pusat Progresif Fitur Sistem
                        </h2>
                        <span className="text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                          Super Admin & Cabang
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Analisis progresif skema SPP, alokasi jam KBM, capaian bulanan pengajar, dan insentif guru
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                  <button
                    type="button"
                    onClick={handleExportProgressiveCSV}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition cursor-pointer shadow-sm"
                    title="Unduh Data CSV"
                  >
                    <Download className="w-4 h-4 text-emerald-400" />
                    <span>Ekspor CSV</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setProgressiveHistoryModal((prev) => ({
                        ...prev,
                        isOpen: true,
                        selectedTeacherId: "ALL",
                        activeSubTab: "summary",
                      }))
                    }
                    className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-lg shadow-indigo-600/30 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Detail History & Analisis Lengkap</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setTeacherProgressModal({
                        isOpen: true,
                        teacherId: teachersList[0]?.id || "",
                        teacherName: teachersList[0]?.name || "Guru",
                        month: "Juli 2026",
                        programTitle: programsList[0]?.title || "Program TK A",
                        hoursTaught: 36,
                        targetHours: 40,
                        evaluatedStudentsCount: 15,
                        notes: "",
                      })
                    }
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-lg shadow-emerald-600/30 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Input Manual Capaian</span>
                  </button>
                </div>
              </div>

              {/* 4 KPI SUMMARY STRIP */}
              {(() => {
                const targetTeachers = teachersList.filter((t) =>
                  selectedSchoolId === "ALL" || t.schoolId === selectedSchoolId
                );
                const sppAmounts = programsList.map((p) => Number(p.sppAmount || 200000)).filter((a) => a > 0);
                const minSpp = sppAmounts.length > 0 ? Math.min(...sppAmounts) : 200000;

                let totalHadir = 0;
                let totalHours = 0;
                let totalResult = 0;
                let sumRatio = 0;

                targetTeachers.forEach((teacher) => {
                  const teacherAtts = teacherAttendanceList.filter(
                    (att) => att.teacherId === teacher.id && att.status === "hadir"
                  );
                  const tp = teacherProgressList.find((p) => p.teacherId === teacher.id);
                  const hadir = teacherAtts.length > 0 ? teacherAtts.length : (tp && Number(tp.hoursTaught) > 0 ? Math.round(Number(tp.hoursTaught) / 3) : 0);
                  const hours = tp ? Number(tp.hoursTaught) : hadir * 3;

                  const schoolProgs = programsList.filter((p) => !p.schoolId || p.schoolId === teacher.schoolId);
                  const matchedProg = schoolProgs[0] || programsList[0];
                  const teacherSpp = Number(matchedProg?.sppAmount || minSpp);
                  const ratio = Math.max(Math.round((teacherSpp / Math.max(minSpp, 1)) * 100) / 100, 1.0);

                  totalHadir += hadir;
                  totalHours += hours;
                  sumRatio += ratio;
                  totalResult += Math.round(hadir * 50000 * ratio);
                });

                const avgRatio = targetTeachers.length > 0 ? sumRatio / targetTeachers.length : 1.0;

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-slate-900/80 border border-slate-800/90 rounded-3xl p-5 space-y-2 shadow-xl">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-400">Guru Terpantau</span>
                        <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                          <Award className="w-4 h-4" />
                        </div>
                      </div>
                      <p className="text-2xl font-black text-white">{targetTeachers.length} Guru</p>
                      <p className="text-[11px] text-slate-400">Terdaftar di cabang sekolah aktif</p>
                    </div>

                    <div className="bg-slate-900/80 border border-slate-800/90 rounded-3xl p-5 space-y-2 shadow-xl">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-400">Rata-Rata Rasio SPP</span>
                        <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
                          <TrendingUp className="w-4 h-4" />
                        </div>
                      </div>
                      <p className="text-2xl font-black text-indigo-300 font-mono">{avgRatio.toFixed(2)}x</p>
                      <p className="text-[11px] text-slate-400">Multiplier terhadap basis Rp 200rb</p>
                    </div>

                    <div className="bg-slate-900/80 border border-slate-800/90 rounded-3xl p-5 space-y-2 shadow-xl">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-400">Total KBM Bulan Ini</span>
                        <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center border border-cyan-500/20">
                          <Clock className="w-4 h-4" />
                        </div>
                      </div>
                      <p className="text-2xl font-black text-cyan-300 font-mono">{totalHours} Jam</p>
                      <p className="text-[11px] text-slate-400">{totalHadir} Hari kehadiran terakumulasi</p>
                    </div>

                    <div className="bg-slate-900/80 border border-slate-800/90 rounded-3xl p-5 space-y-2 shadow-xl">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase tracking-wider text-emerald-400">Total Estimasi Hasil</span>
                        <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                          <Sparkles className="w-4 h-4" />
                        </div>
                      </div>
                      <p className="text-2xl font-black text-emerald-400 font-mono">
                        Rp {totalResult.toLocaleString("id-ID")}
                      </p>
                      <p className="text-[11px] text-slate-400">Estimasi insentif progresif seluruh guru</p>
                    </div>
                  </div>
                );
              })()}

              {/* MAIN CONTENT 12-COL GRID */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
                {/* LEFT (7 COLS): PUSAT PROGRESIF KARTU GURU */}
                <div className="lg:col-span-7 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/70 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

                  <div className="flex items-center justify-between border-b border-slate-800 pb-4 relative z-10">
                    <div>
                      <h3 className="font-extrabold text-base sm:text-lg text-white">
                        Matriks Kinerja & Rasio SPP Per Guru
                      </h3>
                      <p className="text-xs text-slate-400">
                        Otomatis tersinkronisasi dengan presensi harian QR & skema program cabang
                      </p>
                    </div>

                    <span className="text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full border border-emerald-500/30">
                      Live Sync
                    </span>
                  </div>

                  {(() => {
                    const sppAmounts = programsList.map((p) => Number(p.sppAmount || 200000)).filter((a) => a > 0);
                    const minSpp = sppAmounts.length > 0 ? Math.min(...sppAmounts) : 200000;
                    const displayTeachers = teachersList.filter(
                      (t) => selectedSchoolId === "ALL" || t.schoolId === selectedSchoolId
                    );

                    if (displayTeachers.length === 0) {
                      return (
                        <div className="p-8 text-center bg-slate-950/60 rounded-2xl border border-slate-800 text-slate-400">
                          Belum ada data guru pada cabang yang dipilih
                        </div>
                      );
                    }

                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-10">
                        {displayTeachers.map((teacher) => {
                          const tpRecord = teacherProgressList.find(
                            (tp) => tp.teacherId === teacher.id || (tp.teacherName && tp.teacherName.toLowerCase() === teacher.name.toLowerCase())
                          );
                          const assignedCls = classesList.find(
                            (c) => c.homeroomTeacherId === teacher.id || c.id === teacher.classId
                          );
                          const plottedClass = assignedCls?.name || teacher.assignedClass || teacher.role;
                          const schoolName = schoolsList.find((s) => s.id === teacher.schoolId)?.name || "Smart Kids Sadjati";

                          const schoolProgs = programsList.filter((p) => !p.schoolId || p.schoolId === teacher.schoolId);
                          const matchedProgram = schoolProgs[0] || programsList[0];
                          const teacherSpp = Number(matchedProgram?.sppAmount || minSpp);
                          const sppRatio = Math.max(Math.round((teacherSpp / Math.max(minSpp, 1)) * 100) / 100, 1.0);

                          const teacherAtts = teacherAttendanceList.filter(
                            (att) => att.teacherId === teacher.id && att.status === "hadir"
                          );
                          const hadirDays = teacherAtts.length > 0 ? teacherAtts.length : (tpRecord && Number(tpRecord.hoursTaught) > 0 ? Math.round(Number(tpRecord.hoursTaught) / 3) : 0);
                          const hoursTaught = tpRecord && Number(tpRecord.hoursTaught) > 0 ? Number(tpRecord.hoursTaught) : hadirDays * 3;
                          const targetHours = tpRecord ? Number(tpRecord.targetHours) : 40;
                          const pct = Math.min(Math.round((hoursTaught / targetHours) * 100), 100);

                          const baseRate = 50000;
                          const monthlyResult = Math.round(hadirDays * baseRate * sppRatio);

                          return (
                            <div
                              key={teacher.id}
                              className="bg-slate-950/90 border border-slate-800/90 hover:border-emerald-500/40 p-4 rounded-2xl space-y-3 shadow-xl transition-all relative overflow-hidden group"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-xs border border-emerald-500/30 shrink-0">
                                    👩‍🏫
                                  </div>
                                  <div className="min-w-0">
                                    <h5 className="font-extrabold text-white text-xs leading-tight truncate">{teacher.name}</h5>
                                    <p className="text-[10px] text-slate-400 truncate">📍 {schoolName} • {plottedClass}</p>
                                  </div>
                                </div>
                                <span className="text-[10px] font-mono font-black text-emerald-300 bg-emerald-950/80 border border-emerald-800/80 px-2 py-0.5 rounded-full shrink-0">
                                  {sppRatio.toFixed(2)}x Rasio
                                </span>
                              </div>

                              <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800/80 space-y-1 text-[11px]">
                                <div className="flex justify-between text-slate-300">
                                  <span>SPP Program: <strong className="text-emerald-400 font-mono">Rp {teacherSpp.toLocaleString("id-ID")}</strong></span>
                                  <span className="text-slate-400 text-[10px]">Basis: Rp {minSpp.toLocaleString("id-ID")}</span>
                                </div>
                                <div className="flex justify-between text-slate-300 border-t border-slate-800/80 pt-1 mt-1">
                                  <span>Presensi Hadir Bulan Ini:</span>
                                  <strong className="text-amber-300 font-mono">{hadirDays} Hari ({hoursTaught} Jam)</strong>
                                </div>
                              </div>

                              <div className="flex items-center justify-between bg-gradient-to-r from-emerald-950/60 to-teal-950/60 border border-emerald-500/30 p-2.5 rounded-xl">
                                <div className="text-[10px] text-emerald-200">
                                  <span className="block font-bold">Hasil Progresif Bulanan:</span>
                                  <span className="text-[9px] text-slate-400">({hadirDays} Hari × 50rb × {sppRatio.toFixed(2)}x)</span>
                                </div>
                                <span className="text-sm font-black font-mono text-emerald-400">
                                  Rp {monthlyResult.toLocaleString("id-ID")}
                                </span>
                              </div>

                              <div className="space-y-1">
                                <div className="flex justify-between text-[10px] text-slate-400">
                                  <span>Target Mengajar ({pct}%)</span>
                                  <span>{hoursTaught} / {targetHours} Jam</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                                  <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full" style={{ width: `${pct}%` }} />
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setProgressiveHistoryModal((prev) => ({
                                      ...prev,
                                      isOpen: true,
                                      selectedTeacherId: teacher.id,
                                      activeSubTab: "attendance_logs",
                                    }))
                                  }
                                  className="w-full mt-2 py-1.5 px-2 bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl text-[10px] font-bold border border-slate-800/80 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                >
                                  <Eye className="w-3 h-3 text-indigo-400" />
                                  <span>Riwayat & Log Guru Ini</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

                {/* RIGHT (5 COLS): VIDEO PLAYER DEMONSTRASI & PANDUAN SISTEM */}
                <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center font-black border border-red-500/30">
                          ▶️
                        </div>
                        <div>
                          <h3 className="font-extrabold text-base text-white">Video Demonstrasi System</h3>
                          <p className="text-[11px] text-slate-400">Panduan tata kelola progresif SPP & KBM</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">
                        Tutorial HD
                      </span>
                    </div>

                    <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-inner group">
                      <iframe
                        src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"
                        title="Video Demonstrasi Dashboard Sekolah"
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>

                    <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 space-y-2 text-xs">
                      <h5 className="font-bold text-emerald-400 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Keunggulan Skema Multiplier Progresif</span>
                      </h5>
                      <ul className="space-y-1.5 text-[11px] text-slate-300 list-disc list-inside">
                        <li>Kompensasi pengajar otomatis menyesuaikan rasio SPP program ajar.</li>
                        <li>Sinkronisasi presensi harian otomatis menghitung akumulasi jam KBM.</li>
                        <li>Transparansi evaluasi siswa dapat dilihat langsung oleh Super Admin.</li>
                        <li>Laporan siap cetak dan ekspor format CSV untuk pembukuan yayasan.</li>
                      </ul>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        setProgressiveHistoryModal((prev) => ({
                          ...prev,
                          isOpen: true,
                          selectedTeacherId: "ALL",
                          activeSubTab: "monthly_records",
                        }))
                      }
                      className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-2 border border-slate-700 transition cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 text-amber-400" />
                      <span>Buka Riwayat Capaian Seluruh Guru</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: SPP & KEUANGAN */}
          {activeTab === "spp" && (
            <div className="space-y-6 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-black text-white tracking-tight">SPP & Catatan Keuangan</h2>
                    {(() => {
                      const targetList = isParent ? mySppList : sppList;
                      const pendingCount = targetList.filter((s) => s.status === "menunggu_konfirmasi").length;
                      if (pendingCount === 0) return null;
                      return (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-xs font-bold border border-amber-500/30 animate-pulse">
                          {pendingCount} Menunggu Konfirmasi
                        </span>
                      );
                    })()}
                  </div>
                  <p className="text-xs text-slate-400">
                    {isParent
                      ? "Status, riwayat pembayaran SPP ananda, serta fitur unggah bukti transfer."
                      : "Kelola status dan verifikasi bukti pembayaran SPP bulanan siswa."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {!isParent && (
                    <div className="grid w-full grid-cols-2 items-stretch gap-1.5 bg-slate-950 p-1 rounded-2xl border border-slate-800 sm:w-auto">
                      <button
                        type="button"
                        onClick={() => setSppViewMode("students")}
                        aria-pressed={sppViewMode === "students"}
                        className={`min-w-0 px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                          sppViewMode === "students"
                            ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Data Siswa & SPP ({studentsList.length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSppViewMode("records")}
                        aria-pressed={sppViewMode === "records"}
                        className={`min-w-0 px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                          sppViewMode === "records"
                            ? "bg-amber-600 text-white shadow-md shadow-amber-600/30"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Log Transaksi SPP ({sppList.length})</span>
                      </button>
                    </div>
                  )}

                  {isParent && (
                    <button
                      onClick={() => {
                        const child = parentChildren[0] || studentsList[0];
                        setSppPaymentModal({
                          isOpen: true,
                          studentId: child?.id || "",
                          studentName: child?.name || admin?.name || "Siswa Smart Kids",
                          nisn: child?.nisn || "123456789",
                          className: child?.className || "S3",
                          month: "Juli 2026",
                          amount: 200000,
                          paymentMethod: "TRANSFER_BCA",
                          proofUrl: "",
                          note: "",
                          uploading: false,
                        });
                      }}
                      className="bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
                    >
                      <CreditCard className="w-4 h-4 text-emerald-200" />
                      <Upload className="w-4 h-4 text-emerald-200" />
                      <span>Bayar SPP & Upload Bukti</span>
                    </button>
                  )}

                  {!isParent && (
                    <button
                      onClick={() =>
                        setEditingSpp({
                          studentName: studentsList[0]?.name || "Siswa Smart Kids",
                          nisn: studentsList[0]?.nisn || "123456789",
                          className: studentsList[0]?.className || "S3",
                          month: "Juli 2026",
                          amount: 200000,
                          status: "lunas",
                          paymentDate: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }),
                        })
                      }
                      className="bg-amber-600 hover:bg-amber-500 text-white px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-amber-600/30 transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah Catatan SPP</span>
                    </button>
                  )}
                </div>
              </div>

              {/* MODAL / FORM PEMBAYARAN & UPLOAD BUKTI UNTUK ORANG TUA */}
              {sppPaymentModal.isOpen && (
                <div className="bg-slate-900/95 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl w-full">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold border border-emerald-500/30">
                        💳
                      </div>
                      <div>
                        <h3 className="font-extrabold text-white text-base">Pembayaran SPP & Unggah Bukti Transfer</h3>
                        <p className="text-xs text-slate-400">Silakan lakukan pembayaran lalu unggah foto bukti transfer di bawah ini.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSppPaymentModal((prev) => ({ ...prev, isOpen: false }))}
                      className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleSubmitSppPayment} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Nama Siswa / Ananda</label>
                        <SearchableSelect
                          options={(isParent ? (parentChildren.length > 0 ? parentChildren : studentsList.slice(0, 1)) : studentsList).map((s) => ({
                            value: s.id,
                            label: s.name,
                            sublabel: `NISN: ${s.nisn} • ${s.className}`,
                          }))}
                          value={sppPaymentModal.studentId}
                          onChange={(selectedId) => {
                            const sourceList = isParent ? parentChildren : studentsList;
                            const found = sourceList.find((s) => s.id === selectedId) || studentsList.find((s) => s.id === selectedId);
                            if (found) {
                              setSppPaymentModal((prev) => ({
                                ...prev,
                                studentId: found.id,
                                studentName: found.name,
                                nisn: found.nisn,
                                className: found.className,
                              }));
                            }
                          }}
                          placeholder="Pilih nama anak..."
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Bulan Pembayaran SPP</label>
                        <SearchableSelect
                          options={[
                            { value: "Juli 2026", label: "Juli 2026" },
                            { value: "Agustus 2026", label: "Agustus 2026" },
                            { value: "September 2026", label: "September 2026" },
                            { value: "Oktober 2026", label: "Oktober 2026" },
                            { value: "November 2026", label: "November 2026" },
                            { value: "Desember 2026", label: "Desember 2026" },
                            { value: "Januari 2027", label: "Januari 2027" },
                            { value: "Februari 2027", label: "Februari 2027" },
                            { value: "Maret 2027", label: "Maret 2027" },
                          ]}
                          value={sppPaymentModal.month}
                          onChange={(val) => setSppPaymentModal((prev) => ({ ...prev, month: val }))}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">
                          Nominal SPP (Rp)
                        </label>
                        <input
                          type="number"
                          required
                          value={sppPaymentModal.amount}
                          onChange={(e) => setSppPaymentModal((prev) => ({ ...prev, amount: Number(e.target.value) }))}
                          className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                        />
                      </div>
                    </div>

                    {/* METODE PEMBAYARAN & INSTRUKSI METODE */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Metode Pembayaran</label>
                        {(() => {
                          const activeBanks = bankAccountsList.filter((b) => b.isActive !== false);
                          const dynamicOptions = [
                            ...(activeBanks.length > 0
                              ? activeBanks.map((b) => {
                                  const isWallet = ["DANA", "GOPAY", "OVO", "SHOPEEPAY", "WALLET"].some((w) =>
                                    b.bankName.toUpperCase().includes(w)
                                  );
                                  return {
                                    value: `BANK_${b.id}`,
                                    label: isWallet
                                      ? `📱 ${b.bankName} (${b.accountNumber} a.n. ${b.accountHolder})`
                                      : `🏦 Transfer ${b.bankName} (${b.accountNumber} a.n. ${b.accountHolder})`,
                                  };
                                })
                              : [
                                  { value: "TRANSFER_BCA", label: "🏦 Transfer Bank BCA" },
                                  { value: "TRANSFER_MANDIRI", label: "🏦 Transfer Bank Mandiri" },
                                ]),
                            ...(siteProfile?.isQrisActive !== false ? [{ value: "QRIS", label: "📱 QRIS (Scan QR Code Resmi)" }] : []),
                            { value: "TUNAI", label: "💵 Tunai di Kasir Sekolah" },
                          ];
                          return (
                            <SearchableSelect
                              options={dynamicOptions}
                              value={sppPaymentModal.paymentMethod}
                              onChange={(val) => setSppPaymentModal((prev) => ({ ...prev, paymentMethod: val }))}
                            />
                          );
                        })()}
                      </div>

                      {/* INFORMASI REKENING TUJUAN DINAMIS */}
                      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs space-y-2">
                        <span className="font-bold uppercase text-emerald-400 text-[11px] tracking-wider block">
                          📌 Instruksi Pembayaran Tujuan:
                        </span>
                        {(() => {
                          const activeBanks = bankAccountsList.filter((b) => b.isActive !== false);

                          if (sppPaymentModal.paymentMethod === "QRIS") {
                            return (
                              <div className="space-y-1.5 text-slate-300">
                                <p>Metode: <strong className="text-white">QRIS Nasional (QR Code)</strong></p>
                                <p>Merchant: <strong className="text-white">{siteProfile.qrisName || "YAPCHI Smart Kids School"}</strong></p>
                                <p className="text-[11px] text-amber-300">Scan via BCA Mobile, GoPay, OVO, ShopeePay, DANA, Livin, dll.</p>
                                {siteProfile.qrisImageUrl && (
                                  <div className="pt-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setPreviewModal({ isOpen: true, src: siteProfile.qrisImageUrl, title: "QRIS Sekolah Resmi" })}
                                      className="inline-flex items-center gap-2 p-1.5 bg-white rounded-xl shadow cursor-pointer hover:opacity-90"
                                    >
                                      <img src={siteProfile.qrisImageUrl} alt="QRIS" className="w-20 h-20 object-contain rounded-lg" />
                                      <span className="text-[10px] text-slate-800 font-bold px-1">Klik perbesar</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          }

                          if (sppPaymentModal.paymentMethod === "TUNAI") {
                            return (
                              <div className="space-y-1 text-slate-300">
                                <p>Lokasi: <strong className="text-white">Kasir Keuangan Sekolah</strong></p>
                                <p className="text-[11px] text-slate-400">Pembayaran langsung saat jam kerja sekolah (07.30 - 14.00 WIB).</p>
                              </div>
                            );
                          }

                          // Bank account matching
                          const selectedBank =
                            activeBanks.find((b) => `BANK_${b.id}` === sppPaymentModal.paymentMethod) ||
                            activeBanks.find((b) => sppPaymentModal.paymentMethod?.toUpperCase().includes(b.bankName.toUpperCase())) ||
                            (activeBanks.length > 0 ? activeBanks[0] : null);

                          if (selectedBank) {
                            return (
                              <div className="space-y-1.5 text-slate-300">
                                <div className="flex items-center justify-between">
                                  <span>{selectedBank.bankName.toUpperCase().includes("DANA") || selectedBank.bankName.toUpperCase().includes("WALLET") ? "E-Wallet:" : "Bank:"}</span>
                                  <strong className="text-white font-bold">{selectedBank.bankName}</strong>
                                </div>
                                <div className="flex items-center justify-between gap-2 bg-slate-900/90 p-2 rounded-xl border border-slate-800">
                                  <div>
                                    <span className="text-[10px] text-slate-400 block">{selectedBank.bankName.toUpperCase().includes("DANA") || selectedBank.bankName.toUpperCase().includes("WALLET") ? "Nomor Akun / HP DANA:" : "Nomor Rekening:"}</span>
                                    <strong className="font-mono text-emerald-300 text-sm font-black">
                                      {selectedBank.accountNumber}
                                    </strong>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyBankAccount(selectedBank.accountNumber)}
                                    className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer border border-emerald-500/30 shrink-0"
                                  >
                                    {copiedBankNo ? (
                                      <>
                                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                                        <span>Tersalin!</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3.5 h-3.5" />
                                        <span>Salin</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span>Atas Nama:</span>
                                  <strong className="text-white font-bold">{selectedBank.accountHolder}</strong>
                                </div>
                              </div>
                            );
                          }

                          // Fallback default
                          return (
                            <div className="space-y-1 text-slate-300">
                              <p>Bank: <strong className="text-white">Bank BCA</strong></p>
                              <p>No. Rekening: <strong className="font-mono text-emerald-300 text-sm">8830-123-456</strong></p>
                              <p>Atas Nama: <strong className="text-white">Yayasan Pendidikan YAPCHI</strong></p>
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    {/* FIELD UPLOAD BUKTI BAYAR */}
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-slate-400">
                        Bukti Transfer / Pembayaran <span className="text-amber-400 font-normal">(Foto / Screenshot / Struk PDF, Maks. 10MB)</span>
                      </label>

                      <div className="flex flex-col sm:flex-row items-center gap-4">
                        <label className="flex-1 w-full flex items-center justify-center gap-2 p-4 bg-slate-950 hover:bg-slate-800 border-2 border-dashed border-slate-700 hover:border-emerald-500 rounded-2xl cursor-pointer transition">
                          <Upload className="w-5 h-5 text-emerald-400" />
                          <span className="text-xs text-slate-300 font-medium">
                            {sppPaymentModal.uploading
                              ? "Mengunggah foto..."
                              : sppPaymentModal.proofUrl
                              ? "Ganti File Bukti Transfer"
                              : "Pilih / Ambil Foto Bukti Transfer (Maks. 10MB)"}
                          </span>
                          <input
                            type="file"
                            accept={DOCUMENT_UPLOAD_ACCEPT}
                            onChange={handleUploadSppProof}
                            className="hidden"
                          />
                        </label>

                        {sppPaymentModal.proofUrl && (
                          <div className="flex items-center gap-3 bg-slate-950 p-2.5 rounded-2xl border border-emerald-500/30 shrink-0">
                            <div className="w-12 h-12 relative rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
                              <img
                                src={sppPaymentModal.proofUrl}
                                alt="Bukti Transfer"
                                className="w-full h-full object-cover cursor-pointer"
                                onClick={() => handleOpenPreview(sppPaymentModal.proofUrl, "Pratinjau Bukti Transfer")}
                              />
                            </div>
                            <div className="text-xs">
                              <span className="text-emerald-400 font-bold block">✓ File Berhasil Diunggah</span>
                              <button
                                type="button"
                                onClick={() => handleOpenPreview(sppPaymentModal.proofUrl, "Pratinjau Bukti Transfer")}
                                className="text-[11px] text-slate-400 hover:text-white underline cursor-pointer"
                              >
                                Lihat Gambar Full
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Catatan Tambahan (Opsional)</label>
                      <input
                        type="text"
                        placeholder="Misal: Transfer dari BCA a.n Budi Santoso"
                        value={sppPaymentModal.note}
                        onChange={(e) => setSppPaymentModal((prev) => ({ ...prev, note: e.target.value }))}
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setSppPaymentModal((prev) => ({ ...prev, isOpen: false }))}
                        className="px-5 py-2.5 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-700 cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={saving || sppPaymentModal.uploading}
                        className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        <Send className="w-4 h-4" />
                        <span>{saving ? "Mengirim..." : "Kirim Konfirmasi Pembayaran"}</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* MODAL EDIT / TAMBAH SPP */}
              {editingSpp && (
                <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-amber-500/40 rounded-3xl p-6 sm:p-8 max-w-2xl w-full space-y-4 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                    <form onSubmit={handleSaveSpp} className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold border border-amber-500/30">
                            💳
                          </div>
                          <div>
                            <h3 className="font-bold text-white text-base">{editingSpp.id ? "Edit Detail Pembayaran SPP" : "Tambah Record SPP Siswa"}</h3>
                            <p className="text-xs text-slate-400">Atur nominal tagihan, bulan, dan status pembayaran SPP</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingSpp(null)}
                          className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Pilih Murid / Siswa</label>
                      <SearchableSelect
                        options={studentsList.map((s) => ({
                          value: s.id,
                          label: s.name,
                          sublabel: `NISN: ${s.nisn} • ${s.className}`,
                        }))}
                        value={
                          editingSpp.studentId ||
                          studentsList.find((s) => s.name === editingSpp.studentName)?.id ||
                          ""
                        }
                        onChange={(selectedId) => {
                          const selectedStudent = studentsList.find((s) => s.id === selectedId);
                          if (selectedStudent) {
                            setEditingSpp({
                              ...editingSpp,
                              studentId: selectedStudent.id,
                              studentName: selectedStudent.name,
                              nisn: selectedStudent.nisn,
                              className: selectedStudent.className,
                            });
                          }
                        }}
                        placeholder="Pilih atau cari nama siswa..."
                        searchPlaceholder="Ketik nama siswa, NISN, atau kelas..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Bulan SPP</label>
                      <input type="text" required value={editingSpp.month} onChange={(e) => setEditingSpp({ ...editingSpp, month: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Nominal (Rp) <span className="text-amber-400 font-normal">→ Rp {Number(editingSpp.amount || 0).toLocaleString("id-ID")}</span>
                      </label>
                      <input type="number" required value={editingSpp.amount} onChange={(e) => setEditingSpp({ ...editingSpp, amount: Number(e.target.value) })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Status Pembayaran</label>
                      <SearchableSelect
                        options={[
                          { value: "lunas", label: "Lunas (Sudah Bayar)" },
                          { value: "menunggu_konfirmasi", label: "Menunggu Konfirmasi Admin" },
                          { value: "belum_bayar", label: "Belum Bayar" },
                          { value: "ditolak", label: "Ditolak / Bukti Tidak Valid" },
                        ]}
                        value={editingSpp.status}
                        onChange={(val) => setEditingSpp({ ...editingSpp, status: val })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Tanggal Pembayaran</label>
                      <input type="text" value={editingSpp.paymentDate || ""} onChange={(e) => setEditingSpp({ ...editingSpp, paymentDate: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" placeholder="26 Juli 2026" />
                    </div>
                  </div>

                  {/* UPLOAD BUKTI / KWITANSI PEMBAYARAN */}
                  <div className="space-y-2 p-3.5 bg-slate-950/70 rounded-2xl border border-slate-800">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-300">
                        Bukti Pembayaran / Kwitansi SPP
                      </label>
                      {editingSpp.proofUrl && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenPreview(editingSpp.proofUrl, `Bukti Pembayaran SPP - ${editingSpp.month || ""}`)}
                            className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-bold cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Lihat Bukti</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingSpp({ ...editingSpp, proofUrl: null })}
                            className="text-[11px] text-red-400 hover:text-red-300 flex items-center gap-1 font-bold cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <label className="flex-1 cursor-pointer">
                        <div className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800/80 border border-dashed border-slate-700 hover:border-amber-500/50 rounded-xl text-xs text-slate-300 flex items-center justify-center gap-2 transition">
                          <Upload className="w-4 h-4 text-amber-400 shrink-0" />
                          <span>
                            {uploadingSppProof
                              ? "Mengunggah bukti..."
                              : editingSpp.proofUrl
                              ? "Ganti Bukti Transfer / Kwitansi"
                              : "Unggah Bukti Transfer / Kwitansi (Maks. 10MB)"}
                          </span>
                        </div>
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          className="hidden"
                          disabled={uploadingSppProof}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            if (file.size > 10 * 1024 * 1024) {
                              showMessage(`Ukuran file (${(file.size / (1024 * 1024)).toFixed(1)} MB) melebihi batas 10MB`, "error");
                              e.target.value = "";
                              return;
                            }
                            try {
                              setUploadingSppProof(true);
                              const url = await uploadFile(file, "spp");
                              setEditingSpp({ ...editingSpp, proofUrl: url });
                              showMessage("Bukti pembayaran / kwitansi berhasil diunggah!", "success");
                            } catch (err: any) {
                              showMessage(err.message || "Gagal mengunggah bukti pembayaran", "error");
                            } finally {
                              setUploadingSppProof(false);
                            }
                          }}
                        />
                      </label>
                    </div>

                    {editingSpp.proofUrl && (
                      <div className="flex items-center gap-2.5 p-2 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-400">
                        <div className="w-8 h-8 rounded-lg overflow-hidden bg-slate-950 shrink-0 border border-slate-800 flex items-center justify-center">
                          {editingSpp.proofUrl.endsWith(".pdf") ? (
                            <span className="text-[10px] font-bold text-red-400">PDF</span>
                          ) : (
                            <img src={editingSpp.proofUrl} alt="Bukti SPP" className="w-full h-full object-cover" />
                          )}
                        </div>
                        <span className="truncate flex-1 font-mono text-[10px] text-slate-300">{editingSpp.proofUrl}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
                    <button type="button" onClick={() => setEditingSpp(null)} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer">Batal</button>
                    <button type="submit" disabled={saving} className="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-amber-600/30 cursor-pointer">
                      {editingSpp.id ? "Update Detail Pembayaran" : "Simpan Record SPP"}
                    </button>
                  </div>
                </form>
                  </div>
                </div>
              )}

              {/* SEARCH & WALI KELAS FILTER BAR UNTUK SPP */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 p-4 rounded-3xl border border-slate-800 shadow-lg w-full">
                <div className="relative flex-1 w-full">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={sppSearchQuery}
                    onChange={(e) => setSppSearchQuery(e.target.value)}
                    placeholder="🔍 Cari nama siswa, NIM / NISN, atau kelas SPP..."
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <select
                  value={selectedHomeroomFilter}
                  onChange={(e) => setSelectedHomeroomFilter(e.target.value)}
                  className="w-full sm:w-auto p-2.5 bg-slate-950 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500"
                >
                  <option value="ALL">👥 Semua Wali Kelas</option>
                  {Array.from(
                    new Set(
                      classesList
                        .map((c) => c.homeroomTeacherName)
                        .filter(Boolean)
                        .concat(teachersList.map((t) => t.name))
                    )
                  ).map((tName) => (
                    <option key={tName} value={tName}>
                      👤 Wali Kelas: {tName}
                    </option>
                  ))}
                </select>
              </div>

              {/* FILTER STATUS TABS FOR ADMIN & ORTU */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                {(() => {
                  const targetList = isParent ? mySppList : sppList;
                  const waitingCount = targetList.filter((s) => s.status === "menunggu_konfirmasi").length;
                  const lunasCount = targetList.filter((s) => s.status === "lunas").length;
                  const belumBayarCount = targetList.filter((s) => s.status === "belum_bayar" || s.status === "belum_lunas").length;

                  return (
                    <>
                      <button
                        onClick={() => setSppStatusFilter("ALL")}
                        className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                          sppStatusFilter === "ALL"
                            ? "bg-amber-600 text-white shadow-md shadow-amber-600/30"
                            : "bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800"
                        }`}
                      >
                        Semua Record ({targetList.length})
                      </button>
                      <button
                        onClick={() => setSppStatusFilter("menunggu_konfirmasi")}
                        className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 cursor-pointer ${
                          sppStatusFilter === "menunggu_konfirmasi"
                            ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30"
                            : "bg-slate-900 text-amber-400 hover:bg-slate-800 border border-slate-800"
                        }`}
                      >
                        <span>⏳ Menunggu Konfirmasi</span>
                        {waitingCount > 0 && (
                          <span className="bg-amber-600 text-white text-[10px] px-2 py-0.5 rounded-full font-black">
                            {waitingCount}
                          </span>
                        )}
                      </button>
                      <button
                        onClick={() => setSppStatusFilter("lunas")}
                        className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                          sppStatusFilter === "lunas"
                            ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                            : "bg-slate-900 text-emerald-400 hover:bg-slate-800 border border-slate-800"
                        }`}
                      >
                        ✓ Lunas ({lunasCount})
                      </button>
                      <button
                        onClick={() => setSppStatusFilter("belum_bayar")}
                        className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                          sppStatusFilter === "belum_bayar"
                            ? "bg-red-600 text-white shadow-md shadow-red-600/30"
                            : "bg-slate-900 text-red-400 hover:bg-slate-800 border border-slate-800"
                        }`}
                      >
                        ✕ Belum Bayar ({belumBayarCount})
                      </button>
                    </>
                  );
                })()}
              </div>

              {/* VIEW 1: DATA SISWA DENGAN STATUS SPP & TOMBOL WA (DEFAULT UNTUK ADMIN) */}
              {!isParent && sppViewMode === "students" && (() => {
                const filteredSppStudents = studentsList.filter((s) => {
                  const matchSearch =
                    !sppSearchQuery ||
                    s.name.toLowerCase().includes(sppSearchQuery.toLowerCase()) ||
                    (s.nisn && s.nisn.toLowerCase().includes(sppSearchQuery.toLowerCase())) ||
                    (s.parentName && s.parentName.toLowerCase().includes(sppSearchQuery.toLowerCase())) ||
                    (s.className && s.className.toLowerCase().includes(sppSearchQuery.toLowerCase()));

                  const teacherName = s.classRoom?.homeroomTeacherName || s.homeroomTeacherName || "";
                  const teacherId = s.classRoom?.homeroomTeacherId || s.homeroomTeacherId || "";
                  const matchHomeroom =
                    selectedHomeroomFilter === "ALL" ||
                    teacherId === selectedHomeroomFilter ||
                    teacherName === selectedHomeroomFilter;

                  const studentRecords = sppList.filter(
                    (sp) =>
                      sp.studentId === s.id ||
                      (sp.nisn && sp.nisn === s.nisn) ||
                      (sp.studentName && sp.studentName.toLowerCase() === s.name.toLowerCase())
                  );
                  const latestSpp = studentRecords[0];

                  let matchStatus = true;
                  if (sppStatusFilter === "lunas") {
                    matchStatus = latestSpp?.status === "lunas";
                  } else if (sppStatusFilter === "menunggu_konfirmasi") {
                    matchStatus = latestSpp?.status === "menunggu_konfirmasi";
                  } else if (sppStatusFilter === "belum_bayar") {
                    matchStatus =
                      !latestSpp ||
                      latestSpp?.status === "belum_bayar" ||
                      latestSpp?.status === "belum_lunas" ||
                      latestSpp?.status === "ditolak";
                  }

                  return matchSearch && matchHomeroom && matchStatus;
                });

                const paginatedSppStudents = filteredSppStudents.slice(
                  (sppPage - 1) * sppItemsPerPage,
                  sppPage * sppItemsPerPage
                );

                return (
                  <div className="space-y-4 w-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full">
                      {paginatedSppStudents.map((s) => {
                        const studentRecords = sppList.filter(
                          (sp) =>
                            sp.studentId === s.id ||
                            (sp.nisn && sp.nisn === s.nisn) ||
                            (sp.studentName && sp.studentName.toLowerCase() === s.name.toLowerCase())
                        );
                        const latestSpp = studentRecords[0];

                        return (
                          <div
                            key={s.id}
                          className={`bg-slate-900/90 border rounded-3xl p-4 sm:p-5 space-y-3.5 transition-all shadow-xl flex flex-col justify-between min-w-0 overflow-hidden ${
                            latestSpp?.status === "menunggu_konfirmasi"
                              ? "border-amber-500/50 bg-amber-950/20"
                              : latestSpp?.status === "lunas"
                              ? "border-slate-800 hover:border-emerald-500/40"
                              : "border-rose-500/30 bg-rose-950/10"
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-start justify-between gap-2.5 min-w-0">
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <div
                                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm shrink-0 cursor-pointer hover:ring-2 hover:ring-emerald-400 transition-all"
                                  onClick={() => setStudentSppHistoryModal({ isOpen: true, student: s })}
                                  title="Klik untuk membuka riwayat pembayaran SPP"
                                >
                                  {s.name.charAt(0)}
                                </div>
                                <div className="min-w-0 flex-1">
                                  {/* NAMA SISWA CLICKABLE -> BUKA RIWAYAT SEPERTI GAMBAR 1 */}
                                  <h4
                                    onClick={() => setStudentSppHistoryModal({ isOpen: true, student: s })}
                                    className="font-extrabold text-white text-sm sm:text-base hover:text-emerald-400 hover:underline cursor-pointer transition flex flex-wrap items-center gap-1.5"
                                    title="Klik nama siswa untuk melihat riwayat pembayaran SPP"
                                  >
                                    <span className="break-words">{s.name}</span>
                                    <span className="text-[10px] text-emerald-400 font-normal bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 whitespace-nowrap shrink-0">
                                      Riwayat SPP
                                    </span>
                                  </h4>
                                  <p className="text-xs text-slate-400">
                                    NISN: <span className="font-mono text-emerald-300 font-bold bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800/60">{s.nisn}</span> • <span className="text-emerald-400 font-semibold">{s.className}</span>
                                  </p>
                                  <p className="text-[11px] text-cyan-300 font-medium mt-0.5">
                                    👤 Wali Kelas: <span className="font-bold text-white">{s.classRoom?.homeroomTeacherName || s.homeroomTeacherName || "Guru Wali"}</span>
                                  </p>
                                  <p className="text-[11px] text-slate-400 mt-0.5">
                                    Ortu: <strong className="text-slate-200">{s.parentName || "-"}</strong> ({s.parentPhone || "No WA belum ada"})
                                  </p>
                                </div>
                              </div>

                              <span
                                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-center shrink-0 ${
                                  latestSpp?.status === "lunas"
                                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                    : latestSpp?.status === "menunggu_konfirmasi"
                                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse"
                                    : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                                }`}
                              >
                                {latestSpp?.status === "lunas"
                                  ? "Lunas"
                                  : latestSpp?.status === "menunggu_konfirmasi"
                                  ? "Menunggu Konfirmasi"
                                  : "Belum Bayar"}
                              </span>
                            </div>

                            <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800/80 space-y-1.5 text-xs">
                              <div className="flex justify-between items-center">
                                <span className="text-slate-400">Tagihan Terkini:</span>
                                <span className="font-extrabold text-amber-400">
                                  Rp {Number(latestSpp?.amount || 200000).toLocaleString("id-ID")}
                                </span>
                              </div>
                              <div className="flex justify-between items-center text-[11px]">
                                <span className="text-slate-400">Bulan:</span>
                                <span className="font-bold text-slate-200">{latestSpp?.month || "September 2026"}</span>
                              </div>
                              {latestSpp?.paymentDate && (
                                <div className="flex justify-between items-center text-[11px]">
                                  <span className="text-slate-400">Tgl Bayar:</span>
                                  <span className="font-bold text-emerald-400">{latestSpp.paymentDate}</span>
                                </div>
                              )}
                              <div className="flex justify-between items-center text-[11px] pt-1 border-t border-slate-800/80">
                                <span className="text-slate-400">Total Transaksi Tercatat:</span>
                                <span className="font-mono text-emerald-400 font-bold">{studentRecords.length} kali bayar</span>
                              </div>
                            </div>
                          </div>

                          {/* ACTION: RIWAYAT, WA PENGINGAT (SEBELAH EDIT), EDIT */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-800/80">
                            <button
                              type="button"
                              onClick={() => setStudentSppHistoryModal({ isOpen: true, student: s })}
                              className="px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                              title="Buka popup riwayat pembayaran SPP"
                            >
                              <Eye className="w-3.5 h-3.5 shrink-0" />
                              <span>Riwayat SPP</span>
                            </button>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {/* TOMBOL WA PENGINGAT PEMBAYARAN */}
                              <button
                                type="button"
                                onClick={() => handleSendWaReminder(s, latestSpp)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/30 transition cursor-pointer whitespace-nowrap"
                                title="Kirim WA Pengingat Pembayaran"
                              >
                                <MessageCircle className="w-4 h-4 shrink-0" />
                                <span>WA Pengingat</span>
                              </button>

                              {/* TOMBOL EDIT SPP */}
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingSpp(
                                    latestSpp || {
                                      studentName: s.name,
                                      nisn: s.nisn,
                                      className: s.className,
                                      studentId: s.id,
                                      month: "September 2026",
                                      amount: 200000,
                                      status: "lunas",
                                      paymentDate: new Date().toLocaleDateString("id-ID", {
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric",
                                      }),
                                    }
                                  )
                                }
                                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl cursor-pointer"
                                title="Edit / Catat Pembayaran SPP"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    </div>
                    <PaginationControls
                      currentPage={sppPage}
                      totalItems={filteredSppStudents.length}
                      itemsPerPage={sppItemsPerPage}
                      onPageChange={setSppPage}
                      itemLabel="siswa"
                    />
                  </div>
                );
              })()}

              {/* VIEW 2: LOG TRANSAKSI & VERIFIKASI BUKTI SPP */}
              {(isParent || sppViewMode === "records") && (() => {
                const filteredSppRecords = (isParent ? mySppList : sppList).filter((spp) => {
                  if (sppStatusFilter !== "ALL" && spp.status !== sppStatusFilter) return false;

                  const matchSearch =
                    !sppSearchQuery ||
                    (spp.studentName && spp.studentName.toLowerCase().includes(sppSearchQuery.toLowerCase())) ||
                    (spp.nisn && spp.nisn.toLowerCase().includes(sppSearchQuery.toLowerCase())) ||
                    (spp.className && spp.className.toLowerCase().includes(sppSearchQuery.toLowerCase()));

                  if (isParent) return matchSearch;

                  const teacherName =
                    spp.homeroomTeacherName ||
                    studentsList.find((st) => st.id === spp.studentId || st.nisn === spp.nisn)?.classRoom?.homeroomTeacherName ||
                    "";
                  const teacherId =
                    spp.homeroomTeacherId ||
                    studentsList.find((st) => st.id === spp.studentId || st.nisn === spp.nisn)?.classRoom?.homeroomTeacherId ||
                    "";

                  const matchHomeroom =
                    selectedHomeroomFilter === "ALL" ||
                    teacherId === selectedHomeroomFilter ||
                    teacherName === selectedHomeroomFilter;

                  return matchHomeroom && matchSearch;
                });

                const paginatedSppRecords = filteredSppRecords.slice(
                  (sppRecordsPage - 1) * sppRecordsItemsPerPage,
                  sppRecordsPage * sppRecordsItemsPerPage
                );

                return (
                  <div className="space-y-4 w-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full">
                      {paginatedSppRecords.map((spp) => {
                      const hTeacherName =
                        spp.homeroomTeacherName ||
                        studentsList.find((st) => st.id === spp.studentId || st.nisn === spp.nisn)?.classRoom?.homeroomTeacherName ||
                        "Guru Wali";
                      const foundStudent = studentsList.find((st) => st.id === spp.studentId || st.nisn === spp.nisn) || {
                        name: spp.studentName,
                        nisn: spp.nisn,
                        className: spp.className,
                      };

                      return (
                        <div
                          key={spp.id}
                          className={`bg-slate-900/90 border rounded-3xl p-4 sm:p-5 space-y-3.5 transition-all shadow-xl min-w-0 overflow-hidden ${
                            spp.status === "menunggu_konfirmasi"
                              ? "border-amber-500/50 bg-amber-950/20"
                              : spp.status === "lunas"
                              ? "border-slate-800 hover:border-emerald-500/40"
                              : "border-red-500/30"
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2.5">
                            <div className="min-w-0 flex-1">
                              <span className="text-[10px] font-black uppercase text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                                {spp.month}
                              </span>
                              <h4
                                onClick={() => setStudentSppHistoryModal({ isOpen: true, student: foundStudent })}
                                className="font-extrabold text-white text-base mt-1.5 hover:text-emerald-400 hover:underline cursor-pointer transition"
                                title="Klik untuk membuka riwayat pembayaran SPP siswa ini"
                              >
                                {spp.studentName}
                              </h4>
                              <p className="text-xs text-slate-400">
                                NIM/NISN: <span className="font-mono text-emerald-300 font-bold bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800/60">{spp.nisn}</span> • {spp.className}
                              </p>
                              <p className="text-[11px] text-cyan-300 font-medium mt-1">
                                👤 Wali Kelas: <span className="font-bold text-white">{hTeacherName}</span>
                              </p>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-center shrink-0 ${
                                spp.status === "lunas"
                                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                  : spp.status === "menunggu_konfirmasi"
                                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse"
                                  : spp.status === "ditolak"
                                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                                  : "bg-red-500/20 text-red-300 border border-red-500/30"
                              }`}
                            >
                              {spp.status === "menunggu_konfirmasi"
                                ? "Menunggu Konfirmasi"
                                : spp.status}
                            </span>
                          </div>

                          <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800/80 space-y-1.5 text-xs">
                            <div className="flex justify-between items-center">
                              <span className="text-slate-400">Nominal SPP:</span>
                              <span className="font-extrabold text-amber-400">
                                Rp {Number(spp.amount).toLocaleString("id-ID")}
                              </span>
                            </div>
                            {spp.paymentMethod && (
                              <div className="flex justify-between items-center text-[11px]">
                                <span className="text-slate-400">Metode:</span>
                                <span className="font-bold text-slate-200 uppercase bg-slate-800 px-2 py-0.5 rounded-md">
                                  {spp.paymentMethod.replace("_", " ")}
                                </span>
                              </div>
                            )}
                            {spp.paymentDate && (
                              <div className="flex justify-between items-center text-[11px]">
                                <span className="text-slate-400">Tgl Bayar:</span>
                                <span className="font-bold text-emerald-400">{spp.paymentDate}</span>
                              </div>
                            )}
                            {spp.note && (
                              <div className="text-[11px] text-slate-300 pt-1 border-t border-slate-800">
                                <span className="text-slate-400 italic">Catatan: </span>
                                <span>{spp.note}</span>
                              </div>
                            )}
                          </div>

                          {/* BUKTI TRANSFER & VERIFIKASI ADMIN */}
                          <div className="flex items-center justify-between pt-1 flex-wrap gap-2">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {spp.proofUrl ? (
                                <button
                                  type="button"
                                  onClick={() => handleOpenPreview(spp.proofUrl, `Bukti Transfer SPP: ${spp.studentName} (${spp.month})`)}
                                  className="px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                                  title="Lihat Foto Bukti Transfer"
                                >
                                  <Eye className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>Bukti Transfer</span>
                                </button>
                              ) : (
                                <span className="text-[11px] text-slate-500 italic">Belum ada foto bukti</span>
                              )}

                              {spp.status === "lunas" && (
                                <button
                                  type="button"
                                  onClick={() => setKwitansiModal({ isOpen: true, spp, student: foundStudent })}
                                  className="px-2.5 py-1.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                                  title="Cetak Kwitansi Digital Resmi"
                                >
                                  <Printer className="w-3.5 h-3.5 text-purple-400" />
                                  <span>Kwitansi</span>
                                </button>
                              )}
                            </div>

                            {admin?.role !== "ORTU" && admin?.role !== "ORANG_TUA" && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {spp.status === "menunggu_konfirmasi" && (
                                  <>
                                    <button
                                      onClick={() => handleUpdateSppStatus(spp.id, "lunas")}
                                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
                                      title="Setujui Pembayaran SPP (Lunas)"
                                    >
                                      Setujui
                                    </button>
                                    <button
                                      onClick={() => handleUpdateSppStatus(spp.id, "ditolak")}
                                      className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
                                      title="Tolak Bukti Pembayaran"
                                    >
                                      Tolak
                                    </button>
                                  </>
                                )}
                                {/* TOMBOL WA DI SEBELAH EDIT PADA LOG TRANSAKSI */}
                                <button
                                  type="button"
                                  onClick={() => handleSendWaReminder(foundStudent, spp)}
                                  className="p-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 rounded-xl transition cursor-pointer"
                                  title="Kirim WA Pengingat Pembayaran"
                                >
                                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                                </button>
                                <button
                                  onClick={() => setEditingSpp(spp)}
                                  className="p-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-xl cursor-pointer"
                                  title="Edit Detail Pembayaran"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteSpp(spp.id)}
                                  className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl cursor-pointer"
                                  title="Hapus Data SPP"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    </div>
                    <PaginationControls
                      currentPage={sppRecordsPage}
                      totalItems={filteredSppRecords.length}
                      itemsPerPage={sppRecordsItemsPerPage}
                      onPageChange={setSppRecordsPage}
                      itemLabel="transaksi SPP"
                    />
                  </div>
                );
              })()}

              {isParent && mySppList.length === 0 && (
                <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-10 text-center space-y-3 w-full">
                  <div className="w-14 h-14 rounded-2xl bg-slate-800/80 text-amber-400 mx-auto flex items-center justify-center text-2xl">
                    💳
                  </div>
                  <h3 className="font-extrabold text-white text-base">Belum Ada Tagihan / Riwayat SPP Ananda</h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                    Catatan tagihan bulanan SPP ananda akan muncul di sini. Anda juga dapat melakukan pembayaran dan mengunggah bukti transfer melalui tombol di atas.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB: BIAYA TAMBAHAN (TERPISAH DARI SPP) */}
          {activeTab === "additional-fees" && (
            <div className="space-y-6 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-black text-white tracking-tight">Biaya Tambahan (Terpisah dari SPP)</h2>
                    <span className="bg-emerald-500/20 text-emerald-300 text-xs font-extrabold px-3 py-1 rounded-full border border-emerald-500/30">
                      Kelompok Biaya Khusus
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Kelola tagihan biaya kegiatan, edukasi, wisuda, dan tes tahap siswa yang terpisah dari tagihan bulanan SPP.
                  </p>
                </div>

                {admin?.role !== "ORTU" && admin?.role !== "ORANG_TUA" && (
                  <button
                    onClick={() =>
                      setEditingAdditionalFee({
                        studentId: studentsList[0]?.id || "",
                        studentName: studentsList[0]?.name || "",
                        nisn: studentsList[0]?.nisn || "",
                        className: studentsList[0]?.className || "TK A",
                        feeComponentId: defaultAdditionalFeeComponent?.id || "",
                        feeName: defaultAdditionalFeeComponent?.name || "",
                        amount: defaultAdditionalFeeComponent?.amount || 0,
                        status: "belum_lunas",
                        dueDate: "30 Agustus 2026",
                        isBatchForClass: false,
                      })
                    }
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Buat Tagihan Biaya Tambahan</span>
                  </button>
                )}
              </div>

              {/* MASTER KOMPONEN BIAYA: tersimpan per sekolah dan dapat diubah tanpa migrasi baru. */}
              <div className="bg-slate-900/80 border border-slate-800/90 rounded-3xl p-5 space-y-4 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-black text-white text-sm">Master Komponen Biaya</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Harga PPDB dan biaya tambahan dibaca langsung dari database. Menonaktifkan item tidak mengubah histori tagihan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingFeeComponent({
                        name: "",
                        code: "",
                        category: "ADDITIONAL",
                        description: "",
                        amount: 0,
                        isRequired: false,
                        isActive: true,
                        orderIndex: feeComponentsList.length * 10 + 10,
                      })
                    }
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Komponen
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {["PPDB", "ADDITIONAL"].map((category) => (
                    <div key={category} className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-2">
                      <p className="text-[10px] font-black tracking-wider text-emerald-400 uppercase">
                        {category === "PPDB" ? "Paket PPDB" : "Biaya Tambahan"}
                      </p>
                      {feeComponentsList
                        .filter((component) => component.category === category)
                        .map((component) => (
                          <button
                            type="button"
                            key={component.id}
                            onClick={() => setEditingFeeComponent({ ...component })}
                            className="w-full flex items-center justify-between gap-3 p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-left"
                          >
                            <div className="min-w-0">
                              <p className={`text-xs font-bold truncate ${component.isActive ? "text-white" : "text-slate-500 line-through"}`}>
                                {component.name}
                              </p>
                              <p className="text-[10px] text-slate-500 truncate">
                                {component.school?.name || "Sekolah"} • {component.code}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[11px] font-black text-emerald-400">
                                Rp {Number(component.amount).toLocaleString("id-ID")}
                              </span>
                              <Edit className="w-3.5 h-3.5 text-slate-500" />
                            </div>
                          </button>
                        ))}
                    </div>
                  ))}
                </div>

                {editingFeeComponent && (
                  <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                    <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-2xl w-full space-y-5 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                      <form
                        onSubmit={handleSaveFeeComponent}
                        className="space-y-4"
                      >
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                          <h4 className="text-sm font-black text-white">
                            {editingFeeComponent.id ? "Edit Komponen Biaya" : "Komponen Biaya Baru"}
                          </h4>
                          <button
                            type="button"
                            onClick={() => setEditingFeeComponent(null)}
                            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <input
                        required
                        value={editingFeeComponent.name || ""}
                        onChange={(e) => setEditingFeeComponent({ ...editingFeeComponent, name: e.target.value })}
                        placeholder="Nama komponen"
                        className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white"
                      />
                      <input
                        required
                        value={editingFeeComponent.code || ""}
                        onChange={(e) => setEditingFeeComponent({ ...editingFeeComponent, code: e.target.value })}
                        placeholder="Kode unik"
                        className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white"
                      />
                      <select
                        value={editingFeeComponent.category || "ADDITIONAL"}
                        onChange={(e) => setEditingFeeComponent({ ...editingFeeComponent, category: e.target.value })}
                        className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white"
                      >
                        <option value="PPDB">Paket PPDB</option>
                        <option value="ADDITIONAL">Biaya Tambahan</option>
                      </select>
                      <input
                        type="number"
                        min="0"
                        required
                        value={editingFeeComponent.amount ?? 0}
                        onChange={(e) => setEditingFeeComponent({ ...editingFeeComponent, amount: Number(e.target.value) })}
                        placeholder="Nominal"
                        className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-3 items-center">
                      <input
                        value={editingFeeComponent.description || ""}
                        onChange={(e) => setEditingFeeComponent({ ...editingFeeComponent, description: e.target.value })}
                        placeholder="Deskripsi komponen"
                        className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white"
                      />
                      <label className="flex items-center gap-2 text-xs text-slate-300">
                        <input
                          type="checkbox"
                          checked={editingFeeComponent.isRequired === true}
                          onChange={(e) => setEditingFeeComponent({ ...editingFeeComponent, isRequired: e.target.checked })}
                        />
                        Wajib
                      </label>
                      <label className="flex items-center gap-2 text-xs text-slate-300">
                        <input
                          type="checkbox"
                          checked={editingFeeComponent.isActive !== false}
                          onChange={(e) => setEditingFeeComponent({ ...editingFeeComponent, isActive: e.target.checked })}
                        />
                        Aktif
                      </label>
                    </div>
                    <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => setEditingFeeComponent(null)}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/30 cursor-pointer"
                      >
                        {saving ? "Menyimpan..." : "Simpan Master Komponen"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
              </div>

              {/* QUICK SHORTCUT CARDS UNTUK 5 PAKET BIAYA TAMBAHAN */}
              <div className="bg-slate-900/80 border border-slate-800/90 rounded-3xl p-5 space-y-3 shadow-xl">
                <span className="text-[11px] font-black uppercase text-emerald-400 tracking-wider block">
                  ⚡ Pintasan Cepat Paket Biaya Tambahan (Klik untuk Buat Tagihan):
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {additionalFeeComponents.map((pkg) => (
                    <button
                      key={pkg.id}
                      onClick={() =>
                        setEditingAdditionalFee({
                          studentId: studentsList[0]?.id || "",
                          studentName: studentsList[0]?.name || "",
                          nisn: studentsList[0]?.nisn || "",
                          className: studentsList[0]?.className || "TK A",
                          feeComponentId: pkg.id,
                          feeName: pkg.name,
                          amount: pkg.amount,
                          status: "belum_lunas",
                          dueDate: "30 Agustus 2026",
                          isBatchForClass: false,
                        })
                      }
                      className="p-3 bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/50 rounded-2xl text-left transition-all text-xs group shadow-xs cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-base mb-1">
                        <span>💳</span>
                        <Plus className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400" />
                      </div>
                      <div className="font-bold text-white group-hover:text-emerald-300 transition-colors line-clamp-1">
                        {pkg.name}
                      </div>
                      <div className="text-[11px] font-extrabold text-emerald-400 mt-0.5">
                        Rp {pkg.amount.toLocaleString("id-ID")}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* FORM CREATE / EDIT ADDITIONAL FEE MODAL */}
              {editingAdditionalFee && (
                <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-2xl w-full space-y-5 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                    <form
                      onSubmit={handleSaveAdditionalFee}
                      className="space-y-5"
                    >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="font-bold text-white text-base">
                      {editingAdditionalFee.id ? "Edit Tagihan Biaya Tambahan" : "Buat Tagihan Biaya Tambahan Baru"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingAdditionalFee(null)}
                      className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-xl"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Batch Choice */}
                  {!editingAdditionalFee.id && (
                    <div className="p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-2xl flex items-center gap-3 text-xs text-emerald-300 font-semibold">
                      <input
                        type="checkbox"
                        id="batchCheck"
                        checked={editingAdditionalFee.isBatchForClass || false}
                        onChange={(e) =>
                          setEditingAdditionalFee({ ...editingAdditionalFee, isBatchForClass: e.target.checked })
                        }
                        className="w-4 h-4 text-emerald-600 rounded border-slate-700"
                      />
                      <label htmlFor="batchCheck" className="cursor-pointer">
                        Buat tagihan sekaligus untuk <strong>Seluruh Siswa dalam 1 Kelas</strong> (Batch Class)
                      </label>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {!editingAdditionalFee.isBatchForClass ? (
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Pilih Murid / Siswa</label>
                        <SearchableSelect
                          options={studentsList.map((s) => ({
                            value: s.id,
                            label: s.name,
                            sublabel: `NISN: ${s.nisn} • ${s.className}`,
                          }))}
                          value={
                            editingAdditionalFee.studentId ||
                            studentsList.find((s) => s.name === editingAdditionalFee.studentName)?.id ||
                            ""
                          }
                          onChange={(selectedId) => {
                            const found = studentsList.find((s) => s.id === selectedId);
                            if (found) {
                              setEditingAdditionalFee({
                                ...editingAdditionalFee,
                                studentId: found.id,
                                studentName: found.name,
                                nisn: found.nisn,
                                className: found.className,
                              });
                            }
                          }}
                          placeholder="Pilih nama siswa..."
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Pilih Kelas Sasaran</label>
                        <SearchableSelect
                          options={classesList.map((c) => ({
                            value: c.name,
                            label: c.name,
                            sublabel: `Tingkat: ${c.gradeLevel}`,
                          }))}
                          value={editingAdditionalFee.className || "TK A"}
                          onChange={(val) => setEditingAdditionalFee({ ...editingAdditionalFee, className: val })}
                          placeholder="Pilih kelas..."
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Jenis / Nama Biaya</label>
                      <SearchableSelect
                        options={additionalFeeComponents.map((component) => ({
                          value: component.id,
                          label: `${component.name} (Rp${Number(component.amount).toLocaleString("id-ID")})`,
                        }))}
                        value={
                          editingAdditionalFee.feeComponentId ||
                          additionalFeeComponents.find(
                            (component) => component.name === editingAdditionalFee.feeName
                          )?.id ||
                          ""
                        }
                        onChange={(val) => {
                          const component = additionalFeeComponents.find(
                            (item) => item.id === val
                          );
                          if (!component) return;
                          setEditingAdditionalFee({
                            ...editingAdditionalFee,
                            feeComponentId: component.id,
                            feeName: component.name,
                            amount: component.amount,
                          });
                        }}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Nominal (Rp)</label>
                      <input
                        type="number"
                        required
                        value={editingAdditionalFee.amount}
                        onChange={(e) =>
                          setEditingAdditionalFee({ ...editingAdditionalFee, amount: Number(e.target.value) })
                        }
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Status Tagihan</label>
                      <SearchableSelect
                        options={[
                          { value: "belum_lunas", label: "Belum Lunas" },
                          { value: "lunas", label: "Lunas (Sudah Dibayar)" },
                          { value: "menunggu_konfirmasi", label: "Menunggu Konfirmasi" },
                        ]}
                        value={editingAdditionalFee.status || "belum_lunas"}
                        onChange={(val) => setEditingAdditionalFee({ ...editingAdditionalFee, status: val })}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Tenggat Waktu / Catatan</label>
                      <input
                        type="text"
                        value={editingAdditionalFee.dueDate || ""}
                        onChange={(e) => setEditingAdditionalFee({ ...editingAdditionalFee, dueDate: e.target.value })}
                        placeholder="Contoh: 30 Agustus 2026"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setEditingAdditionalFee(null)}
                      className="px-5 py-2.5 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/30"
                    >
                      {saving ? "Memproses..." : "Simpan Tagihan Biaya Tambahan"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

              {/* SEARCH & CATEGORY FILTER BAR */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 p-4 rounded-3xl border border-slate-800 shadow-lg w-full">
                <div className="relative flex-1 w-full">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={additionalFeeSearch}
                    onChange={(e) => setAdditionalFeeSearch(e.target.value)}
                    placeholder="🔍 Cari nama siswa, NISN, atau jenis biaya tambahan..."
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <SearchableSelect
                    options={[
                      { value: "ALL", label: "Semua Kategori Biaya" },
                      ...additionalFeeComponents.map((component) => ({
                        value: component.name,
                        label: component.name,
                      })),
                    ]}
                    value={additionalFeeCategoryFilter}
                    onChange={(val) => setAdditionalFeeCategoryFilter(val)}
                  />

                  <SearchableSelect
                    options={[
                      { value: "ALL", label: "Semua Status" },
                      { value: "lunas", label: "Lunas" },
                      { value: "belum_lunas", label: "Belum Lunas" },
                      { value: "menunggu_konfirmasi", label: "Menunggu Konfirmasi" },
                    ]}
                    value={additionalFeeStatusFilter}
                    onChange={(val) => setAdditionalFeeStatusFilter(val)}
                  />
                </div>
              </div>

              {/* ADDITIONAL FEES CARDS GRID */}
              {(() => {
                const filteredAdditionalFees = additionalFeesList.filter((fee) => {
                  const matchStatus =
                    additionalFeeStatusFilter === "ALL" || fee.status === additionalFeeStatusFilter;
                  const matchCat =
                    additionalFeeCategoryFilter === "ALL" ||
                    fee.feeName?.toLowerCase().includes(additionalFeeCategoryFilter.toLowerCase());
                  const q = additionalFeeSearch.toLowerCase();
                  const matchSearch =
                    !q ||
                    fee.studentName?.toLowerCase().includes(q) ||
                    fee.feeName?.toLowerCase().includes(q) ||
                    fee.nisn?.toLowerCase().includes(q) ||
                    fee.className?.toLowerCase().includes(q);

                  return matchStatus && matchCat && matchSearch;
                });

                const paginatedAdditionalFees = filteredAdditionalFees.slice(
                  (additionalFeesPage - 1) * additionalFeesItemsPerPage,
                  additionalFeesPage * additionalFeesItemsPerPage
                );

                return (
                  <div className="space-y-4 w-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full">
                      {paginatedAdditionalFees.map((fee) => (
                    <div
                      key={fee.id}
                      className={`bg-slate-900/90 border rounded-3xl p-4 sm:p-5 space-y-3.5 transition-all shadow-xl min-w-0 overflow-hidden ${
                        fee.status === "lunas"
                          ? "border-slate-800 hover:border-emerald-500/40"
                          : fee.status === "menunggu_konfirmasi"
                          ? "border-amber-500/50 bg-amber-950/20"
                          : "border-red-500/30"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                            {fee.feeName}
                          </span>
                          <h4 className="font-extrabold text-white text-base mt-1.5">{fee.studentName}</h4>
                          <p className="text-xs text-slate-400">
                            NISN: <span className="font-mono text-emerald-300 font-bold">{fee.nisn || "-"}</span> • Kelas: {fee.className || "-"}
                          </p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-center shrink-0 ${
                            fee.status === "lunas"
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              : fee.status === "menunggu_konfirmasi"
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse"
                              : "bg-red-500/20 text-red-300 border border-red-500/30"
                          }`}
                        >
                          {fee.status === "lunas" ? "✓ Lunas" : fee.status === "menunggu_konfirmasi" ? "Menunggu Konfirmasi" : "Belum Lunas"}
                        </span>
                      </div>

                      <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800/80 space-y-1.5 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">Nominal Biaya:</span>
                          <span className="font-extrabold text-emerald-400 text-sm">
                            Rp {Number(fee.amount).toLocaleString("id-ID")}
                          </span>
                        </div>
                        {fee.dueDate && (
                          <div className="flex justify-between items-center text-[11px]">
                            <span className="text-slate-400">Tenggat Waktu:</span>
                            <span className="font-bold text-slate-300">{fee.dueDate}</span>
                          </div>
                        )}
                        {fee.paymentDate && (
                          <div className="flex justify-between items-center text-[11px]">
                            <span className="text-slate-400">Tgl Bayar:</span>
                            <span className="font-bold text-emerald-400">{fee.paymentDate}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                        {fee.proofUrl ? (
                          <button
                            type="button"
                            onClick={() => handleOpenPreview(fee.proofUrl, `Bukti Bayar ${fee.feeName}: ${fee.studentName}`)}
                            className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>Lihat Bukti</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-500 italic">Belum ada bukti</span>
                        )}

                        <div className="flex flex-wrap items-center gap-1.5">
                          {fee.status !== "lunas" && (
                            <button
                              onClick={() => handleUpdateAdditionalFeeStatus(fee.id, "lunas")}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
                            >
                              Set Lunas
                            </button>
                          )}
                          <button
                            onClick={() => setEditingAdditionalFee(fee)}
                            className="p-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-xl cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteAdditionalFee(fee.id)}
                            className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                    </div>
                    <PaginationControls
                      currentPage={additionalFeesPage}
                      totalItems={filteredAdditionalFees.length}
                      itemsPerPage={additionalFeesItemsPerPage}
                      onPageChange={setAdditionalFeesPage}
                      itemLabel="tagihan biaya"
                    />
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB: METODE PEMBAYARAN (QRIS & DAFTAR REKENING BANK) */}
          {activeTab === "payment-settings" && (
            <div className="space-y-8 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                    <QrCode className="w-7 h-7 text-cyan-400" />
                    <span>Pengaturan Metode Pembayaran</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Kelola Gambar Barcode QRIS & Daftar Nomor Rekening Bank Cabang Sekolah.
                  </p>
                </div>
                <button
                  onClick={() =>
                    setEditingBankAccount({
                      schoolId: selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id,
                      bankName: "Bank Mandiri",
                      accountNumber: "",
                      accountHolder: "Smart Kids / YAPCHI Foundation",
                      isActive: true,
                    })
                  }
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah No. Rekening Bank</span>
                </button>
              </div>

              {/* SECTION 1: QRIS IMAGE UPLOAD CARD */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl w-full">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold border border-cyan-500/30">
                      📱
                    </div>
                    <div>
                      <h3 className="font-extrabold text-white text-base">Gambar Barcode QRIS Pembayaran</h3>
                      <p className="text-xs text-slate-400">Gambar barcode QRIS ini akan tampil otomatis di formulir PPDB dan portal bayar wali murid.</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleToggleQrisActive}
                      disabled={savingQrisToggle}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-md ${
                        siteProfile?.isQrisActive !== false
                          ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                          : "bg-slate-800 hover:bg-slate-700 text-slate-300"
                      }`}
                    >
                      <span className={`w-2.5 h-2.5 rounded-full ${siteProfile?.isQrisActive !== false ? "bg-white animate-pulse" : "bg-slate-500"}`} />
                      <span>{siteProfile?.isQrisActive !== false ? "QRIS Aktif (ON)" : "QRIS Nonaktif (OFF)"}</span>
                    </button>
                  </div>
                </div>

                {/* Status Penayangan QRIS Badge Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-xs">Status Penayangan QRIS Pembayaran:</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wide uppercase ${
                        siteProfile?.isQrisActive !== false
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          : "bg-red-500/20 text-red-400 border border-red-500/30"
                      }`}>
                        {siteProfile?.isQrisActive !== false ? "AKTIF (Tampil di PPDB & Portal)" : "NONAKTIF (Disembunyikan)"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Ketika toggle ON: QRIS otomatis tampil di form pendaftaran PPDB dan pilihan bayar SPP. Ketika toggle OFF: metode QRIS disembunyikan.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-4 flex flex-col items-center text-center space-y-3">
                    <div className="relative w-48 h-48 bg-white rounded-2xl p-3 border-2 border-emerald-500 shadow-xl overflow-hidden group">
                      <img
                        src={siteProfile.qrisImageUrl || "/images/qris_default.png"}
                        alt="QRIS Barcode"
                        className="w-full h-full object-contain p-1"
                        onError={(e: any) => {
                          e.currentTarget.src = "/images/qris_default.png";
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenPreview(siteProfile.qrisImageUrl || "/images/qris_default.png", "QRIS Barcode Pembayaran")}
                      className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Perbesar Gambar QRIS</span>
                    </button>
                  </div>

                  <div className="md:col-span-8 space-y-4 bg-slate-950 p-6 rounded-2xl border border-slate-800">
                    <h4 className="font-bold text-white text-sm">Unggah Gambar Barcode QRIS Baru</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Format file yang didukung: PNG, JPG, WEBP. Pastikan barcode terlihat jelas agar mudah di-scan menggunakan aplikasi m-Banking atau E-Wallet.
                    </p>

                    <label className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer transition shadow-lg shadow-emerald-600/20">
                      <Upload className="w-4 h-4" />
                      <span>{uploadingQris ? "Mengunggah QRIS..." : "Pilih File Gambar QRIS"}</span>
                      <input
                        type="file"
                        accept={IMAGE_UPLOAD_ACCEPT}
                        className="hidden"
                        disabled={uploadingQris}
                        onChange={handleUploadQrisImage}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* SECTION 2: DAFTAR REKENING BANK */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-white text-lg flex items-center gap-2">
                    <Building className="w-5 h-5 text-emerald-400" />
                    <span>Daftar Nomor Rekening Bank</span>
                  </h3>
                  <span className="text-xs text-slate-400">
                    Total: <strong className="text-white">{bankAccountsList.length}</strong> Rekening
                  </span>
                </div>

                {editingBankAccount && (
                  <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                    <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-xl w-full space-y-5 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                      <form
                        onSubmit={handleSaveBankAccount}
                        className="space-y-5"
                      >
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <h4 className="font-bold text-white text-base">
                        {editingBankAccount.id ? "Edit Rekening Bank" : "Tambah Rekening Bank Baru"}
                      </h4>
                      <button
                        type="button"
                        onClick={() => setEditingBankAccount(null)}
                        className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-xl"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Nama Bank</label>
                        <SearchableSelect
                          options={[
                            { value: "Bank BCA", label: "🏦 Bank BCA" },
                            { value: "Bank Mandiri", label: "🏦 Bank Mandiri" },
                            { value: "Bank BRI", label: "🏦 Bank BRI" },
                            { value: "Bank BNI", label: "🏦 Bank BNI" },
                            { value: "Bank BSI", label: "🏦 Bank BSI (Syariah)" },
                            { value: "Bank CIMB Niaga", label: "🏦 Bank CIMB Niaga" },
                            { value: "DANA", label: "📱 DANA (E-Wallet)" },
                            { value: "GoPay", label: "📱 GoPay (E-Wallet)" },
                            { value: "OVO", label: "📱 OVO (E-Wallet)" },
                            { value: "ShopeePay", label: "📱 ShopeePay (E-Wallet)" },
                          ]}
                          value={editingBankAccount.bankName}
                          onChange={(val) => setEditingBankAccount({ ...editingBankAccount, bankName: val })}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Nomor Rekening</label>
                        <input
                          type="text"
                          required
                          value={editingBankAccount.accountNumber}
                          onChange={(e) => setEditingBankAccount({ ...editingBankAccount, accountNumber: e.target.value })}
                          placeholder="131 00 1234567 8"
                          className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-emerald-300 font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Atas Nama (A.N.)</label>
                        <input
                          type="text"
                          required
                          value={editingBankAccount.accountHolder}
                          onChange={(e) => setEditingBankAccount({ ...editingBankAccount, accountHolder: e.target.value })}
                          placeholder="Smart Kids / YAPCHI Foundation"
                          className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-bold"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-800">
                      <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingBankAccount.isActive}
                          onChange={(e) => setEditingBankAccount({ ...editingBankAccount, isActive: e.target.checked })}
                          className="w-4 h-4 text-emerald-600 rounded border-slate-700"
                        />
                        <span>Aktifkan Rekening Ini untuk Pembayaran PPDB & SPP</span>
                      </label>

                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => setEditingBankAccount(null)}
                          className="px-5 py-2.5 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          disabled={saving}
                          className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/30"
                        >
                          {saving ? "Memproses..." : "Simpan Rekening Bank"}
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            )}

                {/* BANK ACCOUNTS GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 w-full">
                  {bankAccountsList.map((acc) => (
                    <div
                      key={acc.id}
                      className={`bg-slate-900/90 border rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl transition-all min-w-0 overflow-hidden ${
                        acc.isActive ? "border-slate-800 hover:border-emerald-500/40" : "border-slate-800/40 opacity-60"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                        <span className="font-extrabold text-white text-base break-words">{acc.bankName}</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            acc.isActive
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              : "bg-slate-800 text-slate-500"
                          }`}
                        >
                          {acc.isActive ? "Aktif" : "Non-Aktif"}
                        </span>
                      </div>

                      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          No. Rekening
                        </span>
                        <span className="font-mono font-extrabold text-emerald-400 text-base sm:text-lg tracking-wider block break-all">
                          {acc.accountNumber}
                        </span>
                        <span className="text-xs text-slate-300 block font-medium break-words">
                          a.n. {acc.accountHolder}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                        <button
                          onClick={() => handleToggleBankAccountStatus(acc.id, acc.isActive)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                            acc.isActive
                              ? "bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30"
                              : "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          }`}
                        >
                          {acc.isActive ? "Non-Aktifkan" : "Aktifkan"}
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setEditingBankAccount(acc)}
                            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteBankAccount(acc.id)}
                            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: PENGUMUMAN */}
          {activeTab === "announcements" && (
            <div className="space-y-6 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight">Pengumuman Sekolah</h2>
                  <p className="text-xs text-slate-400">
                    {isParent
                      ? "Informasi dan pengumuman resmi terbaru dari sekolah."
                      : "Terbitkan pengumuman resmi ke aplikasi mobile guru dan wali murid."}
                  </p>
                </div>
                {!isParent && (
                  <button
                    onClick={() =>
                      setEditingAnnouncement({
                        title: "",
                        content: "",
                        targetRole: "Semua",
                        sender: admin?.name || "Pengelola Sekolah",
                        schoolId: selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id,
                      })
                    }
                    className="bg-purple-600 hover:bg-purple-500 text-white px-5 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-purple-600/30"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Buat Pengumuman</span>
                  </button>
                )}
              </div>

              {/* MODAL TERBITKAN PENGUMUMAN */}
              {editingAnnouncement && (
                <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-purple-500/40 rounded-3xl p-6 sm:p-8 max-w-2xl w-full space-y-4 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                    <form onSubmit={handleSaveAnnouncement} className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold border border-purple-500/30">
                            📢
                          </div>
                          <div>
                            <h3 className="font-bold text-white text-base">Terbitkan Pengumuman Baru</h3>
                            <p className="text-xs text-slate-400">Kirim pengumuman ke guru dan orang tua</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingAnnouncement(null)}
                          className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Judul Pengumuman</label>
                      <input type="text" required value={editingAnnouncement.title} onChange={(e) => setEditingAnnouncement({ ...editingAnnouncement, title: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Target Penerima</label>
                      <SearchableSelect
                        options={[
                          { value: "Semua", label: "Semua (Guru & Ortu)" },
                          { value: "Guru", label: "Khusus Guru" },
                          { value: "Siswa", label: "Khusus Ortu/Siswa" },
                        ]}
                        value={editingAnnouncement.targetRole}
                        onChange={(val) => setEditingAnnouncement({ ...editingAnnouncement, targetRole: val })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Isi Pengumuman</label>
                    <textarea rows={3} required value={editingAnnouncement.content} onChange={(e) => setEditingAnnouncement({ ...editingAnnouncement, content: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" />
                  </div>
                  <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
                    <button type="button" onClick={() => setEditingAnnouncement(null)} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer">Batal</button>
                    <button type="submit" disabled={saving} className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-purple-600/30 cursor-pointer">Terbitkan</button>
                  </div>
                </form>
                  </div>
                </div>
              )}

              {(() => {
                const targetAnnouncements = isParent ? myAnnouncementsList : announcementsList;
                const paginatedAnnouncements = targetAnnouncements.slice(
                  (announcementsPage - 1) * announcementsItemsPerPage,
                  announcementsPage * announcementsItemsPerPage
                );

                return (
                  <div className="space-y-4 w-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                      {paginatedAnnouncements.map((ann) => (
                        <div key={ann.id} className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 space-y-3 flex flex-col justify-between min-w-0 overflow-hidden">
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[10px] uppercase font-bold text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-full border border-purple-500/20">{ann.targetRole}</span>
                              <span className="text-xs text-slate-500">{ann.date}</span>
                            </div>
                            <h4 className="font-extrabold text-white text-base">{ann.title}</h4>
                            <p className="text-xs text-slate-300 leading-relaxed">{ann.content}</p>
                          </div>
                          <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs text-slate-500">
                            <span>Pengirim: {ann.sender}</span>
                            {!isParent && (
                              <button onClick={() => handleDeleteAnnouncement(ann.id)} className="p-1.5 bg-red-500/10 text-red-400 rounded-xl"><Trash2 className="w-3.5 h-3.5" /></button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    <PaginationControls
                      currentPage={announcementsPage}
                      totalItems={targetAnnouncements.length}
                      itemsPerPage={announcementsItemsPerPage}
                      onPageChange={setAnnouncementsPage}
                      itemLabel="pengumuman"
                    />
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB: IZIN & CUTI GURU */}
          {activeTab === "leave-requests" && (
            <div className="space-y-6 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-black text-white tracking-tight">Pengajuan Izin & Cuti Guru</h2>
                    {leaveRequestsList.filter((l) => l.status === "pending" || l.status === "PENDING").length > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold border border-rose-500/30 animate-pulse">
                        {leaveRequestsList.filter((l) => l.status === "pending" || l.status === "PENDING").length} Menunggu Persetujuan
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    {admin?.role === "GURU"
                      ? "Kelola dan pantau status pengajuan izin atau cuti mengajar Anda."
                      : "Verifikasi, periksa lampiran, dan beri persetujuan atas pengajuan izin/cuti guru."}
                  </p>
                </div>

                <button
                  onClick={() =>
                    setEditingLeaveRequest({
                      teacherName: admin?.role === "GURU" ? (admin?.name || "Guru") : (teachersList[0]?.name || "Guru Smart Kids"),
                      type: "Izin Sakit",
                      startDate: new Date().toISOString().split("T")[0],
                      endDate: new Date().toISOString().split("T")[0],
                      reason: "",
                      attachment: "",
                      schoolId: admin?.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id),
                    })
                  }
                  className="bg-rose-600 hover:bg-rose-500 text-white px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-rose-600/30 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ajukan Izin / Cuti Baru</span>
                </button>
              </div>

              {/* MODAL PENGAJUAN IZIN & CUTI GURU */}
              {editingLeaveRequest && (
                <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-rose-500/40 rounded-3xl p-6 sm:p-8 max-w-3xl w-full space-y-6 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                    <form onSubmit={handleSaveLeaveRequest} className="space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold border border-rose-500/30">
                        📑
                      </div>
                      <div>
                        <h3 className="font-extrabold text-white text-base">Form Permohonan Izin & Cuti Mengajar</h3>
                        <p className="text-xs text-slate-400">Isi rincian izin dan unggah surat keterangan dokter/lampiran pendukung jika ada.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingLeaveRequest(null)}
                      className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Nama Guru / Pengajar</label>
                      {admin?.role === "GURU" ? (
                        <input
                          type="text"
                          readOnly
                          value={editingLeaveRequest.teacherName}
                          className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white opacity-80"
                        />
                      ) : (
                        <SearchableSelect
                          options={teachersList.map((t) => ({
                            value: t.name,
                            label: t.name,
                            sublabel: t.role || "Guru Pengajar",
                          }))}
                          value={editingLeaveRequest.teacherName}
                          onChange={(val) => setEditingLeaveRequest({ ...editingLeaveRequest, teacherName: val })}
                          placeholder="Pilih nama guru..."
                        />
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Jenis Izin / Cuti</label>
                      <SearchableSelect
                        options={[
                          { value: "Izin Sakit", label: "🏥 Izin Sakit (Surat Dokter)" },
                          { value: "Cuti Tahunan", label: "🏖️ Cuti Tahunan" },
                          { value: "Izin Acara Keluarga", label: "🏠 Izin Kepentingan Keluarga" },
                          { value: "Cuti Melahirkan", label: "👶 Cuti Melahirkan / Bersalin" },
                          { value: "Izin Duka Cita", label: "🕊️ Izin Duka Cita" },
                          { value: "Izin Mendesak", label: "⚠️ Izin Keperluan Mendesak" },
                        ]}
                        value={editingLeaveRequest.type}
                        onChange={(val) => setEditingLeaveRequest({ ...editingLeaveRequest, type: val })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Tanggal Mulai</label>
                      <input
                        type="date"
                        required
                        value={editingLeaveRequest.startDate}
                        onChange={(e) => setEditingLeaveRequest({ ...editingLeaveRequest, startDate: e.target.value })}
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Tanggal Selesai</label>
                      <input
                        type="date"
                        required
                        value={editingLeaveRequest.endDate}
                        onChange={(e) => setEditingLeaveRequest({ ...editingLeaveRequest, endDate: e.target.value })}
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Alasan Permohonan Izin / Cuti</label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Jelaskan alasan pengajuan izin atau keterlibatan tugas luar mengajar..."
                      value={editingLeaveRequest.reason}
                      onChange={(e) => setEditingLeaveRequest({ ...editingLeaveRequest, reason: e.target.value })}
                      className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                    />
                  </div>

                  {/* FIELD UPLOAD LAMPIRAN SURAT DOKTER / BERKAS */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-400">
                      Upload Lampiran Berkas / Surat Dokter <span className="text-rose-400 font-normal">(Foto Surat Keterangan / Dokumen PDF)</span>
                    </label>
                    
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      <label className="flex-1 w-full flex items-center justify-center gap-2 p-4 bg-slate-950 hover:bg-slate-800 border-2 border-dashed border-slate-700 hover:border-rose-500 rounded-2xl cursor-pointer transition">
                        <Upload className="w-5 h-5 text-rose-400" />
                        <span className="text-xs text-slate-300 font-medium">
                          {leaveUploading
                            ? "Mengunggah berkas..."
                            : editingLeaveRequest.attachment
                            ? "Ganti Berkas Lampiran"
                            : "Pilih / Ambil Foto Surat Keterangan"}
                        </span>
                        <input
                          type="file"
                          accept={DOCUMENT_UPLOAD_ACCEPT}
                          onChange={handleUploadLeaveAttachment}
                          className="hidden"
                        />
                      </label>

                      {editingLeaveRequest.attachment && (
                        <div className="flex items-center gap-3 bg-slate-950 p-2.5 rounded-2xl border border-rose-500/30 shrink-0">
                          <div className="w-12 h-12 relative rounded-xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center text-rose-400 font-bold text-xs">
                            📷
                          </div>
                          <div className="text-xs">
                            <span className="text-rose-400 font-bold block">✓ Lampiran Terunggah</span>
                            <button
                              type="button"
                              onClick={() => handleOpenPreview(editingLeaveRequest.attachment, "Pratinjau Surat Lampiran Izin")}
                              className="text-[11px] text-slate-400 hover:text-white underline cursor-pointer"
                            >
                              Lihat Berkas Full
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setEditingLeaveRequest(null)}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={saving || leaveUploading}
                      className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-rose-600/30 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                      <span>{saving ? "Kirimkan..." : "Kirim Pengajuan Izin"}</span>
                    </button>
                  </div>
                </form>
                  </div>
                </div>
              )}

              {/* FILTER STATUS TAB FOR LEAVE REQUESTS */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                <button
                  onClick={() => setLeaveStatusFilter("ALL")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                    leaveStatusFilter === "ALL"
                      ? "bg-rose-600 text-white shadow-md shadow-rose-600/30"
                      : "bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800"
                  }`}
                >
                  Semua Pengajuan ({leaveRequestsList.length})
                </button>
                <button
                  onClick={() => setLeaveStatusFilter("pending")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 cursor-pointer ${
                    leaveStatusFilter === "pending"
                      ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30"
                      : "bg-slate-900 text-amber-400 hover:bg-slate-800 border border-slate-800"
                  }`}
                >
                  <span>⏳ Menunggu Persetujuan</span>
                  {leaveRequestsList.filter((l) => l.status === "pending" || l.status === "PENDING").length > 0 && (
                    <span className="bg-rose-600 text-white text-[10px] px-2 py-0.5 rounded-full font-black">
                      {leaveRequestsList.filter((l) => l.status === "pending" || l.status === "PENDING").length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setLeaveStatusFilter("disetujui")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                    leaveStatusFilter === "disetujui"
                      ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                      : "bg-slate-900 text-emerald-400 hover:bg-slate-800 border border-slate-800"
                  }`}
                >
                  ✓ Disetujui ({leaveRequestsList.filter((l) => l.status === "disetujui" || l.status === "APPROVED").length})
                </button>
                <button
                  onClick={() => setLeaveStatusFilter("ditolak")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                    leaveStatusFilter === "ditolak"
                      ? "bg-red-600 text-white shadow-md shadow-red-600/30"
                      : "bg-slate-900 text-red-400 hover:bg-slate-800 border border-slate-800"
                  }`}
                >
                  ✕ Ditolak ({leaveRequestsList.filter((l) => l.status === "ditolak" || l.status === "REJECTED").length})
                </button>
              </div>

              {/* LEAVE REQUESTS GRID DISPLAY */}
              {(() => {
                const filteredLeaveRequests = leaveRequestsList.filter((leave) => {
                  if (leaveStatusFilter !== "ALL") {
                    if (leaveStatusFilter === "pending" && leave.status !== "pending" && leave.status !== "PENDING") return false;
                    if (leaveStatusFilter === "disetujui" && leave.status !== "disetujui" && leave.status !== "APPROVED") return false;
                    if (leaveStatusFilter === "ditolak" && leave.status !== "ditolak" && leave.status !== "REJECTED") return false;
                  }
                  if (admin?.role === "GURU") {
                    const teacherName = (leave.teacherName || "").toLowerCase();
                    const myName = (admin?.name || "").toLowerCase();
                    return teacherName.includes(myName) || myName.includes(teacherName);
                  }
                  return true;
                });

                const paginatedLeaveRequests = filteredLeaveRequests.slice(
                  (leaveRequestsPage - 1) * leaveRequestsItemsPerPage,
                  leaveRequestsPage * leaveRequestsItemsPerPage
                );

                return (
                  <div className="space-y-4 w-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                      {paginatedLeaveRequests.map((leave) => (
                        <div
                          key={leave.id}
                          className={`bg-slate-900/90 border rounded-3xl p-4 sm:p-5 space-y-3.5 transition-all shadow-xl min-w-0 overflow-hidden ${
                            leave.status === "pending" || leave.status === "PENDING"
                              ? "border-amber-500/50 bg-amber-950/20"
                              : leave.status === "disetujui" || leave.status === "APPROVED"
                              ? "border-slate-800 hover:border-emerald-500/40"
                              : "border-red-500/30"
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2.5">
                            <div className="min-w-0 flex-1">
                              <span className="text-[10px] font-black uppercase text-rose-400 bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/20">
                                {leave.type || "Izin Mengajar"}
                              </span>
                              <h4 className="font-extrabold text-white text-base mt-1.5">{leave.teacherName}</h4>
                              <p className="text-xs text-slate-400">
                                Periode: <span className="font-mono text-emerald-300 font-bold">{leave.startDate}</span> s/d <span className="font-mono text-emerald-300 font-bold">{leave.endDate}</span>
                              </p>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 ${
                                leave.status === "disetujui" || leave.status === "APPROVED"
                                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                  : leave.status === "pending" || leave.status === "PENDING"
                                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse"
                                  : "bg-red-500/20 text-red-300 border border-red-500/30"
                              }`}
                            >
                              {leave.status === "pending" || leave.status === "PENDING" ? "Menunggu Approval" : leave.status}
                            </span>
                          </div>

                          <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800/80 space-y-1 text-xs">
                            <span className="text-slate-400 font-bold block text-[11px] uppercase tracking-wider">Alasan Pengajuan:</span>
                            <p className="text-slate-200 italic leading-relaxed">&quot;{leave.reason}&quot;</p>
                          </div>

                          {/* LAMPIRAN BERKAS SURAT & AKSI PERSUTUJUAN ADMIN */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                            {leave.attachment ? (
                              <button
                                type="button"
                                onClick={() => handleOpenPreview(leave.attachment, `Lampiran Surat Izin: ${leave.teacherName}`)}
                                className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                              >
                                <Eye className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                                <span>Lihat Surat Dokter / Lampiran</span>
                              </button>
                            ) : (
                              <span className="text-[11px] text-slate-500 italic">Tanpa lampiran berkas</span>
                            )}

                            {admin?.role !== "GURU" && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {(leave.status === "pending" || leave.status === "PENDING") && (
                                  <>
                                    <button
                                      onClick={() => handleUpdateLeaveStatus(leave.id, "disetujui")}
                                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1 cursor-pointer"
                                      title="Setujui Izin Guru"
                                    >
                                      <CheckCircle className="w-3.5 h-3.5" />
                                      <span>Setujui</span>
                                    </button>
                                    <button
                                      onClick={() => handleUpdateLeaveStatus(leave.id, "ditolak")}
                                      className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1 cursor-pointer"
                                      title="Tolak Pengajuan Izin"
                                    >
                                      <XCircle className="w-3.5 h-3.5" />
                                      <span>Tolak</span>
                                    </button>
                                  </>
                                )}
                                <button
                                  onClick={() => handleDeleteLeaveRequest(leave.id)}
                                  className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-xl cursor-pointer"
                                  title="Hapus Record Izin"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    <PaginationControls
                      currentPage={leaveRequestsPage}
                      totalItems={filteredLeaveRequests.length}
                      itemsPerPage={leaveRequestsItemsPerPage}
                      onPageChange={setLeaveRequestsPage}
                      itemLabel="pengajuan izin"
                    />
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB: JADWAL KBM */}
          {activeTab === "schedules" && (
            <div className="space-y-6 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight">Jadwal Kegiatan Belajar (KBM)</h2>
                  <p className="text-xs text-slate-400">
                    {isParent
                      ? "Jadwal dan alokasi kegiatan belajar harian ananda."
                      : "Atur alokasi waktu dan materi pelajaran harian."}
                  </p>
                </div>
                {!isParent && (
                  <button
                    onClick={() =>
                      setEditingSchedule({
                        date: new Date().toISOString().split("T")[0],
                        timeRange: "08.00 - 09.30",
                        className: "Kelas TK A",
                        room: "Ruang Melati",
                        subject: "",
                        activities: "",
                        isCompleted: false,
                        schoolId: selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id,
                      })
                    }
                    className="bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-cyan-600/30"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Jadwal</span>
                  </button>
                )}
              </div>

              {/* MODAL EDIT / TAMBAH JADWAL */}
              {editingSchedule && (
                <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-cyan-500/40 rounded-3xl p-6 sm:p-8 max-w-3xl w-full space-y-4 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                    <form onSubmit={handleSaveSchedule} className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold border border-cyan-500/30">
                            📅
                          </div>
                          <div>
                            <h3 className="font-bold text-white text-base">
                              {editingSchedule.id ? "Edit Jadwal Pelajaran" : "Tambah Jadwal Pelajaran Baru"}
                            </h3>
                            <p className="text-xs text-slate-400">Atur tanggal, jam, kelas, dan materi KBM</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingSchedule(null)}
                          className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Pilih Sekolah</label>
                      <SearchableSelect
                        options={schoolsList.map((sch) => ({
                          value: sch.id,
                          label: sch.name,
                        }))}
                        value={editingSchedule.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id || "")}
                        onChange={(selectedSchId) => {
                          setEditingSchedule({
                            ...editingSchedule,
                            schoolId: selectedSchId,
                            classId: "",
                            className: "",
                          });
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Pilih Master Kelas</label>
                      <SearchableSelect
                        options={classesList
                          .filter((c) => !editingSchedule.schoolId || editingSchedule.schoolId === "ALL" || c.schoolId === editingSchedule.schoolId)
                          .map((c) => ({
                            value: c.id,
                            label: c.name,
                            sublabel: `Wali: ${c.homeroomTeacherName || "-"}`,
                          }))}
                        value={editingSchedule.classId || classesList.find((c) => c.name === editingSchedule.className)?.id || ""}
                        onChange={(selectedClassId) => {
                          const foundClass = classesList.find((c) => c.id === selectedClassId);
                          if (foundClass) {
                            setEditingSchedule({
                              ...editingSchedule,
                              classId: foundClass.id,
                              className: foundClass.name,
                            });
                          }
                        }}
                        placeholder="Pilih Kelas..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Tanggal KBM</label>
                      <input type="date" required value={editingSchedule.date || new Date().toISOString().split("T")[0]} onChange={(e) => setEditingSchedule({ ...editingSchedule, date: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-bold" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Waktu (Jam)</label>
                      <input type="text" required value={editingSchedule.timeRange} onChange={(e) => setEditingSchedule({ ...editingSchedule, timeRange: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-bold" placeholder="08.00 - 09.30" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Ruangan / Tempat</label>
                      <input type="text" required value={editingSchedule.room} onChange={(e) => setEditingSchedule({ ...editingSchedule, room: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-bold" placeholder="Ruang Kelas Melati" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Materi / Mata Pelajaran</label>
                      <input type="text" required value={editingSchedule.subject} onChange={(e) => setEditingSchedule({ ...editingSchedule, subject: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-bold" placeholder="Contoh: Mengenal Abjad & Bernyanyi" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Aktivitas Belajar</label>
                      <input type="text" required value={editingSchedule.activities} onChange={(e) => setEditingSchedule({ ...editingSchedule, activities: e.target.value })} className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-bold" placeholder="Contoh: Bernyanyi, menebalkan huruf vokal" />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
                    <button type="button" onClick={() => setEditingSchedule(null)} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer">Batal</button>
                    <button type="submit" disabled={saving} className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-cyan-600/30 cursor-pointer">Simpan Jadwal</button>
                  </div>
                </form>
                  </div>
                </div>
              )}

              {(() => {
                const paginatedSchedules = schedulesList.slice(
                  (schedulesPage - 1) * schedulesItemsPerPage,
                  schedulesPage * schedulesItemsPerPage
                );

                return (
                  <div className="space-y-4 w-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full">
                      {paginatedSchedules.map((sch) => (
                        <div key={sch.id} className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 space-y-3 flex flex-col justify-between hover:border-cyan-500/40 transition min-w-0 overflow-hidden">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                              <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
                                <Calendar className="w-3.5 h-3.5 text-cyan-300" />
                                <span>{sch.date || "2026-07-27"}</span>
                                <span>•</span>
                                <span>{sch.timeRange}</span>
                              </div>
                              <span className="text-xs text-slate-400 font-medium">{sch.className} • {sch.room}</span>
                            </div>
                            <h4 className="font-bold text-white text-base mt-1">{sch.subject}</h4>
                            <p className="text-xs text-slate-400 leading-relaxed">{sch.activities}</p>
                          </div>
                          {!isParent && (
                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                              <button onClick={() => setEditingSchedule(sch)} className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl cursor-pointer" title="Edit Jadwal KBM"><Edit className="w-3.5 h-3.5" /></button>
                              <button onClick={() => handleDeleteSchedule(sch.id)} className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl cursor-pointer" title="Hapus Jadwal"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    <PaginationControls
                      currentPage={schedulesPage}
                      totalItems={schedulesList.length}
                      itemsPerPage={schedulesItemsPerPage}
                      onPageChange={setSchedulesPage}
                      itemLabel="jadwal KBM"
                    />
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB 5: GALLERY */}
          {activeTab === "gallery" && (
            <div className="space-y-6 w-full">
              <div className="border-b border-slate-800/80 pb-4">
                <h2 className="text-2xl font-black text-white tracking-tight">
                  Kelola Galeri Foto
                </h2>
                <p className="text-xs text-slate-400">
                  Unggah gambar dokumentasi kegiatan sekolah. File disimpan per tanggal di uploads/gallery/.
                </p>
              </div>

              <form
                onSubmit={handleAddGallery}
                className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl w-full"
              >
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                      Judul Foto
                    </label>
                    <input
                      type="text"
                      placeholder="Kegiatan Belajar"
                      value={newGalleryTitle}
                      onChange={(e) => setNewGalleryTitle(e.target.value)}
                      className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                      Urutan (No. Urut)
                    </label>
                    <input
                      type="number"
                      min={1}
                      placeholder={String(galleryList.length + 1)}
                      value={newGalleryOrder || (galleryList.length + 1)}
                      onChange={(e) => setNewGalleryOrder(Math.max(1, Number(e.target.value)))}
                      className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                      Pilih Gambar (JPG, PNG, WEBP - maks 10 MB)
                    </label>
                    <label className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-3 py-3 text-xs font-bold transition ${uploadingGallery ? "cursor-wait border-amber-500/50 bg-amber-500/10 text-amber-300" : "cursor-pointer border-slate-700 bg-slate-950 text-slate-300 hover:border-emerald-500"}`}>
                      <RefreshCw className={`h-4 w-4 ${uploadingGallery ? "animate-spin text-amber-400" : "hidden"}`} />
                      {!uploadingGallery && <Upload className="h-4 w-4 text-emerald-400" />}
                      <span>{uploadingGallery ? "Mengunggah dan mengoptimalkan..." : newGalleryImage ? "Ganti gambar" : "Pilih gambar"}</span>
                      <input
                        type="file"
                        accept={IMAGE_UPLOAD_ACCEPT}
                        disabled={uploadingGallery}
                        onChange={async (e) => {
                          const input = e.currentTarget;
                          const file = input.files?.[0];
                          if (!file) return;

                          setUploadingGallery(true);
                          try {
                            const url = await uploadFile(file, "gallery");
                            setNewGalleryImage(url);
                            showMessage("Gambar JPG/PNG/WEBP berhasil diunggah dan siap disimpan.", "success");
                          } catch (err: any) {
                            showMessage(err.message || "Gagal mengunggah gambar", "error");
                          } finally {
                            setUploadingGallery(false);
                            input.value = "";
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                    {newGalleryImage && !uploadingGallery && (
                      <p className="mt-1.5 text-[11px] font-bold text-emerald-400">✓ Gambar siap ditambahkan ke galeri</p>
                    )}
                  </div>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      disabled={saving || uploadingGallery || !newGalleryImage}
                      className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{saving ? "Menyimpan..." : uploadingGallery ? "Menunggu unggahan..." : "Tambahkan Ke Galeri"}</span>
                    </button>
                  </div>
                </div>
              </form>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 w-full">
                {[...galleryList]
                  .sort((a, b) => (Number(a.orderIndex) || 0) - (Number(b.orderIndex) || 0))
                  .map((item) => (
                  <div
                    key={item.id}
                    className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden group relative shadow-xl flex flex-col justify-between"
                  >
                    <div
                      className="relative h-40 w-full bg-slate-950 cursor-pointer group/img"
                      onClick={() => handleOpenPreview(item.imageUrl, `Galeri Foto: ${item.title}`)}
                      title="Klik untuk memperbesar gambar"
                    >
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        className="object-cover group-hover/img:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                        <Eye className="w-6 h-6 text-white drop-shadow-md" />
                      </div>
                    </div>
                    <div className="p-3 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-300 font-bold truncate">
                          {item.title}
                        </span>
                        <button
                          onClick={() => handleDeleteGallery(item.id)}
                          className="p-1 text-red-400 hover:bg-red-500/20 rounded-lg cursor-pointer"
                          title="Hapus foto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[10px]">
                        <span className="font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                          #{item.orderIndex || 0}
                        </span>
                        <div className="flex items-center bg-slate-950/80 rounded border border-slate-800 p-0.5">
                          <button
                            type="button"
                            onClick={() => handleSwapOrder("gallery", item, "up")}
                            className="p-0.5 text-slate-400 hover:text-emerald-400 rounded transition cursor-pointer"
                            title="Geser Urutan Naik (▲)"
                          >
                            <ChevronUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSwapOrder("gallery", item, "down")}
                            className="p-0.5 text-slate-400 hover:text-emerald-400 rounded transition cursor-pointer"
                            title="Geser Urutan Turun (▼)"
                          >
                            <ChevronDown className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: TESTIMONIALS */}
          {activeTab === "testimonials" && (
            <div className="space-y-6 w-full">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight">
                    Kelola Testimoni Orang Tua
                  </h2>
                  <p className="text-xs text-slate-400">
                    Ulasan & testimoni orang tua murid per cabang sekolah.
                  </p>
                </div>
                <button
                  onClick={() => {
                    const targetSch = selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id;
                    const schoolTestis = testimonialsList.filter((t) => !targetSch || t.schoolId === targetSch);
                    const maxOrder = schoolTestis.reduce((max, t) => Math.max(max, Number(t.orderIndex) || 0), 0);
                    setEditingTestimonial({
                      parentName: "",
                      role: "Orang Tua Siswa",
                      initials: "",
                      content: "",
                      rating: 5,
                      bgColor: "emerald",
                      orderIndex: maxOrder + 1,
                      schoolId: targetSch,
                    });
                  }}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Testimoni</span>
                </button>
              </div>

              {/* MODAL EDIT / TAMBAH TESTIMONI */}
              {editingTestimonial && (
                <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                  <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-3xl w-full space-y-4 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                    <form onSubmit={handleSaveTestimonial} className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold border border-emerald-500/30">
                            💬
                          </div>
                          <div>
                            <h3 className="font-bold text-white text-base">
                              {editingTestimonial.id ? "Edit Testimoni" : "Tambah Testimoni Baru"}
                            </h3>
                            <p className="text-xs text-slate-400">Atur ulasan orang tua, nama, cabang, dan rating</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingTestimonial(null)}
                          className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Pilih Cabang Sekolah
                      </label>
                      <select
                        value={editingTestimonial.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id || "")}
                        onChange={(e) =>
                          setEditingTestimonial({ ...editingTestimonial, schoolId: e.target.value })
                        }
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                      >
                        {schoolsList.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Nama Orang Tua
                      </label>
                      <input
                        type="text"
                        required
                        value={editingTestimonial.parentName || ""}
                        onChange={(e) => {
                          const name = e.target.value;
                          const autoInitials = name.trim().length >= 2
                            ? name.trim().substring(0, 2).toUpperCase()
                            : editingTestimonial.initials;
                          setEditingTestimonial({
                            ...editingTestimonial,
                            parentName: name,
                            initials: editingTestimonial.id ? editingTestimonial.initials : autoInitials,
                          });
                        }}
                        placeholder="Contoh: Ibu Sarah / Bpk. Rudi"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Peran / Status
                      </label>
                      <input
                        type="text"
                        value={editingTestimonial.role || "Orang Tua Siswa"}
                        onChange={(e) =>
                          setEditingTestimonial({ ...editingTestimonial, role: e.target.value })
                        }
                        placeholder="Contoh: Orang Tua Ananda Kenzie (TK B)"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Inisial (2-3 Karakter)
                      </label>
                      <input
                        type="text"
                        maxLength={3}
                        value={editingTestimonial.initials || ""}
                        onChange={(e) =>
                          setEditingTestimonial({ ...editingTestimonial, initials: e.target.value.toUpperCase() })
                        }
                        placeholder="Contoh: SR"
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Rating (1 - 5)
                      </label>
                      <select
                        value={editingTestimonial.rating || 5}
                        onChange={(e) =>
                          setEditingTestimonial({ ...editingTestimonial, rating: Number(e.target.value) })
                        }
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                      >
                        <option value={5}>⭐⭐⭐⭐⭐ (5 Bintang)</option>
                        <option value={4}>⭐⭐⭐⭐ (4 Bintang)</option>
                        <option value={3}>⭐⭐⭐ (3 Bintang)</option>
                        <option value={2}>⭐⭐ (2 Bintang)</option>
                        <option value={1}>⭐ (1 Bintang)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Warna Tema Card
                      </label>
                      <select
                        value={editingTestimonial.bgColor || "emerald"}
                        onChange={(e) =>
                          setEditingTestimonial({ ...editingTestimonial, bgColor: e.target.value })
                        }
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                      >
                        <option value="emerald">Hijau (Emerald)</option>
                        <option value="blue">Biru (Sky/Blue)</option>
                        <option value="amber">Kuning (Amber)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        Urutan Tampil (No. Urut)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={editingTestimonial.orderIndex ?? 1}
                        onChange={(e) =>
                          setEditingTestimonial({ ...editingTestimonial, orderIndex: Math.max(1, Number(e.target.value)) })
                        }
                        className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 font-mono font-bold"
                      />
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        * Otomatis digeser jika sama agar tidak kembar.
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">
                      Isi Testimoni
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={editingTestimonial.content || ""}
                      onChange={(e) =>
                        setEditingTestimonial({ ...editingTestimonial, content: e.target.value })
                      }
                      placeholder="Tuliskan testimoni atau ulasan kesan pesan orang tua di sini..."
                      className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setEditingTestimonial(null)}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/30 cursor-pointer"
                    >
                      {saving ? "Menyimpan..." : "Simpan Testimoni"}
                    </button>
                  </div>
                </form>
                  </div>
                </div>
              )}

              {testimonialsList.length === 0 ? (
                <div className="text-center py-16 bg-slate-900/40 rounded-3xl border border-slate-800/80 p-8 space-y-4 flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-white text-base">Belum Ada Testimoni</h3>
                    <p className="text-slate-400 text-xs max-w-sm">
                      Belum ada ulasan testimoni orang tua murid untuk cabang sekolah ini. Silakan tambahkan testimoni baru.
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setEditingTestimonial({
                        parentName: "",
                        role: "Orang Tua Siswa",
                        initials: "",
                        content: "",
                        rating: 5,
                        bgColor: "emerald",
                        orderIndex: 1,
                        schoolId: selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id,
                      })
                    }
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition hover:scale-105"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Testimoni Pertama</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5 w-full">
                  {[...testimonialsList]
                    .sort((a, b) => (Number(a.orderIndex) || 0) - (Number(b.orderIndex) || 0))
                    .map((testi) => (
                    <div
                      key={testi.id}
                      className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4 flex flex-col justify-between shadow-xl relative group hover:border-slate-700 transition min-w-0 overflow-hidden"
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                                testi.bgColor === "blue"
                                  ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                  : testi.bgColor === "amber"
                                  ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                                  : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              }`}
                            >
                              {testi.initials || "OT"}
                            </div>
                            <div>
                              <h4 className="font-extrabold text-white text-sm leading-tight">{testi.parentName}</h4>
                              <p className="text-[11px] text-slate-400">{testi.role || "Orang Tua Siswa"}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                              Urutan: #{testi.orderIndex ?? 0}
                            </span>
                            <div className="flex items-center bg-slate-950/80 rounded-lg border border-slate-800 p-0.5">
                              <button
                                type="button"
                                onClick={() => handleSwapOrder("testimonials", testi, "up")}
                                className="p-1 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded transition cursor-pointer"
                                title="Geser Urutan Naik (▲)"
                              >
                                <ChevronUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSwapOrder("testimonials", testi, "down")}
                                className="p-1 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded transition cursor-pointer"
                                title="Geser Urutan Turun (▼)"
                              >
                                <ChevronDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs pt-1">
                          <div className="flex items-center text-amber-400 text-xs">
                            {"★".repeat(Math.max(1, Math.min(5, testi.rating || 5)))}
                            <span className="text-[10px] text-slate-500 ml-1">({testi.rating || 5}/5)</span>
                          </div>
                          {testi.school?.name && (
                            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                              {testi.school?.name}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-300 italic leading-relaxed bg-slate-950/50 p-3 rounded-2xl border border-slate-800/50">
                          &quot;{testi.content}&quot;
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80">
                        <span className="text-[10px] text-slate-400 font-mono">Posisi: #{testi.orderIndex ?? 0}</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setEditingTestimonial(testi)}
                            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition"
                            title="Edit Testimoni"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteTestimonial(testi.id)}
                            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl transition"
                            title="Hapus Testimoni"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 7: SITE PROFILE SETTINGS FULL WIDTH */}
          {activeTab === "profile" && (
            <div className="space-y-6 w-full">
              <div className="border-b border-slate-800/80 pb-4">
                <h2 className="text-2xl font-black text-white tracking-tight">
                  Pengaturan Website Cabang Sekolah
                </h2>
                <p className="text-xs text-slate-400">
                  Ubah teks Hero, gambar maskot (`profile/`), kontak, dan CTA untuk cabang:{" "}
                  <span className="font-bold text-emerald-400">
                    {schoolsList.find((s) => s.id === (siteProfile.schoolId || selectedSchoolId))?.name || "Pilih Cabang"}
                  </span>
                </p>
              </div>

              <form
                onSubmit={handleSaveProfile}
                className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl w-full"
              >
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                      Pilih Cabang Sekolah
                    </label>
                    <SearchableSelect
                      options={schoolsList.map((s) => ({
                        value: s.id,
                        label: s.name,
                        sublabel: `Slug: ${s.code}`,
                      }))}
                      value={siteProfile.schoolId || (selectedSchoolId !== "ALL" ? selectedSchoolId : schoolsList[0]?.id)}
                      onChange={(val) => setSiteProfile({ ...siteProfile, schoolId: val })}
                      placeholder="Pilih cabang sekolah..."
                      searchPlaceholder="Cari sekolah..."
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                        Hero Headline (Judul Utama)
                      </label>
                      <input
                        type="text"
                        value={siteProfile.heroTitle || ""}
                        onChange={(e) =>
                          setSiteProfile({ ...siteProfile, heroTitle: e.target.value })
                        }
                        className="w-full p-4 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white font-bold focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                        Badge Text Pengumuman
                      </label>
                      <input
                        type="text"
                        value={siteProfile.heroBadge || ""}
                        onChange={(e) =>
                          setSiteProfile({ ...siteProfile, heroBadge: e.target.value })
                        }
                        className="w-full p-4 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                      Deskripsi Hero (Sub-headline)
                    </label>
                    <textarea
                      rows={3}
                      value={siteProfile.heroSubtitle || ""}
                      onChange={(e) =>
                        setSiteProfile({ ...siteProfile, heroSubtitle: e.target.value })
                      }
                      className="w-full p-4 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                        Telepon / WA Kontak
                      </label>
                      <input
                        type="text"
                        value={siteProfile.phone || ""}
                        onChange={(e) =>
                          setSiteProfile({ ...siteProfile, phone: e.target.value })
                        }
                        className="w-full p-4 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                        Instagram
                      </label>
                      <input
                        type="text"
                        value={siteProfile.instagram || ""}
                        onChange={(e) =>
                          setSiteProfile({ ...siteProfile, instagram: e.target.value })
                        }
                        className="w-full p-4 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">
                        Facebook
                      </label>
                      <input
                        type="text"
                        value={siteProfile.facebook || ""}
                        onChange={(e) =>
                          setSiteProfile({ ...siteProfile, facebook: e.target.value })
                        }
                        className="w-full p-4 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* ALAMAT SEKOLAH */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                      Alamat Sekolah / Cabang
                    </label>
                    <textarea
                      rows={2}
                      value={siteProfile.address || ""}
                      onChange={(e) =>
                        setSiteProfile({ ...siteProfile, address: e.target.value })
                      }
                      placeholder="Contoh: Jl. Cisaranten Kulon No. 12, Arcamanik, Bandung"
                      className="w-full p-4 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  {/* SECTION BUTUH BANTUAN & INFORMASI DUKUNGAN PPDB/PORTAL */}
                  <div className="pt-6 border-t border-slate-800/80 space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                        💬
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          Pengaturan Kontak & Kotak "Butuh Bantuan?" (PPDB & Portal)
                        </h3>
                        <p className="text-xs text-slate-400">
                          Data ini tampil secara dinamis pada bilah samping form PPDB dan portal informasi wali murid.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                          Judul Kotak Bantuan
                        </label>
                        <input
                          type="text"
                          value={siteProfile.helpTitle || ""}
                          onChange={(e) =>
                            setSiteProfile({ ...siteProfile, helpTitle: e.target.value })
                          }
                          placeholder="Butuh Bantuan?"
                          className="w-full p-4 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                          Subjudul Kotak Bantuan
                        </label>
                        <input
                          type="text"
                          value={siteProfile.helpSubtitle || ""}
                          onChange={(e) =>
                            setSiteProfile({ ...siteProfile, helpSubtitle: e.target.value })
                          }
                          placeholder="Tim kami siap membantu anda setiap hari!"
                          className="w-full p-4 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                          Jam Layanan / Operasional
                        </label>
                        <input
                          type="text"
                          value={siteProfile.helpHours || ""}
                          onChange={(e) =>
                            setSiteProfile({ ...siteProfile, helpHours: e.target.value })
                          }
                          placeholder="Senin - Sabtu | 08.00 - 17.00 WIB"
                          className="w-full p-4 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                          Catatan Penting / Pengingat Pendaftaran
                        </label>
                        <input
                          type="text"
                          value={siteProfile.importantNotice || ""}
                          onChange={(e) =>
                            setSiteProfile({ ...siteProfile, importantNotice: e.target.value })
                          }
                          placeholder="Pastikan data yang dimasukan pada form pendaftaran sudah sesuai"
                          className="w-full p-4 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* LIVE PREVIEW BOX */}
                    <div className="bg-slate-950/70 border border-emerald-500/20 rounded-2xl p-4 space-y-2">
                      <span className="text-[10px] font-black uppercase text-emerald-400 tracking-wider block">
                        Preview Tampilan Kotak Bantuan (PPDB):
                      </span>
                      <div className="bg-white text-slate-900 rounded-xl p-4 border border-emerald-100 shadow-sm space-y-2">
                        <div className="font-extrabold text-sm">{siteProfile.helpTitle || "Butuh Bantuan?"}</div>
                        <div className="text-xs text-slate-600">{siteProfile.helpSubtitle || "Tim kami siap membantu anda setiap hari!"}</div>
                        <div className="text-xs font-mono bg-emerald-50 text-emerald-800 p-2 rounded-lg border border-emerald-200">
                          📱 WhatsApp: {siteProfile.phone || "0812 3456 7890"} | 📸 IG: @{siteProfile.instagram || "smartkids"} | 🕒 {siteProfile.helpHours || "Senin - Sabtu | 08.00 - 17.00 WIB"}
                        </div>
                        <div className="text-[11px] text-amber-700 bg-amber-50 p-2 rounded-lg border border-amber-200 flex items-center gap-1.5">
                          <span>⚠️</span>
                          <span>{siteProfile.importantNotice || "Pastikan data yang dimasukan pada form pendaftaran sudah sesuai"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex justify-end border-t border-slate-800">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-8 py-3.5 bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-2xl shadow-xl shadow-emerald-600/30 flex items-center gap-2"
                  >
                    {saving ? "Menyimpan..." : "Simpan Pengaturan Cabang"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB: LES SD */}
          {activeTab === "les-sd" && (
            <div>
              {admin?.role === "ORTU" || admin?.role === "ORANG_TUA" ? (
                <LesSdParentTab
                  admin={admin}
                  schools={schoolsList}
                  bankAccounts={bankAccountsList}
                  onOpenPreview={handleOpenPreview}
                />
              ) : admin?.role === "GURU" ? (
                <LesSdTeacherTab
                  admin={admin}
                  onOpenPreview={handleOpenPreview}
                />
              ) : (
                <LesSdAdminTab
                  admin={admin}
                  schools={schoolsList}
                  teachers={teachersList}
                  onOpenPreview={handleOpenPreview}
                />
              )}
            </div>
          )}

          {/* TAB: MONITORING NILAI SISWA (PORTAL WALI MURID) */}
          {activeTab === "student-grades" && (
            <div className="space-y-6 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
                    <Award className="w-6 h-6 text-amber-400" />
                    <span>Monitoring Nilai & Capaian Belajar</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Pantau perkembangan akademik, nilai harian, dan evaluasi capaian ananda tercinta.
                  </p>
                </div>
                <span className="text-xs px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 font-bold">
                  Akademik & Nilai
                </span>
              </div>

              {parentChildren.length === 0 && isParent ? (
                <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-10 text-center space-y-3 w-full">
                  <div className="w-14 h-14 rounded-2xl bg-slate-800/80 text-amber-400 mx-auto flex items-center justify-center text-2xl">
                    🎓
                  </div>
                  <h3 className="font-extrabold text-white text-base">Data Siswa Belum Terhubung</h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                    Akun Anda belum terhubung dengan data ananda. Silakan hubungi admin sekolah atau pastikan nomor WhatsApp/username terdaftar sesuai data siswa.
                  </p>
                </div>
              ) : (
                (isParent ? parentChildren : studentsList.slice(0, 10)).map((child) => {
                  const childGrades = dailyGradesList.filter(
                    (g) => g.studentId === child.id || (g.studentName && g.studentName.toLowerCase() === child.name.toLowerCase())
                  );

                  return (
                    <div key={child.id} className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                      {/* Header Siswa */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
                        <div className="flex items-center gap-3.5">
                          <div
                            className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-300 flex items-center justify-center font-black text-base border border-amber-500/30 shrink-0"
                          >
                            {child.name.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-lg font-black text-white">{child.name}</h3>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                {child.className || "Siswa"}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400">
                              NISN: <span className="font-mono text-emerald-300 font-bold">{child.nisn || "-"}</span> • Wali Kelas: <span className="text-slate-300 font-medium">{child.classRoom?.homeroomTeacherName || child.homeroomTeacherName || "Guru Wali"}</span>
                            </p>
                          </div>
                        </div>

                        <div className="text-left sm:text-right">
                          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Status Evaluasi</span>
                          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 inline-block mt-0.5">
                            {childGrades.length > 0 ? `${childGrades.length} Catatan Penilaian` : "Nilai Awal (Default: 0)"}
                          </span>
                        </div>
                      </div>

                      {/* 4 KPI Cards Nilai */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                        <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl p-4 space-y-1">
                          <span className="text-[11px] font-bold text-slate-400 block">Rata-rata Kumulatif</span>
                          <div className="text-2xl font-black text-emerald-400 font-mono">
                            {Number(child.averageGrade ?? 0).toFixed(1)}
                          </div>
                          <span className="text-[10px] text-slate-500">Nilai gabungan seluruh aspek</span>
                        </div>

                        <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl p-4 space-y-1">
                          <span className="text-[11px] font-bold text-slate-400 block">Rata-rata Nilai Harian</span>
                          <div className="text-2xl font-black text-blue-400 font-mono">
                            {Number(child.dailyGrade ?? 0).toFixed(1)}
                          </div>
                          <span className="text-[10px] text-slate-500">Kuis & tugas harian</span>
                        </div>

                        <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl p-4 space-y-1">
                          <span className="text-[11px] font-bold text-slate-400 block">Nilai Semester / UAS</span>
                          <div className="text-2xl font-black text-purple-400 font-mono">
                            {Number(child.semesterGrade ?? 0).toFixed(1)}
                          </div>
                          <span className="text-[10px] text-slate-500">Evaluasi akhir semester</span>
                        </div>

                        <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl p-4 space-y-1">
                          <span className="text-[11px] font-bold text-slate-400 block">Tingkat Kehadiran</span>
                          <div className="text-2xl font-black text-amber-400 font-mono">
                            {child.attendanceRate ?? 0}%
                          </div>
                          <span className="text-[10px] text-slate-500">Presensi KBM di sekolah</span>
                        </div>
                      </div>

                      {/* Riwayat Catatan Nilai Harian & Evaluasi Guru */}
                      <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                            <span>Riwayat Penilaian & Evaluasi Perkembangan</span>
                          </h4>
                          <span className="text-[11px] text-slate-500">{childGrades.length} Catatan</span>
                        </div>

                        {childGrades.length === 0 ? (
                          <div className="bg-slate-950/60 border border-dashed border-slate-800/90 rounded-2xl p-6 text-center text-xs text-slate-400 space-y-1">
                            <p className="font-semibold text-slate-300">Belum ada rincian penilaian harian yang diinput oleh guru.</p>
                            <p className="text-[11px] text-slate-500">Nilai saat ini default 0 dan akan diperbarui otomatis ketika guru melakukan asesmen kelas.</p>
                          </div>
                        ) : (
                          <div className="overflow-x-auto rounded-2xl border border-slate-800 shadow-xl">
                            <table className="w-full text-left text-xs text-slate-300">
                              <thead className="bg-slate-950/90 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                                <tr>
                                  <th className="px-4 py-3 font-bold text-center w-12">No</th>
                                  <th className="px-4 py-3 font-bold">Mata Pelajaran / Materi</th>
                                  <th className="px-4 py-3 font-bold">Tanggal Penilaian</th>
                                  <th className="px-4 py-3 font-bold text-center">Nilai (0-100)</th>
                                  <th className="px-4 py-3 font-bold">Catatan Evaluasi Guru</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-800/80 bg-slate-900/40">
                                {childGrades.map((g, gIdx) => (
                                  <tr key={g.id || gIdx} className="hover:bg-slate-800/50 transition">
                                    <td className="px-4 py-3 text-center font-mono text-slate-400">{gIdx + 1}</td>
                                    <td className="px-4 py-3 font-bold text-white">{g.subject}</td>
                                    <td className="px-4 py-3 text-slate-300">{g.date || "-"}</td>
                                    <td className="px-4 py-3 text-center font-mono font-bold text-amber-400 text-sm">
                                      {g.score}
                                    </td>
                                    <td className="px-4 py-3 text-slate-300 italic">
                                      {g.notes || <span className="text-slate-600 not-italic">-</span>}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </main>
      </div>

      {/* Credential Details Modal */}
      {selectedCredentialModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-emerald-500/30 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-base">Akun Portal Orang Tua</h3>
                  <p className="text-xs text-slate-400">Siswa: {selectedCredentialModal.studentName}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCredentialModal(null)}
                className="text-slate-400 hover:text-white text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-bold">Username:</span>
                <span className="text-sm text-emerald-400 font-mono font-bold">{selectedCredentialModal.username}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-bold">Password:</span>
                <span className="text-sm text-emerald-400 font-mono font-bold">{selectedCredentialModal.password}</span>
              </div>
              {selectedCredentialModal.parentEmail && (
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                  <span className="text-[11px] text-slate-500">Email Ortu:</span>
                  <span className="text-[11px] text-slate-300 font-semibold">{selectedCredentialModal.parentEmail}</span>
                </div>
              )}
              {selectedCredentialModal.parentPhone && (
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">No WA Ortu:</span>
                  <span className="text-[11px] text-slate-300 font-semibold">{selectedCredentialModal.parentPhone}</span>
                </div>
              )}
            </div>

            {selectedCredentialModal.emailSent && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>Email pemberitahuan akun telah dikirim ke {selectedCredentialModal.parentEmail}</span>
              </div>
            )}

            {(selectedCredentialModal as any).qrDataUrl && (
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-center space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Kode QR Presensi Murid
                </span>
                <div className="w-36 h-36 mx-auto bg-white p-2.5 rounded-2xl shadow-inner flex items-center justify-center">
                  <img
                    src={(selectedCredentialModal as any).qrDataUrl}
                    alt="QR Siswa"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">
                    {(selectedCredentialModal as any).qrCode || selectedCredentialModal.username}
                  </span>
                  <a
                    href={(selectedCredentialModal as any).qrDataUrl}
                    download={`QR_SISWA_${selectedCredentialModal.studentName.replace(/\s+/g, "_")}.png`}
                    className="p-1 bg-slate-900 text-emerald-400 hover:text-white rounded-lg border border-slate-800"
                    title="Download Gambar QR"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2.5 pt-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`Akun Portal Ortu Smart Kids:\nSiswa: ${selectedCredentialModal.studentName}\nUsername: ${selectedCredentialModal.username}\nPassword: ${selectedCredentialModal.password}\nLogin: ${window.location.origin}/login`);
                  setCredentialsCopied(true);
                  setTimeout(() => setCredentialsCopied(false), 2500);
                }}
                className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all"
              >
                <Copy className="w-4 h-4" />
                <span>{credentialsCopied ? "Berhasil Disalin!" : "Salin Akun Login"}</span>
              </button>

              {selectedCredentialModal.waUrl && (
                <a
                  href={selectedCredentialModal.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-600/30 text-center"
                >
                  <Send className="w-4 h-4" />
                  <span>Kirim via WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* QR Code Presensi Scanner Modal Overlay */}
      {qrModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700/80 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-white text-base">
                  {qrModal.type === "STUDENT" ? "Scan QR Presensi Murid" : "Scan QR Presensi Guru"}
                </h3>
              </div>
              <button
                onClick={() => setQrModal({ isOpen: false, type: "STUDENT", inputCode: "", scanning: false, result: null, error: null })}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-center">
              <div id="reader" className="w-full bg-slate-950 rounded-2xl border border-slate-800/80 overflow-hidden flex flex-col items-center justify-center p-6 space-y-3 min-h-[240px] relative">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center animate-pulse">
                  <Camera className="w-7 h-7" />
                </div>
                <p className="text-xs text-slate-300">
                  Mengaktifkan kamera scanner presensi...
                </p>
                <p className="text-[10px] text-slate-500">
                  Arahkan Kode QR kartu siswa / guru ke depan webcam Anda.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleScanQr(qrModal.inputCode, qrModal.type);
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  autoFocus
                  placeholder={qrModal.type === "STUDENT" ? "Ketik NISN atau QR Code Murid (cth: STUDENT:123)..." : "Ketik ID atau QR Code Guru (cth: TEACHER:abc)..."}
                  value={qrModal.inputCode}
                  onChange={(e) => setQrModal((prev) => ({ ...prev, inputCode: e.target.value }))}
                  className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:border-emerald-500 focus:outline-none font-medium"
                />
                <button
                  type="submit"
                  disabled={qrModal.scanning || !qrModal.inputCode}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {qrModal.scanning ? "Memproses Scan..." : "Proses Scan QR Presensi"}
                </button>
              </form>

              {/* Quick Select Buttons */}
              <div className="pt-1 text-left space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Pilih Cepat Nama (Bila Kamera Tidak Tersedia):
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1.5 bg-slate-950/80 rounded-xl border border-slate-800">
                  {qrModal.type === "STUDENT"
                    ? studentsList.slice(0, 15).map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            const code = s.qrCode || `STUDENT:${s.nisn}`;
                            setQrModal((prev) => ({ ...prev, inputCode: code }));
                            handleScanQr(code, "STUDENT");
                          }}
                          className="px-2 py-1 bg-slate-900 hover:bg-emerald-600/30 hover:border-emerald-500/40 text-slate-200 text-[10px] font-semibold rounded-lg border border-slate-800 transition cursor-pointer"
                        >
                          {s.name}
                        </button>
                      ))
                    : teachersList.slice(0, 15).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            const code = t.qrCode || `TEACHER:${t.id}`;
                            setQrModal((prev) => ({ ...prev, inputCode: code }));
                            handleScanQr(code, "TEACHER");
                          }}
                          className="px-2 py-1 bg-slate-900 hover:bg-purple-600/30 hover:border-purple-500/40 text-slate-200 text-[10px] font-semibold rounded-lg border border-slate-800 transition cursor-pointer"
                        >
                          {t.name}
                        </button>
                      ))}
                </div>
              </div>

              {qrModal.result && (
                <div className="p-4 bg-emerald-950/80 border border-emerald-500/40 rounded-2xl text-xs text-emerald-200 space-y-1 text-left">
                  <p className="font-bold flex items-center gap-1.5 text-emerald-300">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    Presensi Berhasil Dicatat!
                  </p>
                  <p>{qrModal.result.message}</p>
                </div>
              )}

              {qrModal.error && (
                <div className="p-4 bg-red-950/80 border border-red-500/40 rounded-2xl text-xs text-red-200 space-y-1 text-left">
                  <p className="font-bold flex items-center gap-1.5 text-red-300">
                    <XCircle className="w-4 h-4 text-red-400" />
                    Scan Gagal!
                  </p>
                  <p>{qrModal.error}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Input Raihan Bulanan Guru */}
      {teacherProgressModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-5 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-white text-base">Input Raihan Mengajar Bulanan Guru</h3>
              </div>
              <button
                type="button"
                onClick={() => setTeacherProgressModal((prev) => ({ ...prev, isOpen: false }))}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTeacherProgress} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Pilih Guru / Pengajar</label>
                <SearchableSelect
                  options={teachersList.map((t) => ({
                    value: t.id,
                    label: t.name,
                    sublabel: `Jabatan: ${t.role} • ${t.assignedClass || "Guru"}`,
                  }))}
                  value={teacherProgressModal.teacherId}
                  onChange={(selectedId) => {
                    const found = teachersList.find((t) => t.id === selectedId);
                    if (found) {
                      setTeacherProgressModal((prev) => ({
                        ...prev,
                        teacherId: found.id,
                        teacherName: found.name,
                      }));
                    }
                  }}
                  placeholder="Pilih nama guru..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Bulan Capaian</label>
                  <input
                    type="text"
                    required
                    value={teacherProgressModal.month}
                    onChange={(e) => setTeacherProgressModal((prev) => ({ ...prev, month: e.target.value }))}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                    placeholder="Juli 2026"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Judul Program</label>
                  <SearchableSelect
                    options={programsList.map((p) => ({
                      value: p.title,
                      label: p.title,
                    }))}
                    value={teacherProgressModal.programTitle}
                    onChange={(val) => setTeacherProgressModal((prev) => ({ ...prev, programTitle: val }))}
                    placeholder="Pilih program..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Jam Mengajar (Aktual)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={teacherProgressModal.hoursTaught}
                    onChange={(e) => setTeacherProgressModal((prev) => ({ ...prev, hoursTaught: Number(e.target.value) }))}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Target Jam</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={teacherProgressModal.targetHours}
                    onChange={(e) => setTeacherProgressModal((prev) => ({ ...prev, targetHours: Number(e.target.value) }))}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Evaluasi Siswa (Anak)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={teacherProgressModal.evaluatedStudentsCount}
                    onChange={(e) => setTeacherProgressModal((prev) => ({ ...prev, evaluatedStudentsCount: Number(e.target.value) }))}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Catatan Raihan Mengajar (Opsional)</label>
                <input
                  type="text"
                  value={teacherProgressModal.notes}
                  onChange={(e) => setTeacherProgressModal((prev) => ({ ...prev, notes: e.target.value }))}
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                  placeholder="Misal: Sangat aktif dalam menyampaikan sentra kognitif..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setTeacherProgressModal((prev) => ({ ...prev, isOpen: false }))}
                  className="px-5 py-2.5 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{saving ? "Menyimpan..." : "Simpan Raihan Mengajar"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student QR Presensi Modal Overlay */}
      {studentQrModal.isOpen && studentQrModal.student && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-blue-500/40 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-blue-400" />
                <h3 className="font-bold text-white text-base">Kartu QR Presensi Murid</h3>
              </div>
              <button
                onClick={() => setStudentQrModal({ isOpen: false, student: null, qrDataUrl: "" })}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">
                  TK SMART KIDS PRESENSI SISWA
                </span>
                <h4 className="text-lg font-black text-white">{studentQrModal.student.name}</h4>
                <p className="text-xs text-slate-400">
                  NISN: <span className="font-mono text-emerald-400 font-bold">{studentQrModal.student.nisn}</span> • {studentQrModal.student.className}
                </p>
              </div>

              <div className="w-48 h-48 mx-auto bg-white p-3 rounded-2xl shadow-xl border-2 border-blue-500 flex items-center justify-center">
                {studentQrModal.qrDataUrl ? (
                  <img
                    src={studentQrModal.qrDataUrl}
                    alt="QR Siswa"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="animate-pulse text-xs text-slate-400">Membuat QR...</div>
                )}
              </div>

              <p className="text-[11px] font-mono text-slate-400">
                Kode: <strong className="text-blue-400">{studentQrModal.student.qrCode || `STUDENT:${studentQrModal.student.nisn}`}</strong>
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              {studentQrModal.qrDataUrl && (
                <a
                  href={studentQrModal.qrDataUrl}
                  download={`KARTU_QR_${studentQrModal.student.name.replace(/\s+/g, "_")}.png`}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-600/30 text-center cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Gambar QR Kartu</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Kartu QR</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Teacher Account Credentials Modal Overlay */}
      {teacherCredentialModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-white text-base">Akun Login & QR Presensi Guru</h3>
              </div>
              <button
                onClick={() => setTeacherCredentialModal((prev) => ({ ...prev, isOpen: false }))}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {teacherCredentialModal.loading ? (
              <div className="py-8 text-center text-xs text-slate-400 animate-pulse">
                Memuat data akun login guru...
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between border-b border-slate-900 pb-2">
                    <span className="text-slate-400">Nama Guru:</span>
                    <strong className="text-white font-bold">{teacherCredentialModal.teacherName}</strong>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-2">
                    <span className="text-slate-400">Jabatan & Kelas:</span>
                    <strong className="text-emerald-300 font-bold">{teacherCredentialModal.role} ({teacherCredentialModal.assignedClass})</strong>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-2">
                    <span className="text-slate-400">Email & Telepon:</span>
                    <strong className="text-slate-300 font-mono text-[11px]">
                      {(teacherCredentialModal as any).email || "-"} • {(teacherCredentialModal as any).phone || "-"}
                    </strong>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-2">
                    <span className="text-slate-400">Username Login:</span>
                    <strong className="text-amber-300 font-mono font-black">{teacherCredentialModal.username}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Password:</span>
                    <strong className="text-emerald-400 font-mono font-black text-right">
                      {teacherCredentialModal.passwordAvailable
                        ? teacherCredentialModal.password
                        : "Tersimpan aman (bcrypt)"}
                    </strong>
                  </div>
                </div>

                {/* QR CODE PRESENSI DISPLAY */}
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-center space-y-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                    Kode QR Presensi Guru
                  </span>
                  <div className="w-36 h-36 mx-auto bg-white p-2.5 rounded-2xl shadow-inner flex items-center justify-center">
                    <img
                      src={(teacherCredentialModal as any).qrDataUrl || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(teacherCredentialModal.qrCode)}`}
                      alt="QR Presensi Guru"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  {(teacherCredentialModal as any).qrDataUrl && (
                    <div className="flex justify-center pt-1">
                      <a
                        href={(teacherCredentialModal as any).qrDataUrl}
                        download={`QR_GURU_${teacherCredentialModal.teacherName.replace(/\s+/g, "_")}.png`}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-slate-800 rounded-xl text-[10px] font-bold transition-all cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>Unduh QR Guru</span>
                      </a>
                    </div>
                  )}
                  <p className="text-[10px] font-mono text-emerald-400 font-bold">
                    {teacherCredentialModal.qrCode}
                  </p>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <button
                    onClick={handleResetTeacherPassword}
                    className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Reset & Buat Password Baru</span>
                  </button>

                  {teacherCredentialModal.passwordAvailable && (
                    <>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(
                            `Akun Portal Guru TK Smart Kids:\nNama: ${teacherCredentialModal.teacherName}\nUsername: ${teacherCredentialModal.username}\nPassword: ${teacherCredentialModal.password}\nLogin: ${window.location.origin}/login`
                          );
                          showMessage("Akun login guru berhasil disalin!", "success");
                        }}
                        className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <Copy className="w-4 h-4" />
                        <span>Salin Akun Login Guru</span>
                      </button>

                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          `Halo Ibu/Bapak ${teacherCredentialModal.teacherName},\nBerikut akun login Portal Guru Smart Kids:\n\nUsername: ${teacherCredentialModal.username}\nPassword: ${teacherCredentialModal.password}\n\nSilakan login di: ${window.location.origin}/login`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-600/30 text-center"
                      >
                        <Send className="w-4 h-4" />
                        <span>Kirim Akun via WhatsApp</span>
                      </a>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL DETAIL HISTORY PUSAT PROGRESIF FITUR SISTEM */}
      {progressiveHistoryModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-hidden">
          <div className="bg-slate-900 border border-indigo-500/30 rounded-3xl max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl relative overflow-hidden animate-fadeIn">
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between gap-4 bg-slate-950/60 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-black border border-indigo-500/30 shrink-0">
                  🚀
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-base sm:text-lg text-white truncate">
                      Detail History & Analisis Lengkap Pusat Progresif
                    </h3>
                    <span className="text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-500/30 shrink-0">
                      Realtime Analytics
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate">
                    Eksplorasi riwayat skema SPP, log presensi mengajar harian, dan capaian bulanan guru
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition cursor-pointer"
                  title="Cetak Laporan"
                >
                  <Printer className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="hidden sm:inline">Cetak</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportProgressiveCSV}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition cursor-pointer"
                  title="Ekspor Data ke CSV"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden sm:inline">Ekspor CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => setProgressiveHistoryModal((prev) => ({ ...prev, isOpen: false }))}
                  className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Subtabs Selector - Pinned directly under Header for instant touch response on mobile & desktop */}
            <div className="px-4 sm:px-6 py-2.5 border-b border-slate-800 bg-slate-950/95 overflow-x-auto scrollbar-none flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setProgressiveHistoryModal((prev) => ({ ...prev, activeSubTab: "summary" }))}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2 touch-manipulation min-h-[40px] ${
                  progressiveHistoryModal.activeSubTab === "summary"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-2 ring-indigo-400/50"
                    : "bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
                }`}
              >
                <Award className="w-4 h-4 text-indigo-300" />
                <span>Analisis Skema SPP & Rasio</span>
              </button>
              <button
                type="button"
                onClick={() => setProgressiveHistoryModal((prev) => ({ ...prev, activeSubTab: "attendance_logs" }))}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2 touch-manipulation min-h-[40px] ${
                  progressiveHistoryModal.activeSubTab === "attendance_logs"
                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 ring-2 ring-emerald-400/50"
                    : "bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
                }`}
              >
                <CheckCircle className="w-4 h-4 text-emerald-300" />
                <span>Log Presensi Mengajar Harian</span>
              </button>
              <button
                type="button"
                onClick={() => setProgressiveHistoryModal((prev) => ({ ...prev, activeSubTab: "monthly_records" }))}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2 touch-manipulation min-h-[40px] ${
                  progressiveHistoryModal.activeSubTab === "monthly_records"
                    ? "bg-amber-600 text-white shadow-lg shadow-amber-600/30 ring-2 ring-amber-400/50"
                    : "bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
                }`}
              >
                <Calendar className="w-4 h-4 text-amber-300" />
                <span>Riwayat Capaian Bulanan</span>
              </button>
            </div>

            {/* Scrollable Subtab Content Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
              {/* Filter Bar & KPI Strip (Inside scrollable body so it does not squish subtabs on mobile) */}
              <div className="p-4 sm:p-5 bg-slate-900/90 rounded-2xl border border-slate-800/80 space-y-4">
              {/* Filter Controls */}
              <div className={`grid grid-cols-1 sm:grid-cols-2 ${(admin?.role === "SUPER_ADMIN" || admin?.role === "ADMIN_PUSAT") ? "lg:grid-cols-5" : "lg:grid-cols-4"} gap-3`}>
                {(admin?.role === "SUPER_ADMIN" || admin?.role === "ADMIN_PUSAT") && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">Filter Cabang</label>
                    <SearchableSelect
                      options={[
                        { value: "ALL", label: "🏫 Semua Cabang" },
                        ...schoolsList.map((s) => ({ value: s.id, label: s.name })),
                      ]}
                      value={progressiveHistoryModal.selectedSchoolId}
                      onChange={(val) =>
                        setProgressiveHistoryModal((prev) => ({
                          ...prev,
                          selectedSchoolId: val,
                          selectedTeacherId: "ALL",
                        }))
                      }
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Filter Guru</label>
                  <SearchableSelect
                    options={[
                      { value: "ALL", label: "👥 Semua Guru Pengajar" },
                      ...teachersList
                        .filter(
                          (t) =>
                            progressiveHistoryModal.selectedSchoolId === "ALL" ||
                            t.schoolId === progressiveHistoryModal.selectedSchoolId
                        )
                        .map((t) => ({
                          value: t.id,
                          label: t.name,
                          sublabel: `${t.role} • ${schoolsList.find((s) => s.id === t.schoolId)?.name || "Cabang"}`,
                        })),
                    ]}
                    value={progressiveHistoryModal.selectedTeacherId}
                    onChange={(val) =>
                      setProgressiveHistoryModal((prev) => ({ ...prev, selectedTeacherId: val }))
                    }
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Dari Tanggal</label>
                  <input
                    type="date"
                    value={progressiveHistoryModal.startDate}
                    onChange={(e) =>
                      setProgressiveHistoryModal((prev) => ({ ...prev, startDate: e.target.value }))
                    }
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Sampai Tanggal</label>
                  <input
                    type="date"
                    value={progressiveHistoryModal.endDate}
                    onChange={(e) =>
                      setProgressiveHistoryModal((prev) => ({ ...prev, endDate: e.target.value }))
                    }
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Pencarian Cepat</label>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="Cari guru, kelas, catatan..."
                      value={progressiveHistoryModal.searchQuery}
                      onChange={(e) =>
                        setProgressiveHistoryModal((prev) => ({ ...prev, searchQuery: e.target.value }))
                      }
                      className="w-full pl-9 pr-3 p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* KPI Summary Strip */}
              {(() => {
                const targetTeachers = teachersList.filter(
                  (t) =>
                    (progressiveHistoryModal.selectedSchoolId === "ALL" || t.schoolId === progressiveHistoryModal.selectedSchoolId) &&
                    (progressiveHistoryModal.selectedTeacherId === "ALL" || t.id === progressiveHistoryModal.selectedTeacherId) &&
                    (!progressiveHistoryModal.searchQuery ||
                      t.name.toLowerCase().includes(progressiveHistoryModal.searchQuery.toLowerCase()) ||
                      (t.assignedClass && t.assignedClass.toLowerCase().includes(progressiveHistoryModal.searchQuery.toLowerCase())))
                );

                const sppAmounts = programsList.map((p) => Number(p.sppAmount || 200000)).filter((a) => a > 0);
                const minSpp = sppAmounts.length > 0 ? Math.min(...sppAmounts) : 200000;

                let totalHadirDays = 0;
                let totalHours = 0;
                let totalEstimatedProgressive = 0;
                let sumRatios = 0;

                targetTeachers.forEach((teacher) => {
                  const teacherAtts = teacherAttendanceList.filter(
                    (att) =>
                      att.teacherId === teacher.id &&
                      att.status === "hadir" &&
                      (!progressiveHistoryModal.startDate || att.date >= progressiveHistoryModal.startDate) &&
                      (!progressiveHistoryModal.endDate || att.date <= progressiveHistoryModal.endDate)
                  );
                  const tpRecord = teacherProgressList.find((tp) => tp.teacherId === teacher.id);
                  const hadirDays = teacherAtts.length > 0 ? teacherAtts.length : (tpRecord && Number(tpRecord.hoursTaught) > 0 ? Math.round(Number(tpRecord.hoursTaught) / 3) : 0);
                  const hours = tpRecord && Number(tpRecord.hoursTaught) > 0 ? Number(tpRecord.hoursTaught) : hadirDays * 3;

                  const assignedCls = classesList.find((c) => c.homeroomTeacherId === teacher.id || c.id === teacher.classId);
                  const plottedClass = assignedCls?.name || teacher.assignedClass || teacher.role;
                  const schoolProgs = programsList.filter((p) => !p.schoolId || p.schoolId === teacher.schoolId);
                  const matchedProg = schoolProgs[0] || programsList[0];
                  const teacherSpp = Number(matchedProg?.sppAmount || minSpp);
                  const ratio = Math.max(Math.round((teacherSpp / Math.max(minSpp, 1)) * 100) / 100, 1.0);

                  totalHadirDays += hadirDays;
                  totalHours += hours;
                  sumRatios += ratio;
                  totalEstimatedProgressive += Math.round(hadirDays * 50000 * ratio);
                });

                const avgRatio = targetTeachers.length > 0 ? sumRatios / targetTeachers.length : 1.0;

                return (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex flex-col justify-between">
                      <span className="text-[10px] font-bold uppercase text-slate-400">Total Hari Hadir</span>
                      <div className="flex items-baseline gap-1.5 mt-1">
                        <span className="text-lg font-black text-amber-300 font-mono">{totalHadirDays}</span>
                        <span className="text-[10px] text-slate-400">Hari</span>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex flex-col justify-between">
                      <span className="text-[10px] font-bold uppercase text-slate-400">Total Jam Mengajar</span>
                      <div className="flex items-baseline gap-1.5 mt-1">
                        <span className="text-lg font-black text-cyan-300 font-mono">{totalHours}</span>
                        <span className="text-[10px] text-slate-400">Jam KBM</span>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex flex-col justify-between">
                      <span className="text-[10px] font-bold uppercase text-slate-400">Rata-Rata Rasio SPP</span>
                      <div className="flex items-baseline gap-1.5 mt-1">
                        <span className="text-lg font-black text-purple-300 font-mono">{avgRatio.toFixed(2)}x</span>
                        <span className="text-[10px] text-slate-400">Multiplier</span>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex flex-col justify-between">
                      <span className="text-[10px] font-bold uppercase text-emerald-400">Total Estimasi Hasil</span>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-base sm:text-lg font-black text-emerald-400 font-mono">
                          Rp {totalEstimatedProgressive.toLocaleString("id-ID")}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              </div>
              {/* SUBTAB 1: SKEMA SPP & RASIO GURU */}
              {progressiveHistoryModal.activeSubTab === "summary" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>
                      Daftar perbandingan skema SPP program dan multiplier kompensasi progresif guru:
                    </span>
                    <span className="font-mono text-emerald-400">
                      Basis Standar: Rp 200.000 / bln
                    </span>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/60">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-950 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-800">
                        <tr>
                          <th className="p-3.5">Nama Guru / Pengajar</th>
                          <th className="p-3.5">Cabang</th>
                          <th className="p-3.5">Kelas & Program Belajar</th>
                          <th className="p-3.5">SPP Program</th>
                          <th className="p-3.5 text-center">Rasio SPP</th>
                          <th className="p-3.5 text-center">Kehadiran</th>
                          <th className="p-3.5 text-right">Hasil Progresif Bulanan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80">
                        {teachersList
                          .filter(
                            (t) =>
                              (progressiveHistoryModal.selectedSchoolId === "ALL" || t.schoolId === progressiveHistoryModal.selectedSchoolId) &&
                              (progressiveHistoryModal.selectedTeacherId === "ALL" || t.id === progressiveHistoryModal.selectedTeacherId) &&
                              (!progressiveHistoryModal.searchQuery ||
                                t.name.toLowerCase().includes(progressiveHistoryModal.searchQuery.toLowerCase()) ||
                                (t.assignedClass && t.assignedClass.toLowerCase().includes(progressiveHistoryModal.searchQuery.toLowerCase())))
                          )
                          .map((teacher) => {
                            const schoolName = schoolsList.find((s) => s.id === teacher.schoolId)?.name || "Smart Kids Sadjati";
                            const assignedCls = classesList.find((c) => c.homeroomTeacherId === teacher.id || c.id === teacher.classId);
                            const plottedClass = assignedCls?.name || teacher.assignedClass || teacher.role;

                            const schoolProgs = programsList.filter((p) => !p.schoolId || p.schoolId === teacher.schoolId);
                            const sppAmounts = schoolProgs.map((p) => Number(p.sppAmount || 200000)).filter((a) => a > 0);
                            const minSpp = sppAmounts.length > 0 ? Math.min(...sppAmounts) : 200000;
                            const matchedProg = schoolProgs[0] || programsList[0];
                            const teacherSpp = Number(matchedProg?.sppAmount || minSpp);
                            const sppRatio = Math.max(Math.round((teacherSpp / Math.max(minSpp, 1)) * 100) / 100, 1.0);

                            const teacherAtts = teacherAttendanceList.filter(
                              (att) => att.teacherId === teacher.id && att.status === "hadir"
                            );
                            const tpRecord = teacherProgressList.find((tp) => tp.teacherId === teacher.id);
                            const hadirDays = teacherAtts.length > 0 ? teacherAtts.length : (tpRecord && Number(tpRecord.hoursTaught) > 0 ? Math.round(Number(tpRecord.hoursTaught) / 3) : 0);
                            const hoursTaught = tpRecord && Number(tpRecord.hoursTaught) > 0 ? Number(tpRecord.hoursTaught) : hadirDays * 3;
                            const monthlyResult = Math.round(hadirDays * 50000 * sppRatio);

                            return (
                              <tr key={teacher.id} className="hover:bg-slate-900/70 transition-colors">
                                <td className="p-3.5">
                                  <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0">
                                      👩‍🏫
                                    </div>
                                    <div>
                                      <span className="font-bold text-white block">{teacher.name}</span>
                                      <span className="text-[10px] text-slate-400">{teacher.role}</span>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-3.5">
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 border border-slate-800 text-emerald-400 whitespace-nowrap">
                                    {schoolName}
                                  </span>
                                </td>
                                <td className="p-3.5">
                                  <span className="font-medium text-slate-200 block">{plottedClass}</span>
                                  <span className="text-[10px] text-slate-400">{matchedProg?.title || "Program Standar"}</span>
                                </td>
                                <td className="p-3.5 font-mono text-white font-bold">
                                  Rp {teacherSpp.toLocaleString("id-ID")}
                                </td>
                                <td className="p-3.5 text-center">
                                  <span className="font-mono font-black text-indigo-700 bg-indigo-50 border border-indigo-200 dark:text-indigo-300 dark:bg-indigo-950/80 dark:border-indigo-800/80 px-2.5 py-0.5 rounded-full text-[11px] inline-block shadow-xs">
                                    {sppRatio.toFixed(2)}x
                                  </span>
                                </td>
                                <td className="p-3.5 text-center">
                                  <span className="font-mono font-bold text-amber-300 block">{hadirDays} Hari</span>
                                  <span className="text-[10px] text-slate-400 font-mono">({hoursTaught} Jam)</span>
                                </td>
                                <td className="p-3.5 text-right font-mono font-black text-emerald-400 text-sm">
                                  Rp {monthlyResult.toLocaleString("id-ID")}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUBTAB 2: LOG PRESENSI MENGAJAR HARIAN */}
              {progressiveHistoryModal.activeSubTab === "attendance_logs" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>
                      Log presensi harian guru pengajar berdasarkan jadwal dan sesi mengajar:
                    </span>
                    <span className="font-mono text-slate-400">
                      Total Catatan: {teacherAttendanceList.length}
                    </span>
                  </div>

                  {(() => {
                    const filteredLogs = teacherAttendanceList.filter((att) => {
                      if (progressiveHistoryModal.selectedTeacherId !== "ALL" && att.teacherId !== progressiveHistoryModal.selectedTeacherId) {
                        return false;
                      }
                      const teacher = teachersList.find((t) => t.id === att.teacherId || (t.name && att.teacherName && t.name.toLowerCase() === att.teacherName.toLowerCase()));
                      if (progressiveHistoryModal.selectedSchoolId !== "ALL" && teacher && teacher.schoolId !== progressiveHistoryModal.selectedSchoolId) {
                        return false;
                      }
                      if (progressiveHistoryModal.startDate && att.date && att.date < progressiveHistoryModal.startDate) {
                        return false;
                      }
                      if (progressiveHistoryModal.endDate && att.date && att.date > progressiveHistoryModal.endDate) {
                        return false;
                      }
                      if (progressiveHistoryModal.searchQuery) {
                        const q = progressiveHistoryModal.searchQuery.toLowerCase();
                        const matchTeacher = att.teacherName?.toLowerCase().includes(q);
                        const matchNotes = att.notes?.toLowerCase().includes(q);
                        const matchStatus = att.status?.toLowerCase().includes(q);
                        if (!matchTeacher && !matchNotes && !matchStatus) return false;
                      }
                      return true;
                    });

                    if (filteredLogs.length === 0) {
                      return (
                        <div className="p-8 sm:p-12 text-center bg-slate-950/60 rounded-2xl border border-slate-800 text-slate-400 space-y-3">
                          <CheckCircle className="w-10 h-10 text-emerald-500/60 mx-auto" />
                          <p className="font-bold text-sm text-white">Belum ada log presensi yang sesuai filter</p>
                          <p className="text-xs text-slate-400 max-w-md mx-auto">
                            Log presensi harian otomatis tercatat saat guru melakukan presensi atau scan QR kehadiran. Coba ubah rentang tanggal atau tampilkan seluruh guru.
                          </p>
                          {progressiveHistoryModal.selectedTeacherId !== "ALL" && (
                            <button
                              type="button"
                              onClick={() =>
                                setProgressiveHistoryModal((prev) => ({
                                  ...prev,
                                  selectedTeacherId: "ALL",
                                  searchQuery: "",
                                }))
                              }
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer"
                            >
                              Tampilkan Log Semua Guru
                            </button>
                          )}
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-3">
                        {/* Mobile Cards View */}
                        <div className="block sm:hidden space-y-3">
                          {filteredLogs.map((log) => {
                            const tRec = teachersList.find((t) => t.id === log.teacherId || (t.name && log.teacherName && t.name.toLowerCase() === log.teacherName.toLowerCase()));
                            const sName = schoolsList.find((s) => s.id === tRec?.schoolId)?.name || "Smart Kids Sadjati";
                            return (
                              <div key={log.id} className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-xs text-slate-300">
                                    {log.date || (log.createdAt ? new Date(log.createdAt).toLocaleDateString("id-ID") : "-")}
                                  </span>
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                      log.status === "hadir"
                                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                                        : log.status === "izin"
                                        ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                                        : log.status === "sakit"
                                        ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                                        : "bg-rose-500/20 text-rose-300 border-rose-500/30"
                                    }`}
                                  >
                                    {log.status}
                                  </span>
                                </div>
                                <div className="font-bold text-white text-sm">
                                  {log.teacherName || tRec?.name || "Guru"}
                                </div>
                                <div className="text-[11px] text-slate-400 flex items-center justify-between">
                                  <span className="text-emerald-400">{sName}</span>
                                  <span className="font-mono">{log.checkInTime || "07:30"} - {log.checkOutTime || "14:00"}</span>
                                </div>
                                {log.notes && (
                                  <p className="text-xs text-slate-300 bg-slate-900/60 p-2 rounded-xl border border-slate-800/80">
                                    {log.notes}
                                  </p>
                                )}
                                {log.photoUrl && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPreviewModal({
                                        isOpen: true,
                                        src: log.photoUrl,
                                        title: `Presensi Guru: ${log.teacherName || "Guru"}`,
                                      })
                                    }
                                    className="w-full mt-1 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>Lihat Foto Presensi</span>
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Desktop Table View */}
                        <div className="hidden sm:block overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/60">
                        <table className="w-full text-left text-xs text-slate-300">
                          <thead className="bg-slate-950 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-800">
                            <tr>
                              <th className="p-3.5">Tanggal</th>
                              <th className="p-3.5">Nama Guru</th>
                              <th className="p-3.5">Cabang</th>
                              <th className="p-3.5 text-center">Status</th>
                              <th className="p-3.5 text-center">Jam Masuk - Pulang</th>
                              <th className="p-3.5">Catatan / Aktivitas KBM</th>
                              <th className="p-3.5 text-center">Bukti / Foto</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/80">
                            {filteredLogs.map((log) => {
                              const tRec = teachersList.find((t) => t.id === log.teacherId || (t.name && log.teacherName && t.name.toLowerCase() === log.teacherName.toLowerCase()));
                              const sName = schoolsList.find((s) => s.id === tRec?.schoolId)?.name || "Smart Kids Sadjati";
                              return (
                              <tr key={log.id} className="hover:bg-slate-900/70 transition-colors">
                                <td className="p-3.5 font-mono text-slate-300 whitespace-nowrap">
                                  {log.date || (log.createdAt ? new Date(log.createdAt).toLocaleDateString("id-ID") : "-")}
                                </td>
                                <td className="p-3.5 font-bold text-white whitespace-nowrap">
                                  {log.teacherName || tRec?.name || "Guru"}
                                </td>
                                <td className="p-3.5">
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 border border-slate-800 text-emerald-400 whitespace-nowrap">
                                    {sName}
                                  </span>
                                </td>
                                <td className="p-3.5 text-center">
                                  <span
                                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${
                                      log.status === "hadir"
                                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                                        : log.status === "izin"
                                        ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                                        : log.status === "sakit"
                                        ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                                        : "bg-rose-500/20 text-rose-300 border-rose-500/30"
                                    }`}
                                  >
                                    {log.status}
                                  </span>
                                </td>
                                <td className="p-3.5 text-center font-mono text-slate-300 whitespace-nowrap">
                                  {log.checkInTime || "07:30"} - {log.checkOutTime || "14:00"}
                                </td>
                                <td className="p-3.5 text-slate-400 max-w-xs truncate">
                                  {log.notes || "KBM sentra harian terlaksana dengan baik."}
                                </td>
                                <td className="p-3.5 text-center">
                                  {log.photoUrl ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPreviewModal({
                                          isOpen: true,
                                          src: log.photoUrl,
                                          title: `Presensi Guru: ${log.teacherName || "Guru"}`,
                                        })
                                      }
                                      className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                      <span>Lihat Foto</span>
                                    </button>
                                  ) : (
                                    <span className="text-[10px] text-slate-600">-</span>
                                  )}
                                </td>
                              </tr>
                            );
                            })}
                          </tbody>
                        </table>
                      </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* SUBTAB 3: RIWAYAT CAPAIAN BULANAN (TEACHER PROGRESS) */}
              {progressiveHistoryModal.activeSubTab === "monthly_records" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>
                      Rekapitulasi target jam mengajar dan evaluasi siswa bulanan:
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setProgressiveHistoryModal((prev) => ({ ...prev, isOpen: false }));
                        setTeacherProgressModal({
                          isOpen: true,
                          teacherId: teachersList[0]?.id || "",
                          teacherName: teachersList[0]?.name || "Guru",
                          month: "Juli 2026",
                          programTitle: programsList[0]?.title || "Program TK A",
                          hoursTaught: 36,
                          targetHours: 40,
                          evaluatedStudentsCount: 15,
                          notes: "",
                        });
                      }}
                      className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Input Capaian Baru</span>
                    </button>
                  </div>

                  {(() => {
                    const filteredRecords = teacherProgressList.filter((tp) => {
                      if (progressiveHistoryModal.selectedTeacherId !== "ALL" && tp.teacherId !== progressiveHistoryModal.selectedTeacherId) {
                        return false;
                      }
                      const teacher = teachersList.find((t) => t.id === tp.teacherId || (t.name && tp.teacherName && t.name.toLowerCase() === tp.teacherName.toLowerCase()));
                      if (progressiveHistoryModal.selectedSchoolId !== "ALL" && teacher && teacher.schoolId !== progressiveHistoryModal.selectedSchoolId) {
                        return false;
                      }
                      if (progressiveHistoryModal.searchQuery) {
                        const q = progressiveHistoryModal.searchQuery.toLowerCase();
                        const matchTeacher = tp.teacherName?.toLowerCase().includes(q);
                        const matchProg = tp.programTitle?.toLowerCase().includes(q);
                        const matchMonth = tp.month?.toLowerCase().includes(q);
                        if (!matchTeacher && !matchProg && !matchMonth) return false;
                      }
                      return true;
                    });

                    if (filteredRecords.length === 0) {
                      return (
                        <div className="p-12 text-center bg-slate-950/60 rounded-2xl border border-slate-800 text-slate-400 space-y-2">
                          <Calendar className="w-8 h-8 text-slate-600 mx-auto" />
                          <p className="font-bold text-sm">Belum ada riwayat capaian bulanan yang tersimpan</p>
                          <p className="text-xs text-slate-500">Klik tombol "Input Capaian Baru" di atas untuk menambahkan data</p>
                        </div>
                      );
                    }

                    return (
                      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/60">
                        <table className="w-full text-left text-xs text-slate-300">
                          <thead className="bg-slate-950 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-800">
                            <tr>
                              <th className="p-3.5">Bulan</th>
                              <th className="p-3.5">Nama Guru</th>
                              <th className="p-3.5">Cabang</th>
                              <th className="p-3.5">Program Belajar</th>
                              <th className="p-3.5 text-center">Jam Aktual / Target</th>
                              <th className="p-3.5 text-center">Evaluasi Siswa</th>
                              <th className="p-3.5">Catatan</th>
                              <th className="p-3.5 text-right">Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/80">
                            {filteredRecords.map((rec) => {
                              const tRec = teachersList.find((t) => t.id === rec.teacherId || (t.name && rec.teacherName && t.name.toLowerCase() === rec.teacherName.toLowerCase()));
                              const sName = schoolsList.find((s) => s.id === tRec?.schoolId)?.name || "Smart Kids Sadjati";
                              const pct = Math.min(Math.round((Number(rec.hoursTaught || 0) / Number(rec.targetHours || 1)) * 100), 100);
                              return (
                                <tr key={rec.id} className="hover:bg-slate-900/70 transition-colors">
                                  <td className="p-3.5 font-bold text-indigo-300 whitespace-nowrap">
                                    {rec.month}
                                  </td>
                                  <td className="p-3.5 font-bold text-white whitespace-nowrap">
                                    {rec.teacherName}
                                  </td>
                                  <td className="p-3.5">
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 border border-slate-800 text-emerald-400 whitespace-nowrap">
                                      {sName}
                                    </span>
                                  </td>
                                  <td className="p-3.5 text-slate-300">
                                    {rec.programTitle || "Program Sentra"}
                                  </td>
                                  <td className="p-3.5 text-center font-mono">
                                    <span className="text-white font-bold">{rec.hoursTaught}</span> / {rec.targetHours} Jam
                                    <div className="w-16 h-1.5 bg-slate-800 rounded-full mx-auto mt-1 overflow-hidden">
                                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                                    </div>
                                  </td>
                                  <td className="p-3.5 text-center font-mono font-bold text-emerald-400">
                                    {rec.evaluatedStudentsCount || 0} Anak
                                  </td>
                                  <td className="p-3.5 text-slate-400 max-w-xs truncate">
                                    {rec.notes || "-"}
                                  </td>
                                  <td className="p-3.5 text-right">
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        if (!confirm("Hapus catatan capaian ini?")) return;
                                        try {
                                          const res = await fetch(`/api/teacher-progress?id=${rec.id}`, { method: "DELETE" });
                                          const data = await res.json();
                                          if (res.ok && data.success) {
                                            showMessage("Catatan capaian berhasil dihapus", "success");
                                            setTeacherProgressList((prev) => prev.filter((p) => p.id !== rec.id));
                                          }
                                        } catch (err: any) {
                                          showMessage(err.message, "error");
                                        }
                                      }}
                                      className="p-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 rounded-lg text-xs transition cursor-pointer"
                                      title="Hapus Catatan"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL RIWAYAT PEMBAYARAN SPP SISWA (GAMBAR 1 DESAIN) */}
      {studentSppHistoryModal.isOpen && studentSppHistoryModal.student && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/80 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black text-base border border-emerald-500/30">
                  📋
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-base sm:text-lg flex items-center gap-2">
                    <span>Riwayat Pembayaran SPP</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {studentSppHistoryModal.student.className || "TK"}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Siswa: <strong className="text-white">{studentSppHistoryModal.student.name}</strong> • NISN: <span className="font-mono text-emerald-400 font-bold">{studentSppHistoryModal.student.nisn || "-"}</span> • Ortu: <span className="text-slate-300">{studentSppHistoryModal.student.parentName || "-"} ({studentSppHistoryModal.student.parentPhone || "-"})</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const latestSpp = sppList.find(
                      (sp) =>
                        sp.studentId === studentSppHistoryModal.student?.id ||
                        sp.nisn === studentSppHistoryModal.student?.nisn
                    );
                    handleSendWaReminder(studentSppHistoryModal.student, latestSpp);
                  }}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/30 transition cursor-pointer"
                  title="Kirim Pesan WhatsApp"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span className="hidden sm:inline">Kirim WA</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStudentSppHistoryModal({ isOpen: false, student: null })}
                  className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
                  title="Tutup Modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Tabel Dinamis DB */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-900/95 space-y-4">
              {(() => {
                const studentRecords = sppList.filter(
                  (sp) =>
                    sp.studentId === studentSppHistoryModal.student?.id ||
                    (sp.nisn && sp.nisn === studentSppHistoryModal.student?.nisn) ||
                    (sp.studentName && sp.studentName.toLowerCase() === studentSppHistoryModal.student?.name?.toLowerCase())
                );

                if (studentRecords.length === 0) {
                  return (
                    <div className="text-center py-16 bg-slate-950/60 rounded-2xl border border-dashed border-slate-800 space-y-3">
                      <CreditCard className="w-10 h-10 text-slate-600 mx-auto" />
                      <div className="space-y-1">
                        <p className="text-sm text-slate-300 font-bold">Belum Ada Riwayat Transaksi SPP</p>
                        <p className="text-xs text-slate-500 max-w-sm mx-auto">
                          Belum ada catatan pembayaran SPP dari database untuk ananda <strong className="text-white">{studentSppHistoryModal.student.name}</strong>.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSpp({
                            studentName: studentSppHistoryModal.student.name,
                            studentId: studentSppHistoryModal.student.id,
                            nisn: studentSppHistoryModal.student.nisn,
                            className: studentSppHistoryModal.student.className,
                            month: "September 2026",
                            amount: 200000,
                            status: "lunas",
                            paymentDate: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }),
                          });
                          setStudentSppHistoryModal({ isOpen: false, student: null });
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 transition cursor-pointer shadow-lg shadow-emerald-600/20"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Input Pembayaran Sekarang</span>
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="overflow-x-auto rounded-2xl border border-slate-800 shadow-xl">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-950/90 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="px-4 py-3 font-bold text-center w-12">No</th>
                          <th className="px-4 py-3 font-bold">Bulan / Tagihan</th>
                          <th className="px-4 py-3 font-bold">Tanggal Bayar</th>
                          <th className="px-4 py-3 font-bold">Nominal (Rp)</th>
                          <th className="px-4 py-3 font-bold">Metode Pembayaran</th>
                          <th className="px-4 py-3 font-bold">Status</th>
                          <th className="px-4 py-3 font-bold text-center">Bukti</th>
                          <th className="px-4 py-3 font-bold text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80 bg-slate-900/40">
                        {studentRecords.map((rec, rIdx) => {
                          let dateStr = rec.paymentDate || "";
                          if (!dateStr && rec.createdAt) {
                            dateStr = new Date(rec.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
                          }

                          return (
                            <tr key={rec.id || rIdx} className="hover:bg-slate-800/50 transition">
                              <td className="px-4 py-3 text-center font-mono text-slate-400">{rIdx + 1}</td>
                              <td className="px-4 py-3 font-bold text-white">{rec.month}</td>
                              <td className="px-4 py-3 text-slate-300">{dateStr || "-"}</td>
                              <td className="px-4 py-3 font-mono font-bold text-emerald-400">
                                Rp {Number(rec.amount || 0).toLocaleString("id-ID")}
                              </td>
                              <td className="px-4 py-3">
                                <span className="px-2.5 py-0.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-slate-300 text-[11px]">
                                  {rec.paymentMethod || "TUNAI"}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                    rec.status === "lunas"
                                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                                      : rec.status === "menunggu_konfirmasi"
                                      ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                                      : "bg-red-500/20 text-red-300 border-red-500/30"
                                  }`}
                                >
                                  {rec.status === "lunas" ? "Lunas" : rec.status === "menunggu_konfirmasi" ? "Verifikasi" : "Belum Bayar"}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-center">
                                {rec.proofUrl ? (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenPreview(rec.proofUrl, `Bukti Pembayaran SPP - ${rec.month}`)}
                                    className="p-1 text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-lg border border-emerald-500/30 transition text-[11px] px-2 py-1 font-bold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Eye className="w-3 h-3" />
                                    <span>Lihat</span>
                                  </button>
                                ) : (
                                  <span className="text-slate-600 text-[11px]">-</span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  {rec.status === "lunas" && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setKwitansiModal({ isOpen: true, spp: rec, student: studentSppHistoryModal.student });
                                      }}
                                      className="p-1.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-lg transition text-xs cursor-pointer"
                                      title="Cetak Kwitansi Pembayaran"
                                    >
                                      <Printer className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingSpp(rec);
                                      setStudentSppHistoryModal({ isOpen: false, student: null });
                                    }}
                                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition text-xs cursor-pointer"
                                    title="Edit Transaksi SPP"
                                  >
                                    <Edit className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shrink-0">
              <span className="text-slate-400">
                Total Transaksi SPP: <strong className="text-white">{sppList.filter((s) => s.studentId === studentSppHistoryModal.student?.id || s.nisn === studentSppHistoryModal.student?.nisn).length} Transaksi</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingSpp({
                      studentName: studentSppHistoryModal.student.name,
                      studentId: studentSppHistoryModal.student.id,
                      nisn: studentSppHistoryModal.student.nisn,
                      className: studentSppHistoryModal.student.className,
                      month: "September 2026",
                      amount: 200000,
                      status: "lunas",
                      paymentDate: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }),
                    });
                    setStudentSppHistoryModal({ isOpen: false, student: null });
                  }}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Catat Pembayaran Baru</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStudentSppHistoryModal({ isOpen: false, student: null })}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl transition cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PRATINJAU & CETAK KWITANSI RESMI SPP */}
      {kwitansiModal.isOpen && kwitansiModal.spp && (
        <div
          onClick={() => setKwitansiModal({ isOpen: false, spp: null, student: null })}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-slate-800 border border-slate-300 w-full max-w-2xl rounded-3xl p-6 sm:p-8 space-y-6 my-auto shadow-2xl relative animate-fadeIn"
          >
            {/* Header Kwitansi & Tombol Aksi */}
            <div className="flex items-center justify-between border-b-2 border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0 shadow-sm overflow-hidden">
                  <img
                    src="/images/smart_kids_logo.png"
                    alt="Logo Smart Kids"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight uppercase">
                    SMART KIDS INDONESIA
                  </h3>
                  <p className="text-xs text-slate-600 font-medium">
                    {selectedSchoolId !== "ALL"
                      ? schoolsList.find((s) => s.id === selectedSchoolId)?.name || "Smart Kids Sadjati"
                      : "Pusat Pendidikan Anak Usia Dini & Bimbingan Belajar"}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Karawang, Jawa Barat • Telp/WA: 0851-4829-3343
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full font-black text-xs uppercase tracking-wider">
                  ✓ LUNAS
                </span>
                <p className="text-[11px] font-mono text-slate-500 mt-1">
                  No: KW-{String(kwitansiModal.spp.month || "").replace(/\s+/g, "").toUpperCase()}-{kwitansiModal.spp.nisn || "001"}
                </p>
              </div>
            </div>

            {/* Judul Kwitansi */}
            <div className="text-center py-1">
              <h4 className="text-base font-extrabold uppercase tracking-wider text-slate-900 underline decoration-2 underline-offset-4">
                KWITANSI TANDA TERIMA PEMBAYARAN SPP
              </h4>
            </div>

            {/* Rincian Kwitansi Tabel */}
            <div className="space-y-3 text-xs bg-slate-50 p-5 rounded-2xl border border-slate-200">
              <div className="grid grid-cols-3 gap-2 py-1 border-b border-slate-200">
                <span className="text-slate-500 font-semibold">Telah Terima Dari</span>
                <span className="col-span-2 font-bold text-slate-900">
                  : {kwitansiModal.student?.parentName || "Orang Tua / Wali Murid"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-1 border-b border-slate-200">
                <span className="text-slate-500 font-semibold">Nama Siswa</span>
                <span className="col-span-2 font-bold text-slate-900">
                  : {kwitansiModal.spp.studentName || kwitansiModal.student?.name}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-1 border-b border-slate-200">
                <span className="text-slate-500 font-semibold">NISN / Kelas</span>
                <span className="col-span-2 font-bold text-slate-900 font-mono">
                  : {kwitansiModal.spp.nisn || kwitansiModal.student?.nisn || "-"} • {kwitansiModal.spp.className || kwitansiModal.student?.className || "Kelas TK"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-1 border-b border-slate-200">
                <span className="text-slate-500 font-semibold">Untuk Pembayaran</span>
                <span className="col-span-2 font-bold text-slate-900">
                  : Uang SPP Bulan {kwitansiModal.spp.month} (Tahun Ajaran 2026/2027)
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-1 border-b border-slate-200">
                <span className="text-slate-500 font-semibold">Metode Pembayaran</span>
                <span className="col-span-2 font-bold text-slate-900 uppercase">
                  : {String(kwitansiModal.spp.paymentMethod || "Transfer Bank / DANA").replace("_", " ")}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-1 border-b border-slate-200">
                <span className="text-slate-500 font-semibold">Tanggal Pelunasan</span>
                <span className="col-span-2 font-bold text-emerald-700">
                  : {kwitansiModal.spp.paymentDate || "26 Juli 2026"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 items-center">
                <span className="text-slate-600 font-extrabold uppercase">Jumlah Nominal</span>
                <div className="col-span-2">
                  <span className="text-lg font-black text-emerald-700 font-mono bg-emerald-100 px-3 py-1 rounded-xl border border-emerald-300 inline-block">
                    Rp {Number(kwitansiModal.spp.amount || 200000).toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
            </div>

            {/* Tanda Tangan & Cap Stempel Digital */}
            <div className="flex justify-between items-end pt-4 px-2 text-xs">
              <div className="space-y-1">
                <p className="text-[11px] text-slate-400">Catatan:</p>
                <p className="text-[10px] text-slate-500 max-w-xs italic">
                  * Kwitansi ini adalah bukti pembayaran digital yang sah dan diterbitkan otomatis oleh sistem Smart Kids Indonesia.
                </p>
              </div>

              <div className="text-center space-y-1">
                <p className="text-[11px] text-slate-600">Karawang, {kwitansiModal.spp.paymentDate || "26 Juli 2026"}</p>
                <p className="text-[11px] font-bold text-slate-800">Bagian Tata Usaha & Keuangan</p>
                
                {/* STEMPEL RESMI */}
                <div className="py-2 flex justify-center">
                  <div className="w-24 h-12 border-2 border-dashed border-emerald-600 rounded-lg flex items-center justify-center bg-emerald-50 text-emerald-700 rotate-[-4deg] font-black text-[11px] uppercase tracking-wider shadow-sm">
                    ✓ LUNAS DIGITAL
                  </div>
                </div>

                <p className="text-[11px] font-bold text-slate-900 underline">Smart Kids Finance</p>
              </div>
            </div>

            {/* Footer Modal Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 print:hidden">
              <button
                type="button"
                onClick={() => setKwitansiModal({ isOpen: false, spp: null, student: null })}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-lg shadow-emerald-600/30 transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak / Simpan PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {editingVideoModal && (
        <div
          onClick={() => setEditingVideoModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-700 w-full max-w-xl rounded-3xl p-6 sm:p-8 space-y-5 my-auto text-slate-200 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center font-black border border-red-500/30">
                  ▶️
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">Edit Video Demonstrasi YouTube</h3>
                  <p className="text-xs text-slate-400">Masukkan link embed atau URL video YouTube</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingVideoModal(false)}
                className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSaving(true);
                try {
                  const formatted = getYoutubeEmbedUrl(videoInputUrl);
                  const payload = {
                    ...siteProfile,
                    videoUrl: formatted,
                    schoolId: selectedSchoolId !== "ALL" ? selectedSchoolId : undefined,
                  };
                  const res = await fetch("/api/site-profile", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                  });
                  const data = await res.json();
                  if (!res.ok || !data.success) throw new Error(data.error || "Gagal menyimpan link video");

                  setSiteProfile((prev: any) => ({ ...prev, videoUrl: formatted }));
                  setEditingVideoModal(false);
                  showMessage("Link video YouTube berhasil diperbarui!", "success");
                } catch (err: any) {
                  showMessage(err.message, "error");
                } finally {
                  setSaving(false);
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Link Video YouTube (Watch / Embed / Short / Share URL)
                </label>
                <input
                  type="text"
                  required
                  value={videoInputUrl}
                  onChange={(e) => setVideoInputUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..."
                  className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Format yang didukung: URL video standar, embed link, youtu.be, atau YouTube Shorts.
                </p>
              </div>

              {/* LIVE EMBED PREVIEW */}
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-400">Pratinjau Video:</span>
                <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-black aspect-video group shadow-md">
                  <iframe
                    src={getYoutubeEmbedUrl(videoInputUrl)}
                    title="Pratinjau Video"
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingVideoModal(false)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-lg shadow-red-600/30 transition cursor-pointer"
                >
                  {saving ? "Menyimpan..." : "Simpan Video YouTube"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image & Document Modal Preview */}
      <ImageModal
        isOpen={previewModal.isOpen}
        onClose={() => setPreviewModal({ ...previewModal, isOpen: false })}
        src={previewModal.src}
        title={previewModal.title}
      />

      {/* MODAL GANTI PASSWORD SENDIRI (UNTUK WALI MURID / ORANG TUA / GURU / ADMIN) */}
      {changePasswordModal.isOpen && (
        <div
          onClick={() => {
            if (!changePasswordModal.submitting) {
              setChangePasswordModal((prev) => ({ ...prev, isOpen: false }));
            }
          }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-amber-500/40 w-full max-w-md rounded-3xl p-6 sm:p-8 space-y-5 my-auto shadow-2xl relative animate-fadeIn"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold border border-amber-500/30">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-base">Ganti Password Akun</h3>
                  <p className="text-xs text-slate-400">Perbarui kata sandi login akun {admin?.name || admin?.username}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={changePasswordModal.submitting}
                onClick={() => setChangePasswordModal((prev) => ({ ...prev, isOpen: false }))}
                className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Password Saat Ini <span className="text-rose-400">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={changePasswordModal.currentPassword}
                  onChange={(e) =>
                    setChangePasswordModal((prev) => ({
                      ...prev,
                      currentPassword: e.target.value,
                    }))
                  }
                  placeholder="Masukkan password saat ini (cth: 123456)"
                  className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Password Baru <span className="text-rose-400">*</span>
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={changePasswordModal.newPassword}
                  onChange={(e) =>
                    setChangePasswordModal((prev) => ({
                      ...prev,
                      newPassword: e.target.value,
                    }))
                  }
                  placeholder="Minimal 6 karakter"
                  className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Konfirmasi Password Baru <span className="text-rose-400">*</span>
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={changePasswordModal.confirmPassword}
                  onChange={(e) =>
                    setChangePasswordModal((prev) => ({
                      ...prev,
                      confirmPassword: e.target.value,
                    }))
                  }
                  placeholder="Ketik ulang password baru"
                  className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-300/90 leading-relaxed">
                💡 Setelah berhasil diperbarui, gunakan password baru ini untuk masuk ke portal akun pada perangkat Anda.
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  disabled={changePasswordModal.submitting}
                  onClick={() => setChangePasswordModal((prev) => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={changePasswordModal.submitting}
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-lg shadow-amber-600/30 transition cursor-pointer"
                >
                  {changePasswordModal.submitting ? "Menyimpan..." : "Simpan Password Baru"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
