import { apiRequest } from "./client";

export interface EmployeeProfile {
  id: number;
  employeeId: string;
  fullName: string;
  email: string;
  role: "ADMIN" | "EMPLOYEE" | "SELLER";
  employmentType: "PERMANENT" | "CONTRACT";
  active: boolean;
  createdAt: string;
}

export function getMyProfile() {
  return apiRequest<EmployeeProfile>("/api/employees/me");
}
