import Head from "next/head";
import { publicUrl } from "@/services/config/app-config";

interface PageMetaProps {
  title: string;
  description?: string;
  /** Path of the page without any query; gives its canonical address. */
  path?: string;
  /** Keeps the page out of search results. */
  hidden?: boolean;
}

/** What a search engine and a link preview read of a page. */
const PageMeta = ({ title, description, path, hidden }: PageMetaProps) => {
  const address = path && !hidden ? publicUrl(path) : "";
  const image = publicUrl("/8848_Logo.png");
  return (
    <Head>
      <title>{title}</title>
      {hidden && <meta name="robots" content="noindex" />}
      {description && <meta name="description" content={description} />}
      {address && <link rel="canonical" href={address} />}
      {address && <meta property="og:url" content={address} />}
      {!hidden && <meta property="og:type" content="website" />}
      {!hidden && <meta property="og:site_name" content="8848 Digital" />}
      {!hidden && <meta property="og:title" content={title} />}
      {!hidden && description && <meta property="og:description" content={description} />}
      {!hidden && image && <meta property="og:image" content={image} />}
    </Head>
  );
};

export default PageMeta;
