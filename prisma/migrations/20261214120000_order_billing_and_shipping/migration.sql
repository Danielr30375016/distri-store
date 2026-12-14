-- Datos de facturación y seguimiento de envíos en los pedidos
CREATE TYPE "FulfillmentStatus" AS ENUM ('NEW', 'PREPARING', 'SHIPPED', 'DELIVERED');
CREATE TYPE "DeliveryMethod" AS ENUM ('SHIPPING', 'PICKUP');

ALTER TABLE "Order" ADD COLUMN "documentType" TEXT;
ALTER TABLE "Order" ADD COLUMN "documentNumber" TEXT;
ALTER TABLE "Order" ADD COLUMN "invoiceName" TEXT;
ALTER TABLE "Order" ADD COLUMN "city" TEXT;
ALTER TABLE "Order" ADD COLUMN "deliveryMethod" "DeliveryMethod" NOT NULL DEFAULT 'SHIPPING';
ALTER TABLE "Order" ADD COLUMN "fulfillmentStatus" "FulfillmentStatus" NOT NULL DEFAULT 'NEW';
ALTER TABLE "Order" ADD COLUMN "shippingCost" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Order" ADD COLUMN "carrier" TEXT;
ALTER TABLE "Order" ADD COLUMN "trackingNumber" TEXT;
ALTER TABLE "Order" ADD COLUMN "adminNotes" TEXT;
ALTER TABLE "Order" ADD COLUMN "shippedAt" TIMESTAMP(3);
ALTER TABLE "Order" ADD COLUMN "deliveredAt" TIMESTAMP(3);
