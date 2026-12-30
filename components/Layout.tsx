import { useRouter } from "next/router";
import { useEffect } from "react";
import { rememberVisitSource } from "@/hooks/visit-source";

import Footer from "./Footer/Footer";
import Navbar from "./Navbar/Navbar";

import { Inter } from "next/font/google";
const interFont = Inter({
  subsets: ["latin"],
});

const Layout = ({ children }: any) => {
  const router = useRouter();
  // const toShowHeader = router.pathname === '/' ? false : true;
  // remove below line SG Demo
  // utm_source / utm_medium / utm_campaign of whichever page the visitor lands on.
  useEffect(() => {
    if (router.isReady) rememberVisitSource(router.query);
  }, [router.isReady, router.query]);
  const toShowHeader =
    router.pathname === "/" || router.pathname === "/hire" ? false : true;
  return (
    <>
      {/* On the whole document: windows such as the apply form are drawn outside the div below. */}
      <style jsx global>{`
        :root {
          --font-inter: ${interFont.style.fontFamily};
        }
      `}</style>
      <div className="main">
        {/* <Navbar/> */}
        {/* remove below line SG Demo */}
        {toShowHeader ? <Navbar /> : null}
        {children}
        <Footer />
      </div>
    </>
  );
};
export default Layout;
