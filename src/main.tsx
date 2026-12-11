import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";
import { ModeProvider } from "./lib/mode";

const App = lazy(() => import("./App").then((m) => ({ default: m.App })));
const VaultPage = lazy(() =>
  import("@/components/vault-page").then((m) => ({ default: m.VaultPage })),
);

// the hidden page lives at #/vault and is not linked from anywhere
const isVault = location.hash === "#/vault";
// switching between the site and the vault re-renders from scratch
let wasVault = isVault;
window.addEventListener("hashchange", () => {
  if ((location.hash === "#/vault") !== wasVault) location.reload();
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Suspense fallback={null}>
      {isVault ? (
        <VaultPage />
      ) : (
        <ModeProvider>
          <App />
        </ModeProvider>
      )}
    </Suspense>
  </StrictMode>,
);
