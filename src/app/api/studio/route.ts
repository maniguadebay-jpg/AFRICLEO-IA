import { NextRequest } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { generations } from "@/db/schema";
import { getCurrentUser, awardXp } from "@/lib/auth";
import { getUsage, checkQuota } from "@/lib/quota";
import { getTool, runStudioTool, STUDIO_TOOLS } from "@/lib/studio";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const rows = await db
    .select()
    .from(generations)
    .where(eq(generations.userId, user.id))
    .orderBy(desc(generations.createdAt))
    .limit(40);
  const usage = await getUsage(user.id);
  return Response.json({
    tools: STUDIO_TOOLS,
    generations: rows.map((g) => ({ id: g.id, tool: g.tool, title: g.title, output: g.output, meta: g.meta ?? {}, createdAt: g.createdAt })),
    usage,
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const body = (await req.json()) as { tool?: string; params?: Record<string, string> };
  const tool = getTool(body.tool ?? "");
  if (!tool) return Response.json({ error: "Outil inconnu." }, { status: 400 });

  const params: Record<string, string> = {};
  for (const f of tool.fields) {
    const v = (body.params?.[f.key] ?? "").toString().slice(0, 2000);
    if (f.required && !v.trim()) {
      return Response.json({ error: `Le champ « ${f.label} » est requis.` }, { status: 400 });
    }
    params[f.key] = v;
  }
  const usage = await getUsage(user.id);
  const quota = checkQuota(user.plan, usage, "studio");
  if (!quota.ok) return Response.json({ error: quota.error, quota: true }, { status: 429 });

  const result = runStudioTool(tool, params);
  const inserted = await db
    .insert(generations)
    .values({ userId: user.id, tool: tool.id, title: result.title.slice(0, 160), output: result.output, meta: result.meta })
    .returning({ id: generations.id, createdAt: generations.createdAt });
  await awardXp(user.id, "studio", 10);
  return Response.json({
    ok: true,
    generation: {
      id: inserted[0]!.id,
      tool: tool.id,
      title: result.title,
      output: result.output,
      meta: result.meta,
      createdAt: inserted[0]!.createdAt,
    },
  });
}