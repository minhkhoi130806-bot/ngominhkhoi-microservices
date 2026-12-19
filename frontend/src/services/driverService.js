import { driverApi } from "./api";

export const driverService = {
  getAll: async () => {
    const res = await driverApi.get("/drivers");
    return res.data;
  },
  getById: async (id) => {
    const res = await driverApi.get(`/drivers/${id}`);
    return res.data;
  },
  getNotifications: async (id) => {
    const res = await driverApi.get(`/drivers/${id}/notifications`);
    return res.data;
  },
  create: async (data) => {
    const res = await driverApi.post("/drivers", data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await driverApi.put(`/drivers/${id}`, data);
    return res.data;
  },
  remove: async (id) => {
    await driverApi.delete(`/drivers/${id}`);
  },
};
