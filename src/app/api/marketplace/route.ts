import { NextRequest } from "next/server";
import { and, desc, eq, sql } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { db } from "@/db";
import { users, listings, purchases, generations } from "@/db/schema";
import { getCurrentUser, awardXp } from "@/lib/auth";
import { initiatePayment } from "@/lib/payments";

const VISUAL = new Set(["poster", "logo"]);

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });

  const [wallet, active, mine, bought] = await Promise.all([
    db.select({ credits: users.credits }).from(users).where(eq(users.id, user.id)).limit(1),
    db
      .select({
        id: listings.id,
        title: listings.title,
        description: listings.description,
        category: listings.category,
        price: listings.price,
        salesCount: listings.salesCount,
        createdAt: listings.createdAt,
        sellerId: listings.sellerId,
        sellerName: users.name,
        output: listings.output,
        meta: listings.meta,
        owned: sql<boolean>`exists(select 1 from purchases p where p.listing_id = ${listings.id} and p.buyer_id = ${user.id})`,
      })
      .from(listings)
      .innerJoin(users, eq(users.id, listings.sellerId))
      .where(eq(listings.status, "active"))
      .orderBy(desc(listings.salesCount), desc(listings.createdAt))
      .limit(60),
    db.select().from(listings).where(eq(listings.sellerId, user.id)).orderBy(desc(listings.createdAt)).limit(40),
    db
      .select({
        id: purchases.id,
        amount: purchases.amount,
        reference: purchases.reference,
        createdAt: purchases.createdAt,
        listingId: listings.id,
        title: listings.title,
        category: listings.category,
        output: listings.output,
        meta: listings.meta,
        sellerName: users.name,
      })
      .from(purchases)
      .innerJoin(listings, eq(listings.id, purchases.listingId))
      .innerJoin(users, eq(users.id, purchases.sellerId))
      .where(eq(purchases.buyerId, user.id))
      .orderBy(desc(purchases.createdAt))
      .limit(40),
  ]);

  return Response.json({
    credits: wallet[0]?.credits ?? 0,
    me: user.id,
    listings: active.map((l) => {
      const isMine = l.sellerId === user.id;
      const full = l.owned || isMine || VISUAL.has(l.category);
      return { ...l, isMine, output: full ? l.output : null, teaser: full ? null : l.output.slice(0, 220) };
    }),
    myListings: mine.map((l) => ({
      id: l.id, title: l.title, category: l.category, price: l.price,
      salesCount: l.salesCount, status: l.status, createdAt: l.createdAt,
      revenue: l.salesCount * l.price, output: l.output, meta: l.meta ?? {},
    })),
    myPurchases: bought,
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });
  const body = (await req.json()) as {
    action?: string;
    generationId?: string;
    listingId?: string;
    title?: string;
    description?: string;
    price?: number;
    amount?: number;
    provider?: string;
    phone?: string;
  };

  /* ---------- Publier une création ---------- */
  if (body.action === "publish") {
    const genRows = await db
      .select()
      .from(generations)
      .where(and(eq(generations.id, body.generationId ?? ""), eq(generations.userId, user.id)))
      .limit(1);
    const gen = genRows[0];
    if (!gen) return Response.json({ error: "Création introuvable dans ton studio." }, { status: 404 });
    if (gen.tool === "certificate") return Response.json({ error: "Les certificats personnels ne peuvent pas être vendus." }, { status: 400 });
    const price = Math.max(0, Math.min(50000, Math.round(body.price ?? 0)));
    const title = (body.title ?? gen.title).trim().slice(0, 120);
    if (title.length < 3) return Response.json({ error: "Donne un titre à ton annonce (3 caractères min)." }, { status: 400 });
    const existing = await db
      .select({ id: listings.id })
      .from(listings)
      .where(and(eq(listings.generationId, gen.id), eq(listings.status, "active")))
      .limit(1);
    if (existing[0]) return Response.json({ error: "Cette création est déjà en vente sur le Marketplace." }, { status: 409 });
    const inserted = await db
      .insert(listings)
      .values({
        sellerId: user.id,
        generationId: gen.id,
        title,
        description: (body.description ?? "").trim().slice(0, 500),
        category: gen.tool,
        price,
        output: gen.output,
        meta: gen.meta ?? {},
      })
      .returning({ id: listings.id });
    await awardXp(user.id, "post", 10);
    return Response.json({ ok: true, id: inserted[0]!.id, message: `« ${title} » est en vente à ${price.toLocaleString("fr-FR")} FCFA. +10 XP !` });
  }

  /* ---------- Acheter (transaction) ---------- */
  if (body.action === "buy") {
    const reference = "MK-" + randomBytes(4).toString("hex").toUpperCase();
    try {
      const outcome = await db.transaction(async (tx) => {
        const lRows = await tx.select().from(listings).where(eq(listings.id, body.listingId ?? "")).limit(1);
        const listing = lRows[0];
        if (!listing || listing.status !== "active") return { error: "Annonce introuvable ou retirée.", status: 404 };
        if (listing.sellerId === user.id) return { error: "Tu ne peux pas acheter ta propre création.", status: 400 };
        const already = await tx
          .select({ id: purchases.id })
          .from(purchases)
          .where(and(eq(purchases.buyerId, user.id), eq(purchases.listingId, listing.id)))
          .limit(1);
        if (already[0]) return { error: "Tu possèdes déjà cette création — retrouve-la dans « Mes achats ».", status: 409 };
        const buyerRows = await tx.select({ credits: users.credits }).from(users).where(eq(users.id, user.id)).limit(1);
        const credits = buyerRows[0]?.credits ?? 0;
        if (credits < listing.price) {
          return { error: `Crédits insuffisants : il te faut ${listing.price.toLocaleString("fr-FR")} FCFA, tu as ${credits.toLocaleString("fr-FR")} FCFA. Recharge ton portefeuille.`, status: 402 };
        }
        if (listing.price > 0) {
          await tx.update(users).set({ credits: sql`${users.credits} - ${listing.price}` }).where(eq(users.id, user.id));
          await tx.update(users).set({ credits: sql`${users.credits} + ${listing.price}` }).where(eq(users.id, listing.sellerId));
        }
        await tx.update(listings).set({ salesCount: sql`${listings.salesCount} + 1` }).where(eq(listings.id, listing.id));
        await tx.insert(purchases).values({
          buyerId: user.id,
          listingId: listing.id,
          sellerId: listing.sellerId,
          amount: listing.price,
          reference,
        });
        return { ok: true as const, credits: credits - listing.price, title: listing.title };
      });
      if ("error" in outcome) return Response.json({ error: outcome.error }, { status: outcome.status });
      await awardXp(user.id, "post", 5);
      return Response.json({ ok: true, credits: outcome.credits, reference, message: `Achat confirmé : « ${outcome.title} » · réf. ${reference}. Retrouve-le dans Mes achats.` });
    } catch {
      return Response.json({ error: "Transaction impossible, réessaie." }, { status: 500 });
    }
  }

  /* ---------- Retirer une annonce ---------- */
  if (body.action === "unlist") {
    await db
      .update(listings)
      .set({ status: "removed" })
      .where(and(eq(listings.id, body.listingId ?? ""), eq(listings.sellerId, user.id)));
    return Response.json({ ok: true, message: "Annonce retirée du Marketplace." });
  }

  /* ---------- Recharge de crédits (flux paiement sécurisé) ---------- */
  if (body.action === "topup") {
    const amount = Math.round(body.amount ?? 0);
    if (amount < 500 || amount > 100000) return Response.json({ error: "Montant entre 500 et 100 000 FCFA." }, { status: 400 });
    const provider = body.provider ?? "";
    if (!["orange", "mtn", "wave", "card"].includes(provider)) return Response.json({ error: "Choisis un moyen de paiement." }, { status: 400 });
    const phone = (body.phone ?? "").replace(/[^\d+]/g, "");
    if (provider !== "card" && phone.replace(/\D/g, "").length < 8) {
      return Response.json({ error: "Numéro Mobile Money invalide (8 chiffres minimum)." }, { status: 400 });
    }
    const result = await initiatePayment({
      user, kind: "topup", plan: "credits", amount, provider,
      phone: provider === "card" ? null : phone,
      origin: req.nextUrl.origin,
    });
    if (!result.ok) return Response.json({ error: result.error }, { status: 502 });
    return Response.json({ ...result, pending: true, amount, provider });
  }

  return Response.json({ error: "Action inconnue." }, { status: 400 });
}