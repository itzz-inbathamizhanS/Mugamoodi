import Link from "next/link";

export default function Home() {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "#fef9ee", color: "#1d1c16", fontFamily: "Inter, sans-serif" }}
    >
      {/* Top App Bar */}
      <header
        className="h-14 w-full sticky top-0 z-10 border-b flex items-center px-6"
        style={{ backgroundColor: "#fef9ee", borderColor: "#cbc6bd" }}
      >
        <div className="flex items-center gap-2 max-w-[480px] mx-auto w-full">
          <span className="material-symbols-outlined" style={{ color: "#000", fontSize: 24 }}>
            theater_comedy
          </span>
          <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.01em", color: "#000" }}>
            Mugamoodi
          </span>
        </div>
      </header>

      {/* Main — vertically centered */}
      <main
        className="flex-grow flex flex-col items-center justify-center px-6 w-full"
        style={{ maxWidth: 480, margin: "0 auto" }}
      >
        {/* Hero */}
        <div className="flex flex-col items-center text-center w-full mb-8" style={{ gap: 16 }}>
          <div style={{ fontSize: 64, lineHeight: 1, marginBottom: 8 }}>🎭</div>
          <h1
            style={{
              fontSize: 38,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              lineHeight: "44px",
              color: "#000",
            }}
          >
            Mugamoodi
          </h1>
          <p style={{ fontSize: 17, lineHeight: "26px", color: "#494740", maxWidth: 280 }}>
            Find the word. Catch the spy.
          </p>
        </div>

        {/* Actions */}
        <div className="w-full flex flex-col items-center" style={{ gap: 16 }}>
          <Link
            href="/game"
            className="w-full flex items-center justify-center transition-all active:translate-y-[1px]"
            style={{
              height: 52,
              backgroundColor: "#000",
              color: "#fff",
              borderRadius: 8,
              fontSize: 17,
              fontWeight: 600,
              textDecoration: "none",
              boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
            }}
          >
            START GAME
          </Link>

          <a
            href="#how-to-play"
            style={{
              fontSize: 15,
              color: "#000",
              textDecoration: "underline",
              textUnderlineOffset: 4,
              textDecorationColor: "#7a776f",
            }}
          >
            How to Play
          </a>
        </div>

        {/* How to Play inline section */}
        <div
          id="how-to-play"
          className="w-full mt-12 rounded-xl border p-6 flex flex-col"
          style={{
            backgroundColor: "#f3ede3",
            borderColor: "#cbc6bd",
            gap: 12,
          }}
        >
          <h2 style={{ fontSize: 20, fontWeight: 600, color: "#1d1c16", marginBottom: 4 }}>
            How to Play
          </h2>
          {[
            "Set up players and choose word categories.",
            "Each player privately taps their name to see their card — impostors don't know the word.",
            "Everyone says ONE word related to the secret word.",
            "Discuss and vote — find the impostor!",
          ].map((step, i) => (
            <div key={i} className="flex items-start" style={{ gap: 12 }}>
              <span
                style={{
                  minWidth: 24,
                  height: 24,
                  borderRadius: "50%",
                  backgroundColor: "#000",
                  color: "#fff",
                  fontSize: 12,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginTop: 1,
                }}
              >
                {i + 1}
              </span>
              <p style={{ fontSize: 15, lineHeight: "22px", color: "#494740" }}>{step}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full flex justify-center py-6">
        <p
          style={{
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            color: "#7a776f",
          }}
        >
          © Iravora Void
        </p>
      </footer>
    </div>
  );
}
