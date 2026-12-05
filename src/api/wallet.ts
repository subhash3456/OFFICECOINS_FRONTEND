import { apiRequest } from "./client";

export interface WalletResponse {
  walletId: number;
  employeeId: string;
  balance: number;
  updatedAt: string;
}

export function getMyWallet() {
  return apiRequest<WalletResponse>("/api/wallet/me");
}
