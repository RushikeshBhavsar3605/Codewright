"use client";

import { useRouter, useSearchParams } from "next/navigation";

const LoginPage = () => {
  const params = useSearchParams();
  const router = useRouter();
  const error = params.get("error");
  const next = params.get("next") || "/dashboard";
  // const {data:user,isLoading}=useCurrentUser();

  const user = null;
  const isLoading = false;

  if (isLoading || !user) {
    return <div>Loading</div>;
  }
  return <div>LoginPage</div>;
};

export default LoginPage;
