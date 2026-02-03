import axiosInstance from "../utils/axiosInstance";

/* ------------------ MEDICINE APIs ------------------ */

// View all medicines
export const fetchAllMedicines = () =>
  axiosInstance.get("/manager/medicines");

// Search by name
export const searchMedicineByName = (name) =>
  axiosInstance.get(`/manager/medicine/search?name=${name}`);

// View medicine by ID
export const fetchMedicineById = (id) =>
  axiosInstance.get(`/manager/medicine/${id}`);

// Delete medicine by ID
export const deleteMedicineById = (id) =>
  axiosInstance.delete(`/manager/medicine/${id}`);

// Update medicine by ID (expiryDate must NOT be sent)
export const updateMedicineById = (id, payload) =>
  axiosInstance.put(`/manager/medicine/${id}`, payload);
