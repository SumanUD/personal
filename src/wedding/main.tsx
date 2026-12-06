import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Wedding from "./Wedding";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Wedding />
  </StrictMode>
);
