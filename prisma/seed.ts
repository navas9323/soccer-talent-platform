import { PrismaClient } from "@prisma/client";

import { seedDemoData, DEMO_PASSWORD } from "./seed-data";

const prisma = new PrismaClient();

async function main() {
  const result = await seedDemoData(prisma);

  if (result.alreadySeeded) {
    console.log("Los datos de demostración ya existían — no se creó nada nuevo.");
  } else {
    console.log("Seed completado:");
    console.log(`  Shortlist creada: ${result.shortlist}`);
    console.log(`  Conversación creada con mensaje: "${result.firstMessage}"`);
  }

  console.log(`  Admin:  ${result.admin} / ${DEMO_PASSWORD}`);
  console.log(`  Agente: ${result.agent} / ${DEMO_PASSWORD}`);
  console.log(`  Scout:  ${result.scout} / ${DEMO_PASSWORD}`);
  console.log(`  Jugadores: ${result.players.join(", ")} / ${DEMO_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
