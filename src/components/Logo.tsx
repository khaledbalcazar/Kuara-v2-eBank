interface LogoProps {
  /** Tamaño del ícono cuadrado en px. */
  size?: number;
  /** Si se pasa, muestra también el wordmark "Kuara" al lado. */
  withWordmark?: boolean;
  /** Color del wordmark; por defecto hereda el color de texto actual. */
  wordmarkColor?: string;
  onClick?: () => void;
}

/**
 * Isotipo de Kuara: un sol estilizado (kuara = "sol" en guaraní) dentro de un
 * cuadrado redondeado. Reemplaza el círculo blanco genérico que se repetía
 * copiado y pegado en cada pantalla (header, login, registro, footer...).
 */
export default function Logo({ size = 34, withWordmark = false, wordmarkColor, onClick }: LogoProps) {
  return (
    <div onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: size * 0.3, cursor: onClick ? 'pointer' : undefined }}>
      <svg width={size} height={size} viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="34" height="34" rx="11" fill="#FF5A36" />
        <g stroke="#FDF6F1" strokeWidth="2.4" strokeLinecap="round">
          <line x1="17" y1="6.5" x2="17" y2="9.5" />
          <line x1="17" y1="24.5" x2="17" y2="27.5" />
          <line x1="6.5" y1="17" x2="9.5" y2="17" />
          <line x1="24.5" y1="17" x2="27.5" y2="17" />
          <line x1="10.4" y1="10.4" x2="12.5" y2="12.5" />
          <line x1="21.5" y1="21.5" x2="23.6" y2="23.6" />
          <line x1="23.6" y1="10.4" x2="21.5" y2="12.5" />
          <line x1="12.5" y1="21.5" x2="10.4" y2="23.6" />
        </g>
        <circle cx="17" cy="17" r="5.4" fill="#FDF6F1" />
      </svg>
      {withWordmark && (
        <span style={{ fontFamily: "'Sora'", fontWeight: 800, fontSize: size * 0.62, letterSpacing: '-.02em', color: wordmarkColor }}>Kuara</span>
      )}
    </div>
  );
}
