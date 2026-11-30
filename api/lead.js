export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  const endpoint = process.env.GOOGLE_APPS_SCRIPT_URL;
  if (!endpoint) {
    return res.status(503).json({ success: false, error: "Lead form is not configured yet" });
  }

  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const allowed = ["name","contact","city","age","occupation","audience","attitude","experience","motivation","goals","targetIncome","hours","format","expectations","language","source","extra","website"];
    const payload = {};
    for (const key of allowed) {
      if (body[key] !== undefined) payload[key] = String(body[key]).slice(0, 4000);
    }
    if (!payload.name || !payload.contact || !payload.city || !payload.age || !payload.format) {
      return res.status(400).json({ success: false, error: "Please complete the required fields." });
    }

    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow"
    });
    const result = await upstream.json();
    if (!upstream.ok || !result.success) {
      return res.status(502).json({ success: false, error: "Could not save the application." });
    }
    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(502).json({ success: false, error: "Could not save the application." });
  }
}
