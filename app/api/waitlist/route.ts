import { NextRequest } from "next/server";
import { initDb, insertEmail, emailExists } from "@/lib/db";
import { checkRateLimit } from "@/lib/ratelimit";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "127.0.0.1";

  if (!checkRateLimit(ip)) {
    return Response.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email =
    typeof (body as Record<string, unknown>)?.email === "string"
      ? ((body as Record<string, unknown>).email as string).trim().toLowerCase()
      : "";

  if (!email) {
    return Response.json({ error: "Email is required." }, { status: 422 });
  }

  if (!EMAIL_RE.test(email)) {
    return Response.json(
      { error: "Please enter a valid email address." },
      { status: 422 }
    );
  }

  try {
    await initDb();

    if (await emailExists(email)) {
      return Response.json(
        { error: "You're already on the waitlist!" },
        { status: 409 }
      );
    }

    await insertEmail(email);
    return Response.json({ message: "You're on the list!" }, { status: 201 });
  } catch (err) {
    console.error("[waitlist]", err);
    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
