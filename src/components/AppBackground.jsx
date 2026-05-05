export default function AppBackground({ children }) {
  return (
    <div
      style={{
        background: "linear-gradient(135deg, #0f0f19 0%, #1a1a2e 50%, #0f0f19 100%)",
        minHeight: "100vh",
        width: "100%",
      }}
    >
      {children}
    </div>
  );
}
