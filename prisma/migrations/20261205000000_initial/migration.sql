CREATE TYPE "UserRole" AS ENUM ('REALTOR', 'ADMIN');
CREATE TYPE "ClientStatus" AS ENUM ('INVITED', 'IN_PROGRESS', 'COMPLETE');
CREATE TYPE "ReportStatus" AS ENUM ('PENDING', 'READY', 'FAILED');

CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "clerkId" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "name" TEXT,
  "role" "UserRole" NOT NULL DEFAULT 'REALTOR',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Realtor" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "brokerage" TEXT,
  "phone" TEXT,
  "brandColor" TEXT NOT NULL DEFAULT '#137c69',
  "logoUrl" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Realtor_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Client" (
  "id" TEXT NOT NULL,
  "realtorId" TEXT NOT NULL,
  "name" TEXT,
  "email" TEXT,
  "tokenHash" TEXT NOT NULL,
  "status" "ClientStatus" NOT NULL DEFAULT 'INVITED',
  "tokenExpiresAt" TIMESTAMP(3) NOT NULL,
  "invitedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Client_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "QuestionnaireResponse" (
  "id" TEXT NOT NULL,
  "clientId" TEXT NOT NULL,
  "minPrice" INTEGER,
  "maxPrice" INTEGER,
  "monthlyTarget" INTEGER,
  "downPayment" INTEGER,
  "annualIncome" INTEGER,
  "workLocation" TEXT,
  "workZip" TEXT,
  "maxCommuteMin" INTEGER,
  "maxCommuteMi" DOUBLE PRECISION,
  "remoteDays" INTEGER,
  "workDays" INTEGER NOT NULL DEFAULT 5,
  "mpg" DOUBLE PRECISION,
  "fuelCost" DOUBLE PRECISION,
  "propertyTypes" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "minSqft" INTEGER,
  "maxSqft" INTEGER,
  "minBeds" DOUBLE PRECISION,
  "maxBeds" DOUBLE PRECISION,
  "minBaths" DOUBLE PRECISION,
  "maxBaths" DOUBLE PRECISION,
  "minLotSqft" INTEGER,
  "maxLotSqft" INTEGER,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "QuestionnaireResponse_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "LocationPreference" (
  "id" TEXT NOT NULL,
  "responseId" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "value" TEXT NOT NULL,
  "rank" INTEGER NOT NULL,
  CONSTRAINT "LocationPreference_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "LifestyleScore" (
  "id" TEXT NOT NULL,
  "responseId" TEXT NOT NULL,
  "schools" INTEGER NOT NULL,
  "family" INTEGER NOT NULL,
  "nightlife" INTEGER NOT NULL,
  "walkability" INTEGER NOT NULL,
  "transit" INTEGER NOT NULL,
  "outdoors" INTEGER NOT NULL,
  "quiet" INTEGER NOT NULL,
  "shopping" INTEGER NOT NULL,
  "dining" INTEGER NOT NULL,
  "safety" INTEGER NOT NULL,
  CONSTRAINT "LifestyleScore_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "CommuteAnalysis" (
  "id" TEXT NOT NULL,
  "responseId" TEXT NOT NULL,
  "propertyAPrice" INTEGER,
  "propertyBPrice" INTEGER,
  "distanceAMi" DOUBLE PRECISION,
  "distanceBMi" DOUBLE PRECISION,
  "monthlyFuelA" DOUBLE PRECISION,
  "monthlyFuelB" DOUBLE PRECISION,
  "annualFuelA" DOUBLE PRECISION,
  "annualFuelB" DOUBLE PRECISION,
  "fiveYearNet" DOUBLE PRECISION,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "CommuteAnalysis_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "UtahArea" (
  "id" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "county" TEXT NOT NULL,
  "population" INTEGER NOT NULL,
  "populationYear" INTEGER NOT NULL DEFAULT 2020,
  "schools" INTEGER NOT NULL,
  "family" INTEGER NOT NULL,
  "nightlife" INTEGER NOT NULL,
  "walkability" INTEGER NOT NULL,
  "transit" INTEGER NOT NULL,
  "outdoors" INTEGER NOT NULL,
  "quiet" INTEGER NOT NULL,
  "shopping" INTEGER NOT NULL,
  "dining" INTEGER NOT NULL,
  "safety" INTEGER NOT NULL,
  "commuteScore" INTEGER NOT NULL,
  "medianHome" INTEGER,
  "latitude" DOUBLE PRECISION,
  "longitude" DOUBLE PRECISION,
  "scoreNote" TEXT NOT NULL DEFAULT 'Directional editorial score; verify locally.',
  CONSTRAINT "UtahArea_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Recommendation" (
  "id" TEXT NOT NULL,
  "responseId" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "explanation" TEXT NOT NULL,
  "score" DOUBLE PRECISION NOT NULL,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Recommendation_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Report" (
  "id" TEXT NOT NULL,
  "clientId" TEXT NOT NULL,
  "status" "ReportStatus" NOT NULL DEFAULT 'PENDING',
  "fileUrl" TEXT,
  "error" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "RateLimitBucket" (
  "key" TEXT NOT NULL,
  "hits" INTEGER NOT NULL DEFAULT 0,
  "resetAt" TIMESTAMP(3) NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "RateLimitBucket_pkey" PRIMARY KEY ("key")
);
CREATE INDEX "RateLimitBucket_resetAt_idx" ON "RateLimitBucket"("resetAt");

CREATE UNIQUE INDEX "User_clerkId_key" ON "User"("clerkId");
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "Realtor_userId_key" ON "Realtor"("userId");
CREATE UNIQUE INDEX "Client_tokenHash_key" ON "Client"("tokenHash");
CREATE INDEX "Client_realtorId_status_idx" ON "Client"("realtorId", "status");
CREATE UNIQUE INDEX "QuestionnaireResponse_clientId_key" ON "QuestionnaireResponse"("clientId");
CREATE UNIQUE INDEX "LocationPreference_responseId_kind_value_key" ON "LocationPreference"("responseId", "kind", "value");
CREATE INDEX "LocationPreference_responseId_kind_rank_idx" ON "LocationPreference"("responseId", "kind", "rank");
CREATE UNIQUE INDEX "LifestyleScore_responseId_key" ON "LifestyleScore"("responseId");
CREATE UNIQUE INDEX "CommuteAnalysis_responseId_key" ON "CommuteAnalysis"("responseId");
CREATE UNIQUE INDEX "UtahArea_city_key" ON "UtahArea"("city");
CREATE INDEX "Recommendation_responseId_score_idx" ON "Recommendation"("responseId", "score");

ALTER TABLE "Realtor" ADD CONSTRAINT "Realtor_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Client" ADD CONSTRAINT "Client_realtorId_fkey" FOREIGN KEY ("realtorId") REFERENCES "Realtor"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "QuestionnaireResponse" ADD CONSTRAINT "QuestionnaireResponse_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LocationPreference" ADD CONSTRAINT "LocationPreference_responseId_fkey" FOREIGN KEY ("responseId") REFERENCES "QuestionnaireResponse"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LifestyleScore" ADD CONSTRAINT "LifestyleScore_responseId_fkey" FOREIGN KEY ("responseId") REFERENCES "QuestionnaireResponse"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CommuteAnalysis" ADD CONSTRAINT "CommuteAnalysis_responseId_fkey" FOREIGN KEY ("responseId") REFERENCES "QuestionnaireResponse"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Recommendation" ADD CONSTRAINT "Recommendation_responseId_fkey" FOREIGN KEY ("responseId") REFERENCES "QuestionnaireResponse"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Report" ADD CONSTRAINT "Report_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;
