
import "./App.css";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";


import CreateTicket from "./components/createTicket";
import AllTickets from "./components/updateTicker";
import Navbar from "./components/navbar";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route
          path="/"
          element={<Navigate to="/create-ticket" replace />}
        />

        <Route
          path="/create-ticket"
          element={<CreateTicket />}
        />

        <Route
          path="/tickets"
          element={<AllTickets />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
