import { Outlet, useLocation } from 'react-router-dom';
import AppSidebar from '../components/app/AppSidebar';
import AppTopbar from '../components/app/AppTopbar';

export default function AppLayout() {
  const location = useLocation();

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      <AppSidebar />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <AppTopbar />
        <div key={location.pathname} style={{ padding: '28px 32px 60px', flex: 1, overflow: 'auto' }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
