import { NextResponse } from "next/server";
import { listSearchSuggestions } from "@/lib/catalog";
import { searchSuggestionSchema } from "@/lib/validations/storefront";

export async function GET(request: Request) {
  const parsed = searchSuggestionSchema.safeParse(new URL(request.url).searchParams.get("q") ?? "");
  if (!parsed.success) return NextResponse.json({ suggestions: [] });
  const suggestions = await listSearchSuggestions(parsed.data);
  return NextResponse.json(
    { suggestions },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } },
  );
}
