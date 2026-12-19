// Calls the Inference Switchboard (OpenAI-compatible). Returns null when it isn't set up or is busy,
// so every caller can fall back to the no-AI path.
const URL_ = process.env.SWITCHBOARD_URL;
const KEY = process.env.SWITCHBOARD_KEY;

export const aiReady = () => Boolean(URL_ && KEY);

export async function askJSON<T>(system: string, user: string, lane = "json", timeoutMs = 25000): Promise<T | null> {
  if (!aiReady()) return null;
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(`${URL_!.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      signal: ctl.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
      body: JSON.stringify({
        model: lane,
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [{ role: "system", content: system }, { role: "user", content: user }],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text: string = data?.choices?.[0]?.message?.content ?? "";
    const m = text.match(/\{[\s\S]*\}/);
    return m ? (JSON.parse(m[0]) as T) : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}
