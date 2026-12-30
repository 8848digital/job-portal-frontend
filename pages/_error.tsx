import type { NextPageContext } from "next";
import NotFoundPage from "./404";
import ServerErrorPage from "./500";

/** Shown for every error of a page, also one that happens in the browser. Tells nothing about the error itself. */
const ErrorPage = ({ statusCode }: { statusCode: number }) =>
  statusCode === 404 ? <NotFoundPage /> : <ServerErrorPage />;

ErrorPage.getInitialProps = ({ res, err }: NextPageContext) => ({
  statusCode: res?.statusCode || err?.statusCode || 500,
});

export default ErrorPage;
