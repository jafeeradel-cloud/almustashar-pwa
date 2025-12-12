import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import OtpVerify from "./pages/OtpVerify.jsx";
import PropertiesList from "./pages/PropertiesList.jsx";
import PropertyAdd from "./pages/PropertyAdd.jsx";
import PropertyEdit from "./pages/PropertyEdit.jsx";
import PropertyDetails from "./pages/PropertyDetails.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/otp" element={<OtpVerify />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <PropertiesList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/properties/add"
          element={
            <ProtectedRoute>
              <PropertyAdd />
            </ProtectedRoute>
          }
        />
        <Route
          path="/properties/:id/edit"
          element={
            <ProtectedRoute>
              <PropertyEdit />
            </ProtectedRoute>
          }
        />
        <Route
          path="/properties/:id"
          element={
            <ProtectedRoute>
              <PropertyDetails />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
