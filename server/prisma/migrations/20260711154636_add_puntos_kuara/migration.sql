-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'cliente',
    "tipoCuenta" TEXT NOT NULL DEFAULT 'personal',
    "razonSocial" TEXT,
    "ruc" TEXT,
    "nombre" TEXT NOT NULL,
    "inicial" TEXT NOT NULL,
    "doc" TEXT NOT NULL,
    "tel" TEXT,
    "dir" TEXT,
    "nivel" TEXT NOT NULL DEFAULT 'Kuara Clásica',
    "biometria" BOOLEAN NOT NULL DEFAULT false,
    "notifPush" BOOLEAN NOT NULL DEFAULT true,
    "autoToken" BOOLEAN NOT NULL DEFAULT true,
    "opCounter" INTEGER NOT NULL DEFAULT 1000,
    "puntosKuara" INTEGER NOT NULL DEFAULT 0,
    "dailyGs" REAL NOT NULL DEFAULT 10000000,
    "monthlyGs" REAL NOT NULL DEFAULT 50000000,
    "dailyUsd" REAL NOT NULL DEFAULT 2000,
    "monthlyUsd" REAL NOT NULL DEFAULT 10000,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_User" ("autoToken", "biometria", "createdAt", "dailyGs", "dailyUsd", "dir", "doc", "email", "id", "inicial", "monthlyGs", "monthlyUsd", "nivel", "nombre", "notifPush", "opCounter", "passwordHash", "razonSocial", "role", "ruc", "tel", "tipoCuenta", "updatedAt") SELECT "autoToken", "biometria", "createdAt", "dailyGs", "dailyUsd", "dir", "doc", "email", "id", "inicial", "monthlyGs", "monthlyUsd", "nivel", "nombre", "notifPush", "opCounter", "passwordHash", "razonSocial", "role", "ruc", "tel", "tipoCuenta", "updatedAt" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "User_doc_key" ON "User"("doc");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
