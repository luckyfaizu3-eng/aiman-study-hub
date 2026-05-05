import { useRef } from "react";
import { useStore } from "../store/useStore";
import AppBackground from "../components/AppBackground";
import { jsPDF } from "jspdf";
import toast from "react-hot-toast";

const cardStyle = {
  background: "rgba(30,30,46,0.7)",
  backdropFilter: "blur(10px)",
};

export default function Report() {
  const { streak, bestStreak, totalStudyMinutes, tasks, progress, userName } = useStore();

  const totalHours = (totalStudyMinutes / 60).toFixed(1);
  const completedTasks = tasks.filter((t) => t.done).length;
  const totalTasks = tasks.length;

  const totalChapters = Object.values(progress).reduce((acc, subj) => {
    return acc + Object.values(subj).filter((s) => s === "Test Done").length;
  }, 0);

  const weekDate = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const displayName = userName || "Aiman Bashir";

  const generatePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFillColor(124, 58, 237);
    doc.rect(0, 0, pageWidth, 40, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("AimanStudies — Weekly Report", pageWidth / 2, 18, { align: "center" });
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`${displayName} · Generated on ${weekDate}`, pageWidth / 2, 30, { align: "center" });

    doc.setTextColor(30, 30, 46);
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("Study Summary", 20, 55);

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(60, 60, 80);

    const stats = [
      ["Total Study Hours", `${totalHours} hours`],
      ["Current Streak", `${streak} days`],
      ["Best Streak", `${bestStreak} days`],
      ["Tasks Completed", `${completedTasks} / ${totalTasks}`],
      ["Chapters Done (Test)", `${totalChapters} chapters`],
    ];

    stats.forEach(([label, value], i) => {
      const y = 68 + i * 12;
      doc.setTextColor(80, 80, 100);
      doc.text(label, 25, y);
      doc.setTextColor(124, 58, 237);
      doc.setFont("helvetica", "bold");
      doc.text(value, 130, y);
      doc.setFont("helvetica", "normal");
    });

    doc.setTextColor(30, 30, 46);
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("Subject Progress", 20, 140);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");

    const subjects = ["Physics", "Chemistry", "Biology"];
    const subjectTotals = { Physics: 19, Chemistry: 29, Biology: 38 };

    subjects.forEach((subj, i) => {
      const done = Object.values(progress[subj] || {}).filter((s) => s === "Test Done").length;
      const total = subjectTotals[subj];
      const pct = Math.round((done / total) * 100);
      const y = 153 + i * 14;
      doc.setTextColor(60, 60, 80);
      doc.text(`${subj}`, 25, y);
      doc.setTextColor(124, 58, 237);
      doc.setFont("helvetica", "bold");
      doc.text(`${done}/${total} chapters (${pct}%)`, 90, y);
      doc.setFont("helvetica", "normal");
    });

    doc.setFillColor(124, 58, 237);
    doc.rect(0, 275, pageWidth, 22, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.text(
      `AimanStudies · NEET 2027 · Keep going, ${displayName}! 💜`,
      pageWidth / 2,
      286,
      { align: "center" }
    );

    doc.save(`AimanStudies_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
    toast.success("PDF Report downloaded! 📄");
  };

  return (
    <AppBackground>
      <div className="px-4 py-6 max-w-2xl mx-auto">
        <h1 className="text-xl font-bold text-white font-sora mb-2">
          Weekly Report 📈
        </h1>
        <p className="text-sm text-gray-400 mb-6">{weekDate}</p>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {[
            { icon: "⏱️", label: "Total Hours", val: totalHours + "h", color: "text-accent-purple" },
            { icon: "🔥", label: "Current Streak", val: streak + " days", color: "text-accent-amber" },
            { icon: "🏆", label: "Best Streak", val: bestStreak + " days", color: "text-accent-cyan" },
            { icon: "✅", label: "Tasks Done", val: `${completedTasks}/${totalTasks}`, color: "text-green-400" },
          ].map((s, i) => (
            <div key={i} className="rounded-2xl p-4 border border-purple-900/20" style={cardStyle}>
              <p className="text-2xl mb-1">{s.icon}</p>
              <p className={`text-xl font-bold ${s.color}`}>{s.val}</p>
              <p className="text-xs text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Subject Progress */}
        <div className="rounded-2xl p-4 mb-6 border border-purple-900/20" style={cardStyle}>
          <p className="text-sm font-semibold text-white mb-4">Subject Progress</p>
          {[
            { subj: "Physics", total: 19, color: "#3b82f6" },
            { subj: "Chemistry", total: 29, color: "#10b981" },
            { subj: "Biology", total: 38, color: "#a855f7" },
          ].map(({ subj, total, color }) => {
            const done = Object.values(progress[subj] || {}).filter(
              (s) => s === "Test Done"
            ).length;
            const pct = Math.round((done / total) * 100);
            return (
              <div key={subj} className="mb-4">
                <div className="flex justify-between mb-1.5">
                  <span className="text-xs font-medium text-gray-300">{subj}</span>
                  <span className="text-xs text-gray-500">
                    {done}/{total} — {pct}%
                  </span>
                </div>
                <div className="h-2.5 rounded-full overflow-hidden" style={{ background: "rgba(15,15,25,0.6)" }}>
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, background: color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Chapters Completed */}
        <div className="rounded-2xl p-4 mb-6 border border-green-500/20" style={cardStyle}>
          <div className="flex items-center gap-3">
            <span className="text-3xl">📚</span>
            <div>
              <p className="text-sm font-bold text-white">
                {totalChapters} Chapters Fully Completed
              </p>
              <p className="text-xs text-gray-400">Chapters with Test Done status</p>
            </div>
          </div>
        </div>

        {/* Download Button */}
        <button
          onClick={generatePDF}
          className="w-full py-4 rounded-2xl font-bold text-white text-sm transition-all hover:opacity-90 active:scale-95 flex items-center justify-center gap-3"
          style={{ background: "linear-gradient(135deg, #7c3aed, #06b6d4)" }}
        >
          <span className="text-xl">📥</span>
          Download PDF Report
        </button>

        <p className="text-center text-xs text-gray-600 mt-4">
          Report includes your name, stats, progress & streak data
        </p>
      </div>
    </AppBackground>
  );
}