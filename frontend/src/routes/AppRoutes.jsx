import { BrowserRouter, Route, Routes } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import ClientLayout from "../layouts/ClientLayout";
import DashboardPage from "../pages/admin/DashboardPage";
import CreateDeliveryPage from "../pages/client/CreateDeliveryPage";
import DeliverySuccessPage from "../pages/client/DeliverySuccessPage";
import HomePage from "../pages/client/HomePage";
import TrackDeliveryPage from "../pages/client/TrackDeliveryPage";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<ClientLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/create-delivery" element={<CreateDeliveryPage />} />
          <Route path="/delivery-success" element={<DeliverySuccessPage />} />
          <Route path="/tracking" element={<TrackDeliveryPage />} />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="*" element={<DashboardPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
