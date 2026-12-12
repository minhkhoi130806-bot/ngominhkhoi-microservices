import { customerApi } from "./api";

export const customerService = {
  getAll: async () => {
    const res = await customerApi.get("/customers");
    return res.data;
  },
  getById: async (id) => {
    const res = await customerApi.get(`/customers/${id}`);
    return res.data;
  },
  create: async (data) => {
    const res = await customerApi.post("/customers", data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await customerApi.put(`/customers/${id}`, data);
    return res.data;
  },
  remove: async (id) => {
    await customerApi.delete(`/customers/${id}`);
  },
  getDeliveryLogs: async (id) => {
    const res = await customerApi.get(`/customers/${id}/delivery-logs`);
    return res.data;
  },
};
