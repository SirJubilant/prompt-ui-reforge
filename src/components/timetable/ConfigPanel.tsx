import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TimetableConfig, TimetableMode } from "@/types/timetable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Calendar, Layers, Coffee } from "lucide-react";

interface ConfigPanelProps {
  config: TimetableConfig;
  onUpdate: (updates: Partial<TimetableConfig>) => void;
}

export function ConfigPanel({ config, onUpdate }: ConfigPanelProps) {
  const [newClass, setNewClass] = useState("");

  const addClass = () => {
    if (newClass && !config.classes.includes(newClass)) {
      onUpdate({ classes: [...config.classes, newClass] });
      setNewClass("");
    }
  };

  const removeClass = (cls: string) => {
    onUpdate({ classes: config.classes.filter((c) => c !== cls) });
  };

  const toggleBreak = (period: number) => {
    const breaks = config.breakPeriods.includes(period)
      ? config.breakPeriods.filter((p) => p !== period)
      : [...config.breakPeriods, period].sort((a, b) => a - b);
    onUpdate({ breakPeriods: breaks });
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          Timetable Configuration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label>Mode</Label>
          <Select
            value={config.mode}
            onValueChange={(v) => onUpdate({ mode: v as TimetableMode })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="study">Study Plan</SelectItem>
              <SelectItem value="class">Personal Class</SelectItem>
              <SelectItem value="school">School Management</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Number of Days</Label>
            <Input
              type="number"
              min={1}
              max={7}
              value={config.daysCount}
              onChange={(e) => onUpdate({ daysCount: parseInt(e.target.value) || 1 })}
            />
          </div>
          <div className="space-y-2">
            <Label>Periods per Day</Label>
            <Input
              type="number"
              min={1}
              max={15}
              value={config.periodsCount}
              onChange={(e) => onUpdate({ periodsCount: parseInt(e.target.value) || 1 })}
            />
          </div>
        </div>

        <div className="space-y-3">
          <Label className="flex items-center gap-2">
            <Layers className="h-4 w-4" />
            Classes / Groups
          </Label>
          <div className="flex gap-2">
            <Input
              placeholder="Add class (e.g. 10A)"
              value={newClass}
              onChange={(e) => setNewClass(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addClass()}
            />
            <Button size="icon" onClick={addClass}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {config.classes.map((cls) => (
              <Badge key={cls} variant="secondary" className="pl-3 pr-1 py-1 gap-1">
                {cls}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-4 w-4 rounded-full p-0"
                  onClick={() => removeClass(cls)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label className="flex items-center gap-2">
            <Coffee className="h-4 w-4" />
            Break Periods
          </Label>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: config.periodsCount }).map((_, i) => (
              <Button
                key={i}
                variant={config.breakPeriods.includes(i + 1) ? "default" : "outline"}
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => toggleBreak(i + 1)}
              >
                {i + 1}
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Selected periods will be marked as breaks across all classes.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
