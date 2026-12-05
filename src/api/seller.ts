import { apiRequest } from "./client";

export interface SellerProfile {
  id: number;
  employeeId: string;
  fullName: string;
  email: string;
  role: "SELLER";
  active: boolean;
}

export interface SellerQrResponse {
  qrToken: string;
  qrType: string;
  message: string;
}

export interface SellerDashboard {
  totalPublished: number;
  totalRedeemed: number;
  remainingPoolBalance: number;
  utilizationPercentage: number;
}

export interface SellerRedemption {
  employeeId: string;
  employeeName: string;
  redeemedCoins: number;
  transactionReference: string;
  transactionTime: string;
}

export function getMySellerProfile() {
  return apiRequest<SellerProfile>("/api/seller/me");
}

export function getSellerQr() {
  return apiRequest<SellerQrResponse>("/api/seller/qr");
}

export function getSellerDashboard() {
  return apiRequest<SellerDashboard>("/api/seller/dashboard");
}

export function getSellerTransactions() {
  return apiRequest<SellerRedemption[]>("/api/seller/transactions");
}
