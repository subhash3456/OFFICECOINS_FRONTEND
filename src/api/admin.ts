import { apiRequest } from "./client";
import { EmployeeProfile } from "./employee";

export type EmployeeRole = "EMPLOYEE" | "SELLER";
export type EmploymentType = "PERMANENT" | "CONTRACT";

export interface CreateEmployeeRequest {
  employeeId: string;
  fullName: string;
  email: string;
  password: string;
  role: EmployeeRole;
  employmentType: EmploymentType;
}

export async function getAdminProfile() {
  return apiRequest<EmployeeProfile>("/api/employees/me");
}

export async function getAdminEmployees() {
  return apiRequest<EmployeeProfile[]>("/api/employees");
}

export async function getEligibleEmployees() {
  const employees = await getAdminEmployees();

  return employees.filter(
    (employee) => employee.role === "EMPLOYEE" && employee.active,
  );
}

export interface UpdateEmployeeRequest {
  fullName: string;
  email: string;
  employmentType: EmploymentType;
}

export async function createEmployee(employee: CreateEmployeeRequest) {
  return apiRequest<EmployeeProfile>("/api/employees", {
    method: "POST",
    body: JSON.stringify(employee),
  });
}

export async function updateEmployee(
  employeeId: string,
  employee: UpdateEmployeeRequest,
) {
  return apiRequest<EmployeeProfile>(
    `/api/employees/${encodeURIComponent(employeeId)}`,
    {
      method: "PUT",
      body: JSON.stringify(employee),
    },
  );
}

export async function updateEmployeeStatus(
  employeeId: string,
  active: boolean,
) {
  return apiRequest<EmployeeProfile>(
    `/api/employees/${encodeURIComponent(employeeId)}/status?active=${active}`,
    {
      method: "PATCH",
    },
  );
}
