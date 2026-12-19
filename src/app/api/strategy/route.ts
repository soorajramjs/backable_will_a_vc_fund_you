import { strategy } from "@/lib/engine";

export async function POST(req: Request) {
  const { idea, understanding, scan, answers } = await req.json().catch(() => ({}));
  const text = String(idea || "").trim().slice(0, 800);
  if (text.length < 8) return Response.json({ error: "Missing idea." }, { status: 400 });
  return Response.json(await strategy(text, understanding || {}, scan || {}, answers || {}));
}
