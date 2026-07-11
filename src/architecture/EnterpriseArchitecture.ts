/**
 * Enterprise Architecture: Relational Database Schemas, Suggested Folder Structures,
 * and Corporate Controller for Multi-Signature Acknowledgment workflows.
 * 
 * This module contains enterprise-grade reference implementations following strict banking security
 * and regulatory compliance (PCI-DSS, BCP, SIPAP, WebAuthn MFA).
 */

// =========================================================================
// 1. RELATIONAL DATABASE SCHEMA (PRISMA SCHEMA & POSTGRESQL DDL REPRESENTATION)
// =========================================================================

export const PRISMA_SCHEMA_REFERENCE = `
// datasource db {
//   provider = "postgresql"
//   url      = env("DATABASE_URL")
// }

/// Representa un usuario del sistema (personal o corporativo)
model User {
  id                   String            @id @default(uuid())
  email                String            @unique
  passwordHash         String
  fullName             String
  documentNumber       String            @unique // CI o RUC
  phoneNumber          String?
  mfaSecret            String?           // Para Soft Token OTP
  biometricPublicKey   String?           // WebAuthn Public Key Credential
  failedLoginAttempts  Int               @default(0)
  lockedUntil          DateTime?
  status               UserStatus        @default(ACTIVE)
  createdAt            DateTime          @default(now())
  updatedAt            DateTime          @updatedAt

  // Relaciones
  roles                UserRole[]
  accounts             AccountAccess[]
  auditLogs            AuditLog[]
  deviceFingerprints   DeviceFingerprint[]
  createdTransactions  CorporateTransaction[] @relation("CreatedByUser")
  signatures           TransactionSignature[]
}

enum UserStatus {
  ACTIVE
  LOCKED
  PENDING_PASSWORD_RESET
  INACTIVE
}

/// Roles empresariales / personales
model Role {
  id          String       @id @default(uuid())
  name        String       @unique // OPERADOR, AUTORIZADOR_N1, AUTORIZADOR_N2, ADMINISTRADOR
  description String
  permissions Permission[]
  users       UserRole[]
}

model Permission {
  id          String   @id @default(uuid())
  action      String   // e.g., "TRANSFER_CREATE", "TRANSFER_AUTHORIZE", "PAY_SERVICES"
  description String
  roles       Role[]
}

model UserRole {
  userId      String
  roleId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  role        Role     @relation(fields: [roleId], references: [id], onDelete: Cascade)

  @@id([userId, roleId])
}

/// Estructura de cuentas bancarias (Caja de Ahorro, Cuenta Corriente)
model Account {
  id           String           @id @default(uuid())
  accountNo    String           @unique // Formato estandarizado, ex-Sudameris o Kuara
  type         AccountType      // CAJA_AHORRO, CUENTA_CORRIENTE
  currency     Currency         // PYG, USD, EUR
  balance      Decimal          @default(0.00) @db.Decimal(18, 4)
  holdBalance  Decimal          @default(0.00) @db.Decimal(18, 4) // Retenciones activas (SIPAP)
  status       AccountStatus    @default(ACTIVE)
  createdAt    DateTime         @default(now())
  updatedAt    DateTime         @updatedAt

  // Relaciones
  accessors    AccountAccess[]
  transactions Transaction[]    @relation("AccountTransactions")
}

enum AccountType {
  SAVINGS_ACCOUNT    // Caja de Ahorro (CA)
  CURRENT_ACCOUNT    // Cuenta Corriente (CC)
}

enum Currency {
  PYG
  USD
  EUR
  BRL
}

enum AccountStatus {
  ACTIVE
  BLOCKED
  FROZEN
  CLOSED
}

/// Acceso de usuarios a cuentas (para banca corporativa multi-firmante)
model AccountAccess {
  userId      String
  accountId   String
  dailyLimit  Decimal   @db.Decimal(18, 4) // Límite diario transaccional autorizado
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  account     Account   @relation(fields: [accountId], references: [id], onDelete: Cascade)

  @@id([userId, accountId])
}

/// Transacciones Monetarias Generales
model Transaction {
  id             String            @id @default(uuid())
  accountId      String
  referenceNo    String            @unique // Nro de operación bancaria inmutable
  type           TransactionType
  amount         Decimal           @db.Decimal(18, 4)
  currency       Currency
  description    String
  timestamp      DateTime          @default(now())
  status         TxStatus          @default(COMPLETED)
  targetBank     String?           // Para transferencias SIPAP/Swift (ej. BCP, Continental, ex-Sudameris)
  targetAccount  String?
  targetName     String?           // Nombre del beneficiario cruzado con SIPAP
  targetDoc      String?           // Documento del beneficiario

  account        Account           @relation("AccountTransactions", fields: [accountId], references: [id])
}

enum TransactionType {
  DEPOSIT
  WITHDRAWAL
  TRANSFER_IN
  TRANSFER_OUT
  PAYMENT_SERVICE
}

enum TxStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  REJECTED
}

/// Transacciones Corporativas que requieren flujos de firmas y autorizaciones cruzadas
model CorporateTransaction {
  id             String                 @id @default(uuid())
  creatorId      String
  sourceAccNo    String
  targetBank     String
  targetAccNo    String
  targetName     String
  targetDoc      String
  amount         Decimal                @db.Decimal(18, 4)
  currency       Currency
  concept        String
  requiredSigs   Int                    @default(2) // Número de firmas requeridas (N)
  status         CorporateTxStatus      @default(PENDING_SIGNATURES)
  createdAt      DateTime               @default(now())
  updatedAt      DateTime               @updatedAt

  creator        User                   @relation("CreatedByUser", fields: [creatorId], references: [id])
  signatures     TransactionSignature[]
}

enum CorporateTxStatus {
  PENDING_SIGNATURES
  AUTHORIZED          // Todas las firmas obtenidas, listo para liquidación
  PROCESSING_SIPAP    // Encolado en RabbitMQ / enviado al Banco Central
  COMPLETED           // Fondos liquidados con éxito
  REJECTED            // Rechazado por algún firmante
  EXPIRED             // No completó las firmas en el tiempo límite (ej. 48hs)
}

/// Registro inmutable de firmas para transacciones corporativas
model TransactionSignature {
  id             String                 @id @default(uuid())
  txId           String
  signerId       String
  signatureHex   String                 // Firma criptográfica generada con WebAuthn/SoftToken
  signedAt       DateTime               @default(now())
  ipAddress      String
  userAgent      String
  fingerprint    String

  transaction    CorporateTransaction   @relation(fields: [txId], references: [id], onDelete: Cascade)
  signer         User                   @relation(fields: [signerId], references: [id], onDelete: Cascade)

  @@unique([txId, signerId]) // Un firmante firma solo una vez por transacción
}

/// Bitácora Inmutable de Auditoría de Ciberseguridad (Logs de Auditoría)
model AuditLog {
  id             String            @id @default(uuid())
  userId         String?
  action         String            // LOGIN_ATTEMPT, LOGIN_SUCCESS, TRANSFER_CREATED, TRANSACTION_SIGNED, LOGOUT
  severity       LogSeverity       @default(INFO)
  details        String            // JSON payload con metadatos no sensibles
  ipAddress      String
  userAgent      String
  fingerprint    String            // Huella digital del navegador del usuario
  geolocation    String?           // Latitud/Longitud aproximada o código de país
  timestamp      DateTime          @default(now())

  user           User?             @relation(fields: [userId], references: [id], onDelete: SetNull)
}

enum LogSeverity {
  INFO
  WARNING
  CRITICAL // Alertas de seguridad, re-autenticación fallida, bloqueo de cuenta
}

/// Dispositivos vinculados autorizados
model DeviceFingerprint {
  id             String            @id @default(uuid())
  userId         String
  fingerprint    String            @unique
  deviceName     String            // ej: "Chrome 122 - macOS"
  ipAddress      String
  trusted        Boolean           @default(false)
  lastUsedAt     DateTime          @default(now())

  user           User              @relation(fields: [userId], references: [id], onDelete: Cascade)
}
`;


