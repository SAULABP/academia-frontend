import apiClient from "@/lib/apiClient";
import type { Dashboard } from "@/types/dashboard";

export const dashboardService = {
  obtener: async (): Promise<Dashboard> => {
    const response = await apiClient.get<Dashboard>("/dashboard");
    return response.data;
  },
};