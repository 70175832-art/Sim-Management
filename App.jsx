import { useEffect, useState } from "react";
import { Routes, Route, NavLink, Navigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Packages from "./pages/Packages.jsx";
import Sims from "./pages/Sims.jsx";

export default function App() {
  const [user, setUser] = useState(undefined);
  useEffect(() => onAuthStateChanged(auth, setUser), []);

  if (user === undefined) return <p className="p-4">Loading...</p>;
  if (!user) return <Login />;

  return (
    <>
      <nav className="topbar navbar navbar-expand px-3 flex-wrap">
        <span className="navbar-brand text-white fw-bold">SIM Manager</span>
        <div className="navbar-nav me-auto">
          <NavLink className="nav-link" to="/">Dashboard</NavLink>
          <NavLink className="nav-link" to="/sims">SIMs</NavLink>
          <NavLink className="nav-link" to="/packages">Packages</NavLink>
        </div>
        <button className="btn btn-sm btn-outline-light" onClick={() => signOut(auth)}>Logout</button>
      </nav>
      <main className="container py-4">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/sims" element={<Sims />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}
