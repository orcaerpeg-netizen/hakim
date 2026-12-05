"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Scissors,
  CheckCircle2,
  Clock,
  User,
  Plus,
  Trash2,
  DollarSign,
  LogOut,
  Sparkles,
  Award,
  RefreshCw,
  Phone,
  Flame,
  Check,
  ChevronRight,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { playAttendanceChime } from "@/lib/attendance-sound";

export default function SpecialistChairPage() {
  const router = useRouter();

  // Specialist Auth
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [specialist, setSpecialist] = useState<any>(null);

  // Active Ticket on Chair
  const [activeTicket, setActiveTicket] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Available Services & Offers
  const [services, setServices] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  // Waiting Bookings Queue
  const [waitingBookings, setWaitingBookings] = useState<any[]>([]);
  // Waiting Lounge Queue (Walk-ins waiting for this specialist or first available)
  const [waitingLoungeTickets, setWaitingLoungeTickets] = useState<any[]>([]);

  // Walk-in modal
  const [showWalkInModal, setShowWalkInModal] = useState(false);
  const [walkInName, setWalkInName] = useState("");
  const [walkInPhone, setWalkInPhone] = useState("");
  const [startingTicket, setStartingTicket] = useState(false);

  // VIP Finish Confirmation Modal & Toast States (No native Windows alerts!)
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error" | "info"; message: string } | null>(null);

  const notify = (type: "success" | "error" | "info", message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  // Elapsed time on chair
  const [elapsedMinutes, setElapsedMinutes] = useState(0);

  // Digital Attendance State (بصمة الحضور والانصراف الرقمية)
  const [isCheckedIn, setIsCheckedIn] = useState<boolean>(false);
  const [attendanceRecord, setAttendanceRecord] = useState<any>(null);
  const [punchingAttendance, setPunchingAttendance] = useState<boolean>(false);

  // Action status
  const [actionLoading, setActionLoading] = useState(false);

  // Check Auth on Mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("basha_staff_user") || localStorage.getItem("saddam_staff_user");
      if (!saved) {
        router.push("/login");
        return;
      }
      const user = JSON.parse(saved);
      if (user.role !== "specialist" && user.role !== "owner" && user.role !== "general_manager" && user.role !== "manager") {
        router.push("/login");
        return;
      }
      setCurrentUser(user);
      checkAttendanceStatus(user.id);
    } catch {
      router.push("/login");
    }
  }, [router]);

  const checkAttendanceStatus = async (uid: string) => {
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: uid, action: "STATUS" }),
      });
      const data = await res.json();
      if (data.success) {
        setIsCheckedIn(data.isCheckedIn);
        setAttendanceRecord(data.activeRecord);
      }
    } catch {}
  };

  const handlePunchAttendance = async (action: "CHECK_IN" | "CHECK_OUT") => {
    if (!currentUser) return;
    try {
      setPunchingAttendance(true);
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          branchId: specialist?.branchId || currentUser.branchId,
          action,
        }),
      });
      const data = await res.json();
      if (data.success) {
        playAttendanceChime(action);
        notify("success", data.message);
        checkAttendanceStatus(currentUser.id);
      } else {
        notify("error", data.error || "فشل تسجيل البصمة");
      }
    } catch {
      notify("error", "حدث خطأ أثناء تسجيل البصمة");
    } finally {
      setPunchingAttendance(false);
    }
  };

  // One-Tap Direct Seating: Zero typing required! Specialist does NOT enter name or phone!
  const handleStartDirectWalkIn = async () => {
    if (!specialist) return;
    try {
      setStartingTicket(true);
      const chairName = isWomenTheme ? `محطة #${specialist.chairNumber || 1}` : `كرسي #${specialist.chairNumber || 1}`;
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          specialistId: specialist.id,
          branchId: specialist.branchId,
          customerName: `عميل صالة (${chairName})`,
          customerPhone: null,
        }),
      });

      const data = await res.json();
      if (data.success && data.ticket) {
        setActiveTicket(data.ticket);
        fetchChairData();
        notify("success", `تم إجلاس العميل وبدء الجلسة فوراً على الكرسي 💺✨`);
      } else {
        notify("error", data.error || "فشل بدء التذكرة");
      }
    } catch {
      notify("error", "تعذر الاتصال بالخادم");
    } finally {
      setStartingTicket(false);
    }
  };

  // Load Specialist Profile, Active Ticket & Services
  const fetchChairData = async () => {
    if (!currentUser) return;
    try {
      // Find specialist profile
      const resSpec = await fetch(`/api/specialists?activeOnly=false`);
      const dataSpec = await resSpec.json();
      if (dataSpec.success && dataSpec.specialists) {
        let matched = dataSpec.specialists.find(
          (s: any) => s.userId === currentUser.id || s.id === currentUser.specialistId
        );
        // Fallback for owner / manager testing chair
        if (!matched && dataSpec.specialists.length > 0) {
          matched = dataSpec.specialists[0];
        }
        setSpecialist(matched);

        if (matched) {
          // Fetch active ticket for this specialist
          const resTickets = await fetch(`/api/tickets?specialistId=${matched.id}&status=IN_CHAIR`);
          const dataTickets = await resTickets.json();
          if (dataTickets.success && dataTickets.tickets && dataTickets.tickets.length > 0) {
            setActiveTicket(dataTickets.tickets[0]);
          } else {
            setActiveTicket(null);
          }

          // Fetch waiting bookings for today
          const today = new Date().toISOString().split("T")[0];
          const resBookings = await fetch(
            `/api/bookings?branchId=${matched.branchId}&status=CONFIRMED&bookingDate=${today}`
          );
          const dataBookings = await resBookings.json();
          if (dataBookings.success && dataBookings.bookings) {
            setWaitingBookings(dataBookings.bookings);
          }

          // Fetch waiting lounge tickets for this specialist or first available
          const resWaiting = await fetch(`/api/tickets?branchId=${matched.branchId}&status=WAITING`);
          const dataWaiting = await resWaiting.json();
          if (dataWaiting.success && dataWaiting.tickets) {
            const forMe = dataWaiting.tickets.filter(
              (t: any) => t.specialistId === matched.id || t.notes?.includes("أول كابتن")
            );
            setWaitingLoungeTickets(forMe);
          } else {
            setWaitingLoungeTickets([]);
          }
        }
      }

      // Fetch all services & royal offers
      const [resS, resO] = await Promise.all([
        fetch("/api/services", { cache: "no-store" }),
        fetch("/api/offers?activeOnly=true", { cache: "no-store" }),
      ]);
      const [dataS, dataO] = await Promise.all([resS.json(), resO.json()]);
      if (dataS.success && dataS.services) setServices(dataS.services);
      if (dataO.success && dataO.offers) setOffers(dataO.offers);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchChairData();
      const poll = () => {
        if (typeof document !== "undefined" && document.hidden) return;
        fetchChairData();
      };
      const onVisibility = () => {
        if (!document.hidden) fetchChairData();
      };
      const interval = setInterval(poll, 10000);
      document.addEventListener("visibilitychange", onVisibility);
      return () => {
        clearInterval(interval);
        document.removeEventListener("visibilitychange", onVisibility);
      };
    }
  }, [currentUser]);

  // Elapsed Timer
  useEffect(() => {
    if (activeTicket?.startTime) {
      const updateTimer = () => {
        const start = new Date(activeTicket.startTime).getTime();
        const now = Date.now();
        const diff = Math.max(0, Math.floor((now - start) / 60000));
        setElapsedMinutes(diff);
      };
      updateTimer();
      const t = setInterval(updateTimer, 30000);
      return () => clearInterval(t);
    } else {
      setElapsedMinutes(0);
    }
  }, [activeTicket]);

  // Start Chair Ticket for Walk-in Client
  const handleStartWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInName.trim() || !specialist) return;

    try {
      setStartingTicket(true);
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          specialistId: specialist.id,
          branchId: specialist.branchId,
          customerName: walkInName.trim(),
          customerPhone: walkInPhone.trim() || null,
        }),
      });

      const data = await res.json();
      if (data.success && data.ticket) {
        setActiveTicket(data.ticket);
        setShowWalkInModal(false);
        setWalkInName("");
        setWalkInPhone("");
        fetchChairData();
        notify("success", `تم بدء جلسة الخبيرة تجميلة للعميل (${data.ticket.customerName}) بنجاح ✂️`);
      } else {
        notify("error", data.error || "فشل بدء التذكرة");
      }
    } catch {
      notify("error", "حدث خطأ أثناء الاتصال بالخادم");
    } finally {
      setStartingTicket(false);
    }
  };

  // Admit Booked Client to Chair
  const handleAdmitBooking = async (booking: any) => {
    if (!specialist) return;
    try {
      setStartingTicket(true);
      let parsedServices: any[] = [];
      try {
        parsedServices =
          typeof booking.serviceIds === "string"
            ? JSON.parse(booking.serviceIds)
            : booking.serviceIds || [];
      } catch {
        parsedServices = [];
      }

      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          specialistId: specialist.id,
          branchId: specialist.branchId,
          customerId: booking.customerId,
          customerName: booking.customer?.name || "عميل حجز",
          customerPhone: booking.customer?.phone || null,
          bookingId: booking.id,
          initialServices: parsedServices,
        }),
      });

      const data = await res.json();
      if (data.success && data.ticket) {
        setActiveTicket(data.ticket);
        fetchChairData();
        notify("success", `تم استقبال العميل (${booking.customer?.name}) على الكرسي بنجاح 💺`);
      } else {
        notify("error", data.error || "فشل استقبال العميل");
      }
    } catch {
      notify("error", "تعذر استقبال العميل");
    } finally {
      setStartingTicket(false);
    }
  };

  // Admit Waiting Lounge Client Directly onto Chair
  const handleAdmitWaitingClient = async (waitingTicket: any) => {
    if (!specialist) return;
    try {
      setStartingTicket(true);
      const res = await fetch("/api/tickets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SEAT_NOW",
          ticketId: waitingTicket.id,
          specialistId: specialist.id,
        }),
      });

      const data = await res.json();
      if (data.success && data.ticket) {
        setActiveTicket(data.ticket);
        fetchChairData();
        notify("success", `تم إجلاس العميل (${waitingTicket.customerName}) على كرسيك وبدء الجلسة 💺✨`);
      } else {
        notify("error", data.error || "فشل إجلاس العميل");
      }
    } catch {
      notify("error", "تعذر الاتصال بالخادم");
    } finally {
      setStartingTicket(false);
    }
  };

  // Add Service To Active Ticket (One-Tap!)
  const handleAddService = async (service: any) => {
    if (!activeTicket) return;
    try {
      setActionLoading(true);
      const res = await fetch("/api/tickets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: activeTicket.id,
          action: "ADD_SERVICE",
          serviceId: service.id,
          nameAr: service.nameAr,
          price: service.price,
        }),
      });

      const data = await res.json();
      if (data.success && data.ticket) {
        setActiveTicket(data.ticket);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  // Add Royal Offer / Package To Active Ticket (One-Tap!)
  const handleAddOffer = async (offer: any) => {
    if (!activeTicket) return;
    try {
      setActionLoading(true);
      const res = await fetch("/api/tickets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: activeTicket.id,
          action: "ADD_SERVICE",
          serviceId: `offer-${offer.id}`,
          nameAr: `${offer.titleAr} (${offer.badge || "عرض خاص"}) 👑`,
          price: offer.price,
        }),
      });

      const data = await res.json();
      if (data.success && data.ticket) {
        setActiveTicket(data.ticket);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  // Remove Service
  const handleRemoveService = async (index: number) => {
    if (!activeTicket) return;
    try {
      setActionLoading(true);
      const res = await fetch("/api/tickets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: activeTicket.id,
          action: "REMOVE_SERVICE",
          index,
        }),
      });

      const data = await res.json();
      if (data.success && data.ticket) {
        setActiveTicket(data.ticket);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  // Finish Chair Styling -> Opens Custom VIP Modal (No Native Alerts)
  const handleFinishChair = () => {
    if (!activeTicket) return;
    setShowFinishModal(true);
  };

  const executeFinishChair = async () => {
    if (!activeTicket) return;
    try {
      setActionLoading(true);
      const res = await fetch("/api/tickets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: activeTicket.id,
          action: "FINISH_CHAIR",
        }),
      });

      const data = await res.json();
      if (data.success) {
        setShowFinishModal(false);
        notify(
          "success",
          `تم تصدير تذكرة (${activeTicket.customerName}) بنجاح إلى الكاشير بإجمالي: ${activeTicket.finalAmount} ج.م! تم إخلاء الكرسي 🏁`
        );
        setActiveTicket(null);
        fetchChairData();
      } else {
        notify("error", data.error || "فشل تصدير التذكرة");
      }
    } catch {
      notify("error", "تعذر الاتصال بالخادم، يرجى إعادة المحاولة");
    } finally {
      setActionLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("hakim_staff_user"); localStorage.removeItem("basha_staff_user");
    localStorage.removeItem("saddam_staff_user");
    router.push("/login");
  };

  // Parse active ticket services
  let ticketServices: any[] = [];
  try {
    ticketServices =
      typeof activeTicket?.services === "string"
        ? JSON.parse(activeTicket.services)
        : activeTicket?.services || [];
  } catch {
    ticketServices = [];
  }

  // Women Theme Detection for Specialists
  const isWomenTheme = Boolean(
    specialist?.branchName?.includes("حمام") ||
    specialist?.branchName?.includes("حريمي") ||
    currentUser?.branchName?.includes("حمام") ||
    currentUser?.username?.includes("hammam") ||
    currentUser?.username?.includes("amina") ||
    currentUser?.username?.includes("marwa") ||
    currentUser?.username?.includes("yasmin") ||
    currentUser?.username?.includes("sara")
  );

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
        isWomenTheme
          ? "bg-slate-50 selection:bg-rose-500 selection:text-white"
          : "bg-slate-50 selection:bg-rose-500 selection:text-black"
      }`}
      dir="rtl"
    >
      {/* Dynamic Ambient Background Glows */}
      {isWomenTheme ? (
        <>
          <div className="absolute w-[500px] h-[500px] bg-rose-600/10 blur-[140px] rounded-full pointer-events-none -top-20 -right-20 animate-pulse" />
          <div className="absolute w-[400px] h-[400px] bg-pink-500/10 blur-[130px] rounded-full pointer-events-none bottom-20 -left-20" />
        </>
      ) : (
        <>
          <div className="absolute w-96 h-96 bg-rose-500/10 blur-[130px] rounded-full pointer-events-none -top-10 -right-10" />
        </>
      )}

      {/* ─────────────────────────────────────────────────────────────
          1. CHAIR TOP HEADER
         ───────────────────────────────────────────────────────────── */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-lg transition-colors duration-300 ${
          isWomenTheme
            ? "bg-white border-b border-rose-500/35 shadow-rose-950/20"
            : "bg-slate-50 border-b border-rose-500/25 shadow-black/40"
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-2xl overflow-hidden border-2 bg-white shrink-0 shadow-md ${
              isWomenTheme ? "border-rose-400 shadow-rose-500/20" : "border-rose-400 shadow-rose-500/20"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={specialist?.photo || (isWomenTheme ? "/hakim-logo.jpg" : "/hakim-logo.jpg")}
              alt={specialist?.name || "Specialist"}
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className={`text-base sm:text-lg font-black ${isWomenTheme ? "text-rose-700" : "text-rose-600"}`}>
                {specialist?.name || currentUser?.name || (isWomenTheme ? "شاشة خبيرة السبا" : "شاشة المتخصص")}
              </h2>
              <span
                className={`py-0.5 px-2 rounded-lg text-[10px] font-black border ${
                  isWomenTheme
                    ? "bg-rose-500/20 text-rose-700 border-rose-500/40"
                    : "bg-rose-500/20 text-rose-700 border-rose-500/30"
                }`}
              >
                {isWomenTheme ? "محطة رقم #" : "كرسي رقم #"}
                {specialist?.chairNumber || 1}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-bold">
              {specialist?.branchName || currentUser?.branchName || (isWomenTheme ? "فرع جناح العناية الملكي (حريمي وسبا VIP)" : "فرع بيوتي صالون حكيم للرجال (حدائق القبة)")}
            </p>
          </div>
        </div>

        {/* Chair Status & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Digital Attendance Punch */}
          <button
            onClick={() => handlePunchAttendance(isCheckedIn ? "CHECK_OUT" : "CHECK_IN")}
            disabled={punchingAttendance}
            className={`py-1.5 px-3 rounded-xl text-xs font-black transition flex items-center gap-1.5 border shadow-sm ${
              isCheckedIn
                ? "bg-emerald-500/15 text-emerald-700 border-emerald-500/40 hover:bg-emerald-500/25"
                : "bg-rose-500/15 text-rose-700 border-rose-500/40 hover:bg-rose-500/25 animate-pulse"
            }`}
            title={isCheckedIn ? "أنت حاضر حالياً - انقر لتسجيل الانصراف" : "انقر لتسجيل بصمة حضور الوردية"}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>
              {punchingAttendance
                ? "جاري المعالجة..."
                : isCheckedIn
                ? "حاضر 🟢 (تسجيل انصراف 🚪)"
                : "تسجيل بصمة حضور ⏰"}
            </span>
          </button>

          {waitingLoungeTickets.length > 0 && (
            <span className="py-1 px-3 rounded-full text-xs font-black bg-sky-500/20 text-sky-700 border border-sky-500/30 flex items-center gap-1 animate-pulse">
              <span>🛋️</span>
              <span>{waitingLoungeTickets.length} بالاستراحة</span>
            </span>
          )}

          <span
            className={`py-1 px-3 rounded-full text-xs font-black flex items-center gap-1.5 ${
              activeTicket
                ? "bg-rose-500/20 text-rose-700 border border-rose-500/40 animate-pulse"
                : "bg-emerald-500/20 text-emerald-700 border border-emerald-500/40"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                activeTicket ? "bg-rose-400 animate-ping" : "bg-emerald-400"
              }`}
            />
            <span>{activeTicket ? "على الكرسي 💺" : "الكرسي متاح 🟢"}</span>
          </span>

          <button
            onClick={fetchChairData}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-100 text-slate-700 transition"
            title="تحديث البيانات"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={handleLogout}
            className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 border border-rose-500/30 transition text-xs font-bold flex items-center gap-1"
            title="تسجيل الخروج"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">خروج</span>
          </button>
        </div>
      </header>

      {/* ─────────────────────────────────────────────────────────────
          2. MAIN CHAIR WORKSPACE
         ───────────────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* If NO active ticket: Empty Chair screen */}
        {!activeTicket ? (
          <div className="space-y-6 animate-fade-in">
            {/* Big Welcoming Banner */}
            <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-b from-white to-slate-100 border-2 border-dashed border-rose-500/30 text-center space-y-4">
              <div className="w-20 h-20 rounded-3xl bg-rose-500/10 border-2 border-rose-400/40 text-rose-600 flex items-center justify-center mx-auto text-3xl font-black shadow-lg">
                💺
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-rose-600 uppercase tracking-widest bg-rose-500/10 py-1 px-3 rounded-full border border-rose-500/20 inline-block">
                  {specialist ? `${specialist.name} • كرسي رقم #${specialist.chairNumber} (${specialist.branch?.name || "الفرع"})` : "الكرسي متاح"}
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 pt-1">
                  الكرسي جاهز ومتاح لاستقبال الزبون القادم 👑
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-lg mx-auto leading-relaxed">
                  يقوم الكاشير أو الإدارة بتوجيه العميل إلى كرسيك مباشرة من شاشة الكاشير، وستظهر التذكرة وبيانات العميل هنا فوراً دون الحاجة للكتابة.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
                <button
                  onClick={handleStartDirectWalkIn}
                  disabled={startingTicket}
                  className="w-full sm:w-auto py-3.5 px-8 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-400 hover:to-rose-500 text-black font-black text-sm transition flex items-center justify-center gap-2.5 shadow-xl shadow-rose-500/20 active:scale-95"
                >
                  <Scissors className="w-5 h-5 text-black" />
                  <span>{startingTicket ? "جاري فتح الجلسة..." : "إجلاس عميل صالة فوراً وبدء الجلسة 💺✨"}</span>
                </button>
                <button
                  onClick={() => setShowWalkInModal(true)}
                  className="w-full sm:w-auto py-3 px-5 rounded-2xl bg-slate-100 hover:bg-slate-100 text-slate-700 hover:text-slate-900 font-bold text-xs transition flex items-center justify-center gap-2 border border-slate-200"
                >
                  <Plus className="w-4 h-4 text-rose-600" />
                  <span>إدخال اسم عميل مخصص (اختياري)</span>
                </button>
              </div>
            </div>

            {/* Waiting Lounge Queue for this Specialist */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <span className="text-lg">🛋️</span>
                  <span>زبائن بانتظارك في صالة الاستراحة ({waitingLoungeTickets.length} زبائن)</span>
                </h4>
                {waitingLoungeTickets.length > 0 && (
                  <span className="text-[11px] text-rose-700 font-bold animate-pulse">
                    ⚡ يمكنك إجلاس الزبون التالي فوراً
                  </span>
                )}
              </div>

              {waitingLoungeTickets.length === 0 ? (
                <div className="p-5 rounded-2xl bg-white border border-slate-200 text-center text-xs text-slate-500 font-bold">
                  لا يوجد زبائن بانتظارك في صالة الاستراحة حالياً.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {waitingLoungeTickets.map((wt) => {
                    const waitMin = Math.max(1, Math.round((Date.now() - new Date(wt.createdAt).getTime()) / 60000));
                    const isSpecific = !wt.notes?.includes("أول كابتن");

                    return (
                      <div
                        key={wt.id}
                        className="p-4 rounded-2xl bg-gradient-to-b from-white to-rose-50/40 border border-sky-500/30 space-y-3 flex flex-col justify-between shadow-lg"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs text-rose-600 font-black">
                            #{wt.ticketNumber}
                          </span>
                          <span className="py-0.5 px-2 rounded-lg bg-sky-500/10 text-sky-700 font-mono text-[10px] font-bold border border-sky-500/20">
                            ⏱️ ينتظر منذ {waitMin} د
                          </span>
                        </div>

                        <div>
                          <h5 className="font-black text-sm text-slate-900">{wt.customerName}</h5>
                          {wt.customerPhone && (
                            <p className="text-xs text-slate-500 font-mono">{wt.customerPhone}</p>
                          )}
                          <span className="text-[10px] text-rose-700 font-bold block pt-1">
                            {isSpecific ? "👑 طلبك بالاسم شخصياً" : "⏳ في انتظار أول خبيرة التجميل متاح"}
                          </span>
                        </div>

                        <button
                          onClick={() => handleAdmitWaitingClient(wt)}
                          disabled={startingTicket}
                          className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 cursor-pointer disabled:opacity-50"
                        >
                          <Scissors className="w-3.5 h-3.5" />
                          <span>إدخال وإجلاس على الكرسي الآن 💺</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Waiting Bookings Queue */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-rose-600" />
                  <span>قائمة انتظار المواعيد اليوم ({waitingBookings.length} حجز مؤكد)</span>
                </h4>
              </div>

              {waitingBookings.length === 0 ? (
                <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center text-xs text-slate-500 font-bold">
                  لا توجد حجوزات مسبقة في قائمة الانتظار حالياً.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {waitingBookings.map((bk) => (
                    <div
                      key={bk.id}
                      className="p-4 rounded-2xl bg-white border border-rose-500/20 space-y-3 flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-rose-600 font-black">
                          #{bk.bookingNumber}
                        </span>
                        <span className="py-0.5 px-2 rounded-lg bg-slate-100 text-slate-700 font-mono text-[11px] font-bold">
                          {bk.timeSlot}
                        </span>
                      </div>

                      <div>
                        <h5 className="font-black text-sm text-slate-900">{bk.customer?.name}</h5>
                        <p className="text-xs text-slate-500 font-mono">{bk.customer?.phone}</p>
                      </div>

                      <button
                        onClick={() => handleAdmitBooking(bk)}
                        disabled={startingTicket}
                        className="w-full py-2 px-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-black text-xs transition flex items-center justify-center gap-1.5 shadow-md shadow-rose-500/20 disabled:opacity-50"
                      >
                        <Scissors className="w-3.5 h-3.5" />
                        <span>إجلاس العميل وبدء الخبيرة تجميلة 💺</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ACTIVE TICKET IN PROGRESS ON CHAIR */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
            {/* LEFT / MAIN COLUMN: QUICK SERVICE & OFFERS TAP PAD (8 cols) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                    <Scissors className="w-5 h-5 text-rose-600" />
                    <span>لوحة الخدمات والعروض الملكية السريعة ⚡</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    اضغط على أي خدمة أو عرض لتسجيله فوراً في حساب الكاشير 💈
                  </p>
                </div>
              </div>

              {/* Category Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2">
                {[
                  { id: "ALL", label: "جميع الخدمات 💈" },
                  { id: "OFFERS", label: `العروض الملكية 👑 (${offers.length})` },
                  { id: "HAIR", label: "شعر ✂️" },
                  { id: "MAKEUP", label: "ميكاب 💄" },
                  { id: "VIP_PACKAGES", label: "بكجات VIP 👑" },
                  { id: "SKIN_CARE", label: "عناية وتنظيف البشرة 🔥" },
                  { id: "COLOR_KERATIN", label: "فرد وصبغة وبروتين 💆" },
                  { id: "KIDS", label: "أطفال 👶" },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`py-1.5 px-3 rounded-xl text-xs font-bold transition ${
                      selectedCategory === cat.id
                        ? "bg-rose-500 text-slate-950 font-black shadow-md shadow-rose-500/20"
                        : "bg-slate-100 hover:bg-slate-100 text-slate-700 border border-slate-200"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Royal Offers Grid */}
              {selectedCategory === "OFFERS" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-fade-in">
                  {offers.map((offer) => (
                    <button
                      key={offer.id}
                      onClick={() => handleAddOffer(offer)}
                      disabled={actionLoading}
                      className="p-3.5 rounded-2xl bg-white hover:bg-rose-500/15 border-2 border-rose-500/30 hover:border-rose-400 transition text-right flex items-center gap-3 group active:scale-95 disabled:opacity-50 shadow-lg"
                    >
                      <div className="w-16 h-16 rounded-xl overflow-hidden border border-rose-400 bg-white shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={offer.image || "/offers/hakim-hair-package.jpg"}
                          alt={offer.titleAr}
                          className="w-full h-full object-cover group-hover:scale-105 transition"
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500 text-slate-950 font-black">
                            {offer.badge || "عرض خاص"}
                          </span>
                          <span className="font-mono text-rose-600 font-black text-sm">
                            {offer.price} ج.م
                          </span>
                        </div>
                        <h4 className="font-black text-xs text-slate-900 truncate">{offer.titleAr}</h4>
                        {offer.oldPrice && (
                          <span className="text-[10px] text-rose-400 line-through font-mono block">
                            بدلاً من {offer.oldPrice} ج
                          </span>
                        )}
                        <span className="text-[10px] text-emerald-400 font-bold block">
                          + اضغط لإضافة الباكدج للتذكرة
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Regular Services Grid */}
              {selectedCategory !== "OFFERS" && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 animate-fade-in">
                  {(() => {
                    const MEN_CATEGORIES = [
                      "HAIR", "MAKEUP", "COLOR_KERATIN", "SKIN_CARE", "BODY_CARE", "TREATMENT_HAIR", "WAXING", "MEN_SPA", "VIP_PACKAGES", "KIDS"
                    ];
                    const WOMEN_CATEGORIES = [
                      "LADIES_SPA", "BODY_MASKS", "LADIES_HAIR", "LADIES_COLOR", "LADIES_SKIN", "BROWS_LASHES", "NAILS", "EXTENSIONS", "WAX_SWEET", "MAKEUP", "MASSAGE"
                    ];
                    const NEWSKIN_CATEGORIES = [
                      "NEWSKIN_LASER", "NEWSKIN_DERMA", "NEWSKIN_MICRO", "NEWSKIN_PEDICURE"
                    ];

                    const isLadies = Boolean(
                      specialist?.gender === "FEMALE" ||
                      specialist?.branch?.code === "BR-HAMMAM-WOMEN" ||
                      specialist?.branch?.name?.includes("حمام") ||
                      specialist?.branch?.name?.includes("حريمي") ||
                      currentUser?.branch?.code === "BR-HAMMAM-WOMEN"
                    );
                    const isNewSkin = Boolean(
                      specialist?.branch?.code === "BR-NEWSKIN" ||
                      specialist?.branch?.name?.includes("قسم البشرة حكيم") ||
                      currentUser?.branch?.code === "BR-NEWSKIN"
                    );

                    const allowed = isNewSkin ? NEWSKIN_CATEGORIES : isLadies ? WOMEN_CATEGORIES : MEN_CATEGORIES;
                    const branchServices = services.filter((s) => allowed.includes(s.category));

                    return branchServices
                      .filter((s) => selectedCategory === "ALL" || s.category === selectedCategory)
                      .map((srv) => (
                        <button
                          key={srv.id}
                          onClick={() => handleAddService(srv)}
                          disabled={actionLoading}
                          className="p-4 rounded-2xl bg-white hover:bg-rose-500/15 border border-rose-500/20 hover:border-rose-400 transition text-right space-y-1.5 shadow-md flex flex-col justify-between group active:scale-95 disabled:opacity-50"
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-600 flex items-center justify-center text-xs font-bold group-hover:bg-rose-500 group-hover:text-black transition">
                              +
                            </span>
                            <span className="text-[10px] text-slate-500 font-bold font-mono">
                              {srv.durationMinutes || 30} د
                            </span>
                          </div>

                          <div>
                            <span className="text-[9px] text-rose-700 font-bold block mb-0.5">
                              {srv.category}
                            </span>
                            <h4 className="font-black text-xs sm:text-sm text-slate-900 group-hover:text-rose-700 transition line-clamp-2">
                              {srv.nameAr}
                            </h4>
                          </div>

                          <span className="font-mono text-rose-600 font-black text-sm block">
                            {srv.price} ج.م
                          </span>
                        </button>
                      ));
                  })()}
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: CURRENT CLIENT IN-CHAIR INVOICE (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="p-5 rounded-3xl bg-white border-2 border-rose-500/40 shadow-xl space-y-4">
                {/* Active Client Info */}
                <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-rose-600 font-mono font-black uppercase">
                      تذكرة #{activeTicket.ticketNumber}
                    </span>
                    <h4 className="text-base font-black text-slate-900">{activeTicket.customerName}</h4>
                    {activeTicket.customerPhone && (
                      <p className="text-xs text-slate-500 font-mono">{activeTicket.customerPhone}</p>
                    )}
                  </div>

                  {/* Elapsed Timer Badge */}
                  <div className="text-center p-2 rounded-xl bg-slate-100 border border-rose-500/30">
                    <span className="text-[10px] text-slate-500 block font-bold">الوقت</span>
                    <strong className="text-sm font-mono text-rose-600 font-black">
                      {elapsedMinutes} د
                    </strong>
                  </div>
                </div>

                {/* Services List Recorded on Chair */}
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-500">
                      الخدمات المنفذة ({ticketServices.length}):
                    </p>
                    {ticketServices.some((s) => s.addedBy === "CASHIER" || s.source === "CASHIER") && (
                      <span className="text-[10px] text-rose-700 font-bold bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                        📌 بها طلبات من الكاشير
                      </span>
                    )}
                  </div>

                  {ticketServices.some((s) => s.addedBy === "CASHIER" || s.source === "CASHIER") && (
                    <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-[10px] text-rose-700 leading-tight">
                      💡 حدد الكاشير خدمات مبدئية بناءً على طلب الزبون. يمكنك زيادتها أو إنقاصها حسب ما تم إنجازه فعلياً ✂️
                    </div>
                  )}

                  {ticketServices.length === 0 ? (
                    <p className="text-center py-6 text-xs text-slate-500 font-bold">
                      اضغط على الخدمات من اللوحة لإضافتها ✂️
                    </p>
                  ) : (
                    ticketServices.map((it, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            <p className="font-bold text-slate-900">{it.nameAr}</p>
                            {(it.addedBy === "CASHIER" || it.source === "CASHIER") && (
                              <span className="text-[9px] bg-rose-500/20 text-rose-700 border border-rose-500/30 px-1.5 py-0.5 rounded font-bold">
                                من الكاشير
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">{it.addedAt || "طلب الزبون"}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-rose-600">{it.price} ج</span>
                          <button
                            onClick={() => handleRemoveService(idx)}
                            disabled={actionLoading}
                            className="p-1 rounded-lg text-rose-400 hover:bg-rose-500/20 transition cursor-pointer"
                            title="حذف الخدمة"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Subtotal & Summary */}
                <div className="pt-3 border-t border-slate-200 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>إجمالي الخدمات:</span>
                    <span className="font-mono text-slate-900 font-bold">
                      {activeTicket.servicesTotal} ج.م
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-black text-rose-600 pt-1 border-t border-slate-200">
                    <span>المطلوب للكاشير:</span>
                    <span className="font-mono text-lg">{activeTicket.finalAmount} ج.م</span>
                  </div>
                </div>

                {/* BIG FINISH CHAIR BUTTON */}
                <button
                  onClick={handleFinishChair}
                  disabled={actionLoading || ticketServices.length === 0}
                  className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm transition flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/20 disabled:opacity-50"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>إنهاء الخبيرة تجميلة وتصدير للحساب 🏁</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ─────────────────────────────────────────────────────────────
          3. WALK-IN CLIENT MODAL
         ───────────────────────────────────────────────────────────── */}
      {showWalkInModal && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-100 backdrop-blur-md flex items-center justify-center p-4 font-sans"
          dir="rtl"
        >
          <div className="relative w-full max-w-sm bg-white border border-rose-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
            <button
              onClick={() => setShowWalkInModal(false)}
              className="absolute left-4 top-4 p-1.5 rounded-xl text-slate-500 hover:text-slate-900 bg-slate-100"
            >
              ✕
            </button>

            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 flex items-center justify-center mx-auto text-xl font-bold">
                💺
              </div>
              <h3 className="text-lg font-black text-slate-900">استقبال زبون على الكرسي</h3>
              <p className="text-xs text-rose-700">
                أدخل اسم العميل لبدء تسجيل الخدمات فوراً
              </p>
            </div>

            <form onSubmit={handleStartWalkIn} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">اسم العميل:</label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                  placeholder="مثال: محمد علي"
                  className="w-full py-2.5 px-3.5 rounded-xl bg-slate-100 border border-rose-500/30 text-xs text-slate-900 font-bold focus:outline-none focus:border-rose-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">رقم الهاتف (اختياري):</label>
                <input
                  type="tel"
                  value={walkInPhone}
                  onChange={(e) => setWalkInPhone(e.target.value)}
                  placeholder="010XXXXXXXX"
                  className="w-full py-2.5 px-3.5 rounded-xl bg-slate-100 border border-rose-500/30 text-xs text-slate-900 font-mono focus:outline-none focus:border-rose-400 text-left"
                />
              </div>

              <button
                type="submit"
                disabled={startingTicket}
                className="w-full py-3 rounded-2xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-black text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-rose-500/20 disabled:opacity-50"
              >
                <span>{startingTicket ? "جارٍ الفتح..." : "بدء الجلسة على الكرسي ✂️"}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          2. CUSTOM LUXURY FINISH CONFIRMATION MODAL (NO WINDOWS ALERTS!)
         ───────────────────────────────────────────────────────────── */}
      {showFinishModal && activeTicket && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-100 backdrop-blur-md flex items-center justify-center p-4 font-sans animate-fade-in"
          dir="rtl"
        >
          <div className="relative w-full max-w-md bg-gradient-to-b from-white via-slate-50 to-slate-100 border-2 border-rose-500/50 rounded-3xl p-6 shadow-2xl space-y-5 text-right">
            {/* Modal Header */}
            <div className="flex items-center gap-3.5 border-b border-rose-500/20 pb-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500/20 to-rose-600/10 border-2 border-rose-400 text-rose-600 flex items-center justify-center text-xl shadow-lg shadow-rose-500/10 shrink-0">
                🏁
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">إنهاء الخبيرة تجميلة وتصدير للحساب</h3>
                <p className="text-xs text-rose-700 font-bold">بيوتي صالون حكيم للسيدات VIP 👑</p>
              </div>
            </div>

            {/* Ticket & Customer Summary Card */}
            <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 space-y-2.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">العميل:</span>
                <span className="font-black text-rose-700 text-sm">{activeTicket.customerName}</span>
              </div>
              {activeTicket.customerPhone && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">الهاتف:</span>
                  <span className="font-mono text-slate-700">{activeTicket.customerPhone}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">رقم التذكرة:</span>
                <span className="font-mono font-bold text-slate-900">#{activeTicket.ticketNumber}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">الخدمات المنفذة:</span>
                <span className="text-slate-800 font-bold">{ticketServices.length} خدمات وبكجات</span>
              </div>
              <div className="flex justify-between items-center border-t border-slate-200 pt-2.5 font-black">
                <span className="text-slate-700 text-xs">المطلوب تحصيله عند الكاشير:</span>
                <span className="font-mono text-lg text-rose-600">{activeTicket.finalAmount} ج.م</span>
              </div>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              هل انتهيت من كافة متطلبات الخبيرة تجميلة والعناية للزبون وتريد تصدير التذكرة فوراً لشاشة الكاشير للتحصيل وإعادة حالة الكرسي إلى متاح لاستقبال الزبون التالي؟
            </p>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                disabled={actionLoading}
                onClick={executeFinishChair}
                className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 hover:from-emerald-500 hover:to-emerald-400 text-white font-black text-xs transition shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                <span>{actionLoading ? "جارٍ التصدير للكاشير..." : "تأكيد وتصدير للكاشير 🚀"}</span>
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setShowFinishModal(false)}
                className="py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-100 text-slate-700 font-bold text-xs transition border border-slate-200 cursor-pointer"
              >
                تراجع / استمرار الخبيرة تجميلة ❌
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          3. LUXURY VIP FLOATING TOAST NOTIFICATION (NO WINDOWS ALERTS!)
         ───────────────────────────────────────────────────────────── */}
      {toast && (
        <div
          className="fixed top-6 left-1/2 -translate-x-1/2 z-50 max-w-md w-[92%] sm:w-auto animate-fade-in font-sans"
          dir="rtl"
        >
          <div
            className={`py-3 px-5 rounded-2xl shadow-2xl border backdrop-blur-xl flex items-center gap-3 text-xs font-black ${
              toast.type === "success"
                ? "bg-emerald-950/90 border-emerald-500/60 text-emerald-800 shadow-emerald-950/50"
                : toast.type === "error"
                ? "bg-rose-950/90 border-rose-500/60 text-rose-700 shadow-rose-950/50"
                : "bg-rose-950/90 border-rose-500/60 text-rose-700 shadow-rose-950/50"
            }`}
          >
            <span className="text-base">
              {toast.type === "success" ? "✅" : toast.type === "error" ? "⚠️" : "ℹ️"}
            </span>
            <span className="flex-1 leading-relaxed">{toast.message}</span>
            <button
              onClick={() => setToast(null)}
              className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
