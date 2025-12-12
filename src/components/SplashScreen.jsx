import React from "react";

export default function SplashScreen() {
  return (
    <div
      style={{
        height: "100vh",
        background: "#1E293B",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        color: "#ffffff"
      }}
    >
      <img
        src="/icons/icon-512.png"
        alt="AL MUSTASHAR GROUP"
        style={{ width: 140, height: 140, marginBottom: 16 }}
      />
      <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: 1 }}>
        AL MUSTASHAR GROUP
      </div>
      <div style={{ fontSize: 13, opacity: 0.8, marginTop: 6 }}>
        Real Estate Management
      </div>
    </div>
  );
}
