import { data } from "../../../lib/data";

export const dynamic = "force-dynamic";

type Turn = { role: "user" | "assistant"; content: string };
type ResponsesResult = {
  status?: string;
  output?: Array<{ content?: Array<{ type?: string; text?: string }> }>;
};

const maxBodyBytes = 24_000;
const windowMs = 60_000;
const requestsPerMinute = 30;
let requestWindow = { endsAt: 0, count: 0 };

const catalog = data.products.map(
  (product) =>
    `${product.name} ($${(product.price / 100).toFixed(2)}) — ${product.description}`,
);
const shipping = data.shipping.map(
  (method) =>
    `${method.name}: $${(method.price / 100).toFixed(2)}, ${method.eta}`,
);
const instructions = [
  "You provide concise customer support for the ShopMate demo storefront. Only answer questions about this shop and use the facts below.",
  "All orders and payments are simulated. Eligible items can be returned within 30 days of delivery in the store policy. You cannot look up orders, confirm live stock, process refunds, or make changes. Direct shoppers to My account for their demo order history.",
  "Do not ask for passwords, payment details, or personal information. If you do not know an answer, say so. Use plain text.",
  `US delivery options: ${shipping.join("; ")}.`,
  `Catalog:\n${catalog.join("\n")}`,
].join("\n\n");

function json(
  body: object,
  status = 200,
  extraHeaders?: Record<string, string>,
) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...extraHeaders },
  });
}

function isTurn(value: unknown): value is Turn {
  if (!value || typeof value !== "object") return false;
  const { role, content } = value as Partial<Turn>;
  return (
    (role === "user" || role === "assistant") &&
    typeof content === "string" &&
    content.trim().length > 0 &&
    content.length <= (role === "user" ? 250 : 1500)
  );
}

async function readTurns(request: Request): Promise<Turn[] | null> {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return null;
  if (!request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBodyBytes) {
        await reader.cancel();
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
    const { messages } = JSON.parse(body) as { messages?: unknown };
    if (
      !Array.isArray(messages) ||
      messages.length > 9 ||
      messages.at(-1)?.role !== "user"
    ) {
      return null;
    }
    return messages.every(
      (message, index) =>
        isTurn(message) &&
        message.role === (index % 2 === 0 ? "user" : "assistant"),
    )
      ? messages.map(({ role, content }) => ({ role, content: content.trim() }))
      : null;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

function supportMode(key: string | undefined) {
  if (!key) return "demo";
  if (/^cm_test_\S+$/.test(key)) return "test";
  if (/^cm_live_\S+$/.test(key)) return "live";
  return "invalid";
}

export function GET() {
  return json({ mode: supportMode(process.env.CHATTERMATE_API_KEY?.trim()) });
}

export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return json({ code: "forbidden" }, 403);

  const key = process.env.CHATTERMATE_API_KEY?.trim();
  if (!key) return json({ code: "not_configured" }, 503);
  if (supportMode(key) === "invalid") {
    return json({ code: "configuration_error" }, 503);
  }

  const messages = await readTurns(request);
  if (!messages) return json({ code: "invalid_message" }, 400);

  const now = Date.now();
  if (now >= requestWindow.endsAt)
    requestWindow = { endsAt: now + windowMs, count: 0 };
  if (requestWindow.count >= requestsPerMinute) {
    return json({ code: "busy" }, 429, {
      "Retry-After": String(Math.ceil((requestWindow.endsAt - now) / 1000)),
    });
  }
  requestWindow.count += 1;

  try {
    const response = await fetch("https://chattermate.ai/api/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.CHATTERMATE_MODEL?.trim() || "cm/api-flash",
        instructions,
        input: messages,
        max_output_tokens: 400,
        store: false,
      }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(30_000)]),
    });

    if (response.status === 429) return json({ code: "busy" }, 429);
    if (!response.ok) {
      const reason = await response.json().catch(() => null);
      const requiresConfiguration =
        [401, 402, 403].includes(response.status) ||
        reason?.error?.code === "model_not_found";
      return json(
        {
          code: requiresConfiguration
            ? "provider_access"
            : "provider_unavailable",
        },
        502,
      );
    }

    const result = (await response.json()) as ResponsesResult;
    const reply =
      result.status === "completed"
        ? result.output
            ?.flatMap((item) => item.content ?? [])
            .filter(
              (part) =>
                part.type === "output_text" && typeof part.text === "string",
            )
            .map((part) => part.text)
            .join("\n")
            .trim()
        : undefined;
    return reply
      ? json({ reply: reply.slice(0, 1500) })
      : json({ code: "unavailable" }, 502);
  } catch {
    return json({ code: "provider_unavailable" }, 502);
  }
}
