import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import { getToken } from "../auth";

export default function PropertyEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = getToken();

  const [type, setType] = useState("");
  const [location, setLocation] = useState("");
  const [area, setArea] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [currentImages, setCurrentImages] = useState([]);
  const [newFiles, setNewFiles] = useState(null);

  const [canEdit, setCanEdit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`/api/properties/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || "فشل تحميل بيانات العقار");
        }

        const data = await res.json();

        if (!data.canEdit) {
          setError("لا تملك صلاحية تعديل هذا العقار.");
          setCanEdit(false);
          return;
        }

        setCanEdit(true);
        setType(data.type || "");
        setLocation(data.location || "");
        setArea(data.area?.toString() || "");
        setPrice(data.price?.toString() || "");
        setDescription(data.description || "");
        setCurrentImages(
          (data.images || []).map((img) => ({
            id: img.id,
            url: img.url
          }))
        );
      } catch (err) {
        setError(err.message || "حدث خطأ أثناء تحميل البيانات");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id, token]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canEdit) {
      setError("لا تملك صلاحية تعديل هذا العقار.");
      return;
    }

    if (!type || !location || !area || !price) {
      setError("يرجى تعبئة جميع الحقول الأساسية.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const res = await fetch(`/api/properties/${id}`, {
        method: "PUT",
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
        throw new Error(err.message || "فشل حفظ التعديلات");
      }

      if (newFiles && newFiles.length > 0) {
        const formData = new FormData();
        Array.from(newFiles).forEach((f) => formData.append("files", f));

        const imgRes = await fetch(`/api/properties/${id}/images`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        });

        if (!imgRes.ok) {
          console.warn("تم حفظ التعديلات لكن فشل رفع الصور الجديدة");
        }
      }

      navigate(`/properties/${id}`);
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء حفظ التعديلات");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteImage = async (imageId) => {
    if (!window.confirm("هل أنت متأكد من حذف هذه الصورة؟")) return;

    try {
      const res = await fetch(`/api/properties/images/${imageId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "فشل حذف الصورة");
      }

      setCurrentImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (err) {
      alert(err.message || "حدث خطأ أثناء حذف الصورة");
    }
  };

  const handleCancel = () => {
    navigate(`/properties/${id}`);
  };

  if (loading) {
    return (
      <div className="page-container">
        <Header />
        <div className="content">جاري تحميل بيانات العقار...</div>
      </div>
    );
  }

  if (error && !canEdit) {
    return (
      <div className="page-container">
        <Header />
        <div className="content">
          <div className="error-box">{error}</div>
          <button className="secondary-btn" onClick={handleCancel}>
            العودة إلى تفاصيل العقار
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <Header />

      <div className="content">
        <div className="form-header">
          <h1>تعديل العقار</h1>
        </div>

        {error && <div className="error-box">{error}</div>}

        <form className="property-form" onSubmit={handleSave}>
          <div className="form-row">
            <div className="form-item">
              <label>نوع العقار</label>
              <input
                type="text"
                value={type}
                onChange={(e) => setType(e.target.value)}
              />
            </div>

            <div className="form-item">
              <label>موقع العقار</label>
              <input
                type="text"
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
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-column">
            <label>الصور الحالية</label>
            {currentImages.length === 0 ? (
              <p>لا توجد صور حالية لهذا العقار.</p>
            ) : (
              <div className="images-grid">
                {currentImages.map((img) => (
                  <div key={img.id} className="image-thumb editable-thumb">
                    <img src={img.url} alt="صورة العقار" />
                    <button
                      type="button"
                      className="image-delete-btn"
                      onClick={() => handleDeleteImage(img.id)}
                    >
                      حذف
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-column">
            <label>إضافة صور جديدة</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setNewFiles(e.target.files)}
            />
            <small>يمكنك ترك هذا الحقل فارغًا إن لم ترغب بإضافة صور جديدة.</small>
          </div>

          <div className="form-actions" style={{ gap: "8px" }}>
            <button type="submit" className="primary-btn" disabled={saving}>
              {saving ? "جاري الحفظ..." : "حفظ التعديلات"}
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={handleCancel}
              disabled={saving}
            >
              إلغاء والعودة
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
