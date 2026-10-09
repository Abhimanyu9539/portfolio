import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./index.css";
import App from "./App";
import { shouldBoot } from "./hud/bootScript";
import { worldStore } from "./state/worldStore";

// Decided before the first render, so nothing animates underneath the boot and
// is already finished when it lifts.
if (shouldBoot()) {
  document.documentElement.dataset.booting = "";
  worldStore.set({ boot: "running" });
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
