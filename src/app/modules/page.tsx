"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { categoryInfo, Category, questions } from "@/data/questions";

// ============================================================
// الإعدادات الرسمية للمباراة — مرجع مشترك
// ============================================================
export const OFFICIAL_EXAMS = [
  {
    id: "matiere",
    title: "اختبار في المادة",
    subtitle: "اللغة العربية",
    icon: "📖",
    coefficient: 6,
    durationMinutes: 60,
    categories: ["nahw", "sarf", "balagha", "adab"] as Category[],
    color: "#10b981",
    glow: "rgba(16,185,129,0.18)",
    desc: "النحو · الصرف · البلاغة · الأدب",
  },
  {
    id: "didactique",
    title: "اختبار في ديداكتيك المادة",
    subtitle: "ديداكتيك اللغة العربية",
    icon: "🎓",
    coefficient: 3,
    durationMinutes: 45,
    categories: ["didactique"] as Category[],
    color: "#f59e0b",
    glow: "rgba(245,158,11,0.18)",
    desc: "منهجية التدريس · الجذاذات · التقويم",
  },
];

// ============================================================
// Helper — build quiz URL with all params
// ============================================================
function buildQuizUrl(ex: typeof OFFICIAL_EXAMS[0], mode: "practice" | "exam") {
  return `/quiz?categories=${ex.categories.join(",")}&mode=${mode}&duration=${ex.durationMinutes}&coeff=${ex.coefficient}&title=${encodeURIComponent(ex.title)}`;
}

function hexToRgb(hex: string) {
  return `${parseInt(hex.slice(1,3),16)},${parseInt(hex.slice(3,5),16)},${parseInt(hex.slice(5,7),16)}`;
}
function darken(hex: string) {
  const r = Math.max(0,parseInt(hex.slice(1,3),16)-40);
  const g = Math.max(0,parseInt(hex.slice(3,5),16)-40);
  const b = Math.max(0,parseInt(hex.slice(5,7),16)-40);
  return `#${r.toString(16).padStart(2,"0")}${g.toString(16).padStart(2,"0")}${b.toString(16).padStart(2,"0")}`;
}

// ============================================================
// Badge composant
// ============================================================
function Badge({ label, color }: { label: string; color: string }) {
  return (
    <span style={{
      fontSize: "0.75rem", fontWeight: 700, padding: "0.25rem 0.7rem",
      borderRadius: "2rem", border: `1px solid ${color}44`,
      background: `${color}18`, color,
    }}>{label}</span>
  );
}

