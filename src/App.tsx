import { BrowserRouter, Route, Routes } from "react-router-dom";
import Workbench from "./ide/Workbench";

/** The wedding card is its own page (wedding/index.html). Send stray SPA routes there. */
const ToWedding = () => {
  window.location.replace(`/wedding/${window.location.search}`);
  return null;
};

// A "wedding." subdomain (e.g. wedding.sumanbanik.com) also lands on the card.
const isWeddingHost = typeof window !== "undefined" && window.location.hostname.startsWith("wedding.");

const App = () => (
  <BrowserRouter>
    <Routes>
      {isWeddingHost ? (
        <Route path="*" element={<ToWedding />} />
      ) : (
        <>
          <Route path="/wedding" element={<ToWedding />} />
          <Route path="*" element={<Workbench />} />
        </>
      )}
    </Routes>
  </BrowserRouter>
);

export default App;
