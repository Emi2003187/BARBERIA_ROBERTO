type GuestPromptModalProps = {
  open: boolean;
  message: string;
  onAcknowledge: () => void;
};

export default function GuestPromptModal({
  open,
  message,
  onAcknowledge,
}: GuestPromptModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 99999,
        padding: '1rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          backgroundColor: '#001f6e',
          color: '#fff',
          borderRadius: '12px',
          padding: '1.25rem 1.5rem',
          boxShadow: '0 5px 15px rgba(0, 0, 0, 0.3)',
          textAlign: 'center',
        }}
      >
        <p style={{ margin: 0, fontSize: '1rem', lineHeight: 1.4 }}>{message}</p>
        <div style={{ marginTop: '1rem' }}>
          <button type="button" className="btn primary" onClick={onAcknowledge}>
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
