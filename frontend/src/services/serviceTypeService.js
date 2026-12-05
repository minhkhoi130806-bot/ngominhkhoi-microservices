import { deliveryApi } from "./api";

export const serviceTypeService = {
  getAll: async () => {
    const res = await deliveryApi.get("/service-types");
    return res.data;
  },
  getById: async (id) => {
    const res = await deliveryApi.get(`/service-types/${id}`);
    return res.data;
  },
  create: async (data) => {
    const res = await deliveryApi.post("/service-types", data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await deliveryApi.put(`/service-types/${id}`, data);
    return res.data;
  },
  remove: async (id) => {
    await deliveryApi.delete(`/service-types/${id}`);
  },
};
