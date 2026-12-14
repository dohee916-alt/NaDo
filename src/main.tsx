import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// @ts-expect-error Vite query keeps the browser from reusing a stale transformed App module.
import App from "./App?tower-flow-v56-20260716";
import "./styles.css?tower-flow-v56-20260716";

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
