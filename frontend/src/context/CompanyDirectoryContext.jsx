import { createContext, useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import { companiesAPI } from "../services/api";

const CompanyDirectoryContext = createContext({ companies: [], loading: false, error: "" });
export const COMPANY_DIRECTORY_QUERY = ["public-companies"];

export function companyProfile(row) {
  return {
    ...row,
    name: row.companyName || row.name,
    desc: row.description || "",
    category: row.category || "",
  };
}

export function CompanyDirectoryProvider({ children }) {
  const query = useQuery({
    queryKey: COMPANY_DIRECTORY_QUERY,
    queryFn: async () => {
      const result = await companiesAPI.getAll({ size: 100 });
      if (result.error) throw new Error(result.error);
      const entries = Array.isArray(result) ? result : result.companies;
      return Array.isArray(entries) ? entries.map(companyProfile) : [];
    },
    staleTime: 60_000,
    retry: 1,
  });

  return <CompanyDirectoryContext.Provider value={{ companies: query.data ?? [], loading: query.isPending, error: query.error?.message ?? "" }}>
    {children}
  </CompanyDirectoryContext.Provider>;
}

export const useCompanyDirectory = () => useContext(CompanyDirectoryContext);
