export function Loading() {
  return <p className="hint center">Загрузка…</p>;
}

export function ErrorBox({ text, onRetry }: { text: string; onRetry: () => void }) {
  return (
    <div className="error-box">
      <p>{text}</p>
      <button className="btn" onClick={onRetry}>Повторить</button>
    </div>
  );
}
