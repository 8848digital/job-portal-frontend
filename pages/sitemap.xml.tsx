import type { GetServerSideProps } from "next";
import { allowCaching, openJobs } from "@/server/portal-jobs";
import { jobPath, publicUrl } from "@/services/config/app-config";

const MOST_JOBS = 40000;
const DATE = /^\d{4}-\d{2}-\d{2}/;

const escapeXml = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const entry = (path: string, changed?: string | null): string => {
  const day = DATE.exec(changed || "")?.[0];
  return `<url><loc>${escapeXml(publicUrl(path))}</loc>${day ? `<lastmod>${day}</lastmod>` : ""}</url>`;
};

// /sitemap.xml: the home page, /jobs and every open job.
export const getServerSideProps: GetServerSideProps = async ({ req, res }) => {
  // The entries must be full addresses, and the address of a request is not trusted.
  if (!publicUrl("/")) return { notFound: true };
  const jobs = await openJobs(req);
  if (!jobs) {
    // A list without the jobs would tell search engines that they are gone.
    res.statusCode = 503;
    res.setHeader("Retry-After", "300");
    res.setHeader("Cache-Control", "no-store");
    res.end();
    return { props: {} };
  }
  const entries = [
    entry("/"),
    entry("/jobs"),
    ...jobs.slice(0, MOST_JOBS).map((job) => entry(jobPath(String(job.name)), job.modified)),
  ];
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  allowCaching(res);
  res.end(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`
  );
  return { props: {} };
};

const Sitemap = () => null;

export default Sitemap;
