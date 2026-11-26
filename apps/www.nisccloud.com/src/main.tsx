import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { captureAttribution } from "./lib/attribution.ts";
import { rememberInitialMarkup } from "./lib/initial-markup.ts";

captureAttribution();

const root = document.getElementById("root")!;
rememberInitialMarkup(root.innerHTML);
createRoot(root).render(<App />);
