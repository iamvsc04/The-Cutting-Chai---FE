// src/api/menu.api.js
import axiosInstance from "./api";

// ✅ Get all menu categories
export const getMenuCategories = async () => {
  const res = await axiosInstance.get("/menu/categories");
  return res.data;
};

// ✅ Get all products under a category
export const getProductsByCategory = async (categoryId) => {
  const res = await axiosInstance.get(`/menu/category/${categoryId}`);
  return res.data;
};

// ✅ Get all menu items (optional, used for listing/search)
export const getAllProducts = async () => {
  const res = await axiosInstance.get("/menu");
  return res.data;
};
