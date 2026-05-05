import { useState } from "react";
import { useStore } from "../store/useStore";
import AppBackground from "../components/AppBackground";
import ProgressBar from "../components/ProgressBar";

const syllabus = {
  Physics: [
    "Physical World & Measurement","Kinematics","Laws of Motion","Work Energy Power",
    "Motion of System of Particles","Gravitation","Properties of Bulk Matter",
    "Thermodynamics","Behaviour of Perfect Gas","Oscillations & Waves",
    "Electrostatics","Current Electricity","Magnetic Effects of Current",
    "Electromagnetic Induction","Electromagnetic Waves","Optics",
    "Dual Nature of Matter","Atoms & Nuclei","Electronic Devices",
  ],
  Chemistry: [
    "Some Basic Concepts","Structure of Atom","Classification of Elements",
    "Chemical Bonding","States of Matter","Thermodynamics","Equilibrium",
    "Redox Reactions","Hydrogen","s-Block Elements","p-Block Elements",
    "Organic Chemistry Basics","Hydrocarbons","Environmental Chemistry",
    "Solid State","Solutions","Electrochemistry","Chemical Kinetics",
    "Surface Chemistry","d & f Block Elements","Coordination Compounds",
    "Haloalkanes","Alcohols Phenols Ethers","Aldehydes Ketones",
    "Carboxylic Acids","Amines","Biomolecules","Polymers","Chemistry in Everyday Life",
  ],
  Biology: [
    "The Living World","Biological Classification","Plant Kingdom","Animal Kingdom",
    "Morphology of Flowering Plants","Anatomy of Flowering Plants","Structural Organisation in Animals",
    "Cell: The Unit of Life","Biomolecules","Cell Cycle and Division",
    "Transport in Plants","Mineral Nutrition","Photosynthesis","Respiration in Plants",
    "Plant Growth & Development","Digestion & Absorption","Breathing & Exchange of Gases",
    "Body Fluids & Circulation","Excretory Products","Locomotion & Movement",
    "Neural Control","Chemical Coordination","Reproduction in Organisms",
    "Sexual Reproduction in Flowering Plants","Human Reproduction","Reproductive Health",
    "Heredity & Variation","Molecular Basis of Inheritance","Evolution",
    "Human Health & Disease","Strategies for Enhancement","Microbes in Human Welfare",
    "Biotechnology Principles","Biotechnology & its Applications",
    "Organisms & Populations","Ecosystem","Biodiversity","Environmental Issues",
  ],
};

const statusColors = {
  "Not Started": "#374151",
  Reading: "#3b82f6",
  Revised: "#f59e0b",
  "Test Done": "#10b981",
};

const cardStyle = {
  background: "rgba(30,30,46,0.7)",
  backdropFilter: "blur(10px)",
};

export default function Progress() {
  const { progress, updateChapterStatus } = useStore();
  const [activeSubject, setActiveSubject] = useState("Physics");
  const [search, setSearch] = useState("");

  const subjectChapters = syllabus[activeSubject];
  const subjectProgress = progress[activeSubject] || {};

  const getStatus = (ch) => subjectProgress[ch] || "Not Started";
  const nextStatus = {
    "Not Started": "Reading",
    Reading: "Revised",
    Revised: "Test Done",
    "Test Done": "Not Started",
  };

  const completed = subjectChapters.filter((ch) => getStatus(ch) === "Test Done").length;
  const revised = subjectChapters.filter((ch) => getStatus(ch) === "Revised").length;
  const reading = subjectChapters.filter((ch) => getStatus(ch) === "Reading").length;

  const totalAll = Object.values(syllabus).flat().length;
  const completedAll = Object.entries(syllabus).reduce((acc, [subj, chs]) => {
    return acc + chs.filter((ch) => (progress[subj] || {})[ch] === "Test Done").length;
  }, 0);

  const filtered = subjectChapters.filter((ch) =>
    ch.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppBackground>
      <div className="px-4 py-6 max-w-2xl mx-auto">
        <h1 className="text-xl font-bold text-white font-sora mb-2">
          Progress Tracker 📊
        </h1>

        {/* Overall */}
        <div className="rounded-2xl p-4 mb-6 border border-purple-900/20" style={cardStyle}>
          <p className="text-xs text-gray-400 mb-2">Overall NEET Syllabus</p>
          <ProgressBar label="Total Progress" value={completedAll} max={totalAll} color="#7c3aed" />
          <div className="grid grid-cols-3 gap-2 mt-3">
            {Object.keys(syllabus).map((subj) => {
              const chs = syllabus[subj];
              const done = chs.filter((ch) => (progress[subj] || {})[ch] === "Test Done").length;
              return (
                <div key={subj} className="text-center">
                  <p className="text-sm font-bold text-white">{done}/{chs.length}</p>
                  <p className="text-xs text-gray-500">{subj}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Subject Tabs */}
        <div className="flex gap-2 mb-4">
          {Object.keys(syllabus).map((s) => (
            <button
              key={s}
              onClick={() => setActiveSubject(s)}
              className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                activeSubject === s
                  ? "bg-accent-purple text-white"
                  : "text-gray-400"
              }`}
              style={activeSubject !== s ? cardStyle : {}}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Subject Stats */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          {[
            { label: "Total", val: subjectChapters.length, color: "text-white" },
            { label: "Reading", val: reading, color: "text-blue-400" },
            { label: "Revised", val: revised, color: "text-amber-400" },
            { label: "Done", val: completed, color: "text-green-400" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl p-2 text-center border border-purple-900/20" style={cardStyle}>
              <p className={`text-lg font-bold ${s.color}`}>{s.val}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="Search chapters..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-purple-900/30 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-accent-purple mb-4"
          style={cardStyle}
        />

        {/* Legend */}
        <div className="flex gap-3 mb-4 flex-wrap">
          {Object.entries(statusColors).map(([s, c]) => (
            <div key={s} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
              <span className="text-xs text-gray-400">{s}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500 mb-4">Tap a chapter to cycle through stages</p>

        {/* Chapters */}
        <div className="space-y-2">
          {filtered.map((ch) => {
            const status = getStatus(ch);
            return (
              <button
                key={ch}
                onClick={() => updateChapterStatus(activeSubject, ch, nextStatus[status])}
                className="w-full rounded-xl p-3.5 border border-purple-900/20 flex items-center justify-between hover:border-purple-500/40 transition-all text-left"
                style={cardStyle}
              >
                <p className="text-xs text-gray-200 flex-1 mr-3">{ch}</p>
                <span
                  className="text-xs px-2.5 py-1 rounded-full font-semibold whitespace-nowrap"
                  style={{
                    background: statusColors[status] + "30",
                    color: statusColors[status],
                  }}
                >
                  {status}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </AppBackground>
  );
}