import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { buildLoginUrl } from "@/components/lib/redirect";

const AdminAuthGuard = ({ children }) => {
  const router = useRouter();
  const { pathname, isReady } = router;
  const isAdminRoute =
    isReady &&
    pathname.startsWith("/admin_dashboard") &&
    pathname !== "/admin_dashboard/login";

  const [allowed, setAllowed] = useState(true);

  useEffect(() => {
    if (!isAdminRoute) {
      setAllowed(true);
      return;
    }
    if (!localStorage.getItem("token")) {
      setAllowed(false);
      router.replace(buildLoginUrl(pathname));
    } else {
      setAllowed(true);
    }
  }, [isAdminRoute, pathname, router]);

  if (isAdminRoute && !allowed) return null;
  return children;
};

export default AdminAuthGuard;
