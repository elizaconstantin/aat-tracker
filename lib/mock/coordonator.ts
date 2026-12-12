export type StatusProgramare =
  | "programata"
  | "activa"
  | "finalizata"
  | "anulata"
  | "absent";

export type Programare = {
  id: string;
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

export const programariAzi: Programare[] = [
  { id: "1", ora: "09:00", durataMin: 50, copil: "Matei D.", terapeut: "Ana Popescu", tip: "Logopedie", status: "finalizata" },
  { id: "2", ora: "09:30", durataMin: 50, copil: "Alex B.", terapeut: "Andrei Lazăr", tip: "Terapie individuală", status: "finalizata", deAprobat: true },
  { id: "3", ora: "10:00", durataMin: 50, copil: "Luca M.", terapeut: "Ana Popescu", tip: "Terapie individuală", status: "activa" },
  { id: "4", ora: "10:15", durataMin: 50, copil: "Sofia P.", terapeut: "Mihai Rusu", tip: "Logopedie", status: "activa" },
  { id: "5", ora: "11:00", durataMin: 50, copil: "Eva S.", terapeut: "Irina Mureșan", tip: "Terapie ocupațională", status: "programata" },
  { id: "6", ora: "12:00", durataMin: 50, copil: "Maria T.", terapeut: "Andrei Lazăr", tip: "Terapie individuală", status: "anulata" },
  { id: "7", ora: "13:00", durataMin: 50, copil: "Alex B.", terapeut: "Elena Stoica", tip: "Logopedie", status: "absent" },
];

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

export const nrExceptiiInAsteptare = exceptii.length;