"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  Phone,
  MapPin,
  Share2,
  UserPlus,
  Copy,
  Check,
  QrCode,
  Printer,
  Radio,
  Sparkles,
  ChevronLeft,
  Smartphone,
  Monitor,
  Apple,
  X,
  Scissors,
  Clock,
  ShieldCheck,
  Briefcase,
  Download,
  ExternalLink,
  Calendar,
} from "lucide-react";
import PrintableCard from "@/components/PrintableCard";

type QrTargetMode = "install" | "website" | "maps";

export default function HakimSmartCardPage() {
  const [settings, setSettings] = useState<any>(null);
  const [branch, setBranch] = useState<any>(null);
  const defaultOrigin = (process.env.NEXT_PUBLIC_APP_URL || "https://hakim-rho.vercel.app").replace(/\/+$/, "");
  const [origin, setOrigin] = useState<string>(defaultOrigin);

  const [qrMode, setQrMode] = useState<QrTargetMode>("install");
  const [qrWebsiteUrl, setQrWebsiteUrl] = useState<string>("");
  const [qrInstallUrl, setQrInstallUrl] = useState<string>("");
  const [qrMapsUrl, setQrMapsUrl] = useState<string>("");

  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showMobileModal, setShowMobileModal] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }

    const handleBeforeInstall = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data.settings) {
          setSettings(data.settings);
        }
      })
      .catch(console.error);

    fetch("/api/branches")
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.branches) && data.branches.length > 0) {
          setBranch(data.branches[0]);
        }
      })
      .catch(() => {});

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const studioNameAr = settings?.salonNameAr || "بيوتي صالون حكيم للسيدات VIP - حدائق القبة";
  const studioNameEn = settings?.salonNameEn || "BEAUTY SALON HAKIM";
  const phone = settings?.hotline || settings?.hadayekPhone || "01145899775";
  const whatsapp = settings?.whatsappNumber || phone;
  const address =
    branch?.address || "37 شارع الجراج، متفرع من شارع مصر والسودان، حدائق القبة، القاهرة";
  const mapsLink =
    branch?.googleMapsUrl || settings?.facebookUrl || "https://share.google/TjgjC0Uu23ByZY5Hz";

  useEffect(() => {
    const base = typeof window !== "undefined" ? window.location.origin : origin;

    QRCode.toDataURL(`${base}/?source=hakim_app_install`, {
      width: 520,
      margin: 2,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then(setQrInstallUrl)
      .catch(console.error);

    QRCode.toDataURL(`${base}/?ref=smart_card`, {
      width: 520,
      margin: 2,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then(setQrWebsiteUrl)
      .catch(console.error);

    QRCode.toDataURL(mapsLink, {
      width: 520,
      margin: 2,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then(setQrMapsUrl)
      .catch(console.error);
  }, [mapsLink]);

  const activeQrSrc =
    qrMode === "install" ? qrInstallUrl : qrMode === "website" ? qrWebsiteUrl : qrMapsUrl;

  const activeQrCaption =
    qrMode === "install"
      ? "مسح مباشر لفتح الصالون وتثبيت التطبيق على iPhone & Android 📱"
      : qrMode === "website"
      ? "مسح مباشر لفتح الموقع واستعراض الخدمات والحجز أونلاين ✂️"
      : "مسح مباشر للوصول إلى لوكيشن بيوتي صالون حكيم بحدائق القبة 📍";

  const handleInstallMobileApp = async () => {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === "accepted") {
          setDeferredPrompt(null);
          return;
        }
      } catch {
        // Fallback to detailed guide modal
      }
    }
    setShowMobileModal(true);
  };

  const handleDownloadQrPng = () => {
    if (!activeQrSrc) return;
    const link = document.createElement("a");
    link.href = activeQrSrc;
    link.download = `HAKIM-QR-${qrMode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    const shareUrl = `${origin}/card`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "بيوتي صالون حكيم للسيدات VIP • حدائق القبة",
          text: "احجز موعدك الآن أو ثبّت تطبيق بيوتي صالون حكيم للسيدات VIP",
          url: shareUrl,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleDownloadVCard = () => {
    const vcardLines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "FN:بيوتي صالون حكيم للسيدات VIP - حدائق القبة",
      "ORG:BEAUTY SALON HAKIM",
      `TEL;TYPE=CELL,VOICE:${phone}`,
      `ADR;TYPE=WORK:;;${address};القاهرة;;مصر`,
      `URL:${origin}`,
      "NOTE:الثلاثاء - الأحد (1 ظهراً - 1 صباحاً) | العطلة الأسبوعية الإثنين",
      "END:VCARD",
    ].join("\n");

    const blob = new Blob([vcardLines], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Hakim-Beauty-Salon.vcf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#fffcfd] text-slate-900 relative overflow-hidden py-6 px-3 sm:px-5"
    >
      {/* Subtle White-Luxury Architectural Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-rose-200/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-emerald-200/15 rounded-full blur-3xl" />
      </div>

      <div className="max-w-xl mx-auto relative z-10 space-y-5">
        {/* Top Bar Navigation */}
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-950 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-sm transition"
          >
            <ChevronLeft size={15} className="rotate-180 text-rose-700" />
            <span>الرئيسية والحجز</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPrintModal(true)}
              className="inline-flex items-center gap-1.5 text-xs font-black text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3.5 py-2 rounded-xl shadow-sm transition cursor-pointer"
            >
              <Printer size={14} className="text-rose-700" />
              <span>طباعة ستاند وكارت VIP</span>
            </button>

            <button
              onClick={handleShare}
              className="p-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 shadow-sm transition cursor-pointer"
              title="مشاركة رابط الكارت"
            >
              {copiedUrl ? <Check size={16} className="text-emerald-600" /> : <Share2 size={16} />}
            </button>
          </div>
        </div>

        {/* ── 1. ARCHITECTURAL LUXURY PROFILE HEADER ── */}
        <section className="text-center p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xl shadow-slate-200/40 relative overflow-hidden">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-[10px] font-black text-rose-900 mb-3">
            <Radio size={12} className="text-rose-600 animate-pulse" />
            <span>كارت حكيم الذكي • Smart Card &amp; QR Hub</span>
          </div>

          <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-2 border-rose-400/70 bg-white shadow-md p-0.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/hakim-logo.jpg"
              alt={studioNameEn}
              className="w-full h-full object-cover rounded-full"
            />
          </div>

          <h1 className="text-xl font-black text-slate-900 mt-3">{studioNameAr}</h1>
          <p className="text-[11px] font-black tracking-[0.18em] text-rose-700 font-sans mt-0.5">
            {studioNameEn}
          </p>
          <p className="text-xs text-slate-500 mt-2 max-w-sm mx-auto leading-relaxed">
            مركز متكامل لتصفيف الشعر والصبغات والبروتين، الهيدرافيشال والذهب للبشرة، الأظافر
            والميكاب، والحمام المغربي والسبا للسيدات في قلب حدائق القبة.
          </p>

          {/* Primary Card Actions */}
          <div className="grid grid-cols-2 gap-2.5 mt-5">
            <button
              onClick={handleDownloadVCard}
              className="py-3 px-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition cursor-pointer"
            >
              <UserPlus size={15} className="text-rose-400" />
              <span>حفظ رقم الصالون بالهاتف</span>
            </button>

            <a
              href={`tel:${phone}`}
              className="py-3 px-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
            >
              <Phone size={15} className="text-emerald-700" />
              <span className="font-mono">{phone}</span>
            </a>
          </div>
        </section>

        {/* ── 2. THE OFFICIAL SCANNABLE QR & APP INSTALLER HUB ── */}
        <section className="p-5 sm:p-6 rounded-3xl bg-white border-2 border-rose-300/80 shadow-xl shadow-rose-900/5 text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black">
            <QrCode size={14} className="text-emerald-600" />
            <span>كود الـ QR المعتمد لفتح الموقع وتثبيت التطبيق</span>
          </div>

          {/* QR Target Switcher */}
          <div className="bg-slate-100 p-1 rounded-2xl grid grid-cols-3 gap-1 text-[11px] font-black">
            <button
              onClick={() => setQrMode("install")}
              className={`py-2 px-2 rounded-xl transition cursor-pointer ${
                qrMode === "install"
                  ? "bg-white text-slate-900 shadow-sm border border-slate-200"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              📱 تثبيت التطبيق
            </button>
            <button
              onClick={() => setQrMode("website")}
              className={`py-2 px-2 rounded-xl transition cursor-pointer ${
                qrMode === "website"
                  ? "bg-white text-slate-900 shadow-sm border border-slate-200"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              🌐 فتح الموقع
            </button>
            <button
              onClick={() => setQrMode("maps")}
              className={`py-2 px-2 rounded-xl transition cursor-pointer ${
                qrMode === "maps"
                  ? "bg-white text-slate-900 shadow-sm border border-slate-200"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              📍 خرائط Google
            </button>
          </div>

          {/* Crystal Clear QR Container */}
          <div className="flex justify-center">
            <div className="p-4 bg-white rounded-3xl shadow-lg border-2 border-rose-400/70 inline-block">
              {activeQrSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeQrSrc}
                  alt="HAKIM Official QR Code"
                  className="w-52 h-52 sm:w-56 sm:h-56 object-contain rounded-xl"
                />
              ) : (
                <div className="w-52 h-52 flex items-center justify-center text-slate-500 text-xs font-bold">
                  جاري توليد الـ QR...
                </div>
              )}
            </div>
          </div>

          <p className="text-xs font-bold text-slate-700 max-w-sm mx-auto leading-relaxed">
            {activeQrCaption}
          </p>

          {/* Direct Install Buttons: Mobile PWA (Android & iPhone) + Windows Desktop Shortcut */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              onClick={handleInstallMobileApp}
              className="py-3 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs flex items-center justify-center gap-2 shadow-md active:scale-95 transition cursor-pointer"
            >
              <Smartphone size={16} className="text-emerald-400" />
              <span>تثبيت تطبيق الموبايل (iOS / Android)</span>
            </button>

            <a
              href="/api/desktop-installer"
              download="Install-HakimSalon.bat"
              className="py-3 px-4 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-950 border border-rose-300 font-black text-xs flex items-center justify-center gap-2 shadow-sm active:scale-95 transition"
            >
              <Monitor size={16} className="text-rose-700" />
              <span>تنزيل أيقونة الديسكتوب (Windows)</span>
            </a>
          </div>

          {/* Save QR PNG & Print Stand */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={handleDownloadQrPng}
              disabled={!activeQrSrc}
              className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Download size={14} className="text-slate-600" />
              <span>حفظ صورة الـ QR</span>
            </button>

            <button
              onClick={() => setShowPrintModal(true)}
              className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Printer size={14} className="text-rose-700" />
              <span>طباعة ستاند الاستقبال</span>
            </button>
          </div>
        </section>

        {/* ── 3. QUICK LINKS & OFFICIAL STUDIO PORTALS ── */}
        <section className="space-y-2.5">
          <h2 className="text-xs font-black text-slate-600 flex items-center gap-2 px-1">
            <Sparkles size={14} className="text-rose-600" />
            <span>الوصول السريع لخدمات بيوتي صالون حكيم</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <Link
              href="/"
              className="p-3.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 flex flex-col items-center text-center gap-1.5 shadow-sm transition group"
            >
              <div className="w-10 h-10 rounded-2xl bg-slate-900 text-rose-400 flex items-center justify-center group-hover:scale-105 transition">
                <Calendar size={18} />
              </div>
              <span className="text-xs font-black text-slate-900">احجز موعدك الآن</span>
              <span className="text-[10px] text-slate-500">القائمة والعروض</span>
            </Link>

            <a
              href={`https://wa.me/2${whatsapp}?text=${encodeURIComponent(
                "مرحباً بيوتي صالون حكيم للسيدات VIP، أرغب في الاستفسار أو الحجز"
              )}`}
              target="_blank"
              rel="noreferrer"
              className="p-3.5 rounded-2xl bg-emerald-50/70 hover:bg-emerald-50 border border-emerald-200 flex flex-col items-center text-center gap-1.5 shadow-sm transition group"
            >
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center group-hover:scale-105 transition font-black text-lg">
                💬
              </div>
              <span className="text-xs font-black text-emerald-900">واتساب مباشر</span>
              <span className="text-[10px] text-emerald-700 font-mono">{whatsapp}</span>
            </a>

            <a
              href={mapsLink}
              target="_blank"
              rel="noreferrer"
              className="p-3.5 rounded-2xl bg-rose-50/70 hover:bg-rose-50 border border-rose-200 flex flex-col items-center text-center gap-1.5 shadow-sm transition group"
            >
              <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center group-hover:scale-105 transition">
                <MapPin size={18} />
              </div>
              <span className="text-xs font-black text-rose-950">خرائط Google</span>
              <span className="text-[10px] text-rose-800">حدائق القبة</span>
            </a>

            <button
              onClick={handleCopyPhone}
              className="p-3.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 flex flex-col items-center text-center gap-1.5 shadow-sm transition group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center group-hover:scale-105 transition">
                {copiedPhone ? (
                  <Check size={18} className="text-emerald-600" />
                ) : (
                  <Copy size={18} />
                )}
              </div>
              <span className="text-xs font-black text-slate-900">
                {copiedPhone ? "تم نسخ الرقم!" : "نسخ الهاتف"}
              </span>
              <span className="text-[10px] text-slate-500 font-mono">{phone}</span>
            </button>

            <Link
              href="/careers"
              className="p-3.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 flex flex-col items-center text-center gap-1.5 shadow-sm transition group"
            >
              <div className="w-10 h-10 rounded-2xl bg-slate-100 text-rose-700 flex items-center justify-center group-hover:scale-105 transition">
                <Briefcase size={18} />
              </div>
              <span className="text-xs font-black text-slate-900">بوابة التوظيف</span>
              <span className="text-[10px] text-slate-500">انضم لفريقنا</span>
            </Link>

            <Link
              href="/login"
              className="p-3.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 flex flex-col items-center text-center gap-1.5 shadow-sm transition group"
            >
              <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center group-hover:scale-105 transition">
                <ShieldCheck size={18} />
              </div>
              <span className="text-xs font-black text-slate-900">بوابة الطاقم</span>
              <span className="text-[10px] text-slate-500">الإدارة والكاشير</span>
            </Link>
          </div>
        </section>

        {/* ── 4. BRANCH LOCATION & HOURS ── */}
        <section className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-[10px] font-black">
                <Scissors size={11} />
                <span>فرع حدائق القبة المعتمد</span>
              </span>
              <h3 className="text-sm font-black text-slate-900 mt-1.5">
                بيوتي صالون حكيم للسيدات VIP
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{address}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-1.5 text-slate-700 font-bold">
              <Clock size={14} className="text-rose-600" />
              <span>الثلاثاء – الأحد: 1:00 ظهراً – 1:00 صباحاً</span>
            </div>
            <span className="text-[11px] font-black text-rose-600 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full">
              العطلة: الإثنين
            </span>
          </div>

          <a
            href={mapsLink}
            target="_blank"
            rel="noreferrer"
            className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black flex items-center justify-center gap-2 transition"
          >
            <MapPin size={14} className="text-rose-400" />
            <span>فتح الاتجاهات على Google Maps</span>
            <ExternalLink size={12} />
          </a>
        </section>

        {/* Footer & Official Orca Tech Signature */}
        <footer className="border-t border-rose-200 bg-white py-4 px-4 text-center space-y-1.5 rounded-3xl shadow-sm">
          <p className="text-[11px] text-slate-700 font-medium">
            تصميم وتطوير المنظومة الذكية:{" "}
            <strong className="text-slate-950 font-black">م / حمزة عباس</strong> — شركة{" "}
            <strong className="text-rose-700 font-black">
              أوركا للحلول البرمجية والذكاء الاصطناعي (Orca Tech) 🐬
            </strong>
          </p>
          <p className="text-[10px] text-rose-700 font-mono font-black">
            خدمة الدعم الفني المباشر وتطوير الأنظمة: 01018671000
          </p>
          <p className="text-[10px] text-slate-400 font-semibold">
            جميع الحقوق محفوظة © {new Date().getFullYear()} لـ {studioNameEn} — حدائق القبة
          </p>
        </footer>
      </div>

      {/* ── Mobile PWA Installation Help Modal (White Luxury) ── */}
      {showMobileModal && (
        <div
          dir="rtl"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl text-slate-900 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Smartphone size={20} className="text-emerald-600" />
                <h3 className="text-base font-black text-slate-900">
                  تثبيت تطبيق بيوتي صالون حكيم على الهاتف
                </h3>
              </div>
              <button
                onClick={() => setShowMobileModal(false)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              {/* Android */}
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                <div className="font-black text-emerald-900 flex items-center gap-1.5">
                  <Smartphone size={15} className="text-emerald-700" />
                  <span>لهواتف أندرويد (Google Chrome):</span>
                </div>
                <p className="text-[11px] text-emerald-900/80 leading-relaxed">
                  اضغط على زر القائمة (<strong>⋮</strong>) أعلى متصفح Chrome ثم اختر{" "}
                  <strong>&quot;تثبيت التطبيق&quot;</strong> (Install App) أو{" "}
                  <strong>&quot;إضافة إلى الشاشة الرئيسية&quot;</strong>.
                </p>
              </div>

              {/* iOS */}
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 space-y-1.5">
                <div className="font-black text-rose-950 flex items-center gap-1.5">
                  <Apple size={15} className="text-rose-700" />
                  <span>لهواتف آيفون وآيباد (Safari):</span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-[11px] text-rose-950/85 pr-1 leading-relaxed">
                  <li>
                    افتح الموقع مباشرة في متصفح <strong>Safari</strong>.
                  </li>
                  <li>
                    اضغط على زر المشاركة (أيقونة المربع وسهم لأعلى <strong>⬆️</strong>) أسفل الشاشة.
                  </li>
                  <li>
                    <strong>اسحب القائمة لأسفل (Scroll Down)</strong> ثم اختر{" "}
                    <strong>&quot;إضافة إلى الصفحة الرئيسية ➕&quot;</strong> (Add to Home Screen).
                  </li>
                  <li>
                    اضغط <strong>&quot;إضافة&quot; (Add)</strong> وسيظهر تطبيق بيوتي صالون حكيم على شاشتك فوراً.
                  </li>
                </ol>
              </div>

              {/* Windows Desktop */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                <div>
                  <p className="font-black text-slate-900 text-[11px]">
                    تثبيت على كمبيوتر ويندوز؟
                  </p>
                  <p className="text-[10px] text-slate-500">أيقونة تشغيل فورية على سطح المكتب</p>
                </div>
                <a
                  href="/api/desktop-installer"
                  download="Install-HakimSalon.bat"
                  className="px-3 py-2 rounded-xl bg-slate-900 text-white text-[11px] font-black flex items-center gap-1.5 shrink-0"
                >
                  <Monitor size={13} className="text-rose-400" />
                  <span>تحميل الأيقونة</span>
                </a>
              </div>
            </div>

            <button
              onClick={() => setShowMobileModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black cursor-pointer"
            >
              تم الفهم
            </button>
          </div>
        </div>
      )}

      {/* ── Printable Stand & VIP Pocket Card Modal ── */}
      {showPrintModal && (
        <PrintableCard settings={settings} onClose={() => setShowPrintModal(false)} />
      )}
    </main>
  );
}
