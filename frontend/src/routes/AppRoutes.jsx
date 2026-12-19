import { BrowserRouter, Route, Routes } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import ClientLayout from "../layouts/ClientLayout";
import AdminCustomersPage from "../pages/admin/AdminCustomersPage";
import AdminDeliveriesPage from "../pages/admin/AdminDeliveriesPage";
import AdminDriversPage from "../pages/admin/AdminDriversPage";
import AdminServiceTypesPage from "../pages/admin/AdminServiceTypesPage";
import DashboardPage from "../pages/admin/DashboardPage";
import AddressBookPage from "../pages/client/AddressBookPage";
import CreateDeliveryPage from "../pages/client/CreateDeliveryPage";
import DeliverySuccessPage from "../pages/client/DeliverySuccessPage";
import HomePage from "../pages/client/HomePage";
import TrackDeliveryPage from "../pages/client/TrackDeliveryPage";
import LoginPage from "../pages/LoginPage";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<ClientLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/create-delivery" element={<CreateDeliveryPage />} />
          <Route path="/delivery-success" element={<DeliverySuccessPage />} />
          <Route path="/tracking" element={<TrackDeliveryPage />} />
          <Route path="/addresses" element={<AddressBookPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="customers" element={<AdminCustomersPage />} />
          <Route path="drivers" element={<AdminDriversPage />} />
          <Route path="service-types" element={<AdminServiceTypesPage />} />
          <Route path="deliveries" element={<AdminDeliveriesPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
