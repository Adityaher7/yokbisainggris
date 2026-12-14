
import { useEffect, useState } from "react";
import { getHealth } from "./lib/api";
import "./App.css";

type ApiStatus = "loading" | "online" | "offline";

function App() {
  const [status, setStatus] = useState<ApiStatus>("loading");
  const [message, setMessage] = useState("Memeriksa koneksi backend...");

  useEffect(() => {
    let active = true;

    getHealth()
      .then((data) => {
        if (!active) return;

        setStatus("online");
        setMessage(`Backend merespons: ${data.status}`);
      })
      .catch(() => {
        if (!active) return;

        setStatus("offline");
        setMessage("Backend tidak dapat dihubungi.");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main>
      <h1>yokbisainggris</h1>
      <h2>Frontend - Backend Integration Test</h2>

      <p>
        Status backend: <strong>{status}</strong>
      </p>

      <p>{message}</p>
    </main>
  );
}

export default App;