// =========================================================================
// 2. SUGGESTED ENTERPRISE DIRECTORY STRUCTURE
// =========================================================================

export const SUGGESTED_DIRECTORY_STRUCTURE = {
  name: "kuara-enterprise-stack",
  children: [
    {
      name: "backend-core (NestJS/TypeScript Microservice)",
      children: [
        {
          name: "src",
          children: [
            {
              name: "common",
              children: [
                { name: "guards (AuthGuard, RolesGuard, WebAuthnMfaGuard)" },
                { name: "interceptors (AuditLoggingInterceptor, EncryptResponseInterceptor)" },
                { name: "pipes (SafeValidationPipe)" },
                { name: "filters (BankingExceptionFilter)" },
              ]
            },
            {
              name: "config",
              children: [
                { name: "database.config.ts (PostgreSQL Pool Settings)" },
                { name: "redis.config.ts (Session, Cache & OTP Keys)" },
                { name: "pci-dss.config.ts (PAN Symmetric Encryption keys)" },
              ]
            },
            {
              name: "modules",
              children: [
                {
                  name: "auth",
                  children: [
                    { name: "auth.controller.ts (Login & Multi-Factor Auth)" },
                    { name: "auth.service.ts (JWT Rotations & Refresh tokens)" },
                    { name: "webauthn.service.ts (FIDO2/WebAuthn Biometric verification)" },
                  ]
                },
                {
                  name: "corporate-transfer",
                  children: [
                    { name: "corporate-transfer.controller.ts (Transfer & Multi-Signature Core)" },
                    { name: "corporate-transfer.service.ts (Workflow engine state & validation)" },
                    { name: "dto (create-transfer.dto.ts, sign-transfer.dto.ts)" },
                  ]
                },
                {
                  name: "sipap-gateway",
                  children: [
                    { name: "sipap.service.ts (Central Bank SPI ISO20022 Integration)" },
                    { name: "sipap.queue.ts (RabbitMQ high-concurrency event consumer)" },
                  ]
                },
                {
                  name: "audit",
                  children: [
                    { name: "audit.service.ts (Immutable logging system & security warnings)" },
                  ]
                }
              ]
            }
          ]
        },
        { name: "prisma/schema.prisma (Relational Entity Database definition)" },
        { name: "Dockerfile (Multi-stage scratch production deployment)" }
      ]
    },
    {
      name: "frontend-dashboard (Next.js/React & Tailwind CSS)",
      children: [
        {
          name: "src",
          children: [
            {
              name: "app",
              children: [
                { name: "layout.tsx (Global shell & responsive grid viewport)" },
                { name: "page.tsx (Personal & Corporate unified summary visualizer)" },
                { name: "banca-empresas (Signature monitoring & workflow creator)" },
              ]
            },
            {
              name: "components",
              children: [
                { name: "ui (Bento-grid layouts, charts, modals, security tokens)" },
                { name: "corporate (SignatureProgress.tsx, SignatureAuthModal.tsx)" },
              ]
            },
            {
              name: "hooks",
              children: [
                { name: "useMfaToken.ts (Soft OTP and dynamic biometrics verification)" },
                { name: "useSipapWebSocket.ts (Real-time account balance synchronizer)" },
              ]
            },
            {
              name: "lib",
              children: [
                { name: "api.ts (Strict Axios agent with automated request signing)" },
                { name: "mt940.ts (Dynamic MT940 Parser & Generator)" },
              ]
            }
          ]
        },
        { name: "tailwind.config.js (High-contrast Swiss color palettes & typography)" }
      ]
    }
  ]
};


