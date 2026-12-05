import * as Crypto from "expo-crypto";
import { apiRequest } from "./client";

export interface RedemptionResponse {
  transactionReference: string;
  employeeId: string;
  redeemedCoins: number;
  remainingWalletBalance: number;
  remainingCentralPoolBalance: number;
  status: string;
  transactionTime: string;
}

export async function redeemCoins(
  qrToken: string,
  amount: number,
): Promise<RedemptionResponse> {
  return apiRequest<RedemptionResponse>("/api/redemptions", {
    method: "POST",
    body: JSON.stringify({
      qrToken,
      amount,
      requestId: Crypto.randomUUID(),
    }),
  });
}
