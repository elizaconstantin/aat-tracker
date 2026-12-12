import type { StatusProgramare } from "./coordonator";

export type SedintaRaport = {
  id: string;
  data: string; // AAAA-LL-ZZ
  ora: string;
  copil: string;
  terapeut: string;
  tip: string;
  status: Exclude<StatusProgramare, "activa">;
  minPlanificate: number;
  minReale: number;
  motiv?: string;
};

export type ZiLibera = {
  data: string;
  tip: "concediu" | "medical" | "nelucratoare";
  persoana?: string; // lipsă = toată asociația
  descriere: string;
};

export const sedinteRaport: SedintaRaport[] = [
  { id: "r1", data: "2026-12-02", ora: "09:00", copil: "Matei D.", terapeut: "Ana Popescu", tip: "Logopedie", status: "finalizata", minPlanificate: 60, minReale: 55 },
  { id: "r2", data: "2026-12-02", ora: "10:00", copil: "Luca M.", terapeut: "Ana Popescu", tip: "Terapie individuală", status: "finalizata", minPlanificate: 60, minReale: 60 },
  { id: "r3", data: "2026-12-02", ora: "11:00", copil: "Sofia P.", terapeut: "Mihai Rusu", tip: "Logopedie", status: "anulata", minPlanificate: 60, minReale: 0, motiv: "Anulat de familie" },
  { id: "r4", data: "2026-12-03", ora: "09:00", copil: "Eva S.", terapeut: "Irina Mureșan", tip: "Terapie ocupațională", status: "finalizata", minPlanificate: 60, minReale: 50 },
  { id: "r5", data: "2026-12-03", ora: "10:00", copil: "Alex B.", terapeut: "Andrei Lazăr", tip: "Terapie individuală", status: "absent", minPlanificate: 60, minReale: 0, motiv: "Nu s-a prezentat, familia nu a anunțat" },
  { id: "r6", data: "2026-12-04", ora: "09:00", copil: "Maria T.", terapeut: "Elena Stoica", tip: "Logopedie", status: "finalizata", minPlanificate: 60, minReale: 58 },
  { id: "r7", data: "2026-12-04", ora: "11:00", copil: "David C.", terapeut: "Irina Mureșan", tip: "Terapie individuală", status: "finalizata", minPlanificate: 60, minReale: 40 },
  { id: "r8", data: "2026-12-07", ora: "09:00", copil: "Matei D.", terapeut: "Ana Popescu", tip: "Logopedie", status: "finalizata", minPlanificate: 60, minReale: 60 },
  { id: "r9", data: "2026-12-07", ora: "10:00", copil: "Sofia P.", terapeut: "Mihai Rusu", tip: "Logopedie", status: "finalizata", minPlanificate: 60, minReale: 52 },
  { id: "r10", data: "2026-12-08", ora: "09:00", copil: "Luca M.", terapeut: "Ana Popescu", tip: "Terapie individuală", status: "finalizata", minPlanificate: 60, minReale: 57 },
  { id: "r11", data: "2026-12-08", ora: "12:00", copil: "Eva S.", terapeut: "Irina Mureșan", tip: "Terapie ocupațională", status: "anulata", minPlanificate: 60, minReale: 0, motiv: "Terapeut indisponibil" },
  { id: "r12", data: "2026-12-09", ora: "10:00", copil: "Alex B.", terapeut: "Andrei Lazăr", tip: "Terapie individuală", status: "finalizata", minPlanificate: 60, minReale: 60 },
  { id: "r13", data: "2026-12-10", ora: "09:00", copil: "Maria T.", terapeut: "Elena Stoica", tip: "Logopedie", status: "finalizata", minPlanificate: 60, minReale: 45 },
  { id: "r14", data: "2026-12-10", ora: "11:00", copil: "David C.", terapeut: "Irina Mureșan", tip: "Terapie individuală", status: "finalizata", minPlanificate: 60, minReale: 59 },
  { id: "r15", data: "2026-12-11", ora: "09:00", copil: "Matei D.", terapeut: "Ana Popescu", tip: "Logopedie", status: "finalizata", minPlanificate: 60, minReale: 50 },
  { id: "r16", data: "2026-12-11", ora: "10:00", copil: "Sofia P.", terapeut: "Mihai Rusu", tip: "Logopedie", status: "absent", minPlanificate: 60, minReale: 0, motiv: "Copil bolnav, anunțat târziu" },
  { id: "r17", data: "2026-12-12", ora: "09:00", copil: "Matei D.", terapeut: "Ana Popescu", tip: "Logopedie", status: "finalizata", minPlanificate: 60, minReale: 45 },
  { id: "r18", data: "2026-12-12", ora: "09:30", copil: "Alex B.", terapeut: "Andrei Lazăr", tip: "Terapie individuală", status: "finalizata", minPlanificate: 60, minReale: 1 },
  { id: "r19", data: "2026-12-12", ora: "11:00", copil: "Eva S.", terapeut: "Irina Mureșan", tip: "Terapie ocupațională", status: "programata", minPlanificate: 60, minReale: 0 },
  { id: "r20", data: "2026-12-12", ora: "12:00", copil: "Maria T.", terapeut: "Andrei Lazăr", tip: "Terapie individuală", status: "anulata", minPlanificate: 60, minReale: 0, motiv: "Anulat de familie" },
];

export const zileLibere: ZiLibera[] = [
  { data: "2026-12-01", tip: "nelucratoare", descriere: "Ziua Națională a României" },
  { data: "2026-12-04", tip: "medical", persoana: "Andrei Lazăr", descriere: "Concediu medical" },
  { data: "2026-12-09", tip: "concediu", persoana: "Elena Stoica", descriere: "Concediu de odihnă" },
  { data: "2026-12-25", tip: "nelucratoare", descriere: "Crăciunul" },
  { data: "2026-12-26", tip: "nelucratoare", descriere: "A doua zi de Crăciun" },
];