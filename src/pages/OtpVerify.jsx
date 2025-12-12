import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { saveToken } from "../auth";

export default function OtpVerify() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { state } = useLocation();
  const phone = state?.phone || "";

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");

    if (code.length !== 6) {
      setError("رمز التحقق يجب أن يكون 6 أرقام");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code })
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "فشل التحقق من الرمز");
      }

      const data = await res.json();
      saveToken(data.token);

      navigate("/");
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء التحقق");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <h1>رمز التحقق</h1>
      <p className="subtitle">
        تم إرسال رمز إلى رقم الهاتف <strong>{phone}</strong>
      </p>

      {error && <div className="error-box">{error}</div>}

      <form onSubmit={handleVerify}>
        <label>أدخل رمز التحقق</label>
        <input
          type="text"
          maxLength="6"
          placeholder="••••••"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />

        <button type="submit" className="primary-btn" disabled={loading}>
          {loading ? "جاري التحقق..." : "تأكيد الدخول"}
        </button>
      </form>

      <button
        className="link-btn"
        type="button"
        onClick={() => navigate("/login")}
      >
        لم يصلك الرمز؟ إعادة إدخال الرقم
      </button>
    </div>
  );
}
