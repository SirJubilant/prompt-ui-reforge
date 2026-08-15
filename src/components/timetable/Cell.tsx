import React, { useState, useRef, useEffect } from "react";
import { PeriodData, Teacher } from "@/types/timetable";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Coffee } from "lucide-react";

interface CellProps {
  data: PeriodData | undefined;
  teachers: Teacher[];
  isBreak: boolean;
  onUpdate: (updates: Partial<PeriodData>) => void;
}

export function Cell({ data, teachers, isBreak, onUpdate }: CellProps) {
  const [isEditing, setIsEditing] = useState(false);
  const teacher = teachers.find((t) => t.id === data?.teacherId);

  if (isBreak) {
    return (
      <div className="h-full w-full bg-muted/30 flex flex-col items-center justify-center border-dashed border-2 rounded-lg p-2 opacity-60">
        <Coffee className="h-4 w-4 mb-1 text-muted-foreground" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Break</span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "h-full w-full p-2 rounded-lg border transition-all cursor-pointer group relative min-h-[80px]",
        teacher ? "border-transparent" : "border-dashed hover:border-primary/50"
      )}
      style={{
        backgroundColor: teacher ? `${teacher.color}44` : "transparent",
        borderColor: teacher ? teacher.color : undefined,
      }}
      onClick={() => setIsEditing(true)}
    >
      <div className="flex flex-col h-full gap-1">
        {isEditing ? (
          <div className="space-y-2 bg-background p-2 rounded-md shadow-lg border z-20 absolute inset-0 h-fit min-w-[150px]" onClick={(e) => e.stopPropagation()}>
            <Input
              size={1}
              autoFocus
              className="h-7 text-xs"
              placeholder="Subject"
              value={data?.subject || ""}
              onChange={(e) => onUpdate({ subject: e.target.value })}
              onBlur={() => setTimeout(() => setIsEditing(false), 200)}
              onKeyDown={(e) => e.key === "Enter" && setIsEditing(false)}
            />
            <Select
              value={data?.teacherId || "none"}
              onValueChange={(v) => {
                onUpdate({ teacherId: v === "none" ? "" : v });
                setIsEditing(false);
              }}
            >
              <SelectTrigger className="h-7 text-[10px]">
                <SelectValue placeholder="Teacher" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No Teacher</SelectItem>
                {teachers.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full" style={{ backgroundColor: t.color }} />
                      {t.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : (
          <>
            <div className="font-bold text-sm truncate leading-tight">
              {data?.subject || <span className="text-muted-foreground font-normal italic">Add Subject</span>}
            </div>
            {teacher && (
              <div className="text-[10px] font-medium text-muted-foreground flex items-center gap-1.5 mt-auto">
                <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: teacher.color }} />
                {teacher.name}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
