interface Props {
  open: boolean;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function UpgradeModal({ open, loading, onClose, onConfirm }: Props) {
  if (!open) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <h3>Cuota agotada</h3>
        <p>
          Ya no tienes tokens disponibles en tu plan actual. Puedes simular el pago y subir a
          <strong> PRO</strong>.
        </p>

        <div className="modal-actions">
          <button className="secondary-button" onClick={onClose} disabled={loading}>
            Cancelar
          </button>
          <button className="primary-button" onClick={onConfirm} disabled={loading}>
            {loading ? "Procesando..." : "Simular pago y actualizar"}
          </button>
        </div>
      </div>
    </div>
  );
}
