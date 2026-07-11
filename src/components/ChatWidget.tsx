import { useEffect, useRef, useState } from 'react';
import { useChat } from '../context/ChatContext';

export default function ChatWidget() {
  const { open, toggle, messages, typing, send } = useChat();
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, typing, open]);

  const submit = () => {
    send(draft);
    setDraft('');
  };

  return (
    <div style={{ position: 'fixed', bottom: '26px', right: '26px', zIndex: 70 }}>
      {open && (
        <div
          style={{
            width: '340px',
            background: '#fff',
            borderRadius: '20px',
            boxShadow: '0 24px 60px rgba(23,18,31,.28)',
            overflow: 'hidden',
            marginBottom: '14px',
            border: '1px solid rgba(23,18,31,.08)',
            animation: 'kin .25s ease',
          }}
        >
          <div style={{ background: '#17121F', color: '#fff', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '11px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '11px',
                background: '#FF5A36',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
              }}
            >
              K
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '15px' }}>Kuara Asistente</div>
              <div style={{ fontSize: '12px', color: '#4ADE9B', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#4ADE9B', display: 'inline-block' }} />
                En línea · 24 hs
              </div>
            </div>
            <span onClick={toggle} style={{ cursor: 'pointer', fontSize: '22px', color: 'rgba(255,255,255,.6)' }}>
              ×
            </span>
          </div>
          <div ref={scrollRef} style={{ padding: '18px', background: '#FDF6F1', height: '280px', overflow: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {messages.map((m, i) =>
              m.who === 'bot' ? (
                <div
                  key={i}
                  style={{
                    alignSelf: 'flex-start',
                    background: '#fff',
                    border: '1px solid rgba(23,18,31,.07)',
                    padding: '11px 14px',
                    borderRadius: '14px',
                    borderBottomLeftRadius: '4px',
                    fontSize: '13.5px',
                    maxWidth: '82%',
                    lineHeight: 1.5,
                  }}
                >
                  {m.text}
                </div>
              ) : (
                <div
                  key={i}
                  style={{
                    alignSelf: 'flex-end',
                    background: '#FF5A36',
                    color: '#fff',
                    padding: '11px 14px',
                    borderRadius: '14px',
                    borderBottomRightRadius: '4px',
                    fontSize: '13.5px',
                    maxWidth: '82%',
                    lineHeight: 1.5,
                  }}
                >
                  {m.text}
                </div>
              ),
            )}
            {typing && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  background: '#fff',
                  border: '1px solid rgba(23,18,31,.07)',
                  padding: '11px 16px',
                  borderRadius: '14px',
                  borderBottomLeftRadius: '4px',
                  fontSize: '13.5px',
                  color: '#9a939f',
                  letterSpacing: '2px',
                }}
              >
                •••
              </div>
            )}
          </div>
          <div style={{ padding: '12px', display: 'flex', gap: '8px', borderTop: '1px solid rgba(23,18,31,.07)' }}>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder="Escribí tu mensaje…"
              style={{ flex: 1, padding: '11px 14px', border: '1.5px solid rgba(23,18,31,.12)', borderRadius: '11px', fontSize: '14px' }}
            />
            <button
              onClick={submit}
              style={{ background: '#FF5A36', border: 'none', color: '#fff', width: '42px', borderRadius: '11px', cursor: 'pointer', fontSize: '16px' }}
            >
              ➤
            </button>
          </div>
        </div>
      )}
      <button
        onClick={toggle}
        style={{
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: '#FF5A36',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 12px 30px rgba(255,90,54,.45)',
          color: '#fff',
          fontSize: '26px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginLeft: 'auto',
        }}
      >
        {open ? '×' : '💬'}
      </button>
    </div>
  );
}
