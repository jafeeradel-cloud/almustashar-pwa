import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import { getToken } from "../auth";

export default function PropertyAdd() {
  const [type, setType] = useState("");
  const [location, setLocation] = useState("");
  const [area, setArea] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const token = getToken();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!type || !location || !area || !price) {
      setError("يرجى تعبئة جميع الحقول الأساسية.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/properties", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          type,
          location,
          area: Number(area),
          price: Number(price),
          description
        })
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "فشل حفظ العقار");
      }

      const data = await res.json();
      const propertyId = data.id || data.Id;

      if (files && files.length > 0) {
        const formData = new FormData();
        Array.from(files).forEach((f) => formData.append("files", f));

        const imgRes = await fetch(`/api/properties/${propertyId}/images`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        });

        if (!imgRes.ok) {
          console.warn("تم حفظ العقار لكن فشل رفع الصور");
        }
      }

      navigate(`/properties/${propertyId}`);
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء الحفظ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <Header />

      <div className="content">
        <div className="form-header">
          <h1>إضافة عقار جديد</h1>
        </div>

        {error && <div className="error-box">{error}</div>}

        <form className="property-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-item">
              <label>نوع العقار</label>
              <input
                type="text"
                placeholder="مثال: شقة، أرض، بيت..."
                value={type}
                onChange={(e) => setType(e.target.value)}
              />
            </div>

            <div className="form-item">
              <label>موقع العقار</label>
              <input
                type="text"
                placeholder="مثال: المنصور، الكرادة..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-item">
              <label>مساحة العقار (م²)</label>
              <input
                type="number"
                min="0"
                value={area}
                onChange={(e) => setArea(e.target.value)}
              />
            </div>

            <div className="form-item">
              <label>سعر العقار</label>
              <input
                type="number"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="form-column">
            <label>وصف العقار</label>
            <textarea
              rows="4"
              placeholder="اكتب وصفًا مختصرًا للعقار..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-column">
            <label>صور العقار</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setFiles(e.target.files)}
            />
            <small>يمكنك اختيار أكثر من صورة، وستظهر ضمن تفاصيل العقار.</small>
          </div>

          <div className="form-actions">
            <button type="submit" className="primary-btn" disabled={loading}>
              {loading ? "جاري الحفظ..." : "حفظ العقار"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
