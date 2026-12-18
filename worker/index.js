// Record Cloud waitlist signups. Cloudflare serves the static files.
// D1 keeps every signup. Resend gets each new address as a contact in the
// waitlist segment and sends it one confirmation email.
const EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

const INSTALL = "curl -fsSL https://github.com/nibzard/ohya/releases/latest/download/install.sh | sh";
const BREW = "brew install nibzard/tap/ohya && ohya setup";

const CONFIRMATION = {
  subject: "You're on the Ohya Cloud waitlist",
  text: `You're on the Ohya Cloud waitlist.

That's the whole transaction. We'll write again once, when Cloud is ready.

Cloud doesn't exist yet. ohya does, and it runs on your own machine for
free. If you'd rather not wait, install it:

  ${INSTALL}

Or, on a Mac with Homebrew:

  ${BREW}

It indexes the sessions your coding agents already left on disk, so the
next agent can look up what the last one did instead of asking you. It
needs no account and sends no telemetry.

If you use more than one machine, run \`ohya setup --hub\` on one of them
and pair the rest. Cloud is for when that one machine is a laptop with a
habit of closing its lid.

ohya
https://ohya.cloud

Someone entered this address at ohya.cloud. If it wasn't you, ignore
this. The launch email will have an unsubscribe link.`,
  html: `<!doctype html>
<html><body style="margin:0;padding:24px;background:#ffffff;color:#1a1a1a;font:16px/1.55 -apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif">
<div style="max-width:560px;margin:0 auto">
<p style="margin:0 0 16px">You're on the Ohya Cloud waitlist.</p>
<p style="margin:0 0 16px">That's the whole transaction. We'll write again once, when Cloud is ready.</p>
<p style="margin:0 0 16px">Cloud doesn't exist yet. ohya does, and it runs on your own machine for free. If you'd rather not wait, install it:</p>
<pre style="margin:0 0 16px;padding:12px 14px;background:#f4f4f2;border-radius:6px;font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre-wrap;word-break:break-all">${INSTALL}</pre>
<p style="margin:0 0 8px">Or, on a Mac with Homebrew:</p>
<pre style="margin:0 0 16px;padding:12px 14px;background:#f4f4f2;border-radius:6px;font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre-wrap">${BREW.replace("&&", "&amp;&amp;")}</pre>
<p style="margin:0 0 16px">It indexes the sessions your coding agents already left on disk, so the next agent can look up what the last one did instead of asking you. It needs no account and sends no telemetry.</p>
<p style="margin:0 0 16px">If you use more than one machine, run <code style="font:14px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">ohya setup --hub</code> on one of them and pair the rest. Cloud is for when that one machine is a laptop with a habit of closing its lid.</p>
<p style="margin:0 0 32px">ohya<br><a href="https://ohya.cloud" style="color:#1a1a1a">ohya.cloud</a></p>
<p style="margin:0;color:#777;font-size:13px">Someone entered this address at ohya.cloud. If it wasn't you, ignore this. The launch email will have an unsubscribe link.</p>
</div></body></html>`,
};

async function resend(env, path, body, idempotencyKey) {
  const response = await fetch(`https://api.resend.com${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      ...(idempotencyKey && { "Idempotency-Key": idempotencyKey }),
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    console.error(`Resend ${path} returned ${response.status}: ${await response.text()}`);
  }
}

async function notify(env, email) {
  await Promise.all([
    resend(env, "/contacts", { email, unsubscribed: false, segments: [{ id: env.RESEND_SEGMENT_ID }] }),
    resend(env, "/emails", { from: env.WAITLIST_FROM, to: [email], ...CONFIRMATION }, `waitlist/${email}`),
  ]);
}

function reply(status, joined) {
  return Response.json({ joined }, { status, headers: { "Cache-Control": "no-store" } });
}

async function join(request, env, ctx) {
  if ((request.headers.get("Content-Type") || "").split(";")[0] !== "application/x-www-form-urlencoded") {
    return reply(415, false);
  }
  const body = await request.text();
  if (body.length === 0 || body.length > 1024) return reply(400, false);
  const email = (new URLSearchParams(body).get("email") || "").trim().toLowerCase();
  const local = email.split("@")[0];
  if (email.length > 254 || local.length > 64 || local.startsWith(".") || local.endsWith(".")
      || local.includes("..") || !EMAIL.test(email)) {
    return reply(400, false);
  }
  let result;
  try {
    result = await env.DB.prepare("INSERT INTO waitlist(email) VALUES (?) ON CONFLICT(email) DO NOTHING")
      .bind(email).run();
  } catch {
    return reply(503, false);
  }
  // Only new addresses reach Resend, so a repeat signup sends no email.
  if (result.meta.changes === 1 && env.RESEND_API_KEY) ctx.waitUntil(notify(env, email));
  return reply(200, true);
}

// Static assets ignore Range. Safari needs 206 responses to play video.
async function ranged(request, assets) {
  const response = await assets.fetch(request.url, { method: request.method });
  const match = /^bytes=(\d{1,15})-(\d{0,15})$/.exec(request.headers.get("Range") || "");
  if (!response.ok || !match || request.method !== "GET") {
    const headers = new Headers(response.headers);
    headers.set("Accept-Ranges", "bytes");
    return new Response(response.body, { status: response.status, headers });
  }
  const data = await response.arrayBuffer();
  const size = data.byteLength;
  const start = Number(match[1]);
  const end = match[2] ? Math.min(size, Number(match[2]) + 1) : size;
  if (start >= end) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  const headers = new Headers(response.headers);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Range", `bytes ${start}-${end - 1}/${size}`);
  headers.delete("Content-Length");
  headers.delete("ETag");
  return new Response(data.slice(start, end), { status: 206, headers });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === "www.ohya.cloud") {
      url.hostname = "ohya.cloud";
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === "/api/waitlist") {
      if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
      return join(request, env, ctx);
    }
    if (url.pathname.endsWith(".mp4")) return ranged(request, env.ASSETS);
    return env.ASSETS.fetch(request);
  },
};
