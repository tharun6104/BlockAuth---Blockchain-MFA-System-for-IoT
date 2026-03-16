import axios from "axios";

const BASE = "http://localhost:3001";

const api = axios.create({
  baseURL: BASE,
  headers: { "x-api-key": "blockauth-api-key-2024" },
});

export const getStats      = ()               => api.get("/api/dashboard/stats");
export const getLogs       = (page, pageSize) => api.get(`/api/dashboard/logs?page=${page}&pageSize=${pageSize}`);
export const getUserInfo   = (address)        => api.get(`/api/dashboard/user/${address}`);
export const registerUser  = (data)           => api.post("/api/auth/register", data);
export const requestOTP    = (userAddress)    => api.post("/api/auth/request-otp", { userAddress });
export const verifyAuth    = (data)           => api.post("/api/auth/verify", data);
export const unlockAccount = (userAddress)    => api.post("/api/auth/unlock", { userAddress });

export const WS_URL = "ws://localhost:3001/ws";