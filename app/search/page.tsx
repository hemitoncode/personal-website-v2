import { Suspense } from "react";
import { ResultsPage } from "@/components/google/results";

function readQuery(raw: string | string[] | undefined) {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value ?? "Hemit Patel";
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  const query = readQuery(params.q).trim() || "Hemit Patel";
  return {
    title: `${query} - Hemit Patel`,
  };
}

async function SearchResults({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  return <ResultsPage query={readQuery(params.q)} />;
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<div className="search-fallback">Searching…</div>}>
      <SearchResults searchParams={searchParams} />
    </Suspense>
  );
}
