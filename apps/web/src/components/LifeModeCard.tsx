import { useState } from "react";

interface LifeScenarioOption {
  text: string;
  isNatural: boolean;
  feedbackEn: string;
  feedbackId: string;
}

interface LifeScenario {
  id: string;
  category: string;
  titleEn: string;
  titleId: string;
  promptEn: string;
  promptId: string;
  npcLine: string;
  options: LifeScenarioOption[];
}

const LIFE_SCENARIOS: LifeScenario[] = [
  {
    id: "coffee-shop",
    category: "Daily Life",
    titleEn: "Ordering at a Coffee Shop",
    titleId: "Memesan di Kafe",
    promptEn: "The barista greets you and asks for your order.",
    promptId: "Barista menyapa dan menanyakan pesanan kamu.",
    npcLine: "Hi there! What can I get started for you today?",
    options: [
      {
        text: "I'd like an iced latte, please.",
        isNatural: true,
        feedbackEn: "Natural and polite! Native speakers commonly use \"I'd like...\" when ordering.",
        feedbackId: "Natural dan sopan! Penutur asli sering memakai \"I'd like...\" saat memesan.",
      },
      {
        text: "Give me coffee now.",
        isNatural: false,
        feedbackEn: "A bit too direct or rude. Try softening it with \"I'd like...\" or \"Can I get...\".",
        feedbackId: "Terlalu langsung/kurang sopan. Coba pakai \"I'd like...\" atau \"Can I get...\".",
      },
      {
        text: "Could I get a small cappuccino to go?",
        isNatural: true,
        feedbackEn: "Awesome! \"To go\" is very natural when you want takeaway.",
        feedbackId: "Mantap! Frasa \"to go\" sangat natural untuk pesan bawa pulang (takeaway).",
      },
    ],
  },
  {
    id: "job-intro",
    category: "Work & Career",
    titleEn: "Quick Intro in a Meeting",
    titleId: "Perkenalan Singkat di Rapat",
    promptEn: "A teammate asks what you're currently working on.",
    promptId: "Rekan kerja bertanya tentang hal yang sedang kamu kerjakan.",
    npcLine: "Hey! What are you focusing on this week?",
    options: [
      {
        text: "I'm currently wrapping up the mobile UI improvements.",
        isNatural: true,
        feedbackEn: "Great! \"Wrapping up\" is a very natural idiom meaning finishing something.",
        feedbackId: "Bagus sekali! \"Wrapping up\" berarti sedang menyelesaikan tahap akhir.",
      },
      {
        text: "I am doing work.",
        isNatural: false,
        feedbackEn: "Grammatically okay, but very vague. Mention a specific task to sound more fluent.",
        feedbackId: "Secara grammar benar, tapi terlalu umum. Sebutkan tugas spesifik agar lebih natural.",
      },
    ],
  },
  {
    id: "airport",
    category: "Travel",
    titleEn: "Airport Check-in",
    titleId: "Check-in Bandara",
    promptEn: "The check-in agent asks for your travel documents.",
    promptId: "Petugas check-in meminta dokumen perjalanan kamu.",
    npcLine: "Good morning! May I see your passport and booking confirmation?",
    options: [
      {
        text: "Here you go. I also have one bag to check in.",
        isNatural: true,
        feedbackEn: "Spot on! \"Here you go\" is the most natural phrase when handing something over.",
        feedbackId: "Tepat banget! \"Here you go\" adalah frasa paling natural saat menyerahkan sesuatu.",
      },
      {
        text: "Take this passport.",
        isNatural: false,
        feedbackEn: "Sounds abrupt. Use \"Here you go\" or \"Sure, here it is\" instead.",
        feedbackId: "Terdengar kurang ramah. Pakai \"Here you go\" atau \"Sure, here it is\".",
      },
    ],
  },
  {
    id: "restaurant",
    category: "Dining",
    titleEn: "Asking for the Bill",
    titleId: "Meminta Tagihan Restoran",
    promptEn: "You've finished your meal and want to pay.",
    promptId: "Kamu sudah selesai makan dan ingin membayar.",
    npcLine: "How was everything tonight?",
    options: [
      {
        text: "Everything was delicious! Could we get the bill when you have a moment?",
        isNatural: true,
        feedbackEn: "Super polite and natural! Adding \"when you have a moment\" sounds very considerate.",
        feedbackId: "Sangat sopan dan natural! Tambahan \"when you have a moment\" terdengar ramah.",
      },
      {
        text: "Food finished. Money please.",
        isNatural: false,
        feedbackEn: "Too blunt. Try \"Could we get the check/bill, please?\".",
        feedbackId: "Terlalu kaku/singkat. Coba pakai \"Could we get the bill, please?\".",
      },
    ],
  },
  {
    id: "interview",
    category: "Work & Career",
    titleEn: "Handling a Tough Question",
    titleId: "Menjawab Pertanyaan Wawancara",
    promptEn: "The interviewer asks about a mistake you made before.",
    promptId: "Pewawancara menanyakan kesalahan yang pernah kamu buat.",
    npcLine: "Can you tell me about a time something didn't go as planned?",
    options: [
      {
        text: "Earlier in my project, we missed a deadline, so I set up weekly check-ins to prevent it.",
        isNatural: true,
        feedbackEn: "Strong answer! You owned the mistake and showed what you improved.",
        feedbackId: "Jawaban kuat! Kamu mengakui masalah dan menunjukkan solusi nyatanya.",
      },
      {
        text: "It was never my fault, my teammates were slow.",
        isNatural: false,
        feedbackEn: "Blaming others is a red flag in interviews. Focus on what you learned and fixed.",
        feedbackId: "Menyalahkan orang lain kurang baik saat interview. Fokus pada solusi & pembelajaran.",
      },
    ],
  },
];

