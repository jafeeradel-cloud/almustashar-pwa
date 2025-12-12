import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import { getToken } from "../auth";

export default function PropertiesList() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [type, setType] = useState("");
  const [location, setLocation] = useState("");
  const [minArea, setMinArea] = useState("");
  const [maxArea, setMaxArea] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const navigate = useNavigate();
  const token = getToken();

  const fetchProperties = async (withFilters = false) => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (withFilters) {
        if (type) params.append("type", type);
        if (location) params.append("location", location);
        if (minArea) params.append("minArea", minArea);
        if (maxArea) params.append("maxArea", maxArea);
        if (minPrice) params.append("minPrice", minPrice);
        if (maxPrice) params.append("maxPrice", maxPrice);
      }

      const query = params.toString();
      const url = query ? `/api/properties?${query}` : "/api/properties";

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!res.ok) {
        throw new Error("فشل تحميل قائمة العقارات");
      }

      const data = await res.json();
      setProperties(data);
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء تحميل البيانات");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties(false);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProperties(true);
  };

  const handleResetFilters = () => {
    setType("");
    setLocation("");
    setMinArea("");
    setMaxArea("");
    setMinPrice("");
    setMaxPrice("");
    fetchProperties(false);
  };

  const handleAddProperty = () => {
    navigate("/properties/add");
  };

  const handleView = (id) => {
    navigate(`/properties/${id}`);
  };

  const handleEdit = (property) => {
    if (!property.canEdit) {
      alert("لا تملك صلاحية تعديل هذا العقار");
      return;
    }
    navigate(`/properties/${property.id}/edit`);
  };

  return (
    <div className="page-container">
      <Header />

      <div className="content">
        <div className="list-header">
          <h1>قائمة العقارات</h1>
          <button className="primary-btn" onClick={handleAddProperty}>
            + إضافة عقار جديد
          </button>
        </div>

        <form className="filters-bar" onSubmit={handleSearch}>
          <div className="filter-row">
            <div className="filter-item">
              <label>نوع العقار</label>
              <input
                type="text"
                placeholder="مثال: شقة، أرض..."
                value={type}
                onChange={(e) => setType(e.target.value)}
              />
            </div>

            <div className="filter-item">
              <label>موقع العقار</label>
              <input
                type="text"
                placeholder="مثال: المنصور"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="filter-item small">
              <label>مساحة من (م²)</label>
              <input
                type="number"
                value={minArea}
                onChange={(e) => setMinArea(e.target.value)}
              />
            </div>

            <div className="filter-item small">
              <label>مساحة إلى (م²)</label>
              <input
                type="number"
                value={maxArea}
                onChange={(e) => setMaxArea(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-row">
            <div className="filter-item small">
              <label>السعر من</label>
              <input
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>

            <div className="filter-item small">
              <label>السعر إلى</label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>

            <div className="filter-actions">
              <button type="submit" className="primary-btn">
                بحث
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={handleResetFilters}
              >
                عرض جميع العقارات
              </button>
            </div>
          </div>
        </form>

        {error && <div className="error-box">{error}</div>}

        {loading ? (
          <div>جاري تحميل العقارات...</div>
        ) : properties.length === 0 ? (
          <div>لا توجد عقارات مطابقة.</div>
        ) : (
          <div className="table-wrapper">
            <table className="properties-table">
              <thead>
                <tr>
                  <th>رقم العقار</th>
                  <th>نوع العقار</th>
                  <th>موقع العقار</th>
                  <th>مساحة العقار (م²)</th>
                  <th>سعر العقار</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {properties.map((p) => (
                  <tr key={p.id}>
                    <td>{p.propertyNumber}</td>
                    <td>{p.type}</td>
                    <td>{p.location}</td>
                    <td>{p.area}</td>
                    <td>{p.price}</td>
                    <td>
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => handleView(p.id)}
                      >
                        عرض
                      </button>
                      {p.canEdit && (
                        <button
                          type="button"
                          className="link-btn"
                          onClick={() => handleEdit(p)}
                        >
                          تعديل
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
