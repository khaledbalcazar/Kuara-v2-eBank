import { useToast } from '../context/ToastContext';

export default function Toast() {
  const { toast, toastType } = useToast();
  if (!toast) return null;

  const err = toastType === 'error';

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '30px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 90,
        background: '#17121F',
        color: '#fff',
        padding: '15px 22px',
        borderRadius: '14px',
        fontWeight: 600,
        fontSize: '14.5px',
        boxShadow: '0 16px 40px rgba(0,0,0,.3)',
        animation: 'ktoast .3s ease',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}
    >
      <span
        style={{
          width: '22px',
          height: '22px',
          borderRadius: '50%',
          background: err ? '#D64545' : '#4ADE9B',
          color: err ? '#fff' : '#17121F',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '13px',
          fontWeight: 800,
          flex: 'none',
        }}
      >
        {err ? '✕' : '✓'}
      </span>
      {toast}
    </div>
  );
}
