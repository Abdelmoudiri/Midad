"use client";
import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { questions, categoryInfo, Category, Question } from "@/data/questions";

function QuizContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const categoriesParam = searchParams.get("categories") || "";
  const mode = searchParams.get("mode") || "practice"; // "exam" | "practice"
  const durationMin = parseInt(searchParams.get("duration") || "20", 10);
  const coeff = parseInt(searchParams.get("coeff") || "1", 10);
  const examTitle = searchParams.get("title") ? decodeURIComponent(searchParams.get("title")!) : null;

  const isExamMode = mode === "exam";
  const DURATION_SEC = durationMin * 60;

  const cats = categoriesParam.split(",").filter(Boolean) as Category[];
  const pool = questions.filter((q) => cats.includes(q.category));

  const [shuffled, setShuffled] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<Question[]>([]);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(DURATION_SEC);

  useEffect(() => {
    setShuffled([...pool].sort(() => Math.random() - 0.5));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoriesParam]);

  useEffect(() => {
    if (!isExamMode || finished || shuffled.length === 0) return;
    if (timeLeft <= 0) { setFinished(true); return; }
    const t = setTimeout(() => setTimeLeft((p) => p - 1), 1000);
    return () => clearTimeout(t);
  }, [isExamMode, timeLeft, finished, shuffled.length]);

  const q = shuffled[current];
  const isCorrect = q && selected !== null && selected === (q.correctIndex as number);

  const handleSubmit = useCallback(() => {
    if (selected === null || submitted) return;
    setSubmitted(true);
    if (isCorrect) setScore((s) => s + 1);
    else setWrong((w) => [...w, q]);
  }, [selected, submitted, isCorrect, q]);

  const handleNext = useCallback(() => {
    if (current + 1 >= shuffled.length) setFinished(true);
    else { setCurrent((c) => c + 1); setSelected(null); setSubmitted(false); }
  }, [current, shuffled.length]);

  const handleRestart = () => {
    setShuffled([...pool].sort(() => Math.random() - 0.5));
    setCurrent(0); setSelected(null); setSubmitted(false);
    setScore(0); setWrong([]); setFinished(false);
    setTimeLeft(DURATION_SEC);
  };

  if (pool.length === 0) return (
    <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem" }}>
      <p style={{ color: "var(--text-secondary)" }}>لا توجد أسئلة في هذا المجال حالياً.</p>
      <button className="btn-primary" onClick={() => router.push("/modules")}>العودة</button>
    </main>
  );

  if (finished) return (
    <ResultsScreen score={score} total={shuffled.length} wrong={wrong}
      coeff={coeff} examTitle={examTitle} timeLeft={timeLeft} isExamMode={isExamMode}
      onRestart={handleRestart} onHome={() => router.push("/modules")} />
  );

  if (!q) return null;

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const isUrgent = isExamMode && timeLeft < 120;
  const progress = (current / shuffled.length) * 100;

  return (
    <main style={{ minHeight: "100vh", padding: "2rem 1rem", display: "flex", flexDirection: "column", alignItems: "center" }}>

      {/* Top bar */}
      <div style={{ width: "100%", maxWidth: 740, marginBottom: "1.25rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
          <button className="btn-secondary" style={{ padding: "0.4rem 1rem", fontSize: "0.85rem" }} onClick={() => router.push("/modules")}>← خروج</button>

          <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
            {/* Exam info badge */}
            {examTitle && (
              <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)", background: "rgba(255,255,255,0.05)", padding: "0.25rem 0.75rem", borderRadius: "1rem", border: "1px solid var(--border)" }}>
                {examTitle}
              </span>
            )}
            {coeff > 1 && (
              <span style={{ fontSize: "0.78rem", color: "#f59e0b", fontWeight: 700 }}>المعامل {coeff}</span>
            )}
            {isExamMode && (
              <div className={isUrgent ? "timer-urgent" : ""} style={{ fontWeight: 800, fontSize: "1.05rem", fontVariantNumeric: "tabular-nums", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                <span>⏱</span>
                <span>{String(mins).padStart(2,"0")}:{String(secs).padStart(2,"0")}</span>
              </div>
            )}
            <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>{current + 1} / {shuffled.length}</span>
          </div>
        </div>

        {/* Progress */}
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>

        {/* Time bar for exam mode */}
        {isExamMode && (
          <div style={{ marginTop: "0.4rem", height: 3, background: "rgba(255,255,255,0.07)", borderRadius: 2, overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: 2, transition: "width 1s linear",
              background: isUrgent ? "#ef4444" : "#10b981",
              width: `${(timeLeft / DURATION_SEC) * 100}%`,
            }} />
          </div>
        )}
      </div>

      {/* Category badge */}
      <div style={{ marginBottom: "1rem" }}>
        <span style={{ background: "rgba(255,255,255,0.07)", border: "1px solid var(--border)", borderRadius: "2rem", padding: "0.3rem 1rem", fontSize: "0.85rem", fontWeight: 600 }}>
          {categoryInfo[q.category].icon} {categoryInfo[q.category].label}
        </span>
      </div>

      {/* Question card */}
      <div className="glass-card fade-in-up" style={{ width: "100%", maxWidth: 740, padding: "2rem", marginBottom: "1.25rem" }}>
        {q.source && <div style={{ fontSize: "0.75rem", color: "#f59e0b", marginBottom: "0.75rem", fontWeight: 600 }}>📋 {q.source}</div>}
        <h2 style={{ fontSize: "clamp(1rem,2.5vw,1.2rem)", fontWeight: 700, lineHeight: 1.9, marginBottom: "1.75rem", fontFamily: "'Amiri', serif" }}>
          {q.text}
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
          {q.options.map((opt, i) => {
            const cidx = q.correctIndex as number;
            let cls = "option-btn";
            if (submitted) {
              if (i === cidx) cls += " correct";
              else if (i === selected) cls += " wrong";
            } else if (i === selected) cls += " reveal";
            return (
              <button key={i} className={cls} disabled={submitted} onClick={() => setSelected(i)}>
                <span style={{
                  minWidth: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "0.8rem", fontWeight: 700, flexShrink: 0,
                  background: i === selected && !submitted ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.06)",
                  border: i === selected && !submitted ? "1.5px solid #10b981" : "1.5px solid rgba(255,255,255,0.12)",
                }}>
                  {submitted && i === cidx ? "✓" : submitted && i === selected ? "✗" : String.fromCharCode(0x41 + i)}
                </span>
                <span style={{ flex: 1, textAlign: "right" }}>{opt}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback */}
      {submitted && (
        <div className="glass-card fade-in-up" style={{
          width: "100%", maxWidth: 740, padding: "1.4rem", marginBottom: "1.25rem",
          borderColor: isCorrect ? "rgba(16,185,129,0.4)" : "rgba(239,68,68,0.4)",
          background: isCorrect ? "rgba(16,185,129,0.07)" : "rgba(239,68,68,0.06)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.6rem" }}>
            <span style={{ fontSize: "1.4rem" }}>{isCorrect ? "🎉" : "💡"}</span>
            <strong style={{ color: isCorrect ? "#34d399" : "#f87171", fontSize: "0.95rem" }}>
              {isCorrect ? "إجابة صحيحة!" : "إجابة خاطئة — لا بأس، تعلّم منها"}
            </strong>
          </div>
          <p style={{ fontSize: "0.92rem", lineHeight: 1.85, color: "var(--text-primary)", fontFamily: "'Amiri', serif" }}>
            <strong style={{ color: "#fbbf24" }}>الشرح: </strong>{q.explanation}
          </p>
        </div>
      )}

      {/* Action buttons */}
      <div style={{ display: "flex", gap: "0.75rem", width: "100%", maxWidth: 740 }}>
        {!submitted ? (
          <button className="btn-primary" disabled={selected === null} onClick={handleSubmit}
            style={{ opacity: selected === null ? 0.5 : 1, cursor: selected === null ? "not-allowed" : "pointer" }}>
            تحقق من الإجابة ✓
          </button>
        ) : (
          <button className="btn-primary" onClick={handleNext}>
            {current + 1 >= shuffled.length ? "عرض النتائج 🏆" : "السؤال التالي →"}
          </button>
        )}
        {!submitted && (
          <button className="btn-secondary" onClick={handleNext} style={{ fontSize: "0.9rem" }}>تجاوز</button>
        )}
        <div style={{ marginRight: "auto", color: "var(--text-secondary)", fontSize: "0.85rem", display: "flex", alignItems: "center" }}>
          ✅ <strong style={{ color: "#34d399", margin: "0 0.3rem" }}>{score}</strong> صحيحة
        </div>
      </div>
    </main>
  );
}

// ============================================================
// Results Screen
// ============================================================
function ResultsScreen({ score, total, wrong, coeff, examTitle, timeLeft, isExamMode, onRestart, onHome }: {
  score: number; total: number; wrong: Question[]; coeff: number;
  examTitle: string | null; timeLeft: number; isExamMode: boolean;
  onRestart: () => void; onHome: () => void;
}) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  // Note sur 20 puis multipliée par le coefficient
  const noteOn20 = total > 0 ? parseFloat(((score / total) * 20).toFixed(2)) : 0;
  const noteCoeff = parseFloat((noteOn20 * coeff).toFixed(2));

  const circumference = 283;
  const offset = circumference - (pct / 100) * circumference;
  const grade = pct >= 80
    ? { label: "ممتاز 🏆", color: "#10b981" }
    : pct >= 60
    ? { label: "جيد 👍", color: "#f59e0b" }
    : { label: "يحتاج مراجعة 📚", color: "#ef4444" };

  const timeUsed = isExamMode ? undefined : undefined;
  const usedMin = isExamMode ? Math.floor((timeLeft > 0 ? (60 * 60 - timeLeft) : 0) / 60) : null;

  return (
    <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", padding: "3rem 1rem" }}>

      {/* Header card */}
      <div className="glass-card fade-in-up" style={{ width: "100%", maxWidth: 700, padding: "2.5rem", marginBottom: "1.5rem", textAlign: "center" }}>
        {examTitle && (
          <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.75rem", padding: "0.3rem 1rem", background: "rgba(255,255,255,0.05)", borderRadius: "1rem", display: "inline-block" }}>
            {examTitle}
          </div>
        )}
        <h1 style={{ fontSize: "1.8rem", fontWeight: 900, marginBottom: "1.75rem" }}>النتائج النهائية</h1>

        {/* Score ring */}
        <div style={{ position: "relative", width: 160, height: 160, margin: "0 auto 2rem" }}>
          <svg width="160" height="160" viewBox="0 0 100 100" style={{ transform: "rotate(-90deg)" }}>
            <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
            <circle cx="50" cy="50" r="45" fill="none" stroke={grade.color} strokeWidth="8" strokeLinecap="round"
              className="score-ring" style={{ "--offset": offset } as React.CSSProperties} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontSize: "2rem", fontWeight: 900, color: grade.color }}>{pct}%</div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{score}/{total}</div>
          </div>
        </div>

        <div style={{ fontSize: "1.25rem", fontWeight: 700, color: grade.color, marginBottom: "2rem" }}>{grade.label}</div>

        {/* Stats grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px,1fr))", gap: "0.75rem", marginBottom: "2rem" }}>
          {[
            { label: "الإجابات الصحيحة", val: `${score}`, color: "#10b981" },
            { label: "الإجابات الخاطئة", val: `${total - score}`, color: "#ef4444" },
            { label: `النقطة / 20`, val: `${noteOn20}`, color: "#60a5fa" },
            ...(coeff > 1 ? [{ label: `النقطة × ${coeff} (المعامل)`, val: `${noteCoeff}`, color: "#a78bfa" }] : []),
          ].map((s) => (
            <div key={s.label} className="glass-card" style={{ padding: "0.9rem 0.5rem" }}>
              <div style={{ fontSize: "1.4rem", fontWeight: 900, color: s.color }}>{s.val}</div>
              <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Coefficient explanation */}
        {coeff > 1 && (
          <div style={{ background: "rgba(167,139,250,0.08)", border: "1px solid rgba(167,139,250,0.2)", borderRadius: "0.75rem", padding: "0.9rem 1.25rem", marginBottom: "1.5rem", fontSize: "0.85rem", color: "var(--text-secondary)", textAlign: "right" }}>
            🔢 &nbsp; نقطتك <strong style={{ color: "#a78bfa" }}>{noteOn20}/20</strong> × المعامل <strong style={{ color: "#a78bfa" }}>{coeff}</strong> = <strong style={{ color: "#a78bfa" }}>{noteCoeff} نقطة</strong> مضافة للمجموع الإجمالي
          </div>
        )}

        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn-primary" onClick={onRestart}>إعادة المحاولة 🔄</button>
          <button className="btn-secondary" onClick={onHome}>اختيار اختبار آخر</button>
        </div>
      </div>

      {/* Wrong answers */}
      {wrong.length > 0 && (
        <div style={{ width: "100%", maxWidth: 700 }}>
          <h2 style={{ fontWeight: 700, fontSize: "1.15rem", marginBottom: "1rem", color: "#f87171" }}>
            📌 ما يجب مراجعته ({wrong.length} سؤال)
          </h2>
          {wrong.map((wq) => (
            <div key={wq.id} className="glass-card" style={{ padding: "1.25rem", marginBottom: "0.9rem", borderColor: "rgba(239,68,68,0.2)" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "0.5rem" }}>
                {categoryInfo[wq.category].icon} {categoryInfo[wq.category].label}
                {wq.source && <span style={{ marginRight: "0.75rem", color: "#f59e0b" }}>· {wq.source}</span>}
              </div>
              <p style={{ fontFamily: "'Amiri', serif", fontSize: "1rem", lineHeight: 1.8, marginBottom: "0.6rem" }}>{wq.text}</p>
              <p style={{ fontSize: "0.88rem", lineHeight: 1.7, color: "var(--text-secondary)" }}>
                <strong style={{ color: "#34d399" }}>✓ الجواب: </strong>{wq.options[wq.correctIndex as number]}
              </p>
              <p style={{ fontSize: "0.85rem", lineHeight: 1.7, color: "var(--text-secondary)", marginTop: "0.4rem" }}>
                <strong style={{ color: "#fbbf24" }}>الشرح: </strong>{wq.explanation}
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
