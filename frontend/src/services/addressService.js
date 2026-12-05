import { customerApi } from "./api";

export const addressService = {
  getAll: async () => {
    const res = await customerApi.get("/customer-addresses");
    return res.data;
  },
  getByCustomerId: async (customerId) => {
    const res = await customerApi.get(`/customer-addresses/customer/${customerId}`);
    return res.data;
  },
  create: async (customerId, data) => {
    const res = await customerApi.post(`/customer-addresses/customer/${customerId}`, data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await customerApi.put(`/customer-addresses/${id}`, data);
    return res.data;
  },
  remove: async (id) => {
    await customerApi.delete(`/customer-addresses/${id}`);
  },
};
