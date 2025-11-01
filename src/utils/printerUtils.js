// src/utils/printerUtils.js
import axiosInstance from "../api/api";

export const reprintOrder = async (orderId) => {
  // backend route: POST /api/printer/reprint/:id
  try {
    const { data } = await axiosInstance.post(`/printer/reprint/${orderId}`);
    return data;
  } catch (err) {
    console.error("Reprint failed", err);
    throw err;
  }
};
