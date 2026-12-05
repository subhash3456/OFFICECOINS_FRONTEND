import { apiRequest } from "./client";

export interface Transaction {
  transactionId: number;
  transactionType: string;
  amount: number;
  referenceCode: string;
  description: string;
  createdAt: string;
}

export function getMyTransactions() {
  return apiRequest<Transaction[]>("/api/transactions/me");
}
