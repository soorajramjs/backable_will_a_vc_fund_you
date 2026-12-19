import { rewrite } from "@/lib/engine";

export async function POST(req: Request) {
  const { pitch, title, why } = await req.json().catch(() => ({}));
  const p = String(pitch || "").trim().slice(0, 800);
  if (p.length < 8) return Response.json({ error: "Missing pitch." }, { status: 400 });
  return Response.json(await rewrite(p, String(title || "").slice(0, 80), String(why || "").slice(0, 300)));
}
