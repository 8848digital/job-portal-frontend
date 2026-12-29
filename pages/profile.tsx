'use client'
import ProfileMaster from "@/components/profile/ProfileMaster";
import ProfileMasterNew from "@/components/profile/ProfileMasterNew";
import useRequireLogin from "@/hooks/use-require-login";

const Profile = () => {
  const signedIn = useRequireLogin();
  if (!signedIn) return null;
  // return <ProfileMaster />;
 return <ProfileMasterNew />
};

export default Profile;
