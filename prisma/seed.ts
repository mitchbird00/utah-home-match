import { PrismaClient } from "@prisma/client";
import { areas } from "../lib/areas";

const prisma = new PrismaClient();
async function main() {
  for (const area of areas) {
    const { city, county, population, populationYear, schools, family, nightlife, walkability, transit, outdoors, quiet, shopping, dining, safety, commuteScore, medianHome, latitude, longitude } = area;
    await prisma.utahArea.upsert({ where: { city }, create: { city, county, population, populationYear, schools, family, nightlife, walkability, transit, outdoors, quiet, shopping, dining, safety, commuteScore, medianHome, latitude, longitude }, update: { county, population, populationYear, schools, family, nightlife, walkability, transit, outdoors, quiet, shopping, dining, safety, commuteScore, medianHome, latitude, longitude } });
  }
}
main().finally(() => prisma.$disconnect());
