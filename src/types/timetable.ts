export type TimetableMode = "study" | "class" | "school";

export interface Teacher {
  id: string;
  name: string;
  color: string;
  subjects: string[];
}

export interface PeriodData {
  id: string;
  subject: string;
  teacherId: string;
  className: string;
  isBreak: boolean;
  dayIndex: number;
  periodIndex: number;
}

export interface TimetableConfig {
  mode: TimetableMode;
  daysCount: number;
  periodsCount: number;
  classes: string[];
  breakPeriods: number[];
}

export interface TimetableState {
  config: TimetableConfig;
  teachers: Teacher[];
  data: Record<string, PeriodData>; // key: `${day}-${period}-${class}`
}