interface LifeModeCardProps {
  nativeModeEnabled?: boolean;
}

export function LifeModeCard({ nativeModeEnabled = false }: LifeModeCardProps) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const [answeredCorrectly, setAnsweredCorrectly] = useState(false);

  const scenario = LIFE_SCENARIOS[scenarioIdx];
  const selectedOption = selectedIdx !== null ? scenario.options[selectedIdx] : null;

  const handleSelectScenario = (idx: number) => {
    setScenarioIdx(idx);
    setSelectedIdx(null);
    setAnsweredCorrectly(false);
  };

  const handlePickOption = (idx: number) => {
    const opt = scenario.options[idx];
    setSelectedIdx(idx);
    if (opt.isNatural) {
      if (!answeredCorrectly) {
        setStreak((s) => s + 1);
        setAnsweredCorrectly(true);
      }
    } else {
      setStreak(0);
      setAnsweredCorrectly(false);
    }
  };

  return (
    <section className="ybi-card">
      <div className="ybi-row-between" style={{ marginBottom: "0.75rem" }}>
        <h2 className="ybi-card-title" style={{ margin: 0 }}>
          {nativeModeEnabled ? "Life Mode" : "Life Mode (Latihan Nyata)"}
        </h2>
        <div className="ybi-row" style={{ gap: "0.4rem" }}>
          <span className="ybi-badge gold">
            {nativeModeEnabled ? `Streak: ${streak}` : `Streak: ${streak}`}
          </span>
          <span className="ybi-badge purple">{scenario.category}</span>
        </div>
      </div>

      <div className="ybi-row" style={{ marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
        {LIFE_SCENARIOS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={`ybi-btn ${idx === scenarioIdx ? "ybi-btn-primary" : "ybi-btn-secondary"}`}
            onClick={() => handleSelectScenario(idx)}
          >
            {nativeModeEnabled ? item.titleEn : item.titleId}
          </button>
        ))}
      </div>

      <div className="ybi-lesson-stage" style={{ marginBottom: "1rem" }}>
        <p className="ybi-muted" style={{ margin: "0 0 0.5rem", fontSize: "0.9rem" }}>
          {nativeModeEnabled ? scenario.promptEn : scenario.promptId}
        </p>
        <p style={{ margin: 0, fontWeight: 700, fontSize: "1.05rem" }}>
          "{scenario.npcLine}"
        </p>
      </div>

      <div className="ybi-form-stack">
        {scenario.options.map((opt, idx) => {
          const isPicked = selectedIdx === idx;
          return (
            <button
              key={opt.text}
              type="button"
              className={`ybi-btn ${
                !isPicked
                  ? "ybi-btn-secondary"
                  : opt.isNatural
                    ? "ybi-btn-success"
                    : "ybi-btn-danger"
              }`}
              style={{ textAlign: "left", justifyContent: "flex-start" }}
              onClick={() => handlePickOption(idx)}
            >
              {opt.text}
            </button>
          );
        })}
      </div>

      {selectedOption && (
        <div className="ybi-token-box" style={{ marginTop: "1rem" }}>
          <span className={`ybi-badge ${selectedOption.isNatural ? "green" : "red"}`}>
            {selectedOption.isNatural
              ? nativeModeEnabled
                ? "NATURAL"
                : "NATURAL / BAGUS"
              : nativeModeEnabled
                ? "TRY AGAIN"
                : "KURANG NATURAL"}
          </span>
          <p style={{ margin: "0.5rem 0 0", fontSize: "0.95rem" }}>
            {nativeModeEnabled ? selectedOption.feedbackEn : selectedOption.feedbackId}
          </p>
        </div>
      )}
    </section>
  );
}
