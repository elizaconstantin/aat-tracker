import ProgramariClient from "./programari-client";

export default async function PaginaProgramari({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const text = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

  return (
    <ProgramariClient
      adaugaInitial={sp.adauga === "1"}
      terapeutInitial={text(sp.terapeut)}
      oraInitiala={text(sp.ora)}
      dataInitiala={text(sp.data)}
    />
  );
}