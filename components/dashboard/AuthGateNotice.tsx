export function AuthGateNotice({ message }: { message: string }) {
  return (
    <div className="loginwrap">
      <div className="sheet small">
        <p style={{ margin: 0, color: "var(--muted)" }}>{message}</p>
      </div>
    </div>
  );
}
