import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AppDraftProvider } from "./context/AppDraftContext";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AppDraftProvider>
        <App />
      </AppDraftProvider>
    </BrowserRouter>
  </StrictMode>
);
