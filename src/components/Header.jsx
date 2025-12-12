import React from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../auth";

export default function Header() {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="app-header">
      <div className="app-title">مجموعة المستشار العقارية</div>
      <button className="logout-btn" onClick={handleLogout}>
        تسجيل الخروج
      </button>
    </header>
  );
}
