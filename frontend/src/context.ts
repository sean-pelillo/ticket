import { createContext, useContext } from "react";
import type { useWorkspace } from "./useWorkspace";
export const Workspace = createContext<ReturnType<typeof useWorkspace> | null>(
  null,
);
export function useApp() {
  const value = useContext(Workspace);
  if (!value) throw new Error("Missing workspace provider");
  return value;
}
