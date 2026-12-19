import { deliveryApi } from "./api";

export const deliveryService = {
  getAll: async (status) => {
    const res = await deliveryApi.get("/deliveries", {
      params: status ? { status } : {},
    });
    return res.data;
  },
  getById: async (id) => {
    const res = await deliveryApi.get(`/deliveries/${id}`);
    return res.data;
  },
  getByTrackingNumber: async (trackingNumber) => {
    const res = await deliveryApi.get(`/deliveries/tracking/${encodeURIComponent(trackingNumber)}`);
    return res.data;
  },
  getByCustomerId: async (customerId) => {
    const res = await deliveryApi.get(`/deliveries/customer/${customerId}`);
    return res.data;
  },
  create: async (data) => {
    const res = await deliveryApi.post("/deliveries", data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await deliveryApi.put(`/deliveries/${id}`, data);
    return res.data;
  },
  updateStatus: async (id, status) => {
    const res = await deliveryApi.patch(`/deliveries/${id}/status`, { status });
    return res.data;
  },
  assignDriver: async (id, driverId) => {
    const res = await deliveryApi.patch(`/deliveries/${id}/assign-driver`, { driverId: Number(driverId) });
    return res.data;
  },
  remove: async (id) => {
    await deliveryApi.delete(`/deliveries/${id}`);
  },
};
