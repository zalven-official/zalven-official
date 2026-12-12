import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";
import { ModeProvider } from "./lib/mode";

/**
 * A deploy replaces every hashed file, so a cached page can ask for one that is gone and stay blank.
 * Reload once to get the new page.
 */
function load<T>(chunk: () => Promise<T>): () => Promise<T> {
  return () =>
    chunk().then(
      (module) => {
        sessionStorage.removeItem("reloaded");
        return module;
      },
      (error: unknown) => {
        if (sessionStorage.getItem("reloaded")) throw error;
        sessionStorage.setItem("reloaded", "1");
        location.reload();
        return new Promise<T>(() => {});
      },
    );
}

const App = lazy(load(() => import("./App").then((m) => ({ default: m.App }))));
const VaultPage = lazy(
  load(() => import("@/components/vault-page").then((m) => ({ default: m.VaultPage }))),
);

// the hidden page lives at #/vault and is not linked from anywhere
const isVault = location.hash === "#/vault";
// a CSP meta tag cannot forbid framing, so refuse to show the password form inside a frame
const framed = window.self !== window.top;
// switching between the site and the vault re-renders from scratch
let wasVault = isVault;
window.addEventListener("hashchange", () => {
  if ((location.hash === "#/vault") !== wasVault) location.reload();
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Suspense fallback={null}>
      {isVault ? (
        framed ? null : (
          <VaultPage />
        )
      ) : (
        <ModeProvider>
          <App />
        </ModeProvider>
      )}
    </Suspense>
  </StrictMode>,
);
