import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { get_access_token } from "@/store/slices/auth_slice/login_slice";

// For pages that need a signed-in visitor: sends anyone else to the login page,
// which goes on to the profile when the visitor asked for it.
// Returns true once the page may be shown. The check is made once, after the
// saved sign-in has been read back from the browser, so a reload does not send
// a signed-in visitor away, and signing out on the page keeps its own navigation.
const useRequireLogin = () => {
  const router = useRouter();
  const token = useSelector(get_access_token)?.token;
  const rehydrated = useSelector(
    (state: any) => state?._persist?.rehydrated === true
  );
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    if (!rehydrated || signedIn !== null) return;
    setSignedIn(Boolean(token));
    if (!token) {
      router.replace(router.pathname === "/profile" ? "/login?next=profile" : "/login");
    }
  }, [rehydrated]);

  return signedIn === true;
};

export default useRequireLogin;
