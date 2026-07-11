import { createContext, useContext, useRef, useState, type ReactNode } from 'react';

export interface ChatMessage {
  who: 'bot' | 'user';
  text: string;
}

interface ChatContextValue {
  open: boolean;
  toggle: () => void;
  openChat: () => void;
  messages: ChatMessage[];
  typing: boolean;
  send: (text: string) => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

function botReply(raw: string): string {
  const t = raw.toLowerCase();
  if (/(hola|buenas|buen día|buenos días|buenas tardes|buenas noches)/.test(t)) return '¡Hola! 👋 ¿En qué te puedo ayudar? Puedo contarte sobre cuentas, tarjetas, préstamos, transferencias o pagos con QR.';
  if (/(abrir|abro|crear|nueva).*(cuenta)|cuenta.*(abrir|nueva)/.test(t)) return '¡Genial! Solo necesitás tu cédula y 5 minutos. Tocá "Abrí tu cuenta" arriba a la derecha y te guío paso a paso. 🚀';
  if (/(tarjeta|visa|mastercard|crédito|credito|débito|debito)/.test(t)) return 'Tenés débito y crédito Visa/Mastercard internacionales sin costo. Desde la app podés congelarlas, cambiar el PIN y crear tarjetas virtuales. 💳';
  if (/(préstamo|prestamo|plata prestada|crédito personal)/.test(t)) return 'Ofrecemos préstamos de ₲ 1.000.000 a ₲ 100.000.000, aprobados en minutos y con la tasa a la vista (TNA 24%). Podés simular tu cuota en la sección Préstamos. 💰';
  if (/(plazo fijo|invertir|inversión|inversion|rendimiento|tasa)/.test(t)) return 'Nuestros plazos fijos digitales rinden hasta 17,5% TNA a 180 días, desde ₲ 500.000. Se constituyen en segundos desde la banca web. 📈';
  if (/(transferencia|transferir|enviar plata|mandar plata|sipap)/.test(t)) return 'Las transferencias por SIPAP son inmediatas, ilimitadas y gratuitas, las 24 hs. Solo necesitás el CBU o alias del destinatario. ⚡';
  if (/(qr|cobrar|escanear)/.test(t)) return 'Con Kuara podés pagar escaneando cualquier QR y también cobrar mostrando el tuyo, con o sin monto fijo. Lo encontrás en la banca web como "Pagar con QR". ▦';
  if (/(pagar|factura|ande|essap|tigo|servicio)/.test(t)) return 'Desde Pagos podés consultar y pagar ANDE, ESSAP, Tigo, SET y muchos más al instante, con comprobante incluido. 🧾';
  if (/(costo|comisión|comision|mantenimiento|cobran)/.test(t)) return 'La cuenta Kuara es 100% gratuita: sin costo de apertura ni mantenimiento, y con 4 extracciones gratis por mes en cajeros. ₲ 0 de letra chica.';
  if (/(seguro|seguridad|bcp|regulado|garantía|garantia)/.test(t)) return 'Somos una entidad regulada por el Banco Central del Paraguay y tus depósitos están protegidos por el Fondo de Garantía de Depósitos (FGD). 🛡️';
  if (/(horario|atienden|humano|persona|agente)/.test(t)) return 'Nuestro equipo humano atiende las 24 horas, todos los días: por este chat o llamando al 0800 11 KUARA. 📞';
  if (/(gracias|genial|perfecto|excelente)/.test(t)) return '¡De nada! 😊 Cualquier otra consulta, acá estoy las 24 hs.';
  if (/(chau|adiós|adios|hasta luego)/.test(t)) return '¡Hasta pronto! Que tengas un lindo día. 🌞';
  return 'Te puedo ayudar con cuentas, tarjetas, préstamos, inversiones, transferencias y pagos con QR. ¿Sobre cuál querés saber más? También podés llamar al 0800 11 KUARA (24 hs).';
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { who: 'bot', text: '¡Hola! 👋 Soy el asistente de Kuara. ¿En qué te puedo ayudar hoy?' },
  ]);
  const [typing, setTyping] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const send = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((m) => [...m, { who: 'user', text: clean }]);
    setTyping(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setMessages((m) => [...m, { who: 'bot', text: botReply(clean) }]);
      setTyping(false);
    }, 900 + Math.random() * 600);
  };

  return (
    <ChatContext.Provider value={{ open, toggle: () => setOpen((o) => !o), openChat: () => setOpen(true), messages, typing, send }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}
