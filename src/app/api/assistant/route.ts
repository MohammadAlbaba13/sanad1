import { fail, handleError, ok } from "@/lib/api";
import { runAssistant } from "@/lib/assistant";
import { getCurrentUser } from "@/lib/session";
import { clientKey, rateLimit } from "@/lib/rateLimit";
import { AssistantBody } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    if (!rateLimit(`ai:${clientKey(req)}`, 20, 60_000)) return fail("RATE_LIMIT", "Too many requests", 429);
    const { message } = AssistantBody.parse(await req.json());
    const user = await getCurrentUser();
    return ok(await runAssistant(message, user?.id));
  } catch (e) {
    return handleError(e);
  }
}
