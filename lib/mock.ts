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
  { id: "1", childName: "Luca M.", plannedStart: "09:00", plannedEnd: "09:50", status: "programat", isFirstOfDay: true, isLastOfDay: false },
  { id: "2", childName: "Sofia P.", plannedStart: "10:00", plannedEnd: "10:50", status: "programat", isFirstOfDay: false, isLastOfDay: false },
  { id: "3", childName: "Eva S. + Maria T.", plannedStart: "11:00", plannedEnd: "11:50", status: "programat", isFirstOfDay: false, isLastOfDay: false, groupChildren: ["Eva S.", "Maria T."] },
  { id: "4", childName: "David C.", plannedStart: "12:00", plannedEnd: "12:50", status: "programat", isFirstOfDay: true, isLastOfDay: true },
  { id: "5", childName: "Ioana R.", plannedStart: "13:00", plannedEnd: "13:50", status: "anulat", isFirstOfDay: true, isLastOfDay: true },
];

export const upcoming: Upcoming[] = [
  { id: "u1", dayLabel: "Luni", childName: "Luca M.", plannedStart: "09:00", plannedEnd: "09:50" },
  { id: "u2", dayLabel: "Luni", childName: "David C.", plannedStart: "10:00", plannedEnd: "10:50" },
  { id: "u3", dayLabel: "Marți", childName: "Sofia P.", plannedStart: "09:00", plannedEnd: "09:50" },
];

// Ședință lăsată deschisă de alt terapeut (pentru demo-ul de preluare)
export const openElsewhere: OpenSession[] = [
  { childName: "Sofia P.", therapist: "Mihai Ionescu", startedAt: "09:00" },
];