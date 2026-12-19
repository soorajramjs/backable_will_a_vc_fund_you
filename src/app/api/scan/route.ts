import { scan } from "@/lib/engine";

export async function POST(req: Request) {
  const { idea, groups } = await req.json().catch(() => ({}));
  const text = String(idea || "").trim().slice(0, 800);
  if (text.length < 8) return Response.json({ error: "Missing idea." }, { status: 400 });
  const g = Array.isArray(groups) ? groups.slice(0, 6).map((a: unknown) => (Array.isArray(a) ? a.slice(0, 5).map(String) : [String(a)])) : undefined;
  return Response.json(await scan(text, g));
}
