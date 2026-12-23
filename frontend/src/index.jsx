import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { fetchCurriculumTopics } from "./services/api";

function emitSwStatus(status) {
  if (typeof window !== "undefined") {
    window.__AI_TUTOR_SW_STATUS__ = status;
    window.dispatchEvent(new CustomEvent("ai-tutor-sw-status", { detail: status }));
  }
}

if (typeof window !== "undefined" && "serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js", {
        scope: "/"
      });
      if (registration.active) {
        emitSwStatus("ready");
      } else {
        emitSwStatus("installing");
      }
      await navigator.serviceWorker.ready;
      emitSwStatus("ready");

      // Load the catalogue only. Generate lessons on demand.
      fetchCurriculumTopics()
        .catch(() => {});
    } catch (_) {
      emitSwStatus("unavailable");
    }
  });
} else {
  emitSwStatus("unsupported");
}

const container = document.getElementById("root");
const root = createRoot(container);
root.render(<App />);
