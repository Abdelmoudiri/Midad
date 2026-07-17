"use client";
import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { questions, categoryInfo, Category, Question } from "@/data/questions";

const EXAM_DURATION = 20 * 60; // 20 minutes

function QuizContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const categoriesParam = searchParams.get("categories") || "";
  const mode = searchParams.get("mode");
  const isExamMode = mode === "exam";

  const cats = categoriesParam.split(",").filter(Boolean) as Category[];
  const pool = questions.filter((q) => cats.includes(q.category));

  const [shuffled, setShuffled] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<Question[]>([]);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION);

  useEffect(() => {
    const s = [...pool].sort(() => Math.random() - 0.5);
    setShuffled(s);
  }, [categoriesParam]);

  // Timer for exam mode
  useEffect(() => {
    if (!isExamMode || finished) return;
    if (timeLeft <= 0) { setFinished(true); return; }
    const t = setTimeout(() => setTimeLeft((p) => p - 1), 1000);
    return () => clearTimeout(t);
  }, [isExamMode, timeLeft, finished]);

  const q = shuffled[current];
  const isCorrect = q && selected !== null && selected === (q.correctIndex as number);

  const handleSubmit = useCallback(() => {
    if (selected === null || submitted) return;
    setSubmitted(true);
    if (isCorrect) setScore((s) => s + 1);
    else setWrong((w) => [...w, q]);
  }, [selected, submitted, isCorrect, q]);

  const handleNext = useCallback(() => {
    if (current + 1 >= shuffled.length) {
      setFinished(true);
    } else {
      setCurrent((c) => c + 1);
      setSelected(null);
      setSubmitted(false);
    }
  }, [current, shuffled.length]);

  if (pool.length === 0) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem" }}>
        <p style={{ color: "var(--text-secondary)" }}>لا توجد أسئلة في هذا المجال حالياً.</p>
        <button className="btn-primary" onClick={() => router.push("/modules")}>العودة</button>
      </main>
    );
  }

  if (finished || shuffled.length === 0 && pool.length > 0) {
    return <ResultsScreen score={score} total={shuffled.length} wrong={wrong} onRestart={() => {
      const s = [...pool].sort(() => Math.random() - 0.5);
      setShuffled(s);
      setCurrent(0); setSelected(null); setSubmitted(false);
      setScore(0); setWrong([]); setFinished(false);
      setTimeLeft(EXAM_DURATION);
    }} onHome={() => router.push("/modules")} isExamMode={isExamMode} timeLeft={timeLeft} />;
  }

  if (!q) return null;

  const progress = ((current) / shuffled.length) * 100;
  const catLabel = categoryInfo[q.category];

  return (
    <main style={{ minHeight: "100vh", padding: "2rem 1rem", display: "flex", flexDirection: "column", alignItems: "center" }}>
      {/* Top bar */}
      <div style={{ width: "100%", maxWidth: 720, marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
          <button className="btn-secondary" style={{ padding: "0.4rem 1rem", fontSize: "0.85rem" }} onClick={() => router.push("/modules")}>
            ← خروج
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            {isExamMode && (
              <div className={timeLeft < 120 ? "timer-urgent" : ""} style={{ fontWeight: 700, fontSize: "1rem", fontVariantNumeric: "tabular-nums" }}>
                ⏱ {Math.floor(timeLeft / 60).toString().padStart(2, "0")}:{(timeLeft % 60).toString().padStart(2, "0")}
              </div>
            )}
            <div style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
              {current + 1} / {shuffled.length}
            </div>
          </div>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Category badge */}
      <div style={{ marginBottom: "1.25rem" }}>
        <span
          style={{
            background: "rgba(255,255,255,0.07)",
            border: "1px solid var(--border)",
            borderRadius: "2rem",
            padding: "0.35rem 1rem",
            fontSize: "0.85rem",
            fontWeight: 600,
          }}
        >
          {catLabel.icon} {catLabel.label}
        </span>
      </div>

      {/* Question Card */}
      <div
        className="glass-card fade-in-up"
        style={{ width: "100%", maxWidth: 720, padding: "2rem", marginBottom: "1.5rem" }}
      >
        {q.source && (
          <div style={{ fontSize: "0.75rem", color: "#f59e0b", marginBottom: "0.75rem", fontWeight: 600 }}>
            📋 {q.source}
          </div>
        )}
        <h2 style={{ fontSize: "clamp(1rem,2.5vw,1.25rem)", fontWeight: 700, lineHeight: 1.8, marginBottom: "2rem", fontFamily: "'Amiri', serif" }}>
          {q.text}
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {q.options.map((opt, i) => {
            const correctIdx = q.correctIndex as number;
            let cls = "option-btn";
            if (submitted) {
              if (i === correctIdx) cls += " correct";
              else if (i === selected && i !== correctIdx) cls += " wrong";
            } else if (i === selected) {
              cls += " reveal";
            }
            return (
              <button
                key={i}
                className={cls}
                disabled={submitted}
                onClick={() => setSelected(i)}
              >
                <span
                  style={{
                    minWidth: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    background: i === selected && !submitted ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.06)",
                    border: i === selected && !submitted ? "1.5px solid #10b981" : "1.5px solid rgba(255,255,255,0.12)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {submitted && i === correctIdx ? "✓" : submitted && i === selected && i !== correctIdx ? "✗" : String.fromCharCode(0x0041 + i)}
                </span>
                <span style={{ flex: 1, textAlign: "right" }}>{opt}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback */}
      {submitted && (
        <div
          className="glass-card fade-in-up"
          style={{
            width: "100%",
            maxWidth: 720,
            padding: "1.5rem",
            marginBottom: "1.5rem",
            borderColor: isCorrect ? "rgba(16,185,129,0.4)" : "rgba(239,68,68,0.4)",
            background: isCorrect ? "rgba(16,185,129,0.08)" : "rgba(239,68,68,0.06)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.75rem" }}>
            <span style={{ fontSize: "1.5rem" }}>{isCorrect ? "🎉" : "💡"}</span>
            <strong style={{ color: isCorrect ? "#34d399" : "#f87171", fontSize: "1rem" }}>
              {isCorrect ? "إجابة صحيحة!" : "إجابة خاطئة — لا بأس، تعلّم منها"}
            </strong>
          </div>
          <p style={{ fontSize: "0.95rem", lineHeight: 1.8, color: "var(--text-primary)", fontFamily: "'Amiri', serif" }}>
            <strong style={{ color: "#fbbf24" }}>الشرح: </strong>
            {q.explanation}
          </p>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: "flex", gap: "1rem", width: "100%", maxWidth: 720, justifyContent: "flex-start" }}>
        {!submitted ? (
          <button
            className="btn-primary"
            disabled={selected === null}
            style={{ opacity: selected === null ? 0.5 : 1, cursor: selected === null ? "not-allowed" : "pointer" }}
            onClick={handleSubmit}
          >
            تحقق من الإجابة ✓
          </button>
        ) : (
          <button className="btn-primary" onClick={handleNext}>
            {current + 1 >= shuffled.length ? "عرض النتائج 🏆" : "السؤال التالي →"}
          </button>
        )}
        {!submitted && (
          <button className="btn-secondary" onClick={handleNext} style={{ fontSize: "0.9rem" }}>
            تجاوز
          </button>
        )}
      </div>

      {/* Score indicator */}
      <div style={{ marginTop: "1.5rem", color: "var(--text-secondary)", fontSize: "0.85rem" }}>
        الإجابات الصحيحة حتى الآن: <strong style={{ color: "#34d399" }}>{score}</strong>
      </div>
    </main>
  );
}

// Results Screen
function ResultsScreen({ score, total, wrong, onRestart, onHome, isExamMode, timeLeft }: {
  score: number; total: number; wrong: Question[]; onRestart: () => void; onHome: () => void; isExamMode: boolean; timeLeft: number;
}) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const circumference = 283;
  const offset = circumference - (pct / 100) * circumference;
  const grade = pct >= 80 ? { label: "ممتاز 🏆", color: "#10b981" } : pct >= 60 ? { label: "جيد 👍", color: "#f59e0b" } : { label: "يحتاج مراجعة 📚", color: "#ef4444" };

  return (
    <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", padding: "3rem 1rem" }}>
      <div className="glass-card fade-in-up" style={{ width: "100%", maxWidth: 660, padding: "2.5rem", marginBottom: "2rem", textAlign: "center" }}>
        <h1 style={{ fontSize: "1.8rem", fontWeight: 900, marginBottom: "0.5rem" }}>النتائج النهائية</h1>
        {isExamMode && <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "1.5rem" }}>الوقت المتبقي: {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}</p>}

        {/* SVG Score Ring */}
        <div style={{ position: "relative", width: 160, height: 160, margin: "0 auto 2rem" }}>
          <svg width="160" height="160" viewBox="0 0 100 100" style={{ transform: "rotate(-90deg)" }}>
            <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
            <circle
              cx="50" cy="50" r="45" fill="none"
              stroke={grade.color} strokeWidth="8" strokeLinecap="round"
              className="score-ring"
              style={{ "--offset": offset } as React.CSSProperties}
            />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontSize: "2rem", fontWeight: 900, color: grade.color }}>{pct}%</div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{score}/{total}</div>
          </div>
        </div>

        <div style={{ fontSize: "1.3rem", fontWeight: 700, color: grade.color, marginBottom: "2rem" }}>{grade.label}</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem", marginBottom: "2rem" }}>
          {[
            { label: "صحيح", val: score, color: "#10b981" },
            { label: "خطأ", val: total - score, color: "#ef4444" },
            { label: "النسبة", val: `${pct}%`, color: "#60a5fa" },
          ].map((s) => (
            <div key={s.label} className="glass-card" style={{ padding: "1rem" }}>
              <div style={{ fontSize: "1.5rem", fontWeight: 900, color: s.color }}>{s.val}</div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn-primary" onClick={onRestart}>إعادة المحاولة 🔄</button>
          <button className="btn-secondary" onClick={onHome}>اختيار وحدة أخرى</button>
        </div>
      </div>

      {/* Wrong answers review */}
      {wrong.length > 0 && (
        <div style={{ width: "100%", maxWidth: 660 }}>
          <h2 style={{ fontWeight: 700, fontSize: "1.2rem", marginBottom: "1rem", color: "#f87171" }}>
            📌 ما يجب مراجعته ({wrong.length} سؤال)
          </h2>
          {wrong.map((wq) => (
            <div key={wq.id} className="glass-card" style={{ padding: "1.25rem", marginBottom: "1rem", borderColor: "rgba(239,68,68,0.25)" }}>
              <p style={{ fontFamily: "'Amiri', serif", fontSize: "1rem", lineHeight: 1.8, marginBottom: "0.75rem", color: "var(--text-primary)" }}>
                {wq.text}
              </p>
              <p style={{ fontSize: "0.88rem", lineHeight: 1.7, color: "var(--text-secondary)" }}>
                <strong style={{ color: "#34d399" }}>الجواب الصحيح: </strong>
                {wq.options[wq.correctIndex as number]}
              </p>
              <p style={{ fontSize: "0.85rem", lineHeight: 1.7, color: "var(--text-secondary)", marginTop: "0.5rem" }}>
                <strong style={{ color: "#fbbf24" }}>الشرح: </strong>
                {wq.explanation}
              </p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default function QuizPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-secondary)" }}>جارٍ تحميل الأسئلة...</div>}>
      <QuizContent />
    </Suspense>
  );
}
