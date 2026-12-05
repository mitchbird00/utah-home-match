import "server-only";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";

export async function enforceRateLimit(key: string, points: number, durationSeconds: number) {
  const bucketKey = createHash("sha256").update(`${points}:${durationSeconds}:${key}`).digest("hex");
  const [bucket] = await prisma.$queryRaw<Array<{ hits: number }>>`
    INSERT INTO "RateLimitBucket" ("key", "hits", "resetAt", "updatedAt")
    VALUES (${bucketKey}, 1, CURRENT_TIMESTAMP + (${durationSeconds} * INTERVAL '1 second'), CURRENT_TIMESTAMP)
    ON CONFLICT ("key") DO UPDATE SET
      "hits" = CASE WHEN "RateLimitBucket"."resetAt" <= CURRENT_TIMESTAMP THEN 1 ELSE "RateLimitBucket"."hits" + 1 END,
      "resetAt" = CASE WHEN "RateLimitBucket"."resetAt" <= CURRENT_TIMESTAMP THEN CURRENT_TIMESTAMP + (${durationSeconds} * INTERVAL '1 second') ELSE "RateLimitBucket"."resetAt" END,
      "updatedAt" = CURRENT_TIMESTAMP
    RETURNING "hits"
  `;
  if (Math.random() < 0.01) await prisma.$executeRaw`DELETE FROM "RateLimitBucket" WHERE "resetAt" < CURRENT_TIMESTAMP - INTERVAL '1 day'`;
  if (!bucket || bucket.hits > points) throw new Error("Too many requests. Please wait a little and try again.");
}
