import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!phone || phone.length < 9) {
      setError("يرجى إدخال رقم هاتف صحيح");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone })
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "فشل إرسال رمز التحقق");
      }

      navigate("/otp", { state: { phone } });
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء إرسال الرمز");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <h1>تسجيل الدخول</h1>
      <p className="subtitle">أدخل رقم هاتفك لإرسال رمز التحقق</p>

      {error && <div className="error-box">{error}</div>}

      <form onSubmit={handleSubmit}>
        <label>رقم الهاتف</label>
        <input
          type="tel"
          placeholder="07xxxxxxxx"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <button type="submit" className="primary-btn" disabled={loading}>
          {loading ? "جاري الإرسال..." : "إرسال رمز التحقق"}
        </button>
      </form>
    </div>
  );
}
