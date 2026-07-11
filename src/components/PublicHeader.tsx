import { useNavigate } from 'react-router-dom';
import { navList } from '../data/mockData';
import { useOnboarding } from '../context/OnboardingContext';
import { useBank } from '../context/BankContext';

export default function PublicHeader() {
  const navigate = useNavigate();
  const { openAbrir } = useOnboarding();
  const { state } = useBank();

  const goHome = () => {
    navigate('/');
    window.scrollTo(0, 0);
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 40,
        background: 'rgba(253,246,241,.85)',
        backdropFilter: 'blur(14px)',
        borderBottom: '1px solid rgba(23,18,31,.07)',
      }}
    >
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 24px', height: '72px', display: 'flex', alignItems: 'center', gap: '28px' }}>
        <div onClick={goHome} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', flex: 'none' }}>
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '11px',
              background: '#FF5A36',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 16px rgba(255,90,54,.4)',
            }}
          >
            <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#fff' }} />
          </div>
          <span style={{ fontFamily: "'Sora'", fontWeight: 800, fontSize: '22px', letterSpacing: '-.02em' }}>Kuara</span>
        </div>
        <nav className="k-desknav" style={{ display: 'flex', gap: '4px', marginLeft: '8px' }}>
          {navList.map(([label, path]) => (
            <button
              key={path}
              onClick={() => {
                navigate(path);
                window.scrollTo(0, 0);
              }}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14.5px',
                fontWeight: 600,
                color: '#3a3342',
                padding: '9px 13px',
                borderRadius: '9px',
              }}
            >
              {label}
            </button>
          ))}
        </nav>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => navigate(state.logged ? '/app/resumen' : '/login')}
            style={{
              background: 'none',
              border: '1.5px solid rgba(23,18,31,.14)',
              cursor: 'pointer',
              fontSize: '14.5px',
              fontWeight: 700,
              color: '#17121F',
              padding: '10px 18px',
              borderRadius: '11px',
            }}
          >
            {state.logged ? 'Mi banca web' : 'Ingresar'}
          </button>
          <button
            onClick={openAbrir}
            style={{
              background: '#FF5A36',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14.5px',
              fontWeight: 700,
              color: '#fff',
              padding: '10px 20px',
              borderRadius: '11px',
              boxShadow: '0 8px 20px rgba(255,90,54,.32)',
            }}
          >
            Abrí tu cuenta
          </button>
        </div>
      </div>
    </header>
  );
}
