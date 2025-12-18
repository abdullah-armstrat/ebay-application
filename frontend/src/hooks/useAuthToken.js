import { useEffect, useState } from "react";

const KEY = "api_token";

export function getInitialToken() {
  return localStorage.getItem(KEY) || import.meta.env.VITE_API_TOKEN || "dev-token-change-me";
}

export default function useAuthToken() {
  const [token, setToken] = useState(getInitialToken());

  useEffect(() => {
    localStorage.setItem(KEY, token);
  }, [token]);

  return { token, setToken };
}