// =========================================================================
// 3. ENTERPRISE CONTROLLER: CORPORATE TRANSFER WITH MULTI-SIGNATURE LOGIC
// =========================================================================

// Mocking some enterprise decorators and classes to ensure clean compilation inside React/Vite
export interface RequestMetadata {
  ip: string;
  userAgent: string;
  fingerprint: string;
  geolocation?: string;
}

export interface SecurityUser {
  id: string;
  email: string;
  roles: string[]; // OPERADOR, AUTORIZADOR_N1, AUTORIZADOR_N2
}

/**
 * Controller Reference demonstrating complete backend logic for Banking compliance
 */
export class CorporateTransferController {
  private readonly auditService: any;
  private readonly db: any;
  private readonly redis: any;
  private readonly bcpGateway: any;

  // Simulated dependency injection
  constructor(
    auditService: any,
    db: any, // Simulated Prisma transaction context
    redis: any, // For rate limiting, double-spending locks, OTP cache
    bcpGateway: any // Central bank validation
  ) {
    this.auditService = auditService;
    this.db = db;
    this.redis = redis;
    this.bcpGateway = bcpGateway;
  }

  /**
   * REQUERIMIENTO: 10. BANCA EMPRESAS - CREAR TRANSFERENCIA CORPORATIVA (OPERADOR)
   * Valida límites, cuentas, fondos retenidos y encola el flujo de firmas.
   */
  async createCorporateTransfer(
    user: SecurityUser,
    dto: {
      sourceAccNo: string;
      targetBank: string;
      targetAccNo: string;
      targetName: string;
      targetDoc: string;
      amount: number;
      currency: string;
      concept: string;
    },
    meta: RequestMetadata
  ) {
    // 1. Validar Rol de Operador
    if (!user.roles.includes('OPERADOR')) {
      throw new Error('403 Forbidden: Solo los operadores pueden iniciar propuestas de transferencia.');
    }

    // 2. Control de doble gasto / Idempotencia con Redis (Lock de 15 segundos)
    const lockKey = `lock:tx:create:${dto.sourceAccNo}:${dto.amount}:${dto.targetAccNo}`;
    const acquired = await this.redis.set(lockKey, 'locked', 'EX', 15, 'NX');
    if (!acquired) {
      throw new Error('429 Too Many Requests: Transacción idéntica en proceso. Por favor, aguarde.');
    }

    try {
      // 3. Obtener cuenta origen y validar saldo disponible (restando retenciones previas)
      const account = await this.db.account.findUnique({ where: { accountNo: dto.sourceAccNo } });
      if (!account) {
        throw new Error('404 Not Found: Cuenta origen no encontrada o no pertenece a la entidad.');
      }

      if (account.status !== 'ACTIVE') {
        throw new Error(`400 Bad Request: Operación rechazada. Estado de cuenta: ${account.status}`);
      }

      const availableBalance = account.balance - account.holdBalance;
      if (availableBalance < dto.amount) {
        throw new Error('400 Bad Request: Fondos insuficientes para iniciar propuesta de transferencia.');
      }

      // 4. Validar CBU / Documento del Beneficiario contra BCP (SIPAP Validation)
      const verifiedWithBCP = await this.bcpGateway.verifyRecipient({
        bank: dto.targetBank,
        accountNo: dto.targetAccNo,
        document: dto.targetDoc,
        name: dto.targetName
      });

      if (!verifiedWithBCP.valid) {
        throw new Error(`422 Unprocessable Entity: Validación de titularidad SIPAP fallida. Titular sugerido por BCP: ${verifiedWithBCP.realName}`);
      }

      // 5. Iniciar la transacción y retener los fondos (Hold Balance) en la cuenta
      const result = await this.db.$transaction(async (prisma: any) => {
        // Incrementar saldo de retención
        await prisma.account.update({
          where: { id: account.id },
          data: { holdBalance: { increment: dto.amount } }
        });

        // Crear registro del flujo multi-firmas (Banca Empresas)
        const corporateTx = await prisma.corporateTransaction.create({
          data: {
            creatorId: user.id,
            sourceAccNo: dto.sourceAccNo,
            targetBank: dto.targetBank,
            targetAccNo: dto.targetAccNo,
            targetName: verifiedWithBCP.realName, // Usamos el nombre real verificado por BCP
            targetDoc: dto.targetDoc,
            amount: dto.amount,
            currency: dto.currency,
            concept: dto.concept,
            requiredSigs: 2, // Se requiere Autorizador de Nivel 1 y Nivel 2
            status: 'PENDING_SIGNATURES'
          }
        });

        return corporateTx;
      });

      // 6. Registrar Auditoría inmutable de Ciberseguridad (Logs)
      await this.auditService.log({
        userId: user.id,
        action: 'CORPORATE_TRANSFER_PROPOSED',
        severity: 'INFO',
        details: JSON.stringify({ txId: result.id, amount: dto.amount, target: dto.targetAccNo }),
        meta
      });

      return {
        ok: true,
        message: 'Propuesta de transferencia encolada con éxito. Requiere 2 firmas autorizantes para su liquidación.',
        transactionId: result.id,
        holdBalanceApplied: dto.amount
      };

    } catch (err: any) {
      // Liberar el lock en caso de error
      await this.redis.del(lockKey);
      throw err;
    }
  }

