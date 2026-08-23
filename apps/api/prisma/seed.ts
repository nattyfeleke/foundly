import { PrismaClient } from "@prisma/client";
import { reportFingerprint } from "../src/features/reports/report-fingerprint.js";

const prisma = new PrismaClient();

const reports = [
  {
    type: "LOST",
    title: "Black commuter backpack",
    description: "Black backpack with a padded laptop sleeve and a USB-C charger inside.",
    category: "Bags",
    color: "Black",
    location: "Main library, second floor",
    occurredAt: new Date("2026-08-20T14:00:00.000Z"),
  },
  {
    type: "FOUND",
    title: "Dark laptop backpack",
    description: "Dark backpack found beside the library entrance. A charger is visible inside.",
    category: "Bags",
    color: "Dark charcoal",
    location: "Main library entrance",
    occurredAt: new Date("2026-08-20T18:15:00.000Z"),
  },
  {
    type: "LOST",
    title: "Navy AirPods case",
    description: "Small wireless earbud charging case with a scratched lid and no earbuds.",
    category: "Electronics",
    color: "Navy blue",
    location: "Student cafeteria",
    occurredAt: new Date("2026-08-19T12:30:00.000Z"),
  },
  {
    type: "FOUND",
    title: "Blue wireless earbud case",
    description: "Charging case for wireless earbuds, with a small scratch across the top.",
    category: "Electronics",
    color: "Blue",
    location: "Cafeteria seating area",
    occurredAt: new Date("2026-08-19T14:10:00.000Z"),
  },
  {
    type: "LOST",
    title: "Silver key ring",
    description: "Three keys on a plain metal ring, including one small brass key.",
    category: "Keys",
    color: "Silver",
    location: "Science building lecture hall",
    occurredAt: new Date("2026-08-18T09:00:00.000Z"),
  },
  {
    type: "FOUND",
    title: "Set of three keys",
    description: "Three keys attached to a metal loop; one key is brass colored.",
    category: "Keys",
    color: "Grey and brass",
    location: "Science lecture hall corridor",
    occurredAt: new Date("2026-08-18T11:45:00.000Z"),
  },
  {
    type: "LOST",
    title: "Green knitted scarf",
    description: "Long olive-green wool scarf with a loose thread at one end.",
    category: "Clothing",
    color: "Olive green",
    location: "Football field bleachers",
    occurredAt: new Date("2026-08-05T17:30:00.000Z"),
  },
  {
    type: "FOUND",
    title: "Student identification card",
    description: "University ID card in a clear plastic holder. Owner details are kept private.",
    category: "Documents",
    color: null,
    location: "Administration block",
    occurredAt: null,
  },
] as const;

async function main() {
  for (const report of reports) {
    const key = reportFingerprint(report);
    await prisma.report.upsert({
      where: { fingerprint: key },
      update: {},
      create: { ...report, fingerprint: key },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.message : "Seed failed"}\n`);
    await prisma.$disconnect();
    process.exit(1);
  });
