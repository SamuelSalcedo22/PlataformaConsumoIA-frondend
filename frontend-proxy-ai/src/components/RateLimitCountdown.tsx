interface Props {
  used: number;
  remaining: number;
  limit: number;
  resetInSeconds: number;
}

export function RateLimitCountdown({ used, remaining, limit, resetInSeconds }: Props) {
  const unlimited = limit < 0;

  return (
    <div className="card">
      <div className="section-title-row">
        <h3>Rate limit</h3>
        <span className="muted">{unlimited ? "Sin límite" : "Por minuto"}</span>
      </div>

      {unlimited ? (
        <div className="quota-unlimited">Plan con requests ilimitados</div>
      ) : (
        <div className="rate-grid">
          <div>
            <strong>{used}</strong>
            <span>usados</span>
          </div>
          <div>
            <strong>{remaining}</strong>
            <span>restantes</span>
          </div>
          <div>
            <strong>{limit}</strong>
            <span>máximo</span>
          </div>
          <div>
            <strong>{resetInSeconds}s</strong>
            <span>reset</span>
          </div>
        </div>
      )}
    </div>
  );
}
