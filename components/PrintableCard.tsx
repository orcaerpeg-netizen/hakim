"use client";

import React, { useState, useEffect } from "react";
import QRCode from "qrcode";
import {
  Printer,
  X,
  Sparkles,
  Radio,
  ShieldCheck,
  MapPin,
  Smartphone,
  Scissors,
  Monitor,
} from "lucide-react";

interface PrintableCardProps {
  settings?: any;
  onClose?: () => void;
}

export default function PrintableCard({ settings, onClose }: PrintableCardProps) {
  const [qrUrl, setQrUrl] = useState<string>("");
  const [appQrUrl, setAppQrUrl] = useState<string>("");
  const [viewMode, setViewMode] = useState<"stand" | "pocket">("stand");
  const defaultOrigin = (process.env.NEXT_PUBLIC_APP_URL || "https://hakim-rho.vercel.app").replace(/\/+$/, "");
  const [displayHost, setDisplayHost] = useState<string>(defaultOrigin.replace(/^https?:\/\//i, ""));

  const phone = settings?.hotline || settings?.hadayekPhone || "01145899775";

  useEffect(() => {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : defaultOrigin;
    if (typeof window !== "undefined") {
      setDisplayHost(window.location.host);
    }

    const cardTarget = `${origin}/card`;
    const installTarget = `${origin}/?source=hakim_app_install`;

    QRCode.toDataURL(cardTarget, {
      width: 460,
      margin: 1,
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
    })
      .then((url) => setQrUrl(url))
      .catch((e) => console.error(e));

    QRCode.toDataURL(installTarget, {
      width: 400,
      margin: 1,
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
    })
      .then((url) => setAppQrUrl(url))
      .catch((e) => console.error(e));
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-md p-3 overflow-y-auto"
    >
      {/* ── Dynamic Embedded Print CSS for Acrylic Stand & Pocket PVC Card ── */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @page {
          size: ${viewMode === "stand" ? "148mm 210mm" : "85mm 55mm"};
          margin: 0 !important;
        }
        @media print {
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #0f172a !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            overflow: hidden !important;
          }
          body * {
            visibility: hidden !important;
          }
          #printable-stand-target,
          #printable-stand-target * {
            visibility: visible !important;
          }
          #printable-stand-target {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            height: 100% !important;
            margin: 0 !important;
            box-shadow: none !important;
            border-radius: 0 !important;
          }
        }
      `,
        }}
      />

      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-3xl shadow-2xl text-slate-900 relative my-auto flex flex-col max-h-[95vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700 shrink-0">
              <Sparkles size={20} />
            </div>
            <div>
              <h3 className="font-black text-base text-slate-900">
                طباعة ستاند الاستقبال والكاشير وكارت VIP
              </h3>
              <p className="text-xs text-slate-500">
                تصميم حكيم بيوتي الأبيض المعماري — جاهز للطباعة على الأكريليك أو كروت الـ PVC
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Switcher */}
            <div className="bg-slate-100 border border-slate-200 p-1 rounded-xl flex gap-1 text-xs">
              <button
                type="button"
                onClick={() => setViewMode("stand")}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  viewMode === "stand"
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                ستاند الاستقبال A5
              </button>
              <button
                type="button"
                onClick={() => setViewMode("pocket")}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  viewMode === "pocket"
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                كارت الجيب VIP
              </button>
            </div>

            {onClose && (
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                aria-label="إغلاق"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Modal Body: Luxury White Visual Preview Box */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 flex flex-col items-center justify-center bg-[#fff5f8]">
          {viewMode === "stand" ? (
            /* ── ARCHITECTURAL WHITE LUXURY ACRYLIC STAND (A5) ── */
            <div
              id="printable-stand-target"
              className="w-[310px] sm:w-[355px] rounded-[2rem] bg-white border-2 border-rose-400/70 shadow-2xl p-6 flex flex-col items-center justify-between text-center relative overflow-hidden"
              style={{
                aspectRatio: "1 / 1.48",
                boxShadow: "0 24px 60px -15px rgba(15, 23, 42, 0.14)",
              }}
            >
              {/* Soft Architectural Gold Framing */}
              <div className="absolute inset-2.5 rounded-[1.5rem] border border-rose-500/25 pointer-events-none" />
              <div className="absolute -top-16 -right-16 w-44 h-44 bg-rose-200/25 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-16 -left-16 w-44 h-44 bg-emerald-200/20 rounded-full blur-3xl pointer-events-none" />

              {/* TOP: Crest & Studio Name */}
              <div className="space-y-1.5 relative z-10 w-full pt-1">
                <div className="flex items-center justify-center gap-2.5">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-rose-400/70 bg-white shadow-sm shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/hakim-logo.jpg" alt="HAKIM" className="w-full h-full object-cover" />
                  </div>
                  <div className="text-right">
                    <h2 className="text-lg font-black text-slate-900 leading-tight">
                      بيوتي صالون حكيم للسيدات VIP
                    </h2>
                    <p className="text-[9.5px] font-black tracking-[0.18em] text-rose-700 uppercase font-sans">
                      BEAUTY SALON HAKIM
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-1.5 pt-1">
                  <div className="w-6 h-[1.5px] bg-gradient-to-r from-transparent to-rose-500" />
                  <Radio size={14} className="text-rose-600 animate-pulse" />
                  <span className="text-[11px] font-black text-slate-800">
                    امسح الكود للحجز وتثبيت التطبيق فوراً
                  </span>
                  <div className="w-6 h-[1.5px] bg-gradient-to-l from-transparent to-rose-500" />
                </div>
              </div>

              {/* CENTER: High-Resolution Dual/Main QR */}
              <div className="my-auto relative z-10 py-1">
                <div className="bg-white p-3.5 rounded-3xl shadow-xl border-2 border-slate-900/10 inline-block">
                  {qrUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrUrl}
                      alt="HAKIM Smart Card QR"
                      className="w-40 h-40 sm:w-44 sm:h-44 object-contain"
                    />
                  ) : (
                    <div className="w-40 h-40 flex items-center justify-center text-slate-800 font-bold text-xs">
                      جاري تجهيز الكود...
                    </div>
                  )}
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-[9.5px] font-black text-rose-900 font-sans">
                  <span>SCAN FOR WEB • iOS • ANDROID</span>
                </div>
              </div>

              {/* BOTTOM: Quick Feature Icons + Branch Address */}
              <div className="w-full relative z-10 space-y-2.5 pb-0.5">
                <div className="grid grid-cols-4 gap-1.5 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-xl bg-slate-900 text-rose-300 flex items-center justify-center shadow-sm">
                      <Scissors size={14} />
                    </div>
                    <span className="text-[8px] font-bold text-slate-700">حجز فوري</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shadow-sm">
                      <Smartphone size={14} />
                    </div>
                    <span className="text-[8px] font-bold text-slate-700">تثبيت PWA</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center shadow-sm">
                      <MapPin size={14} />
                    </div>
                    <span className="text-[8px] font-bold text-slate-700">حدائق القبة</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center shadow-sm">
                      <Monitor size={14} />
                    </div>
                    <span className="text-[8px] font-bold text-slate-700">نسخة الكمبيوتر</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-0.5">
                  <p className="text-[9.5px] font-black text-slate-800 flex items-center justify-center gap-1">
                    <ShieldCheck size={12} className="text-emerald-600" />
                    <span>37 شارع الجراج، حدائق القبة، القاهرة</span>
                  </p>
                  <p className="text-[9px] font-mono font-bold text-rose-700">
                    {phone} • الثلاثاء – الأحد (1م - 1ص) • العطلة الإثنين
                  </p>
                  <p className="text-[7.5px] font-bold text-slate-400">
                    تطوير: م / حمزة عباس — أوركا للحلول البرمجية (Orca Tech) 🐬 • 01018671000
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* ── POCKET VIP CARD (وجهين - أبيض × ذهبي) ── */
            <div id="printable-stand-target" className="space-y-4 my-2">
              {/* Front */}
              <div className="w-[330px] sm:w-[370px] h-[205px] rounded-2xl bg-white border-2 border-rose-400/70 shadow-xl p-4 flex flex-col justify-between text-right relative overflow-hidden">
                <div className="absolute inset-1.5 rounded-xl border border-rose-500/20 pointer-events-none" />
                <div className="flex justify-between items-start relative z-10">
                  <span className="text-[9px] font-mono font-black text-rose-800 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full">
                    HAKIM BEAUTY VIP PASS
                  </span>
                  <span className="text-[10px] text-slate-500 font-black tracking-widest font-sans">
                    HADAYEK EL KOBBA
                  </span>
                </div>

                <div className="my-auto flex items-center justify-center gap-3 relative z-10">
                  <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-rose-400/70 bg-white shadow-sm shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/hakim-logo.jpg" alt="HAKIM" className="w-full h-full object-cover" />
                  </div>
                  <div className="text-right">
                    <h4 className="text-base font-black text-slate-900">بيوتي صالون حكيم للسيدات VIP</h4>
                    <p className="text-[10px] font-black text-rose-700 tracking-wider font-sans">
                      BEAUTY SALON HAKIM
                    </p>
                    <p className="text-[10px] text-slate-500 font-bold mt-0.5">
                      قص شعر • لحية بالبخار • هيدرافيشال • سبا
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-end text-[9px] text-slate-600 font-mono border-t border-slate-100 pt-1.5 relative z-10">
                  <span className="font-bold text-slate-900">{phone}</span>
                  <span className="text-rose-700 font-bold">{displayHost}</span>
                </div>
              </div>

              {/* Back */}
              <div className="w-[330px] sm:w-[370px] h-[205px] rounded-2xl bg-[#fff9fb] border-2 border-slate-200 shadow-xl p-4 flex items-center justify-between text-right gap-3">
                <div className="bg-white p-2 rounded-2xl shadow-md border border-slate-200 shrink-0 text-center">
                  {(appQrUrl || qrUrl) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={appQrUrl || qrUrl} alt="HAKIM QR" className="w-24 h-24 object-contain" />
                  )}
                  <span className="block text-[7.5px] font-black text-slate-900 tracking-wider uppercase mt-0.5 font-sans">
                    SCAN FOR APP &amp; VIP
                  </span>
                </div>

                <div className="flex-1 space-y-1.5 text-slate-900">
                  <h4 className="text-xs font-black text-rose-800">عنوان بيوتي صالون حكيم ومواعيد العمل:</h4>
                  <div className="text-[10px] text-slate-700 space-y-1 leading-relaxed font-semibold">
                    <p>📍 37 شارع الجراج، متفرع من شارع مصر والسودان، حدائق القبة، القاهرة</p>
                    <p>🕐 الثلاثاء – الأحد: 1:00 ظهراً – 1:00 صباحاً (الإثنين عطلة)</p>
                  </div>
                  <div className="pt-1 text-[9px] text-emerald-700 font-black">
                    امسح الكود بالكاميرا لفتح الموقع وتثبيت التطبيق على أندرويد وآيفون!
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="p-4 border-t border-slate-100 bg-white flex flex-wrap gap-2">
          <button
            onClick={handlePrint}
            className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-black py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all text-xs cursor-pointer"
          >
            <Printer size={16} className="text-rose-400" />
            <span>طباعة {viewMode === "stand" ? "ستاند الاستقبال A5" : "كارت الـ VIP"} الآن</span>
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-5 rounded-xl text-xs cursor-pointer"
            >
              إغلاق
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
