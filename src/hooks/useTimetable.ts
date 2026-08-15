import React, { useState, useEffect } from "react";
import { TimetableState, TimetableConfig, Teacher, PeriodData, TimetableMode } from "@/types/timetable";
import { generateId, getTeacherColor } from "@/lib/timetable-utils";
import { toast } from "sonner";

const STORAGE_KEY = "timetable_app_state_v2";

const DEFAULT_CONFIG: TimetableConfig = {
  mode: "school",
  daysCount: 5,
  periodsCount: 8,
  classes: ["Grade 10A", "Grade 10B", "Grade 11A"],
  breakPeriods: [4],
};

const INITIAL_STATE: TimetableState = {
  config: DEFAULT_CONFIG,
  teachers: [
    { id: "t1", name: "Sarah Johnson", color: "#FFADAD", subjects: ["Math"] },
    { id: "t2", name: "Robert Smith", color: "#9BF6FF", subjects: ["Science"] },
    { id: "t3", name: "Emma Wilson", color: "#BDB2FF", subjects: ["History"] },
  ],
  data: {},
};

export function useTimetable() {
  const [state, setState] = useState<TimetableState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_STATE;
      }
    }
    return INITIAL_STATE;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const updateConfig = (newConfig: Partial<TimetableConfig>) => {
    setState((prev) => ({
      ...prev,
      config: { ...prev.config, ...newConfig },
    }));
  };

  const addTeacher = (name: string) => {
    const newTeacher: Teacher = {
      id: generateId(),
      name,
      color: getTeacherColor(state.teachers.length),
      subjects: [],
    };
    setState((prev) => ({
      ...prev,
      teachers: [...prev.teachers, newTeacher],
    }));
    toast.success(`Teacher ${name} added`);
  };

  const removeTeacher = (id: string) => {
    setState((prev) => ({
      ...prev,
      teachers: prev.teachers.filter((t) => t.id !== id),
      data: Object.fromEntries(
        Object.entries(prev.data).map(([key, val]) => [
          key,
          val.teacherId === id ? { ...val, teacherId: "" } : val,
        ])
      ),
    }));
    toast.info("Teacher removed and assignments cleared.");
  };

  const updateCell = (dayIndex: number, periodIndex: number, className: string, updates: Partial<PeriodData>) => {
    const key = `${dayIndex}-${periodIndex}-${className}`;
    
    // Conflict Validation for School Mode
    if (state.config.mode === "school" && updates.teacherId && updates.teacherId !== "") {
      const hasConflict = Object.entries(state.data).some(([k, v]) => {
        const [d, p, c] = k.split("-");
        return (
          parseInt(d) === dayIndex &&
          parseInt(p) === periodIndex &&
          c !== className &&
          v.teacherId === updates.teacherId
        );
      });

      if (hasConflict) {
        const teacherName = state.teachers.find(t => t.id === updates.teacherId)?.name;
        toast.error(`Scheduling Conflict: ${teacherName} is already teaching another class during this period!`, {
          duration: 4000,
        });
        return;
      }
    }

    setState((prev) => {
      const currentCell = prev.data[key] || {
        id: generateId(),
        subject: "",
        teacherId: "",
        className,
        isBreak: prev.config.breakPeriods.includes(periodIndex),
        dayIndex,
        periodIndex,
      };

      return {
        ...prev,
        data: {
          ...prev.data,
          [key]: { ...currentCell, ...updates },
        },
      };
    });
  };

  const reorderPeriods = (day: number, oldIndex: number, newIndex: number) => {
    setState((prev) => {
      const newData = { ...prev.data };
      const classes = prev.config.classes;
      const periodsCount = prev.config.periodsCount;

      // Collect data for all periods to move
      const periodOrder = Array.from({ length: periodsCount }, (_, i) => i + 1);
      
      const moveInArray = (arr: number[], from: number, to: number) => {
        const result = [...arr];
        const [removed] = result.splice(from - 1, 1);
        result.splice(to - 1, 0, removed);
        return result;
      };

      const newPeriodOrder = moveInArray(periodOrder, oldIndex, newIndex);

      // Map current data to new indices
      const shiftedData: Record<string, PeriodData> = { ...prev.data };
      
      // Temporary storage for this day's data
      const dayBuffer: Record<string, PeriodData> = {};
      classes.forEach(cls => {
        for (let p = 1; p <= periodsCount; p++) {
          const key = `${day}-${p}-${cls}`;
          if (prev.data[key]) {
            dayBuffer[key] = { ...prev.data[key] };
          }
        }
      });

      // Apply the new order
      classes.forEach(cls => {
        newPeriodOrder.forEach((originalPeriod, newPeriodIdx) => {
          const newPeriod = newPeriodIdx + 1;
          const oldKey = `${day}-${originalPeriod}-${cls}`;
          const newKey = `${day}-${newPeriod}-${cls}`;
          
          if (dayBuffer[oldKey]) {
            shiftedData[newKey] = { 
              ...dayBuffer[oldKey], 
              periodIndex: newPeriod 
            };
          } else {
            delete shiftedData[newKey];
          }
        });
      });

      return { ...prev, data: shiftedData };
    });
    toast.info("Periods reordered.");
  };

  const clearTimetable = () => {
    setState(prev => ({ ...prev, data: {} }));
    toast.success("Timetable cleared.");
  };

  return {
    state,
    updateConfig,
    addTeacher,
    removeTeacher,
    updateCell,
    reorderPeriods,
    clearTimetable,
  };
}
