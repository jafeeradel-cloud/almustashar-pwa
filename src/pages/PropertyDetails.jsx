import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import { getToken } from "../auth";

export default function PropertyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = getToken();

  const [prop, setProp] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`/api/properties/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || "فشل تحميل تفاصيل العقار");
        }

        const data = await res.json();
        setProp(data);
      } catch (err) {
        setError(err.message || "حدث خطأ أثناء تحميل البيانات");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id, token]);

  const handleBack = () => {
    navigate("/");
  };

  const handleEdit = () => {
    if (!prop?.canEdit) {
      alert("لا تملك صلاحية تعديل هذا العقار");
      return;
    }
    navigate(`/properties/${prop.id}/edit`);
  };

  if (loading) {
    return (
      <div className="page-container">
        <Header />
        <div className="content">جاري تحميل تفاصيل العقار...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <Header />
        <div className="content">
          <div className="error-box">{error}</div>
          <button className="secondary-btn" onClick={handleBack}>
            العودة إلى قائمة العقارات
          </button>
        </div>
      </div>
    );
  }

  if (!prop) return null;

  return (
    <div className="page-container">
      <Header />

      <div className="content">
        <div className="details-header">
          <div>
            <h1>تفاصيل العقار رقم {prop.propertyNumber}</h1>
            <p className="subtitle">
              {prop.type} – {prop.location}
            </p>
          </div>

          <div className="details-actions">
            <button className="secondary-btn" onClick={handleBack}>
              العودة للقائمة
            </button>
            {prop.canEdit && (
              <button className="primary-btn" onClick={handleEdit}>
                تعديل العقار
              </button>
            )}
          </div>
        </div>

        <div className="details-card">
          <div className="details-grid">
            <div className="details-item">
              <span className="details-label">نوع العقار</span>
              <span>{prop.type}</span>
            </div>

            <div className="details-item">
              <span className="details-label">موقع العقار</span>
              <span>{prop.location}</span>
            </div>

            <div className="details-item">
              <span className="details-label">مساحة العقار (م²)</span>
              <span>{prop.area}</span>
            </div>

            <div className="details-item">
              <span className="details-label">سعر العقار</span>
              <span>{prop.price}</span>
            </div>

            {prop.ownerName && (
              <div className="details-item">
                <span className="details-label">اسم مالك العقار</span>
                <span>{prop.ownerName}</span>
              </div>
            )}

            {prop.ownerPhone && (
              <div className="details-item">
                <span className="details-label">رقم الهاتف</span>
                <span>{prop.ownerPhone}</span>
              </div>
            )}
          </div>

          <div className="details-section">
            <h2>وصف العقار</h2>
            <p>{prop.description || "لا يوجد وصف للعقار."}</p>
          </div>

          <div className="details-section">
            <h2>صور العقار</h2>
            {prop.images && prop.images.length > 0 ? (
              <div className="images-grid">
                {prop.images.map((img, idx) => (
                  <div key={img.id ?? idx} className="image-thumb">
                    <img src={img.url || img} alt={`صورة ${idx + 1}`} />
                  </div>
                ))}
              </div>
            ) : (
              <p>لا توجد صور لهذا العقار.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
