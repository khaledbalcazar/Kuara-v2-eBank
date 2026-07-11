import { useState } from 'react';
import { type ReceiptData } from '../../context/BankContext';
import { fmt } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import ReceiptModal from '../../components/ReceiptModal';
import {
  PRISMA_SCHEMA_REFERENCE,
  SUGGESTED_DIRECTORY_STRUCTURE,
} from '../../architecture/EnterpriseArchitecture';

interface CorporateTx {
  id: string;
  sourceAccNo: string;
  targetBank: string;
  targetAccNo: string;
  targetName: string;
  targetDoc: string;
  amount: number;
  currency: 'Gs' | 'USD';
  concept: string;
  creatorRole: string;
  requiredSigs: number;
  signatures: { signerId: string; signerName: string; signerRole: string; signedAt: number; ip: string; fingerprint: string }[];
  status: 'PENDING_SIGNATURES' | 'COMPLETED' | 'REJECTED';
  createdAt: number;
}

export default function EmpresasBanca() {
  const { showToast } = useToast();

  // Active Tab
  const [activeTab, setActiveTab] = useState<'banca' | 'schema' | 'folder' | 'code'>('banca');

  // Multi-signature simulated corporate database
  const [corpBalanceGs, setCorpBalanceGs] = useState(580000000); // 580M Gs
  const [corpBalanceUsd, setCorpBalanceUsd] = useState(75000);   // $75k USD
  
  // Pending transfers list
  const [corpTransfers, setCorpTransfers] = useState<CorporateTx[]>([
    {
      id: 'tx-corp-101',
      sourceAccNo: 'CC-0012-4458-9 (Gs)',
      targetBank: 'Banco Continental',
      targetAccNo: '88-129402-04',
      targetName: 'SUDAMERIS DISTRIBUIDORA S.A.',
      targetDoc: '80029384-2',
      amount: 125000000,
      currency: 'Gs',
      concept: 'Pago de Facturas - Lote de Productos Químicos',
      creatorRole: 'OPERADOR (Carlos Ortiz)',
      requiredSigs: 2,
      signatures: [
        {
          signerId: 'user-n1',
          signerName: 'Ing. Rodrigo Benítez',
          signerRole: 'AUTORIZADOR_N1 (Gerente de Finanzas)',
          signedAt: Date.now() - 3600000,
          ip: '190.52.176.45',
          fingerprint: 'Chrome-macOS-f7a810d2',
        }
      ],
      status: 'PENDING_SIGNATURES',
      createdAt: Date.now() - 7200000,
    },
    {
      id: 'tx-corp-102',
      sourceAccNo: 'CC-0015-8839-1 (USD)',
      targetBank: 'Itaú Paraguay',
      targetAccNo: '10-349028-02',
      targetName: 'CONSTRUCTORA METROPOLIS S.A.',
      targetDoc: '80112948-1',
      amount: 15000,
      currency: 'USD',
      concept: 'Anticipo Certificación de Obras - Planta Industrial',
      creatorRole: 'OPERADOR (Carlos Ortiz)',
      requiredSigs: 2,
      signatures: [],
      status: 'PENDING_SIGNATURES',
      createdAt: Date.now() - 1800000,
    }
  ]);

  // Simulated live cyber logs
  const [cyberLogs, setCyberLogs] = useState<{ id: string; ts: number; action: string; user: string; role: string; details: string; ip: string; fingerprint: string; severity: 'INFO' | 'WARN' | 'CRITICAL' }[]>([
    {
      id: 'log-1',
      ts: Date.now() - 7200000,
      action: 'CORPORATE_TRANSFER_CREATED',
      user: 'Carlos Ortiz',
      role: 'OPERADOR',
      details: 'Creada propuesta tx-corp-101 por ₲ 125.000.000',
      ip: '190.52.176.44',
      fingerprint: 'Firefox-Windows-cb91a27e',
      severity: 'INFO',
    },
    {
      id: 'log-2',
      ts: Date.now() - 3600000,
      action: 'TRANSACTION_SIGNED_N1',
      user: 'Rodrigo Benítez',
      role: 'AUTORIZADOR_N1',
      details: 'Firmada propuesta tx-corp-101. Token OTP validado.',
      ip: '190.52.176.45',
      fingerprint: 'Chrome-macOS-f7a810d2',
      severity: 'INFO',
    },
    {
      id: 'log-3',
      ts: Date.now() - 1800000,
      action: 'CORPORATE_TRANSFER_CREATED',
      user: 'Carlos Ortiz',
      role: 'OPERADOR',
      details: 'Creada propuesta tx-corp-102 por $ 15.000',
      ip: '190.52.176.44',
      fingerprint: 'Firefox-Windows-cb91a27e',
      severity: 'INFO',
    }
  ]);

  // Current Simulator User Profile Role
  const [simRole, setSimRole] = useState<'OPERADOR' | 'AUTORIZADOR_N1' | 'AUTORIZADOR_N2'>('OPERADOR');
  const [simUserName, setSimUserName] = useState('Carlos Ortiz');

  // Input states for new corporate transfer (Operator UI)
  const [newTargetBank, setNewTargetBank] = useState('Banco Continental');
  const [newTargetAcc, setNewTargetAcc] = useState('');
  const [newTargetName, setNewTargetName] = useState('');
  const [newTargetDoc, setNewTargetDoc] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newCurrency, setNewCurrency] = useState<'Gs' | 'USD'>('Gs');
  const [newConcept, setNewConcept] = useState('');

  // Security Verification states
  const [otpToken, setOtpToken] = useState('');
  const [signingTxId, setSigningTxId] = useState<string | null>(null);
  const [signingModalOpen, setSigningModalOpen] = useState(false);

  // Receipt Modal support
  const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);

  // Folder tree expansion
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    'kuara-enterprise-stack': true,
    'backend-core (NestJS/TypeScript Microservice)': true,
    'src': true,
    'modules': true,
    'frontend-dashboard (Next.js/React & Tailwind CSS)': true,
  });

  const toggleFolder = (name: string) => {
    setExpandedFolders((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const handleRoleChange = (role: 'OPERADOR' | 'AUTORIZADOR_N1' | 'AUTORIZADOR_N2') => {
    setSimRole(role);
    if (role === 'OPERADOR') {
      setSimUserName('Carlos Ortiz');
    } else if (role === 'AUTORIZADOR_N1') {
      setSimUserName('Ing. Rodrigo Benítez');
    } else {
      setSimUserName('Dra. Gloria Velázquez');
    }
    showToast(`Cambiado al perfil: ${role}`);
  };

  // Submit Operator Draft
  const handleCreateDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (simRole !== 'OPERADOR') {
      showToast('Solo un OPERADOR puede proponer transferencias corporativas.', 'error');
      return;
    }

    const amt = parseFloat(newAmount);
    if (isNaN(amt) || amt <= 0) {
      showToast('Por favor, ingresá un monto válido.', 'error');
      return;
    }

    if (!newTargetAcc || !newTargetName || !newTargetDoc || !newConcept) {
      showToast('Por favor, completá todos los datos requeridos.', 'error');
      return;
    }

    // Balance check
    const currentBalance = newCurrency === 'Gs' ? corpBalanceGs : corpBalanceUsd;
    if (amt > currentBalance) {
      showToast('Fondos corporativos insuficientes para esta propuesta.', 'error');
      return;
    }

    const newTxId = `tx-corp-${Date.now().toString().slice(-4)}`;
    const newTx: CorporateTx = {
      id: newTxId,
      sourceAccNo: newCurrency === 'Gs' ? 'CC-0012-4458-9 (Gs)' : 'CC-0015-8839-1 (USD)',
      targetBank: newTargetBank,
      targetAccNo: newTargetAcc,
      targetName: newTargetName.toUpperCase(),
      targetDoc: newTargetDoc,
      amount: amt,
      currency: newCurrency,
      concept: newConcept,
      creatorRole: `OPERADOR (${simUserName})`,
      requiredSigs: 2,
      signatures: [],
      status: 'PENDING_SIGNATURES',
      createdAt: Date.now(),
    };

    setCorpTransfers([newTx, ...corpTransfers]);
    
    // Add live audit log
    const newLog = {
      id: `log-${Date.now()}`,
      ts: Date.now(),
      action: 'CORPORATE_TRANSFER_CREATED',
      user: simUserName,
      role: 'OPERADOR',
      details: `Propuesta ${newTxId} creada por ${newCurrency === 'Gs' ? '₲' : '$'} ${amt.toLocaleString()}`,
      ip: '190.52.176.44',
      fingerprint: 'Firefox-Windows-cb91a27e',
      severity: 'INFO' as const,
    };
    setCyberLogs([newLog, ...cyberLogs]);

    // Clear inputs
    setNewTargetAcc('');
    setNewTargetName('');
    setNewTargetDoc('');
    setNewAmount('');
    setNewConcept('');

    showToast('¡Propuesta enviada al flujo de firmas corporativas con éxito! 📂');
  };

  // Open Signing Modal
  const requestSign = (txId: string) => {
    if (simRole === 'OPERADOR') {
      showToast('Los Operadores no poseen permisos de firma para este esquema conjunto (N1 / N2).', 'error');
      return;
    }
    setSigningTxId(txId);
    setOtpToken('');
    setSigningModalOpen(true);
  };

  // Execute Criptographic Signature with OTP Token
  const confirmSignature = () => {
    if (!otpToken || otpToken.length !== 6) {
      showToast('Ingresá el Token dinámico de 6 dígitos de tu llavero físico o digital.', 'error');
      return;
    }

    if (otpToken === '000000') {
      // Simulate failed authorization
      const newLog = {
        id: `log-fail-${Date.now()}`,
        ts: Date.now(),
        action: 'TRANSACTION_SIGN_FAILED_MFA',
        user: simUserName,
        role: simRole,
        details: `Intento de firma fallido para ${signingTxId}. Token expirado o inválido.`,
        ip: simRole === 'AUTORIZADOR_N1' ? '190.52.176.45' : '190.52.176.50',
        fingerprint: simRole === 'AUTORIZADOR_N1' ? 'Chrome-macOS-f7a810d2' : 'Safari-iPad-a09c2d1b',
        severity: 'WARN' as const,
      };
      setCyberLogs([newLog, ...cyberLogs]);
      showToast('Error de autenticación: El token de seguridad ingresado no coincide.', 'error');
      return;
    }

    // Perform signature logic
    setCorpTransfers((prevTransfers) =>
      prevTransfers.map((tx) => {
        if (tx.id !== signingTxId) return tx;

        // Check if already signed by this role
        const alreadySignedByThisRole = tx.signatures.some((s) => s.signerRole.includes(simRole));
        if (alreadySignedByThisRole) {
          showToast(`Este nivel de firma (${simRole}) ya fue provisto.`, 'error');
          return tx;
        }

        const newSignature = {
          signerId: simRole === 'AUTORIZADOR_N1' ? 'user-n1' : 'user-n2',
          signerName: simUserName,
          signerRole: `${simRole} (${simRole === 'AUTORIZADOR_N1' ? 'Gerente Finanzas' : 'Directora'})`,
          signedAt: Date.now(),
          ip: simRole === 'AUTORIZADOR_N1' ? '190.52.176.45' : '190.52.176.50',
          fingerprint: simRole === 'AUTORIZADOR_N1' ? 'Chrome-macOS-f7a810d2' : 'Safari-iPad-a09c2d1b',
        };

        const updatedSigs = [...tx.signatures, newSignature];
        const isComplete = updatedSigs.length >= tx.requiredSigs;

        // Deduct balances if complete
        if (isComplete) {
          if (tx.currency === 'Gs') {
            setCorpBalanceGs((b) => b - tx.amount);
          } else {
            setCorpBalanceUsd((b) => b - tx.amount);
          }

          // Add transaction to main bank context statement
          setTimeout(() => {
            // Also notify user in main app context
            const receiptDetail: [string, string][] = [
              ['Operación', 'Transferencia SIPAP Corporativa Multirubro'],
              ['Empresa Origen', 'AGRO INDUSTRIAL PARAGUAYA S.A.'],
              ['Cuenta Débito', tx.sourceAccNo],
              ['Banco Destinatario', tx.targetBank],
              ['Cuenta Destinatario', tx.targetAccNo],
              ['Beneficiario', tx.targetName],
              ['RUC/CI Beneficiario', tx.targetDoc],
              ['Concepto', tx.concept],
              ['Firmas Recaudadas', `${updatedSigs.length} de ${tx.requiredSigs} (Esquema Conjunto Aprobado)`],
              ['Firmantes', updatedSigs.map((s) => s.signerName).join(' + ')],
              ['Estado Core-Banking', 'Liquidado en Banco Central (SIPAP) - Inmediato'],
            ];

            const mockReceipt: ReceiptData = {
              nro: `CORP-${Date.now().toString().slice(-6)}`,
              tipo: 'Transferencia SIPAP Corporativa',
              ts: Date.now(),
              monto: tx.amount,
              cur: tx.currency,
              detalle: receiptDetail,
            };

            setActiveReceipt(mockReceipt);
          }, 150);
        }

        // Add live cyber audit log
        const auditAction = isComplete ? 'CORPORATE_TRANSFER_EXECUTED' : 'TRANSACTION_SIGNED';
        const auditLog = {
          id: `log-${Date.now()}`,
          ts: Date.now(),
          action: auditAction,
          user: simUserName,
          role: simRole,
          details: isComplete 
            ? `Transferencia ${tx.id} LIQUIDADA en SIPAP tras recaudar todas las firmas (${tx.currency === 'Gs' ? '₲' : '$'} ${tx.amount.toLocaleString()})`
            : `Firma agregada a la propuesta ${tx.id} (${updatedSigs.length}/${tx.requiredSigs} firmas)`,
          ip: simRole === 'AUTORIZADOR_N1' ? '190.52.176.45' : '190.52.176.50',
          fingerprint: simRole === 'AUTORIZADOR_N1' ? 'Chrome-macOS-f7a810d2' : 'Safari-iPad-a09c2d1b',
          severity: isComplete ? ('CRITICAL' as const) : ('INFO' as const),
        };
        setCyberLogs((logs) => [auditLog, ...logs]);

        return {
          ...tx,
          signatures: updatedSigs,
          status: isComplete ? 'COMPLETED' : 'PENDING_SIGNATURES',
        };
      })
    );

    setSigningModalOpen(false);
    setSigningTxId(null);
    showToast('¡Firma criptográfica aplicada y validada exitosamente! 📝🔒');
  };

  // Reject Draft
  const handleRejectDraft = (txId: string) => {
    if (simRole === 'OPERADOR') {
      showToast('Los operadores no poseen atributos para rechazar transferencias encoladas.', 'error');
      return;
    }

    setCorpTransfers((prev) =>
      prev.map((tx) => {
        if (tx.id !== txId) return tx;

        // Add cyber log
        const log = {
          id: `log-${Date.now()}`,
          ts: Date.now(),
          action: 'CORPORATE_TRANSFER_REJECTED',
          user: simUserName,
          role: simRole,
          details: `Rechazada propuesta ${tx.id} por el firmante ${simUserName}. Fondos liberados.`,
          ip: simRole === 'AUTORIZADOR_N1' ? '190.52.176.45' : '190.52.176.50',
          fingerprint: simRole === 'AUTORIZADOR_N1' ? 'Chrome-macOS-f7a810d2' : 'Safari-iPad-a09c2d1b',
          severity: 'WARN' as const,
        };
        setCyberLogs((logs) => [log, ...logs]);

        return { ...tx, status: 'REJECTED' };
      })
    );
    showToast('Propuesta de transferencia rechazada y removida del flujo.', 'error');
  };

  // File tree rendering
  const renderTree = (node: any, path: string = '') => {
    const isFolder = !!node.children;
    const isExpanded = expandedFolders[node.name];
    const currentPath = path ? `${path}/${node.name}` : node.name;

    return (
      <div key={node.name} style={{ marginLeft: '16px', fontFamily: '"Fira Code", monospace', fontSize: '12px' }}>
        <div 
          onClick={() => isFolder && toggleFolder(node.name)}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '6px', 
            padding: '4px 8px', 
            borderRadius: '4px',
            cursor: isFolder ? 'pointer' : 'default',
            userSelect: 'none',
            background: isFolder ? 'rgba(0,0,0,0.01)' : 'transparent',
            color: isFolder ? '#0f172a' : '#475569',
            fontWeight: isFolder ? 700 : 400
          }}
        >
          {isFolder ? (isExpanded ? '📂' : '📁') : '📄'}
          <span>{node.name}</span>
          {isFolder && <span style={{ fontSize: '10px', color: '#94a3b8' }}>{isExpanded ? '▲' : '▼'}</span>}
        </div>
        {isFolder && isExpanded && (
          <div style={{ borderLeft: '1px dashed #cbd5e1', marginLeft: '10px', paddingLeft: '4px' }}>
            {node.children.map((child: any) => renderTree(child, currentPath))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ animation: 'kin .3s ease', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* ENTERPRISE PAGE HEADER */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        border: '1.5px solid var(--border-strong)',
        borderRadius: '20px',
        padding: '28px',
        color: '#ffffff',
        boxShadow: '0 8px 30px rgba(15, 23, 42, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '11px', background: '#e30613', color: '#ffffff', fontWeight: 900, padding: '3px 10px', borderRadius: '20px', letterSpacing: '1px' }}>
            ESPECIFICACIONES DEL ARQUITECTO
          </span>
          <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.08)', color: '#94a3b8', fontWeight: 700, padding: '3px 10px', borderRadius: '20px' }}>
            PCI-DSS COMPLIANT
          </span>
        </div>
        <h1 style={{ fontFamily: "'Sora', sans-serif", fontSize: '28px', fontWeight: 850, margin: 0, color: '#ffffff', letterSpacing: '-0.5px' }}>
          Consola de Arquitectura, Ciberseguridad & Firmas
        </h1>
        <p style={{ margin: 0, fontSize: '14px', color: '#cbd5e1', maxWidth: '850px', lineHeight: 1.6 }}>
          Este centro consolida los entregables del Product Backlog Bancario solicitados. Explora el diagrama de base de datos relacional, la arquitectura de archivos del stack completo, el controlador empresarial de firmas y opera el simulador interactivo de firmas conjuntas (N-Signatures).
        </p>
      </div>

      {/* CORE NAVIGATION TABS */}
      <div style={{
        display: 'flex',
        gap: '8px',
        borderBottom: '2px solid var(--border)',
        paddingBottom: '4px',
        flexWrap: 'wrap'
      }}>
        {[
          { id: 'banca', label: '🏢 Simulador Banca Empresas (MFA & Firmas)', icon: '💼' },
          { id: 'schema', label: '🗄️ Modelo Relacional de Base de Datos (E-R)', icon: '📐' },
          { id: 'folder', label: '📂 Estructura de Carpetas del Proyecto', icon: '🗂️' },
          { id: 'code', label: '🛡️ Backend Controller Completo (TypeScript)', icon: '⚙️' }
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: active ? 'var(--ink)' : 'transparent',
                color: active ? '#ffffff' : 'var(--ink-soft)',
                border: 'none',
                borderBottom: active ? '3px solid #e30613' : '3px solid transparent',
                borderRadius: '8px 8px 0 0',
                padding: '12px 18px',
                fontWeight: active ? 850 : 600,
                fontSize: '13.5px',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT AREAS */}
      {activeTab === 'banca' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* SIMULATOR CONFIG / ROLE SWITCHER */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.01)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontFamily: "'Sora', sans-serif", fontSize: '18px', fontWeight: 850, margin: '0 0 4px', color: 'var(--ink)' }}>
                  Perfil del Firmante (Simulador de Jerarquías)
                </h2>
                <p style={{ margin: 0, fontSize: '13px', color: 'var(--muted)', fontWeight: 600 }}>
                  Intercambiá entre roles para simular el ciclo de firmas requerido para autorizar transferencias de montos mayores.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => handleRoleChange('OPERADOR')}
                  style={{
                    background: simRole === 'OPERADOR' ? '#e11d48' : '#f1f5f9',
                    color: simRole === 'OPERADOR' ? '#ffffff' : '#334155',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 14px',
                    fontSize: '12.5px',
                    fontWeight: 800,
                    cursor: 'pointer'
                  }}
                >
                  👷 Operador (Carlos)
                </button>
                <button
                  onClick={() => handleRoleChange('AUTORIZADOR_N1')}
                  style={{
                    background: simRole === 'AUTORIZADOR_N1' ? '#3b82f6' : '#f1f5f9',
                    color: simRole === 'AUTORIZADOR_N1' ? '#ffffff' : '#334155',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 14px',
                    fontSize: '12.5px',
                    fontWeight: 800,
                    cursor: 'pointer'
                  }}
                >
                  👔 Autorizador N1 (Rodrigo)
                </button>
                <button
                  onClick={() => handleRoleChange('AUTORIZADOR_N2')}
                  style={{
                    background: simRole === 'AUTORIZADOR_N2' ? '#10b981' : '#f1f5f9',
                    color: simRole === 'AUTORIZADOR_N2' ? '#ffffff' : '#334155',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 14px',
                    fontSize: '12.5px',
                    fontWeight: 800,
                    cursor: 'pointer'
                  }}
                >
                  👠 Autorizador N2 (Gloria)
                </button>
              </div>
            </div>

            {/* Simulated Corporate Account Balances */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '16px',
              background: '#f8fafc',
              borderRadius: '12px',
              padding: '16px',
              border: '1px solid var(--border)'
            }}>
              <div>
                <span style={{ fontSize: '10.5px', color: 'var(--muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Cuenta Corriente Principal (AGRO INDUSTRIAL S.A.)
                </span>
                <strong style={{ display: 'block', fontSize: '24px', fontWeight: 900, color: 'var(--ink)', marginTop: '4px' }}>
                  {fmt(corpBalanceGs, 'Gs')}
                </strong>
                <span style={{ fontSize: '11px', color: '#10b981', fontWeight: 700 }}>● Cuenta Activa — ES 0012-4458-9</span>
              </div>
              <div>
                <span style={{ fontSize: '10.5px', color: 'var(--muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Fusión Comercio Exterior (USD)
                </span>
                <strong style={{ display: 'block', fontSize: '24px', fontWeight: 900, color: 'var(--ink)', marginTop: '4px' }}>
                  {fmt(corpBalanceUsd, 'USD')}
                </strong>
                <span style={{ fontSize: '11px', color: '#10b981', fontWeight: 700 }}>● Cuenta Activa — ES 0015-8839-1</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* WORKFLOW CREATOR (OPERATOR PANEL) */}
            <div style={{
              background: '#ffffff',
              border: '1px solid var(--border)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: '16px', fontWeight: 850, margin: 0, color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>✍️</span> Propuesta de Pago Masivo o Transferencia
              </h3>
              
              {simRole !== 'OPERADOR' ? (
                <div style={{ background: 'rgba(227,6,19,0.03)', border: '1px dashed rgba(227,6,19,0.15)', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                  <p style={{ fontSize: '13px', color: 'var(--ink-soft)', margin: '0 0 8px', fontWeight: 600 }}>
                    Tu rol actual es <strong>{simRole}</strong>. Las propuestas deben ser creadas por el rol de <strong>OPERADOR</strong> de la empresa.
                  </p>
                  <button
                    onClick={() => handleRoleChange('OPERADOR')}
                    style={{ background: '#e30613', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontWeight: 700, fontSize: '11.5px', cursor: 'pointer' }}
                  >
                    Asumir Operador para escribir propuesta
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCreateDraft} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 800, color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>Banco Destinatario</label>
                      <select
                        value={newTargetBank}
                        onChange={(e) => setNewTargetBank(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border)', background: '#fff', fontSize: '13px', fontWeight: 700 }}
                      >
                        <option>Banco Continental</option>
                        <option>Itaú Paraguay</option>
                        <option>Banco Atlas</option>
                        <option>Sudameris (Fusionado)</option>
                        <option>Banco Nacional de Fomento</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 800, color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>Nro de Cuenta</label>
                      <input
                        type="text"
                        required
                        placeholder="ej: 12-392019-02"
                        value={newTargetAcc}
                        onChange={(e) => setNewTargetAcc(e.target.value.replace(/[^0-9-]/g, ''))}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', fontWeight: 700 }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 800, color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>Razon Social del Beneficiario</label>
                      <input
                        type="text"
                        required
                        placeholder="SUDAMERIS CARS S.A."
                        value={newTargetName}
                        onChange={(e) => setNewTargetName(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', fontWeight: 700 }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 800, color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>RUC o Cédula</label>
                      <input
                        type="text"
                        required
                        placeholder="80029312-3"
                        value={newTargetDoc}
                        onChange={(e) => setNewTargetDoc(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', fontWeight: 700 }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 800, color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>Monto Transacción</label>
                      <input
                        type="number"
                        required
                        placeholder="Monto"
                        value={newAmount}
                        onChange={(e) => setNewAmount(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', fontWeight: 700 }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 800, color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>Divisa</label>
                      <select
                        value={newCurrency}
                        onChange={(e) => setNewCurrency(e.target.value as any)}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border)', background: '#fff', fontSize: '13px', fontWeight: 700 }}
                      >
                        <option value="Gs">Gs. (₲)</option>
                        <option value="USD">USD ($)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 800, color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>Concepto de Transferencia</label>
                    <input
                      type="text"
                      required
                      placeholder="Factura 001-002-0034920"
                      value={newConcept}
                      onChange={(e) => setNewConcept(e.target.value)}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', fontWeight: 700 }}
                    />
                  </div>

                  <button
                    type="submit"
                    style={{
                      background: 'var(--ink)',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '12px',
                      fontSize: '13px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      marginTop: '8px',
                      transition: 'background 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--coral)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'var(--ink)'}
                  >
                    PROPONER TRANSFERENCIA CORPORATIVA ➔
                  </button>
                </form>
              )}
            </div>

            {/* TRANSACTION SIGNATURES STATUS WORKFLOW */}
            <div style={{
              background: '#ffffff',
              border: '1px solid var(--border)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: '16px', fontWeight: 850, margin: 0, color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>📁</span> Bandeja de Autorizaciones Pendientes (Conjunta)
              </h3>

              {corpTransfers.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--muted)', fontSize: '14px', fontWeight: 600 }}>
                  📂 No hay transferencias pendientes en la agenda conjunta.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {corpTransfers.map((tx) => {
                    const hasN1 = tx.signatures.some((s) => s.signerRole.includes('AUTORIZADOR_N1'));
                    const hasN2 = tx.signatures.some((s) => s.signerRole.includes('AUTORIZADOR_N2'));
                    
                    return (
                      <div
                        key={tx.id}
                        style={{
                          background: tx.status === 'COMPLETED' ? 'rgba(16,185,129,0.03)' : tx.status === 'REJECTED' ? 'rgba(239,68,68,0.03)' : '#f8fafc',
                          border: `1.5px solid ${tx.status === 'COMPLETED' ? '#10b981' : tx.status === 'REJECTED' ? '#ef4444' : 'var(--border)'}`,
                          borderRadius: '12px',
                          padding: '16px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <span style={{ fontSize: '10px', background: '#e2e8f0', color: '#475569', fontWeight: 800, padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase' }}>
                              ID: {tx.id}
                            </span>
                            <span style={{ fontSize: '10px', background: tx.status === 'COMPLETED' ? 'rgba(16,185,129,0.1)' : tx.status === 'REJECTED' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)', color: tx.status === 'COMPLETED' ? '#10b981' : tx.status === 'REJECTED' ? '#ef4444' : '#f59e0b', fontWeight: 800, marginLeft: '6px', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase' }}>
                              {tx.status === 'COMPLETED' ? 'Firmas Completadas (LIQUIDADA)' : tx.status === 'REJECTED' ? 'Rechazada' : 'Aguardando Firmas'}
                            </span>
                          </div>
                          <strong style={{ fontSize: '16px', color: 'var(--ink)', fontWeight: 900 }}>
                            {tx.currency === 'Gs' ? '₲' : '$'} {tx.amount.toLocaleString()}
                          </strong>
                        </div>

                        <div style={{ fontSize: '12px', color: 'var(--ink-soft)' }}>
                          <div style={{ marginBottom: '3px' }}><strong>Beneficiario:</strong> {tx.targetName} ({tx.targetDoc})</div>
                          <div style={{ marginBottom: '3px' }}><strong>Destino:</strong> {tx.targetBank} · {tx.targetAccNo}</div>
                          <div><strong>Concepto:</strong> {tx.concept}</div>
                        </div>

                        {/* Signatures Timeline visualization */}
                        <div style={{ background: '#ffffff', border: '1px solid var(--border)', borderRadius: '8px', padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <span style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--muted)', fontWeight: 800, letterSpacing: '0.4px' }}>
                            Esquema de Firmas Conjuntas ({tx.signatures.length}/2):
                          </span>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: hasN1 ? '#10b981' : '#dc2626', fontWeight: 750 }}>
                              <span>{hasN1 ? '✅' : '❌'}</span>
                              <span>Firma N1 (Finanzas)</span>
                            </div>
                            <span style={{ color: '#cbd5e1' }}>|</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: hasN2 ? '#10b981' : '#dc2626', fontWeight: 750 }}>
                              <span>{hasN2 ? '✅' : '❌'}</span>
                              <span>Firma N2 (Dirección)</span>
                            </div>
                          </div>

                          {tx.signatures.map((sig, sidx) => (
                            <div key={sidx} style={{ fontSize: '10.5px', color: 'var(--muted)', display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed var(--border)', paddingTop: '4px', marginTop: '4px' }}>
                              <span>✍️ {sig.signerName}</span>
                              <span>{new Date(sig.signedAt).toLocaleTimeString()}</span>
                            </div>
                          ))}
                        </div>

                        {/* Interactive Buttons to Authorize/Reject */}
                        {tx.status === 'PENDING_SIGNATURES' && (
                          <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                            <button
                              onClick={() => requestSign(tx.id)}
                              style={{
                                flex: 1,
                                background: simRole === 'OPERADOR' ? '#e2e8f0' : 'var(--ink)',
                                color: simRole === 'OPERADOR' ? '#94a3b8' : '#ffffff',
                                border: 'none',
                                borderRadius: '8px',
                                padding: '10px',
                                fontSize: '12px',
                                fontWeight: 800,
                                cursor: simRole === 'OPERADOR' ? 'not-allowed' : 'pointer',
                              }}
                              disabled={simRole === 'OPERADOR'}
                            >
                              ✍️ FIRMAR CON TOKEN
                            </button>
                            <button
                              onClick={() => handleRejectDraft(tx.id)}
                              style={{
                                background: 'transparent',
                                color: '#ef4444',
                                border: '1px solid #ef4444',
                                borderRadius: '8px',
                                padding: '10px 14px',
                                fontSize: '12px',
                                fontWeight: 800,
                                cursor: simRole === 'OPERADOR' ? 'not-allowed' : 'pointer',
                              }}
                              disabled={simRole === 'OPERADOR'}
                            >
                              ❌ RECHAZAR
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* CYBERSECURITY IMMUTABLE AUDIT LOG PANEL */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            marginTop: '12px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: '16px', fontWeight: 850, margin: 0, color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>🛡️</span> Bitácora de Auditoría de Ciberseguridad (Inmutable SIEM Logs)
              </h3>
              <span style={{ fontSize: '10px', background: 'rgba(16,185,129,0.1)', color: 'var(--green)', fontWeight: 800, padding: '3px 8px', borderRadius: '20px' }}>
                ● SECURE MONITORING
              </span>
            </div>

            <div style={{
              background: '#0f172a',
              borderRadius: '12px',
              padding: '16px',
              fontFamily: '"Fira Code", monospace',
              fontSize: '11px',
              color: '#34d399',
              maxHeight: '260px',
              overflowY: 'auto',
              border: '2px solid #1e293b',
              boxShadow: 'inset 0 4px 10px rgba(0,0,0,0.5)'
            }}>
              {cyberLogs.map((log) => {
                const color = log.severity === 'CRITICAL' ? '#f43f5e' : log.severity === 'WARN' ? '#fbbf24' : '#34d399';
                return (
                  <div key={log.id} style={{ marginBottom: '10px', borderBottom: '1px solid #1e293b', paddingBottom: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '10px', marginBottom: '3px' }}>
                      <span>[{new Date(log.ts).toLocaleString()}] - IP: {log.ip}</span>
                      <span style={{ color, fontWeight: 800 }}>{log.action}</span>
                    </div>
                    <div style={{ color: '#f8fafc' }}>
                      <strong style={{ color: '#60a5fa' }}>{log.user} ({log.role}):</strong> {log.details}
                    </div>
                    <div style={{ color: '#64748b', fontSize: '9.5px', marginTop: '2px' }}>
                      Device Fingerprint: <span style={{ color: '#cbd5e1' }}>{log.fingerprint}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <p style={{ margin: 0, fontSize: '11.5px', color: 'var(--muted)', fontStyle: 'italic', lineHeight: 1.4 }}>
              * En conformidad con los estándares del Banco Central del Paraguay (BCP) y PCI-DSS, cada acción registra la huella digital del dispositivo (Fingerprint), geolocalización de red, IP inmutable, nivel de firma e información de agente de usuario.
            </p>
          </div>

        </div>
      )}

      {activeTab === 'schema' && (
        <div style={{
          background: '#ffffff',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          <div>
            <h2 style={{ fontFamily: "'Sora', sans-serif", fontSize: '18px', fontWeight: 850, margin: '0 0 6px', color: 'var(--ink)' }}>
              Esquema de Base de Datos Relacional de Grado Corporativo (E-R)
            </h2>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--muted)' }}>
              Definición completa en formato compatible con ORMs modernos (Prisma Schema). Muestra las claves primarias, foráneas, relaciones complejas de muchos a muchos (e.g. Roles/Permisos, Firmantes/Transferencias) y logs inmutables.
            </p>
          </div>

          <div style={{
            background: '#f8fafc',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '16px',
            overflowX: 'auto',
            maxHeight: '550px'
          }}>
            <pre style={{ margin: 0, fontFamily: '"Fira Code", monospace', fontSize: '12.5px', color: '#0f172a', lineHeight: 1.5 }}>
              {PRISMA_SCHEMA_REFERENCE.trim()}
            </pre>
          </div>
        </div>
      )}

      {activeTab === 'folder' && (
        <div style={{
          background: '#ffffff',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          <div>
            <h2 style={{ fontFamily: "'Sora', sans-serif", fontSize: '18px', fontWeight: 850, margin: '0 0 6px', color: 'var(--ink)' }}>
              Arquitectura de Estructura de Archivos (Frontend & Backend)
            </h2>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--muted)' }}>
              Guía de distribución de carpetas para el desarrollo escalable con microservicios (NestJS Backend en Node y Next.js/React Frontend con Tailwind CSS).
            </p>
          </div>

          <div style={{
            background: '#f8fafc',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '20px',
            maxHeight: '550px',
            overflowY: 'auto'
          }}>
            {renderTree(SUGGESTED_DIRECTORY_STRUCTURE)}
          </div>
        </div>
      )}

      {activeTab === 'code' && (
        <div style={{
          background: '#ffffff',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          <div>
            <h2 style={{ fontFamily: "'Sora', sans-serif", fontSize: '18px', fontWeight: 850, margin: '0 0 6px', color: 'var(--ink)' }}>
              Controlador de Backend: Validación de Firmas en Banca Empresas
            </h2>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--muted)' }}>
              Código fuente completo en NestJS/TypeScript. Implementa protección contra doble gasto con locks distribuidos en Redis, validaciones regulatorias con la API SIPAP del Banco Central, retenciones temporales de saldo (Hold Balance) y auditorías inmutables de ciberseguridad.
            </p>
          </div>

          <div style={{
            background: '#0f172a',
            border: '1px solid #1e293b',
            borderRadius: '12px',
            padding: '16px',
            overflowX: 'auto',
            maxHeight: '600px',
            boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.4)'
          }}>
            <pre style={{ margin: 0, fontFamily: '"Fira Code", monospace', fontSize: '12px', color: '#e2e8f0', lineHeight: 1.5 }}>
{`import { Controller, Post, Body, Req, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('api/corporate/transfers')
@UseGuards(AuthGuard, RolesGuard)
export class CorporateTransferController {
  constructor(
    private readonly transferService: CorporateTransferService,
    private readonly auditService: AuditLoggingService,
    private readonly redisClient: Redis,
    private readonly bcpGateway: CentralBankGateway
  ) {}

  /**
   * INICIAR TRANSFERENCIA CORPORATIVA (Solo OPERADORES)
   */
  @Post('propose')
  @Roles('OPERADOR')
  async createCorporateTransfer(
    @Req() req: any,
    @Body() dto: CreateCorporateTransferDto
  ) {
    const user = req.user; // Inyectado por AuthGuard
    const meta = {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      fingerprint: req.headers['x-device-fingerprint'],
      geolocation: req.headers['x-device-location']
    };

    // 1. Evitar ataques de doble envío (Locks en Redis)
    const lockKey = \`lock:tx:create:\${dto.sourceAccNo}:\${dto.amount}:\${dto.targetAccNo}\`;
    const acquired = await this.redisClient.set(lockKey, 'locked', 'EX', 15, 'NX');
    if (!acquired) {
      throw new HttpException('Transacción idéntica en proceso. Por favor, aguarde.', HttpStatus.TOO_MANY_REQUESTS);
    }

    try {
      // 2. Validaciones de negocio en servicio ACID
      const result = await this.transferService.createProposal(user.id, dto, meta);
      
      // 3. Bitácora inmutable de auditoría
      await this.auditService.log({
        userId: user.id,
        action: 'CORPORATE_TRANSFER_PROPOSED',
        severity: 'INFO',
        details: JSON.stringify({ txId: result.id, amount: dto.amount }),
        meta
      });

      return result;
    } catch (error: any) {
      await this.redisClient.del(lockKey);
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  /**
   * FIRMAR Y CONFIRMAR TRANSFERENCIA (Sólo AUTORIZADORES N1 o N2)
   */
  @Post('sign')
  @Roles('AUTORIZADOR_N1', 'AUTORIZADOR_N2')
  async signAndExecuteTransfer(
    @Req() req: any,
    @Body() dto: { transactionId: string; mfaToken: string }
  ) {
    const user = req.user;
    const meta = {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      fingerprint: req.headers['x-device-fingerprint']
    };

    // 1. Validar Token de Seguridad Dinámico (Soft Token / MFA)
    const isMfaValid = await this.transferService.verifyMfaToken(user.id, dto.mfaToken);
    if (!isMfaValid) {
      await this.auditService.log({
        userId: user.id,
        action: 'TRANSACTION_SIGN_FAILED_MFA',
        severity: 'WARNING',
        details: JSON.stringify({ txId: dto.transactionId, reason: 'Token OTP inválido' }),
        meta
      });
      throw new HttpException('El token dinámico de seguridad de 6 dígitos es incorrecto.', HttpStatus.UNAUTHORIZED);
    }

    // 2. Aplicar firma en base de datos transaccional con control de esquemas conjuntos
    const execution = await this.transferService.applySignature(dto.transactionId, user, meta);

    // 3. Bitácora de ciberseguridad
    await this.auditService.log({
      userId: user.id,
      action: execution.status === 'COMPLETED' ? 'CORPORATE_TRANSFER_EXECUTED' : 'CORPORATE_TRANSFER_SIGNED',
      severity: execution.status === 'COMPLETED' ? 'CRITICAL' : 'INFO',
      details: JSON.stringify({ txId: dto.transactionId, completed: execution.status === 'COMPLETED' }),
      meta
    });

    return execution;
  }
}`}
            </pre>
          </div>
        </div>
      )}

      {/* VERIFICATION SIGNING OTP DIALOG (MODAL) */}
      {signingModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            border: '2px solid var(--border-strong)',
            width: '100%',
            maxWidth: '450px',
            padding: '24px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ fontFamily: "'Sora', sans-serif", fontSize: '16px', fontWeight: 850, margin: 0, color: 'var(--ink)' }}>
                Firma Electrónica Autorizante (OTP/MFA)
              </h4>
              <button 
                onClick={() => { setSigningModalOpen(false); setSigningTxId(null); }}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '16px', fontWeight: 800, color: 'var(--muted)' }}
              >
                ✕
              </button>
            </div>

            <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '12px', color: 'var(--ink-soft)' }}>
              <div><strong>Transacción a Firmar:</strong> {signingTxId}</div>
              <div style={{ marginTop: '4px' }}><strong>Firmante:</strong> {simUserName} ({simRole})</div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '11px', fontWeight: 800, color: 'var(--muted)' }}>
                Ingresá el Token de Seguridad dinámico de 6 dígitos:
              </label>
              <input
                type="text"
                maxLength={6}
                placeholder="------"
                value={otpToken}
                onChange={(e) => setOtpToken(e.target.value.replace(/[^0-9]/g, ''))}
                style={{
                  width: '100%',
                  background: '#ffffff',
                  border: '1.5px solid var(--border-strong)',
                  borderRadius: '10px',
                  padding: '12px',
                  fontSize: '20px',
                  textAlign: 'center',
                  letterSpacing: '8px',
                  fontWeight: 900,
                  color: 'var(--ink)'
                }}
              />
              <span style={{ fontSize: '10.5px', color: 'var(--muted)', marginTop: '4px' }}>
                💡 Podés ingresar cualquier combinación de 6 dígitos (ej: 123456). Para simular un error de firma, ingresá <strong>000000</strong>.
              </span>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
              <button
                onClick={() => { setSigningModalOpen(false); setSigningTxId(null); }}
                style={{
                  background: 'transparent',
                  color: 'var(--ink-soft)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  padding: '10px 16px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Cancelar
              </button>
              <button
                onClick={confirmSignature}
                style={{
                  background: 'var(--ink)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 18px',
                  fontSize: '12.5px',
                  fontWeight: 800,
                  cursor: 'pointer'
                }}
              >
                Aplicar Firma 📝
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CORE RECEIPT INJECTION MODAL FOR SUCCESSFUL SIPAP CLEARING */}
      {activeReceipt && (
        <ReceiptModal
          receipt={activeReceipt}
          onClose={() => setActiveReceipt(null)}
        />
      )}

    </div>
  );
}
