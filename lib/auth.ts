import "server-only";
import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function requireRealtor() {
  const { userId } = await auth();
  if (!userId) throw new Error("Sign in to continue.");
  const clerkUser = await currentUser();
  const email = clerkUser?.emailAddresses[0]?.emailAddress;
  if (!clerkUser || !email) throw new Error("Your Clerk account needs a verified email address.");
  return prisma.user.upsert({
    where: { clerkId: userId },
    create: { clerkId: userId, email, name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" "), realtor: { create: {} } },
    update: { email, name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") },
    include: { realtor: true },
  }).then(async user => {
    if (!user.realtor) return prisma.user.update({ where: { id: user.id }, data: { realtor: { create: {} } }, include: { realtor: true } });
    return user;
  });
}
