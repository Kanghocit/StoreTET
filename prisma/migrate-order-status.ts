import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma";

const prisma = new PrismaClient();

async function main() {
  const pending = await prisma.$runCommandRaw({
    update: "Order",
    updates: [
      {
        q: { status: "PENDING" },
        u: { $set: { status: "PREPARING", fulfillmentType: "PICKUP", shippingFee: 0 } },
        multi: true,
      },
    ],
  });
  const confirmed = await prisma.$runCommandRaw({
    update: "Order",
    updates: [
      {
        q: { status: "CONFIRMED" },
        u: { $set: { status: "READY", fulfillmentType: "PICKUP", shippingFee: 0 } },
        multi: true,
      },
    ],
  });
  const missingFulfillment = await prisma.$runCommandRaw({
    update: "Order",
    updates: [
      {
        q: { fulfillmentType: { $exists: false } },
        u: { $set: { fulfillmentType: "PICKUP", shippingFee: 0 } },
        multi: true,
      },
    ],
  });
  const items = await prisma.$runCommandRaw({
    update: "OrderItem",
    updates: [
      {
        q: { kind: { $exists: false } },
        u: { $set: { kind: "PRODUCT" } },
        multi: true,
      },
    ],
  });

  console.log({ pending, confirmed, missingFulfillment, items });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
