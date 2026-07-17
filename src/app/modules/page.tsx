"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { categoryInfo, Category, questions } from "@/data/questions";

const modules = [
  {
    id: "revision",
    title: "الجانب المعرفي",
    subtitle: "Connaissances linguistiques",
    icon: "📖",
    desc: "تعمّق في قواعد اللغة العربية من نحو وصرف وبلاغة وأدب",
    categories: ["nahw", "sarf", "balagha", "adab"] as Category[],
    color: "#10b981",
    glow: "rgba(16,185,129,0.2)",
  },
  {
    id: "didactique",
    title: "ديداكتيك اللغة العربية",
    subtitle: "Didactique",
    icon: "🎓",
    desc: "منهجية التدريس، بناء الجذاذات، التقويم، وتدبير القسم",
    categories: ["didactique"] as Category[],
    color: "#f59e0b",
    glow: "rgba(245,158,11,0.2)",
  },
  {
    id: "exam",
    title: "الامتحانات التجريبية",
    subtitle: "Examens blancs",
    icon: "📋",
    desc: "أسئلة من مسابقات حقيقية مع توقيت زمني لمحاكاة يوم المباراة",
    categories: ["exam"] as Category[],
    color: "#8b5cf6",
    glow: "rgba(139,92,246,0.2)",
  },
];

function ModulesContent() {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode");
  const isExamMode = mode === "exam";

  return (
    <main style={{ minHeight: "100vh", padding: "2rem 1rem", paddingTop: "4rem" }}>
      {/* Header */}
      <div style={{ maxWidth: 900, margin: "0 auto", marginBottom: "3rem" }}>
        <Link href="/" style={{ textDecoration: "none", color: "var(--text-secondary)", fontSize: "0.9rem", display: "inline-flex", alignItems: "center", gap: "0.4rem", marginBottom: "1.5rem" }}>
          ← العودة للرئيسية
        </Link>
        <h1 style={{ fontSize: "clamp(1.8rem,4vw,2.5rem)", fontWeight: 900, marginBottom: "0.5rem" }}>
          {isExamMode ? "⏱️ محاكاة الامتحان" : "📚 اختر وحدتك"}
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1rem" }}>
          {isExamMode
            ? "اختر مجالاً للبدء بامتحان تجريبي مؤقت"
            : "كل وحدة تحتوي على أسئلة مع شرح تفصيلي لكل إجابة"}
        </p>
      </div>

      {/* Module Cards */}
      <div
        style={{
          maxWidth: 900,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
          gap: "1.5rem",
          marginBottom: "4rem",
        }}
      >
        {modules.map((mod) => {
          const totalQ = questions.filter((q) => mod.categories.includes(q.category)).length;
          return (
            <div
              key={mod.id}
              className="glass-card category-card fade-in-up"
              style={{
                padding: "2rem",
                borderColor: `rgba(${hexToRgb(mod.color)},0.2)`,
                position: "relative",
                overflow: "hidden",
              }}
            >
              {/* Glow bg */}
              <div
                style={{
                  position: "absolute", top: 0, right: 0,
                  width: "200px", height: "200px",
                  background: `radial-gradient(circle, ${mod.glow}, transparent 70%)`,
                  pointerEvents: "none",
                }}
              />
              <div style={{ position: "relative" }}>
                <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>{mod.icon}</div>
                <h2 style={{ fontWeight: 800, fontSize: "1.3rem", marginBottom: "0.25rem", color: mod.color }}>
                  {mod.title}
                </h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.8rem", marginBottom: "1rem" }}>
                  {mod.subtitle}
                </p>
                <p style={{ fontSize: "0.9rem", lineHeight: 1.7, marginBottom: "1.5rem", color: "var(--text-secondary)" }}>
                  {mod.desc}
                </p>
                {/* Sub-categories */}
                {mod.categories.length > 1 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1.5rem" }}>
                    {mod.categories.map((cat) => (
                      <span
                        key={cat}
                        style={{
                          fontSize: "0.78rem",
                          padding: "0.2rem 0.7rem",
                          borderRadius: "2rem",
                          background: "rgba(255,255,255,0.07)",
                          border: "1px solid var(--border)",
                        }}
                      >
                        {categoryInfo[cat].icon} {categoryInfo[cat].label}
                      </span>
                    ))}
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                    {totalQ} سؤال
                  </span>
                  {isExamMode ? (
                    <Link href={`/quiz?categories=${mod.categories.join(",")}&mode=exam`} style={{ textDecoration: "none" }}>
                      <button
                        className="btn-primary"
                        style={{ fontSize: "0.9rem", padding: "0.6rem 1.4rem", background: `linear-gradient(135deg, ${mod.color}, ${darken(mod.color)})` }}
                      >
                        ابدأ الامتحان ⏱️
                      </button>
                    </Link>
                  ) : (
                    <Link href={`/quiz?categories=${mod.categories.join(",")}`} style={{ textDecoration: "none" }}>
                      <button
                        className="btn-primary"
                        style={{ fontSize: "0.9rem", padding: "0.6rem 1.4rem", background: `linear-gradient(135deg, ${mod.color}, ${darken(mod.color)})` }}
                      >
                        ابدأ الآن →
                      </button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Per-category grid */}
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <h2 style={{ fontWeight: 700, fontSize: "1.2rem", marginBottom: "1rem", color: "var(--text-secondary)" }}>
          — أو اختر مجالاً محدداً
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "1rem" }}>
          {(Object.keys(categoryInfo) as Category[]).map((cat) => {
            const count = questions.filter((q) => q.category === cat).length;
            return (
              <Link key={cat} href={`/quiz?categories=${cat}${isExamMode ? "&mode=exam" : ""}`} style={{ textDecoration: "none" }}>
                <div
                  className={`glass-card category-card`}
                  style={{ padding: "1.25rem", textAlign: "center" }}
                >
                  <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{categoryInfo[cat].icon}</div>
                  <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>{categoryInfo[cat].label}</div>
                  <div style={{ color: "var(--text-secondary)", fontSize: "0.78rem", marginTop: "0.25rem" }}>
                    {count} سؤال
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}

// Helpers
function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}
function darken(hex: string): string {
  const r = Math.max(0, parseInt(hex.slice(1, 3), 16) - 40);
  const g = Math.max(0, parseInt(hex.slice(3, 5), 16) - 40);
  const b = Math.max(0, parseInt(hex.slice(5, 7), 16) - 40);
  return `#${r.toString(16).padStart(2,"0")}${g.toString(16).padStart(2,"0")}${b.toString(16).padStart(2,"0")}`;
}

export default function ModulesPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-secondary)" }}>جارٍ التحميل...</div>}>
      <ModulesContent />
    </Suspense>
  );
}