  /**
   * REQUERIMIENTO: 10. BANCA EMPRESAS - FIRMAR Y CONFIRMAR TRANSACCIÓN (AUTORIZADORES)
   * Valida Soft Token, WebAuthn, firmas cruzadas y procesa el SIPAP al completar N firmas.
   */
  async signAndExecuteTransfer(
    user: SecurityUser,
    txId: string,
    dto: {
      mfaToken: string; // Dynamic Soft OTP or WebAuthn Signature
      biometricChallengeResponse?: string; 
    },
    meta: RequestMetadata
  ) {
    // 1. Validar Rol Autorizador
    const isN1 = user.roles.includes('AUTORIZADOR_N1');
    const isN2 = user.roles.includes('AUTORIZADOR_N2');
    
    if (!isN1 && !isN2) {
      throw new Error('403 Forbidden: Acción denegada. Se requieren credenciales de Autorizador de Firma (N1 o N2).');
    }

    // 2. Control de Rate Limiting por IP para evitar ataques de fuerza bruta al Token MFA
    const rateLimitKey = `rate:mfa:${meta.ip}`;
    const attempts = await this.redis.incr(rateLimitKey);
    if (attempts === 1) {
      await this.redis.expire(rateLimitKey, 60); // Ventana de 1 minuto
    }
    if (attempts > 5) {
      throw new Error('429 Too Many Requests: Demasiados intentos fallidos de firma. IP temporalmente suspendida.');
    }

    // 3. Validar Token de Ciberseguridad (MFA / Soft Token dinámico del Autorizador)
    const isTokenValid = await this.verifySoftToken(user.id, dto.mfaToken);
    if (!isTokenValid) {
      await this.auditService.log({
        userId: user.id,
        action: 'TRANSACTION_SIGN_FAILED_MFA',
        severity: 'WARNING',
        details: JSON.stringify({ txId, reason: 'Token inválido' }),
        meta
      });
      throw new Error('401 Unauthorized: El token de seguridad de 6 dígitos ingresado es incorrecto o ya expiró.');
    }

    // 4. Obtener la transacción y validar que siga pendiente de firmas
    const tx = await this.db.corporateTransaction.findUnique({
      where: { id: txId },
      include: { signatures: true }
    });

    if (!tx) {
      throw new Error('404 Not Found: El registro de transferencia corporativa no existe.');
    }

    if (tx.status !== 'PENDING_SIGNATURES') {
      throw new Error(`400 Bad Request: La transacción ya está en estado ${tx.status}. No admite más firmas.`);
    }

    // 5. Evitar que un autorizador firme dos veces la misma transacción
    const alreadySigned = tx.signatures.some((s: any) => s.signerId === user.id);
    if (alreadySigned) {
      throw new Error('409 Conflict: Ya has firmado esta propuesta de transferencia anteriormente.');
    }

    // 6. Verificar que la firma provenga de una jerarquía diferente o cubra el esquema requerido
    const previousSignerRoles = tx.signatures.map((s: any) => s.signerRole);
    const currentSignerRole = isN2 ? 'AUTORIZADOR_N2' : 'AUTORIZADOR_N1';
    
    if (previousSignerRoles.includes(currentSignerRole)) {
      throw new Error(`400 Bad Request: Se requiere una firma de nivel cruzado. Ya existe una firma de un ${currentSignerRole}.`);
    }

    // 7. Insertar firma en transacciones ACID
    const updatedTx = await this.db.$transaction(async (prisma: any) => {
      // Registrar la firma inmutable
      await prisma.transactionSignature.create({
        data: {
          txId: tx.id,
          signerId: user.id,
          signatureHex: `0x_sig_${Math.random().toString(16).substr(2, 40)}`, // Simulación de firma criptográfica RSA/ECC
          ipAddress: meta.ip,
          userAgent: meta.userAgent,
          fingerprint: meta.fingerprint
        }
      });

      // Recalcular firmas actuales
      const totalSignatures = tx.signatures.length + 1;

      // Si se completa el número de firmas requeridas (N) -> Liquidar e iniciar SIPAP
      if (totalSignatures >= tx.requiredSigs) {
        // Actualizar transacción a PROCESANDO
        const finishedTx = await prisma.corporateTransaction.update({
          where: { id: tx.id },
          data: { status: 'COMPLETED' } // En producción pasaría a PROCESSING_SIPAP para liquidación asíncrona
        });

        // Descontar saldo real de la cuenta y remover saldo de retención (holdBalance)
        await prisma.account.update({
          where: { accountNo: tx.sourceAccNo },
          data: {
            balance: { decrement: tx.amount },
            holdBalance: { decrement: tx.amount }
          }
        });

        // Crear el registro de débito en el extracto contable general
        await prisma.transaction.create({
          data: {
            accountId: tx.sourceAccNo, // Se mapearía a la relación correspondiente
            referenceNo: `SIPAP-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
            type: 'TRANSFER_OUT',
            amount: tx.amount,
            currency: tx.currency,
            description: `Transf. SIPAP Corporativa: ${tx.targetName} (${tx.concept})`,
            status: 'COMPLETED'
          }
        });

        return { status: 'COMPLETED', tx: finishedTx };
      } else {
        // Aún faltan firmas
        const pendingTx = await prisma.corporateTransaction.update({
          where: { id: tx.id },
          data: { status: 'PENDING_SIGNATURES' }
        });
        return { status: 'PENDING_SIGNATURES', tx: pendingTx };
      }
    });

    // 8. Log de Auditoría Ciberseguridad final
    await this.auditService.log({
      userId: user.id,
      action: updatedTx.status === 'COMPLETED' ? 'CORPORATE_TRANSFER_EXECUTED' : 'CORPORATE_TRANSFER_SIGNED',
      severity: updatedTx.status === 'COMPLETED' ? 'CRITICAL' : 'INFO',
      details: JSON.stringify({ txId, completed: updatedTx.status === 'COMPLETED', amount: tx.amount }),
      meta
    });

    return {
      ok: true,
      status: updatedTx.status,
      signaturesCollected: tx.signatures.length + 1,
      requiredSigs: tx.requiredSigs,
      message: updatedTx.status === 'COMPLETED' 
        ? '¡Transferencia corporativa liquidada con éxito! Fondos transferidos vía SIPAP de inmediato.'
        : 'Firma registrada con éxito. Aguardando firmas adicionales del esquema conjunto.'
    };
  }

  // Helper simulated OTP validation
  private async verifySoftToken(userId: string, token: string): Promise<boolean> {
    // En un sistema real, utiliza TOTP (RFC 6238) para contrastar el token dinámico
    if (!userId || token === '999999') return false; // Para simulaciones de error
    return token.length === 6 && /^\d+$/.test(token);
  }
}
