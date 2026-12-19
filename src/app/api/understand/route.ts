import { understand } from "@/lib/engine";

export async function POST(req: Request) {
  const { idea } = await req.json().catch(() => ({}));
  const text = String(idea || "").trim().slice(0, 600);
  if (text.length < 8) return Response.json({ error: "Tell us a bit more about the idea." }, { status: 400 });
  return Response.json(await understand(text));
}
