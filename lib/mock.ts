export type Status = "programat" | "activ" | "incheiat" | "anulat" | "absent";

export type Appointment = {
  id: string;
  childName: string;
  plannedStart: string;
  plannedEnd: string;
  status: Status;
  isFirstOfDay: boolean;
  isLastOfDay: boolean;
  groupChildren?: string[];
};

export type Upcoming = {
  id: string;
  dayLabel: string;
  childName: string;
  plannedStart: string;
  plannedEnd: string;
};

export type OpenSession = {
  childName: string;
  therapist: string;
  startedAt: string;
};

export const today: Appointment[] = [
  { id: "1", childName: "A.", plannedStart: "09:00", plannedEnd: "10:00", status: "programat", isFirstOfDay: true, isLastOfDay: false },
  { id: "2", childName: "B.", plannedStart: "10:00", plannedEnd: "11:00", status: "programat", isFirstOfDay: false, isLastOfDay: false },
  { id: "3", childName: "Grup A. + B.", plannedStart: "11:00", plannedEnd: "12:00", status: "programat", isFirstOfDay: false, isLastOfDay: true, groupChildren: ["A.", "B."] },
  { id: "4", childName: "C.", plannedStart: "12:00", plannedEnd: "13:00", status: "anulat", isFirstOfDay: true, isLastOfDay: true },
];

export const upcoming: Upcoming[] = [
  { id: "u1", dayLabel: "Luni", childName: "A.", plannedStart: "09:00", plannedEnd: "10:00" },
  { id: "u2", dayLabel: "Luni", childName: "C.", plannedStart: "10:00", plannedEnd: "11:00" },
  { id: "u3", dayLabel: "Marți", childName: "B.", plannedStart: "09:00", plannedEnd: "10:00" },
];

export const openElsewhere: OpenSession[] = [
  { childName: "B.", therapist: "Terapeut X", startedAt: "09:00" },
];