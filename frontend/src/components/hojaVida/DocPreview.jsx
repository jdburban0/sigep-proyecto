export default function DocPreview({ url, onClose }) {
  if (!url) return null

  const esImagen = /^data:image\//i.test(url) || /\.(jpg|jpeg|png)$/i.test(url)
  const esBase64 = url.startsWith('data:')

  if (esImagen) {
    return (
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, zIndex: 2000,
          background: 'rgba(0,0,0,0.92)',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {/* Barra superior */}
        <div
          onClick={e => e.stopPropagation()}
          style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '10px 20px', flexShrink: 0,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
            borderBottom: '1px solid rgba(255,255,255,0.08)'
          }}
        >
          <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, fontWeight: 500 }}>
            Vista previa del documento
          </span>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {!esBase64 && (
              <a
                href={url} target="_blank" rel="noreferrer"
                style={{
                  color: 'rgba(255,255,255,0.7)', fontSize: 12, textDecoration: 'none',
                  padding: '4px 12px', borderRadius: 4,
                  border: '1px solid rgba(255,255,255,0.2)',
                  transition: 'background 0.2s'
                }}
              >
                Abrir en nueva pestaña
              </a>
            )}
            <button
              onClick={onClose}
              style={{
                background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                color: 'white', borderRadius: 4, width: 32, height: 32,
                cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Imagen centrada */}
        <div
          style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, overflow: 'auto' }}
          onClick={onClose}
        >
          <img
            src={url}
            alt="documento"
            onClick={e => e.stopPropagation()}
            style={{
              maxWidth: '100%', maxHeight: '100%',
              objectFit: 'contain', display: 'block',
              borderRadius: 4,
              boxShadow: '0 8px 40px rgba(0,0,0,0.6)'
            }}
          />
        </div>

        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 12, paddingBottom: 12, flexShrink: 0 }}>
          Clic fuera de la imagen para cerrar
        </p>
      </div>
    )
  }

  // PDF / iframe
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 2000,
        background: 'rgba(0,0,0,0.75)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'white', borderRadius: 8, overflow: 'hidden',
          width: '90vw', height: '90vh',
          display: 'flex', flexDirection: 'column',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
        }}
      >
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '10px 16px', borderBottom: '1px solid var(--borde)', flexShrink: 0,
          background: 'var(--azul)'
        }}>
          <span style={{ color: 'white', fontSize: 13, fontWeight: 600 }}>
            Vista previa del documento
          </span>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <a
              href={url} target="_blank" rel="noreferrer"
              style={{
                color: 'rgba(255,255,255,0.85)', fontSize: 12, textDecoration: 'none',
                padding: '3px 10px', borderRadius: 4,
                border: '1px solid rgba(255,255,255,0.3)'
              }}
            >
              Abrir en nueva pestaña
            </a>
            <button
              onClick={onClose}
              style={{
                background: 'rgba(255,255,255,0.15)', border: 'none',
                color: 'white', borderRadius: 4, width: 28, height: 28,
                cursor: 'pointer', fontSize: 16
              }}
            >
              ✕
            </button>
          </div>
        </div>
        <iframe
          src={url}
          title="documento"
          style={{ flex: 1, border: 'none', display: 'block', width: '100%' }}
        />
      </div>
    </div>
  )
}
