
import axios from "axios";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:4000/api"
).replace(/\/+$/, "");

const portfolioAPI = axios.create({
  baseURL: `${API_URL}/portfolio`,
  headers: {
    "Content-Type": "application/json",
  },
});

// Get authentication token
function getAuthConfig() {
  const token = sessionStorage.getItem("careerCraftToken");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
}

// Generate AI portfolio content
export async function generatePortfolio(cvData) {
  const response = await portfolioAPI.post(
    "/generate",
    { cvData },
    getAuthConfig()
  );

  return response.data;
}
