import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { seedDemoData, DEMO_PASSWORD } from "../../../../../prisma/seed-data";

// One-time (idempotent) endpoint to load demo data into a deployed
// database, e.g. Neon in production. Disabled unless SEED_SECRET is set,
// and requires it to be passed back — see README.md "Cargar datos de
// demostración en producción".
export async function POST(request: Request) {
  const seedSecret = process.env.SEED_SECRET;
  if (!seedSecret) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }

  const providedSecret =
    request.headers.get("x-seed-secret") ??
    new URL(request.url).searchParams.get("secret");

  if (providedSecret !== seedSecret) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const result = await seedDemoData(prisma);

  return NextResponse.json({
    ...result,
    demoPassword: DEMO_PASSWORD,
  });
}
