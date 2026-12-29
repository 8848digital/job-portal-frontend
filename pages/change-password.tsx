import ChangePassword from "@/components/ChangePassword";
import useRequireLogin from "@/hooks/use-require-login";

const ChangePasswordPage = () => {
  const signedIn = useRequireLogin();
  if (!signedIn) return null;
  return (
    <>
      <ChangePassword />
    </>
  );
};

export default ChangePasswordPage;
