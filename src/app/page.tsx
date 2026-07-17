"use client";
import Link from "next/link";

const stats = [
  { value: "20+", label: "سؤالاً تدريبياً" },
  { value: "5", label: "مجالات معرفية" },
  { value: "3", label: "وحدات تعليمية" },
];

const features = [
  {
    icon: "🧠",
    title: "تعلُّم تفاعلي",
    desc: "أسئلة ذكية مع شرح فوري لكل إجابة لتفهم لا لتحفظ",
  },
  {
    icon: "⏱️",
    title: "محاكاة المباراة",
    desc: "وضعيات امتحانية حقيقية بموقّت زمني لتتدرب على الضغط",
  },
  {
    icon: "📊",
    title: "تتبع الأداء",
    desc: "تقرير مفصّل بنقاط قوتك وثغراتك بعد كل جلسة",
  },
];

export default function HomePage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "2rem 1rem",
        paddingTop: "5rem",
      }}
    >
      {/* Header Badge */}
      <div
        className="fade-in-up delay-1"
        style={{
          background: "rgba(16,185,129,0.12)",
          border: "1px solid rgba(16,185,129,0.3)",
          borderRadius: "2rem",
          padding: "0.4rem 1.2rem",
          marginBottom: "2rem",
          fontSize: "0.875rem",
          color: "#34d399",
          fontWeight: 600,
        }}
      >
        🎓 &nbsp; منصة التحضير لمباراة التعليم – اللغة العربية
      </div>

      {/* Logo & Title */}
      <div className="fade-in-up delay-1" style={{ textAlign: "center", marginBottom: "2.5rem" }}>
        <div
          style={{
            fontSize: "5rem",
            lineHeight: 1,
            marginBottom: "1rem",
            filter: "drop-shadow(0 0 20px rgba(16,185,129,0.4))",
          }}
        >
          🖋️
        </div>
        <h1
          style={{
            fontSize: "clamp(2.5rem, 6vw, 4rem)",
            fontWeight: 900,
            lineHeight: 1.2,
            marginBottom: "0.5rem",
            fontFamily: "'Amiri', serif",
          }}
          className="gradient-text"
        >
          مِـداد
        </h1>
        <p style={{ fontSize: "1.15rem", color: "var(--text-secondary)", maxWidth: 500, margin: "0 auto" }}>
          منصتك الذكية للتحضير الاحترافي لمباراة ولوج سلك تدريس&nbsp;
          <strong style={{ color: "var(--text-primary)" }}>اللغة العربية</strong>
        </p>
      </div>

      {/* Stats */}
      <div
        className="fade-in-up delay-2"
        style={{
          display: "flex",
          gap: "2rem",
          marginBottom: "3rem",
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {stats.map((s) => (
          <div key={s.label} style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: "2rem",
                fontWeight: 900,
                color: "#34d399",
                lineHeight: 1,
              }}
            >
              {s.value}
            </div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: 4 }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* CTA Buttons */}
      <div
        className="fade-in-up delay-2"
        style={{ display: "flex", gap: "1rem", marginBottom: "4rem", flexWrap: "wrap", justifyContent: "center" }}
      >
        <Link href="/modules" style={{ textDecoration: "none" }}>
          <button className="btn-primary" style={{ fontSize: "1.1rem", padding: "0.9rem 2.5rem" }}>
            ابدأ التدريب الآن &nbsp; →
          </button>
        </Link>
        <Link href="/modules?mode=exam" style={{ textDecoration: "none" }}>
          <button className="btn-secondary" style={{ fontSize: "1.1rem", padding: "0.9rem 2.5rem" }}>
            ⏱️ &nbsp; محاكاة الامتحان
          </button>
        </Link>
      </div>

      {/* Feature Cards */}
      <div
        className="fade-in-up delay-3"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "1.25rem",
          width: "100%",
          maxWidth: 860,
          marginBottom: "4rem",
        }}
      >
        {features.map((f) => (
          <div
            key={f.title}
            className="glass-card"
            style={{ padding: "1.5rem", textAlign: "center" }}
          >
            <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>{f.icon}</div>
            <h3 style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "0.5rem" }}>{f.title}</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", lineHeight: 1.7 }}>
              {f.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Modules Preview */}
      <div className="fade-in-up delay-4" style={{ width: "100%", maxWidth: 860, textAlign: "center", marginBottom: "3rem" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem" }}>
          📚 محاور التدريب
        </h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: "2rem" }}>
          كل ما تحتاجه في مكان واحد، مرتباً ومنظماً
        </p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center" }}>
          {["🔤 النحو", "⚙️ الصرف", "✨ البلاغة", "📜 الأدب", "🎓 الديداكتيك", "📋 امتحانات سابقة"].map((m) => (
            <span
              key={m}
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid var(--border)",
                borderRadius: "2rem",
                padding: "0.4rem 1.1rem",
                fontSize: "0.9rem",
                fontWeight: 600,
              }}
            >
              {m}
            </span>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer style={{ color: "var(--text-secondary)", fontSize: "0.8rem", textAlign: "center", paddingBottom: "2rem" }}>
        مِداد &copy; {new Date().getFullYear()} — صُنع بشغف لكل مترشح ومترشحة
      </footer>
    </main>
  );
}
