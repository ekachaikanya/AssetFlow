/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Sparkles, 
  Globe, 
  ShieldCheck, 
  Cloud, 
  LogIn, 
  User as UserIcon, 
  Lock, 
  Sun, 
  Moon, 
  Monitor,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { User } from "../types";
import { Language, translations } from "../utils/translations";

interface LoginScreenProps {
  onLoginLocal: (userId: string) => void;
  onLoginGoogle: () => Promise<void>;
  allUsers: User[];
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: "light" | "dark" | "system";
  setTheme: (theme: "light" | "dark" | "system") => void;
  googleLoading: boolean;
}

export default function LoginScreen({
  onLoginLocal,
  onLoginGoogle,
  allUsers,
  language,
  setLanguage,
  theme,
  setTheme,
  googleLoading
}: LoginScreenProps) {
  const [selectedLocalUserId, setSelectedLocalUserId] = useState(allUsers[0]?.id || "USR-001");
  const [passcode, setPasscode] = useState("");
  const [errorLocal, setErrorLocal] = useState("");
  const [showBypassTip, setShowBypassTip] = useState(false);

  const t = translations[language];

  const handleLocalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate simple validation or direct access. Local Admin user "Ekachai K" bypasses or standard checking.
    // If passcode is specified but incorrect, trigger validation.
    // Let's accept blank (convenient bypass) or "admin123" / "admin" as valid passcodes.
    if (passcode && passcode !== "admin123" && passcode !== "admin") {
      setErrorLocal(language === "th" ? "รหัสผ่านไม่ถูกต้อง (ใบตรวจ: สามารถใช้ 'admin' หรือละเว้นได้)" : "Invalid passcode (Hint: use 'admin' or leave blank)");
      return;
    }
    setErrorLocal("");
    onLoginLocal(selectedLocalUserId);
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "administrator": return t.adminDev || "Admin Dev";
      case "it_staff": return t.itSupport || "IT Support";
      default: return t.generalStaff || "General Staff";
    }
  };

  return (
    <div className="w-full min-h-screen flex flex-col justify-between bg-slate-50 dark:bg-slate-950 font-sans antialiased text-slate-800 dark:text-slate-100 transition-colors duration-250 select-none overflow-y-auto">
      {/* Top utility row */}
      <header className="w-full max-w-7xl mx-auto px-6 py-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-4.5 h-4.5 text-white" />
          </div>
          <div>
            <h1 className="font-sans font-extrabold text-sm tracking-tight text-slate-800 dark:text-slate-100">
              {t.brandName}
            </h1>
            <p className="font-mono text-[9px] text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">
              {t.brandSub}
            </p>
          </div>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-4">
          {/* Lang */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1 shrink-0">
            <button
              onClick={() => setLanguage("en")}
              className={`px-3 py-1 text-[10px] rounded-lg font-sans font-bold cursor-pointer transition-all ${
                language === "en"
                  ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              🇬🇧 EN
            </button>
            <button
              onClick={() => setLanguage("th")}
              className={`px-3 py-1 text-[10px] rounded-lg font-sans font-bold cursor-pointer transition-all ${
                language === "th"
                  ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              🇹🇭 ไทย
            </button>
          </div>

          {/* Theme */}
          <div className="flex bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1">
            <button
              onClick={() => setTheme("light")}
              className={`p-1 text-xs rounded-lg transition-all cursor-pointer ${
                theme === "light"
                  ? "bg-white dark:bg-slate-800 text-amber-500 shadow-xs"
                  : "text-slate-400 hover:text-slate-800"
              }`}
              title="Light"
            >
              <Sun className="w-4 h-4" />
            </button>
            <button
              onClick={() => setTheme("dark")}
              className={`p-1 text-xs rounded-lg transition-all cursor-pointer ${
                theme === "dark"
                  ? "bg-white dark:bg-slate-800 text-indigo-500 shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              title="Dark"
            >
              <Moon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main card stage */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-6 py-8 flex flex-col justify-center items-center z-10">
        <div className="w-full text-center space-y-3 mb-8">
          <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-950/40 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-150 dark:border-indigo-900 mx-auto">
            <Sparkles className="w-7 h-7" />
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {language === "th" ? "ลงชื่อเข้าใช้ระบบ AssetCore" : "Sign In to AssetCore"}
          </h2>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
            {language === "th" 
              ? "ระบบจัดการและบันทึกคลังสินทรัพย์อุปกรณ์คอมพิวเตอร์ ประกันสินค้า และสิทธิ์ลิขสิทธิ์ซอฟต์แวร์สถาบัน"
              : "Bangkok University's IT Hardware Registry & Software License Seat Analytics System."}
          </p>
        </div>

        {/* Auth Double card module */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          
          {/* Card 1: Local Admin Security Bypass */}
          <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-850 shadow-sm flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-800 transition-all duration-200">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
                    {language === "th" ? "สิทธิ์ผู้ดูแลระบบท้องถิ่น (Local Sandbox)" : "Local Roster Accounts"}
                  </h3>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono font-bold uppercase tracking-wider">
                    {language === "th" ? "สำหรับพนักงานและคณาจารย์ในระบบ" : "IN-DATABASE LOCAL BYPASS"}
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                {language === "th" 
                  ? "เลือกสวมบทบาทสิทธิ์ผู้ใช้ในระบบเพื่อเข้าถึงข้อมูลแบบจัดเก็บชั่วคราวในเบราว์เซอร์ทันที ไม่จำเป็นต้องตั้งค่าเครือข่าย"
                  : "Sign in instantly using the pre-configured local staff/admin register. Saves changes into secure browser localStorage."}
              </p>

              <form onSubmit={handleLocalSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                    {language === "th" ? "เลือกชื่อเจ้าหน้าที่ / ระดับสิทธิ์" : "Select Staff Actor"}
                  </label>
                  <select
                    value={selectedLocalUserId}
                    onChange={(e) => setSelectedLocalUserId(e.target.value)}
                    className="w-full text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 cursor-pointer font-semibold shadow-2xs"
                  >
                    {allUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({getRoleLabel(u.role)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 relative">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      {language === "th" ? "รหัสผ่านผู้ดูแลระบบ (Passcode)" : "Security PIN / Passcode (Optional)"}
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowBypassTip(!showBypassTip)}
                      className="text-[9px] font-bold text-indigo-600 hover:underline cursor-pointer"
                    >
                      {language === "th" ? "ใบตรวจสอบรหัส?" : "Hint / Tip?"}
                    </button>
                  </div>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="password"
                      placeholder={language === "th" ? "พิมพ์ 'admin' หรือปล่อยว่างเพื่อผ่านสัจจะ" : "Type 'admin' or leave empty"}
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      className="w-full text-xs pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                  {showBypassTip && (
                    <div className="text-[10px] text-indigo-700 bg-indigo-50/50 p-2 rounded-lg border border-indigo-150 animate-fade-in">
                      {language === "th" 
                        ? "ระบบจำลองสามารถล็อคอินโดยพิมพ์ 'admin' หรือง่ายที่สุดคือการกดปุ่ม 'เข้าสู่ระบบพื้นที่พัฒนา' ด้านล่างได้โดยตรง"
                        : "For developer convenience, you can specify any password, type 'admin' or simply leave it blank and press the enter button."}
                    </div>
                  )}
                </div>

                {errorLocal && (
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-rose-50 border border-rose-100 text-rose-850 text-[11px] font-medium leading-relaxed">
                    <AlertCircle className="w-4 h-4 text-rose-500" />
                    <span>{errorLocal}</span>
                  </div>
                )}
              </form>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={handleLocalSubmit}
                className="w-full py-2.5 bg-slate-950 dark:bg-slate-800 hover:bg-slate-900 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                {language === "th" ? "เข้าสวมสิทธิ์ทำงานผู้ใช้" : "Access Selected Role Workspace"}
              </button>
            </div>
          </section>

          {/* Card 2: Google SSO Authentication Block */}
          <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-850 shadow-sm flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-800 transition-all duration-200 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Cloud className="w-40 h-40 text-indigo-500" />
            </div>

            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-orange-50 dark:bg-orange-950/50 rounded-xl text-orange-500 border border-orange-100 dark:border-orange-900">
                  <Cloud className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
                    {language === "th" ? "ล๊อคอินผ่าน Google SSO" : "Google Cloud SSO Login"}
                  </h3>
                  <p className="text-[10px] text-amber-500 dark:text-amber-400 font-mono font-bold uppercase tracking-wider">
                    {language === "th" ? "การซิงค์ข้อมูลบนคลาวด์แบบปลอดภัย" : "LIVE CLOUD PERSISTENCE"}
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                {language === "th" 
                  ? "ซิงค์คลังทะเบียนทรัพยากรมหาวิทยาลัยกรุงเทพของคุณโดยตรงกับเซิร์ฟเวอร์ฐานข้อมูลกล้วยน้ำไทและรังสิต (Google Firebase) ช่วยให้อุปกรณ์ ประวัติ และลิขสิทธิ์ปลอดภัยในคลาวด์"
                  : "Connect your official Google account credentials to unlock server-side Firebase Cloud DB writes. Automatically updates and syncs states globally in real-time."}
              </p>

              <div className="space-y-4 bg-slate-50/70 dark:bg-slate-950/30 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="flex gap-2.5 items-start">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-slate-650 dark:text-slate-400 leading-normal">
                    {language === "th" 
                      ? "การตรวจสอบสิทธิ์และกุญแจฐานข้อมูลปลอดภัยด้วยสถาปัตยกรรม Zero-Trust"
                      : "Attribute-Based Access Control verified through Google security layers."}
                  </p>
                </div>
                <div className="flex gap-2.5 items-start">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-slate-650 dark:text-slate-400 leading-normal">
                    {language === "th" 
                      ? "อัปเดตแบบทันทีทันใด (Real-Time Synchronized) ระหว่างผู้ปฏิบัติการและช่างเทคนิค"
                      : "Syncs inventory instantly between multiple university technicians."}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 relative z-10">
              <button
                type="button"
                onClick={onLoginGoogle}
                disabled={googleLoading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm shadow-indigo-600/10 transition-all cursor-pointer disabled:opacity-50"
              >
                {googleLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.87-2.6-2.3-4.53 5.84-4.53z" />
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.85 2.99c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                )}
                {googleLoading 
                  ? (language === "th" ? "กำลังตรวจสอบข้อมูล Google..." : "Verifying SSO...")
                  : (language === "th" ? "ลงชื่อเข้าใช้ด้วย Google SSO" : "Connect official Google SSO")}
              </button>
            </div>
          </section>

        </div>
      </main>

      {/* Footer footer info credits */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 border-t border-slate-150 dark:border-slate-850 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
        <p className="font-sans">
          &copy; 2026 <strong>Bangkok University IT Division</strong>. All Rights Reserved.
        </p>
        <div className="flex gap-4 font-semibold text-slate-400">
          <span>{language === "th" ? "การคุ้มครองข้อมูล PDPA" : "University PDPA Secure"}</span>
          <span>•</span>
          <span>{language === "th" ? "เวอร์ชันระบบ MVP 1.1.0" : "MVP Release 1.1.0"}</span>
        </div>
      </footer>
    </div>
  );
}
