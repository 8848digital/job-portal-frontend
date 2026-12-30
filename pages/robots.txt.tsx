import type { GetServerSideProps } from "next";
import { publicUrl } from "@/services/config/app-config";

// /robots.txt. The sign-in and profile pages are not listed: they carry
// `noindex`, which a search engine only reads when it may open them.
export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const sitemap = publicUrl("/sitemap.xml");
  const lines = ["User-agent: *", "Allow: /", "Disallow: /api/", ...(sitemap ? ["", `Sitemap: ${sitemap}`] : [])];
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600");
  res.end(`${lines.join("\n")}\n`);
  return { props: {} };
};

const Robots = () => null;

export default Robots;
