import { apiRequest } from "./client";

export interface MonthlyAllocationResponse {
  id: number;
  allocationMonth: string;
  coinsPerEmployee: number;
  employeeCount: number;
  totalCoins: number;
  createdBy: string;
  createdAt: string;
}

export async function allocateMonthlyCoins(
  coinsPerEmployee: number,
): Promise<MonthlyAllocationResponse> {
  return apiRequest<MonthlyAllocationResponse>("/api/allocations/monthly", {
    method: "POST",
    body: JSON.stringify({ coinsPerEmployee }),
  });
}
