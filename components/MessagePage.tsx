import Head from "next/head";
import Link from "next/link";
import React from "react";

interface MessagePageProps {
  title: string;
  children: React.ReactNode;
}

/** A whole page that says one thing: page not found, something went wrong, job not available. */
const MessagePage = ({ title, children }: MessagePageProps) => (
  <div className="bg-default-1 pt-24 pt-lg-28 pb-13 pb-lg-25">
    <Head>
      <title>{`${title} | 8848 Digital`}</title>
    </Head>
    <div className="container text-center">
      <h1 className="font-size-8 mb-6">{title}</h1>
      <div className="font-size-4 mb-8">{children}</div>
      <Link href="/jobs" className="btn btn-green text-uppercase btn-medium rounded-3">
        See all jobs
      </Link>
    </div>
  </div>
);

export default MessagePage;
