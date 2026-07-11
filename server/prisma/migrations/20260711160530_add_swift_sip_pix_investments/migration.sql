-- AlterTable
ALTER TABLE "Account" ADD COLUMN "alias" TEXT;

-- CreateTable
CREATE TABLE "PaymentRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "monto" REAL NOT NULL,
    "concepto" TEXT NOT NULL,
    "deudor" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'Pendiente',
    "fecha" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PaymentRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ReglaAhorro" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "pocketId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "monto" REAL NOT NULL,
    "frecuencia" TEXT NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "ultimaEjecucion" DATETIME,
    "creada" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ReglaAhorro_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "FondoHolding" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "fondoId" TEXT NOT NULL,
    "fondoNombre" TEXT NOT NULL,
    "tnaEsperada" REAL NOT NULL,
    "montoInvertido" REAL NOT NULL,
    "fechaInversion" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estado" TEXT NOT NULL DEFAULT 'Activo',
    CONSTRAINT "FondoHolding_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Posicion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "instrumentoId" TEXT NOT NULL,
    "instrumentoNombre" TEXT NOT NULL,
    "cantidad" REAL NOT NULL,
    "precioCompra" REAL NOT NULL,
    "fechaCompra" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estado" TEXT NOT NULL DEFAULT 'Activa',
    CONSTRAINT "Posicion_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PolizaContratada" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "polizaId" TEXT NOT NULL,
    "polizaNombre" TEXT NOT NULL,
    "primaMensual" REAL NOT NULL,
    "fechaContratacion" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estado" TEXT NOT NULL DEFAULT 'Activa',
    CONSTRAINT "PolizaContratada_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "PaymentRequest_codigo_key" ON "PaymentRequest"("codigo");

-- CreateIndex
CREATE INDEX "PaymentRequest_userId_idx" ON "PaymentRequest"("userId");

-- CreateIndex
CREATE INDEX "ReglaAhorro_userId_idx" ON "ReglaAhorro"("userId");

-- CreateIndex
CREATE INDEX "FondoHolding_userId_idx" ON "FondoHolding"("userId");

-- CreateIndex
CREATE INDEX "Posicion_userId_idx" ON "Posicion"("userId");

-- CreateIndex
CREATE INDEX "PolizaContratada_userId_idx" ON "PolizaContratada"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Account_alias_key" ON "Account"("alias");

