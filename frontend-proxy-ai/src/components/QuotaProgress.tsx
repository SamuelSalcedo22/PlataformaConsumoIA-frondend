interface Props {
  used: number;
  remaining: number;
  limit: number;
}

export function QuotaProgress({ used, remaining, limit }: Props) {
  const percentage = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const isUnlimited = limit < 0;

  return (
    <div className="card">
      <div className="section-title-row">
        <h3>Cuota mensual</h3>
        <span className="muted">{isUnlimited ? "Ilimitada" : `${percentage}% usada`}</span>
      </div>

      {isUnlimited ? (
        <div className="quota-unlimited">Plan con tokens ilimitados</div>
      ) : (
        <>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${percentage}%` }} />
          </div>
          <div className="quota-grid">
            <div>
              <strong>{used.toLocaleString()}</strong>
              <span>usados</span>
            </div>
            <div>
              <strong>{remaining.toLocaleString()}</strong>
              <span>restantes</span>
            </div>
            <div>
              <strong>{limit.toLocaleString()}</strong>
              <span>límite</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
