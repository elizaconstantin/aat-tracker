// ---- Zile relative la azi, ca datele de test să meargă în orice zi ----
function ziRelativa(zile: number) {
  const d = new Date();
  d.setDate(d.getDate() + zile);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const AZI = ziRelativa(0);
const IERI = ziRelativa(-1);
const MAINE = ziRelativa(1);
const POIMAINE = ziRelativa(2);

export type StatusProgramare =
  | "programata"
  | "activa"
  | "finalizata"
  | "anulata"
  | "absent";

export type Programare = {
  id: string;
  data: string; // AAAA-LL-ZZ
  ora: string;
  durataMin: number;
  copil: string;
  terapeut: string;
  tip: string;
  status: StatusProgramare;
  deAprobat?: boolean;
};

export type Terapeut = {
  id: string;
  nume: string;
  inSesiune: boolean;
};

export const programari: Programare[] = [
  // ieri
  { id: "y1", data: IERI, ora: "09:00", durataMin: 50, copil: "Luca M.", terapeut: "Ana Popescu", tip: "Terapie individuală", status: "finalizata" },
  { id: "y2", data: IERI, ora: "10:00", durataMin: 50, copil: "Eva S.", terapeut: "Irina Mureșan", tip: "Terapie ocupațională", status: "finalizata" },
  { id: "y3", data: IERI, ora: "11:00", durataMin: 50, copil: "Sofia P.", terapeut: "Mihai Rusu", tip: "Logopedie", status: "anulata" },
  // azi
  { id: "1", data: AZI, ora: "09:00", durataMin: 50, copil: "Matei D.", terapeut: "Ana Popescu", tip: "Logopedie", status: "finalizata" },
  { id: "2", data: AZI, ora: "09:30", durataMin: 50, copil: "Alex B.", terapeut: "Andrei Lazăr", tip: "Terapie individuală", status: "finalizata", deAprobat: true },
  { id: "3", data: AZI, ora: "10:00", durataMin: 50, copil: "Luca M.", terapeut: "Ana Popescu", tip: "Terapie individuală", status: "activa" },
  { id: "4", data: AZI, ora: "10:15", durataMin: 50, copil: "Sofia P.", terapeut: "Mihai Rusu", tip: "Logopedie", status: "activa" },
  { id: "5", data: AZI, ora: "11:00", durataMin: 50, copil: "Eva S.", terapeut: "Irina Mureșan", tip: "Terapie ocupațională", status: "programata" },
  { id: "6", data: AZI, ora: "12:00", durataMin: 50, copil: "Maria T.", terapeut: "Andrei Lazăr", tip: "Terapie individuală", status: "anulata" },
  { id: "7", data: AZI, ora: "13:00", durataMin: 50, copil: "Alex B.", terapeut: "Elena Stoica", tip: "Logopedie", status: "absent" },
  // mâine
  { id: "m1", data: MAINE, ora: "09:00", durataMin: 50, copil: "Matei D.", terapeut: "Ana Popescu", tip: "Logopedie", status: "programata" },
  { id: "m2", data: MAINE, ora: "10:00", durataMin: 50, copil: "David C.", terapeut: "Irina Mureșan", tip: "Terapie individuală", status: "programata" },
  { id: "m3", data: MAINE, ora: "11:00", durataMin: 50, copil: "Maria T.", terapeut: "Elena Stoica", tip: "Logopedie", status: "programata" },
  // poimâine
  { id: "p1", data: POIMAINE, ora: "09:30", durataMin: 50, copil: "Alex B.", terapeut: "Andrei Lazăr", tip: "Terapie individuală", status: "programata" },
  { id: "p2", data: POIMAINE, ora: "13:00", durataMin: 50, copil: "Sofia P.", terapeut: "Mihai Rusu", tip: "Logopedie", status: "programata" },
];

// Panoul general și vederea live lucrează doar cu ziua de azi
export const programariAzi = programari.filter((p) => p.data === AZI);

export const terapeuti: Terapeut[] = [
  { id: "t1", nume: "Ana Popescu", inSesiune: true },
  { id: "t2", nume: "Mihai Rusu", inSesiune: true },
  { id: "t3", nume: "Irina Mureșan", inSesiune: false },
  { id: "t4", nume: "Elena Stoica", inSesiune: false },
  { id: "t5", nume: "Andrei Lazăr", inSesiune: false },
];

export type TipExceptie = "preluare" | "start_stop_suspect";

export type Exceptie = {
  id: string;
  tip: TipExceptie;
  copil: string;
  terapeut: string;
  descriere: string;
  start: string;
  stop: string;
  motivTerapeut?: string;
};

export const exceptii: Exceptie[] = [
  {
    id: "e1",
    tip: "start_stop_suspect",
    copil: "Alex B.",
    terapeut: "Andrei Lazăr",
    descriere: "Ședință oprită după doar 1 minut",
    start: "09:30",
    stop: "09:31",
  },
  {
    id: "e2",
    tip: "preluare",
    copil: "David C.",
    terapeut: "Irina Mureșan",
    descriere: "Ședința anterioară a rămas deschisă",
    start: "09:00",
    stop: "10:00",
    motivTerapeut: "Terapeutul anterior a uitat să oprească ședința",
  },
];

export const nrExceptiiInAsteptare = exceptii.length;

export type SesiuneActiva = {
  id: string;
  terapeut: string;
  copil: string;
  tip: string;
  sala: string;
  pornitaAcumMin: number;
  durataPlanificataMin: number;
};

export const sesiuniActive: SesiuneActiva[] = [
  { id: "s1", terapeut: "Ana Popescu", copil: "Luca M.", tip: "Terapie individuală", sala: "Sala 1", pornitaAcumMin: 10, durataPlanificataMin: 50 },
  { id: "s2", terapeut: "Mihai Rusu", copil: "Sofia P.", tip: "Logopedie", sala: "Sala 2", pornitaAcumMin: 6, durataPlanificataMin: 50 },
];