import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect, type ReactNode } from 'react';

import { ToastProvider } from './context/ToastContext';
import { OnboardingProvider } from './context/OnboardingContext';
import { ChatProvider } from './context/ChatContext';
import { BankProvider, useBank } from './context/BankContext';

import ChatWidget from './components/ChatWidget';
import Toast from './components/Toast';
import OnboardingModal from './components/OnboardingModal';

import PublicLayout from './layouts/PublicLayout';
import AppLayout from './layouts/AppLayout';

import Home from './pages/public/Home';
import Cuentas from './pages/public/Cuentas';
import Tarjetas from './pages/public/Tarjetas';
import Prestamos from './pages/public/Prestamos';
import Inversiones from './pages/public/Inversiones';
import Empresas from './pages/public/Empresas';
import Beneficios from './pages/public/Beneficios';
import Nosotros from './pages/public/Nosotros';
import Ayuda from './pages/public/Ayuda';
import Login from './pages/Login';
import Registro from './pages/Registro';

import AppResumen from './pages/app/Resumen';
import AppCuentas from './pages/app/Cuentas';
import AppTransferencias from './pages/app/Transferencias';
import AppPagos from './pages/app/Pagos';
import AppTarjetas from './pages/app/Tarjetas';
import AppInversiones from './pages/app/Inversiones';
import AppPrestamos from './pages/app/Prestamos';
import AppPerfil from './pages/app/Perfil';
import AppQr from './pages/app/Qr';
import AppTramites from './pages/app/Tramites';
import AppConfiguraciones from './pages/app/Configuraciones';
import AppSip from './pages/app/Sip';
import AppPix from './pages/app/Pix';
import AppSwift from './pages/app/Swift';
import AppAhorroProgramado from './pages/app/AhorroProgramado';
import AppFondosMutuos from './pages/app/FondosMutuos';
import AppCasaDeBolsa from './pages/app/CasaDeBolsa';
import AppSeguros from './pages/app/Seguros';
import AdminPortal from './pages/AdminPortal';
import EmpresasLogin from './pages/empresas/EmpresasLogin';
import EmpresasRegistro from './pages/empresas/EmpresasRegistro';
import EmpresasApp from './pages/empresas/EmpresasApp';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { state, loading } = useBank();
  if (loading) return <div style={{ minHeight: '100vh' }} />;
  if (!state.logged) return <Navigate to="/login" replace />;
  // Una cuenta empresa no usa la banca personal: la mandamos a su propio portal.
  if (state.profile.tipoCuenta === 'empresa') return <Navigate to="/empresas/app" replace />;
  return children;
}

function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/cuentas" element={<Cuentas />} />
          <Route path="/tarjetas" element={<Tarjetas />} />
          <Route path="/prestamos" element={<Prestamos />} />
          <Route path="/inversiones" element={<Inversiones />} />
          <Route path="/empresas" element={<Empresas />} />
          <Route path="/beneficios" element={<Beneficios />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/ayuda" element={<Ayuda />} />
        </Route>

        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />

        <Route path="/empresas/ingresar" element={<EmpresasLogin />} />
        <Route path="/empresas/registro" element={<EmpresasRegistro />} />
        <Route path="/empresas/app" element={<EmpresasApp />} />

        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="/app/resumen" replace />} />
          <Route path="resumen" element={<AppResumen />} />
          <Route path="cuentas" element={<AppCuentas />} />
          <Route path="transferencias" element={<AppTransferencias />} />
          <Route path="sip" element={<AppSip />} />
          <Route path="pix" element={<AppPix />} />
          <Route path="swift" element={<AppSwift />} />
          <Route path="pagos" element={<AppPagos />} />
          <Route path="tarjetas" element={<AppTarjetas />} />
          <Route path="inversiones" element={<AppInversiones />} />
          <Route path="ahorro-programado" element={<AppAhorroProgramado />} />
          <Route path="fondos-mutuos" element={<AppFondosMutuos />} />
          <Route path="bolsa" element={<AppCasaDeBolsa />} />
          <Route path="seguros" element={<AppSeguros />} />
          <Route path="prestamos" element={<AppPrestamos />} />
          <Route path="perfil" element={<AppPerfil />} />
          <Route path="qr" element={<AppQr />} />
          <Route path="tramites" element={<AppTramites />} />
          <Route path="configuraciones" element={<AppConfiguraciones />} />
        </Route>

        <Route path="/admin" element={<AdminPortal />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ToastProvider>
        <BankProvider>
          <ChatProvider>
            <OnboardingProvider>
              <div style={{ minHeight: '100vh' }}>
                <AppRoutes />
                <OnboardingModal />
                <ChatWidget />
                <Toast />
              </div>
            </OnboardingProvider>
          </ChatProvider>
        </BankProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
