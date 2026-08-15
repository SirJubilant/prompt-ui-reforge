import React from "react";
import { useTimetable } from "@/hooks/useTimetable";
import { ConfigPanel } from "./ConfigPanel";
import { TeacherManager } from "./TeacherManager";
import { Grid } from "./Grid";
import { motion, AnimatePresence } from "framer-motion";
import { Info } from "lucide-react";

export function TimetableApp() {
  const { 
    state, 
    updateConfig, 
    addTeacher, 
    removeTeacher, 
    updateCell, 
    reorderPeriods,
    clearTimetable 
  } = useTimetable();

  return (
    <div className="min-h-screen bg-muted/10 pb-20">
      <div className="container mx-auto px-4 py-12">
        <header className="mb-12 text-center relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold tracking-widest uppercase mb-4"
          >
            Schedule Management System
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-6xl font-black tracking-tight mb-4 text-slate-900"
          >
            Timetable<span className="text-primary">Wizard</span>
          </motion.h1>
          <p className="text-slate-500 max-w-2xl mx-auto text-lg leading-relaxed">
            Create, manage, and optimize your institutional or personal schedules with 
            intelligent conflict detection and seamless drag-and-drop.
          </p>
          
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground bg-background/50 backdrop-blur w-fit mx-auto px-4 py-2 rounded-lg border">
            <Info className="h-3 w-3 text-primary" />
            <span>Click any cell to edit subject and assign teachers. Drag periods to reorder.</span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Settings Sidebar */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-3 space-y-8"
          >
            <ConfigPanel config={state.config} onUpdate={updateConfig} />
            <TeacherManager 
              teachers={state.teachers} 
              onAdd={addTeacher} 
              onRemove={removeTeacher} 
            />
          </motion.div>

          {/* Main Grid Area */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-9"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={state.config.mode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <Grid 
                  state={state} 
                  onUpdateCell={updateCell} 
                  onReorderPeriods={reorderPeriods}
                  onClear={clearTimetable}
                />
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
