import React, { useState } from "react";
import { TimetableState, Teacher, PeriodData } from "@/types/timetable";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Cell } from "./Cell";
import { GripVertical, Download, Trash2, CalendarDays } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface GridProps {
  state: TimetableState;
  onUpdateCell: (day: number, period: number, className: string, updates: Partial<PeriodData>) => void;
  onReorderPeriods: (day: number, oldIndex: number, newIndex: number) => void;
  onClear: () => void;
}

interface SortableRowProps {
  day: number;
  period: number;
  classes: string[];
  breakPeriods: number[];
  data: Record<string, PeriodData>;
  teachers: Teacher[];
  onUpdateCell: (day: number, period: number, className: string, updates: Partial<PeriodData>) => void;
}

function SortableRow({ day, period, classes, breakPeriods, data, teachers, onUpdateCell }: SortableRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `row-${day}-${period}`,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    gridTemplateColumns: `40px 120px repeat(${classes.length}, 1fr)`
  };

  const isBreak = breakPeriods.includes(period);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`grid items-stretch gap-3 py-1.5 border-b last:border-0 group transition-colors ${
        isDragging ? "bg-primary/5 shadow-inner z-50 ring-2 ring-primary/20 rounded-md" : "hover:bg-muted/30"
      }`}
    >
      <div {...attributes} {...listeners} className="flex items-center justify-center cursor-grab active:cursor-grabbing">
        <GripVertical className="h-4 w-4 text-muted-foreground opacity-30 group-hover:opacity-100 transition-opacity" />
      </div>
      
      <div className="flex flex-col justify-center px-4">
        <span className="text-[10px] uppercase font-bold text-muted-foreground/60 tracking-wider">Period</span>
        <span className="text-sm font-black text-foreground">{period}</span>
      </div>

      {classes.map((cls) => (
        <div key={cls} className="h-full min-w-0">
          <Cell
            data={data[`${day}-${period}-${cls}`]}
            teachers={teachers}
            isBreak={isBreak}
            onUpdate={(updates) => onUpdateCell(day, period, cls, updates)}
          />
        </div>
      ))}
    </div>
  );
}

export function Grid({ state, onUpdateCell, onReorderPeriods, onClear }: GridProps) {
  const [activeDay, setActiveDay] = useState(0);
  const { config, teachers, data } = state;

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const activeParts = (active.id as string).split("-");
      const overParts = (over?.id as string).split("-");
      const oldIndex = parseInt(activeParts[2]);
      const newIndex = parseInt(overParts[2]);
      onReorderPeriods(activeDay, oldIndex, newIndex);
    }
  };

  const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  const exportData = () => {
    const dataStr = JSON.stringify(state, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = 'timetable.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    toast.success("Timetable data exported.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card p-3 rounded-2xl border shadow-sm">
        <Tabs value={activeDay.toString()} onValueChange={(v) => setActiveDay(parseInt(v))} className="w-full md:w-auto">
          <TabsList className="bg-muted/50 p-1 h-12 w-full md:w-auto">
            {Array.from({ length: config.daysCount }).map((_, i) => (
              <TabsTrigger key={i} value={i.toString()} className="flex-1 md:flex-none px-4 md:px-6 h-full data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <CalendarDays className="h-4 w-4 mr-2 hidden sm:block" />
                {dayNames[i].substring(0, 3)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2 ml-auto">
          <Button variant="outline" size="sm" onClick={exportData} className="gap-2">
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={onClear} className="text-destructive hover:bg-destructive/10 gap-2">
            <Trash2 className="h-4 w-4" />
            <span className="hidden sm:inline">Clear</span>
          </Button>
        </div>
      </div>

      <div className="bg-card rounded-2xl border shadow-lg overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Header */}
          <div 
            className="grid items-center gap-3 bg-muted/30 px-4 py-4 border-b font-black text-[10px] uppercase tracking-widest text-muted-foreground/80"
            style={{ gridTemplateColumns: `40px 120px repeat(${config.classes.length}, 1fr)` }}
          >
            <div />
            <div>TIMELINE</div>
            {config.classes.map((cls) => (
              <div key={cls} className="text-center bg-primary/5 py-2 rounded-lg text-primary border border-primary/10">
                {cls}
              </div>
            ))}
          </div>

          {/* Rows */}
          <div className="p-4">
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext
                items={Array.from({ length: config.periodsCount }).map((_, i) => `row-${activeDay}-${i + 1}`)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-1">
                  {Array.from({ length: config.periodsCount }).map((_, i) => (
                    <SortableRow
                      key={`${activeDay}-${i + 1}`}
                      day={activeDay}
                      period={i + 1}
                      classes={config.classes}
                      breakPeriods={config.breakPeriods}
                      data={data}
                      teachers={teachers}
                      onUpdateCell={onUpdateCell}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>
        </div>
      </div>
    </div>
  );
}
