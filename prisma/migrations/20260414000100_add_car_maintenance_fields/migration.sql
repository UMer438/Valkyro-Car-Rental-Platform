-- CreateEnum
CREATE TYPE "MaintenanceUrgency" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- AlterTable
ALTER TABLE "Car"
ADD COLUMN     "maintenanceDueAt" TIMESTAMP(3),
ADD COLUMN     "maintenanceReason" TEXT,
ADD COLUMN     "maintenanceUrgency" "MaintenanceUrgency",
ADD COLUMN     "maintenanceStartedAt" TIMESTAMP(3),
ADD COLUMN     "maintenanceCompletedAt" TIMESTAMP(3);

