import { requireWorkspace } from "@/lib/guard";
import { route } from "@/lib/http";
export const maxDuration = 60;
const proxy = route(async (req, ctx) => {
  const session = await requireWorkspace();
  const path = (await ctx.params).path;
  if (
    path.some(
      (p) => p.length > 256 || /[\/\\]/.test(p) || p === "." || p === "..",
    )
  )
    return Response.json({ error: "Invalid path" }, { status: 400 });
  if (
    req.method !== "GET" &&
    req.headers.get("origin") !== new URL(process.env.BETTER_AUTH_URL).origin
  )
    return Response.json({ error: "Origin mismatch" }, { status: 403 });
  const response = await fetch(
    process.env.BACKEND_URL +
      "/desk/" +
      path.map(encodeURIComponent).join("/") +
      new URL(req.url).search,
    {
      method: req.method,
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + process.env.BRIDGE_SECRET,
        "x-workspace": session.workspaceId,
        "x-user": session.userId,
        "x-role": session.role,
      },
      body: req.method === "GET" ? undefined : await req.text(),
      cache: "no-store",
      redirect: "error",
    },
  );
  return new Response(response.body, {
    status: response.status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  });
});
export const GET = proxy,
  POST = proxy,
  PATCH = proxy,
  DELETE = proxy;
