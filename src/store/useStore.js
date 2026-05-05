import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useStore = create(
  persist(
    (set, get) => ({
      // User
      userName: "Aiman Bashir",
      userPhoto: null,

      // Dates
      neetDate: "2027-05-03",
      boardDate: "2027-03-01",

      // Streak
      streak: 0,
      bestStreak: 0,
      lastStudyDate: null,
      studyDays: [],

      // Daily study hours
      dailyGoalHours: 6,
      todayStudiedMinutes: 0,

      // Subjects progress
      progress: {
        Physics: {},
        Chemistry: {},
        Biology: {},
      },

      // Tasks
      tasks: [],

      // Timetable
      timetable: [],

      // Notes
      notes: [],

      // Timer
      totalStudyMinutes: 0,

      // Actions
      setUserName: (name) => set({ userName: name }),
      setNeetDate: (date) => set({ neetDate: date }),
      setBoardDate: (date) => set({ boardDate: date }),
      setDailyGoalHours: (h) => set({ dailyGoalHours: h }),

      markStudyToday: () => {
        const today = new Date().toDateString();
        const { lastStudyDate, streak, bestStreak, studyDays } = get();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        let newStreak = streak;
        if (lastStudyDate === yesterday.toDateString()) {
          newStreak = streak + 1;
        } else if (lastStudyDate !== today) {
          newStreak = 1;
        }

        set({
          streak: newStreak,
          bestStreak: Math.max(newStreak, bestStreak),
          lastStudyDate: today,
          studyDays: [...new Set([...studyDays, today])],
        });
      },

      addTask: (task) =>
        set((s) => ({ tasks: [...s.tasks, { ...task, id: Date.now(), done: false }] })),
      toggleTask: (id) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
        })),
      deleteTask: (id) =>
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      addTimetableSlot: (slot) =>
        set((s) => ({ timetable: [...s.timetable, { ...slot, id: Date.now() }] })),
      deleteTimetableSlot: (id) =>
        set((s) => ({ timetable: s.timetable.filter((t) => t.id !== id) })),

      updateChapterStatus: (subject, chapter, status) =>
        set((s) => ({
          progress: {
            ...s.progress,
            [subject]: { ...s.progress[subject], [chapter]: status },
          },
        })),

      addNote: (note) =>
        set((s) => ({ notes: [...s.notes, { ...note, id: Date.now(), createdAt: new Date().toISOString() }] })),
      deleteNote: (id) =>
        set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      addStudyMinutes: (mins) =>
        set((s) => ({
          todayStudiedMinutes: s.todayStudiedMinutes + mins,
          totalStudyMinutes: s.totalStudyMinutes + mins,
        })),
    }),
    { name: "aiman-store" }
  )
);