// ============================================================
// Main content
// ============================================================
function ModulesContent() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") || "official"; // "official" | "practice"

  return (
    <main style={{ minHeight: "100vh", padding: "2rem 1rem", paddingTop: "3.5rem" }}>
      <div style={{ maxWidth: 960, margin: "0 auto" }}>

        {/* Back */}
        <Link href="/" style={{ textDecoration: "none", color: "var(--text-secondary)", fontSize: "0.88rem", display: "inline-flex", alignItems: "center", gap: "0.4rem", marginBottom: "2rem" }}>
          ← العودة للرئيسية
        </Link>

        {/* Page header */}
        <div style={{ marginBottom: "2.5rem" }}>
          <h1 style={{ fontSize: "clamp(1.7rem,4vw,2.4rem)", fontWeight: 900, marginBottom: "0.4rem" }}>
            🏆 وحدات التحضير للمباراة
          </h1>
          <p style={{ color: "var(--text-secondary)" }}>
            محاكاة دقيقة لهيكل المباراة الرسمية — التوقيت والمعامل والمحتوى
          </p>
        </div>

        {/* Tab switcher */}
        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "2.5rem", background: "rgba(255,255,255,0.05)", borderRadius: "0.75rem", padding: "0.3rem", width: "fit-content" }}>
          {[
            { id: "official", label: "⏱️ امتحانات رسمية", href: "/modules?tab=official" },
            { id: "practice", label: "📚 تدريب حر", href: "/modules?tab=practice" },
          ].map((t) => (
            <Link key={t.id} href={t.href} style={{ textDecoration: "none" }}>
              <button style={{
                padding: "0.55rem 1.3rem", borderRadius: "0.55rem", border: "none", cursor: "pointer",
                fontFamily: "'Tajawal', sans-serif", fontWeight: 700, fontSize: "0.9rem", transition: "all 0.2s",
                background: tab === t.id ? "rgba(16,185,129,0.2)" : "transparent",
                color: tab === t.id ? "#34d399" : "var(--text-secondary)",
                boxShadow: tab === t.id ? "0 0 0 1px rgba(16,185,129,0.3)" : "none",
              }}>{t.label}</button>
            </Link>
          ))}
        </div>

        {/* ============ TAB: OFFICIAL EXAMS ============ */}
        {tab === "official" && (
          <>
            {/* Alert banner */}
            <div className="glass-card" style={{ padding: "1rem 1.5rem", marginBottom: "2rem", borderColor: "rgba(245,158,11,0.3)", background: "rgba(245,158,11,0.06)", display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
              <span style={{ fontSize: "1.3rem", flexShrink: 0 }}>ℹ️</span>
              <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", lineHeight: 1.7, margin: 0 }}>
                هذه الاختبارات تُحاكي <strong style={{ color: "var(--text-primary)" }}>الهيكل الرسمي للمباراة</strong> من حيث المدة والمعامل. النقطة الإجمالية تُحسب بضرب نتيجتك في المعامل.
              </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
              {OFFICIAL_EXAMS.map((ex) => {
                const total = questions.filter((q) => ex.categories.includes(q.category)).length;
                return (
                  <div key={ex.id} className="glass-card" style={{
                    padding: "2rem", position: "relative", overflow: "hidden",
                    borderColor: `rgba(${hexToRgb(ex.color)},0.25)`,
                  }}>
                    {/* Glow */}
                    <div style={{ position: "absolute", top: 0, right: 0, width: "250px", height: "250px", background: `radial-gradient(circle, ${ex.glow}, transparent 70%)`, pointerEvents: "none" }} />

                    <div style={{ position: "relative" }}>
                      {/* Icon + badges row */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.25rem" }}>
                        <span style={{ fontSize: "2.8rem", lineHeight: 1 }}>{ex.icon}</span>
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", alignItems: "flex-end" }}>
                          <Badge label={`المعامل : ${ex.coefficient}`} color={ex.color} />
                          <Badge label={`⏱ ${ex.durationMinutes} دقيقة`} color={ex.color} />
                        </div>
                      </div>

                      <h2 style={{ fontWeight: 800, fontSize: "1.2rem", color: ex.color, marginBottom: "0.2rem" }}>
                        {ex.title}
                      </h2>
                      <p style={{ color: "var(--text-secondary)", fontSize: "0.82rem", marginBottom: "1rem" }}>
                        {ex.subtitle}
                      </p>

                      {/* Content pills */}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "1.5rem" }}>
                        {ex.desc.split(" · ").map((d) => (
                          <span key={d} style={{ fontSize: "0.78rem", padding: "0.2rem 0.7rem", borderRadius: "2rem", background: "rgba(255,255,255,0.07)", border: "1px solid var(--border)" }}>
                            {d}
                          </span>
                        ))}
                      </div>

                      {/* Stats row */}
                      <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem" }}>
                        {[
                          { label: "الأسئلة", val: `${total}` },
                          { label: "المعامل", val: `× ${ex.coefficient}` },
                          { label: "النقطة القصوى", val: `${20 * ex.coefficient}/20` },
                        ].map((s) => (
                          <div key={s.label} style={{ flex: 1, background: "rgba(255,255,255,0.04)", borderRadius: "0.5rem", padding: "0.6rem", textAlign: "center" }}>
                            <div style={{ fontWeight: 800, fontSize: "1rem", color: ex.color }}>{s.val}</div>
                            <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", marginTop: 2 }}>{s.label}</div>
                          </div>
                        ))}
                      </div>

                      {/* CTA buttons */}
                      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                        <Link href={buildQuizUrl(ex, "exam")} style={{ textDecoration: "none", flex: 1 }}>
                          <button className="btn-primary" style={{
                            width: "100%", fontSize: "0.95rem",
                            background: `linear-gradient(135deg, ${ex.color}, ${darken(ex.color)})`,
                          }}>
                            ⏱️ ابدأ الامتحان الرسمي
                          </button>
                        </Link>
                        <Link href={buildQuizUrl(ex, "practice")} style={{ textDecoration: "none" }}>
                          <button className="btn-secondary" style={{ fontSize: "0.88rem", padding: "0.65rem 1rem", whiteSpace: "nowrap" }}>
                            تدريب بدون توقيت
                          </button>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* ============ TAB: FREE PRACTICE ============ */}
        {tab === "practice" && (
          <div style={{ marginBottom: "3rem" }}>
            <h2 style={{ fontWeight: 700, fontSize: "1.1rem", color: "var(--text-secondary)", marginBottom: "1.25rem" }}>
              اختر مجالاً للتدريب الحر
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: "1rem" }}>
              {(Object.keys(categoryInfo) as Category[]).map((cat) => {
                const count = questions.filter((q) => q.category === cat).length;
                return (
                  <Link key={cat} href={`/quiz?categories=${cat}&mode=practice`} style={{ textDecoration: "none" }}>
                    <div className="glass-card category-card" style={{ padding: "1.4rem", textAlign: "center" }}>
                      <div style={{ fontSize: "2.2rem", marginBottom: "0.6rem" }}>{categoryInfo[cat].icon}</div>
                      <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "0.3rem" }}>{categoryInfo[cat].label}</div>
                      <div style={{ color: "var(--text-secondary)", fontSize: "0.78rem" }}>{count} سؤال</div>
                      <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", marginTop: "0.4rem", lineHeight: 1.5 }}>
                        {categoryInfo[cat].description}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </main>
  );
}

export default function ModulesPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-secondary)" }}>جارٍ التحميل...</div>}>
      <ModulesContent />
    </Suspense>
  );
}
