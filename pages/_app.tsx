import { Provider } from "react-redux";
import type { AppProps } from "next/app";
import Head from "next/head";
import { persistor, store } from "../store/store";
import { PersistGate } from "redux-persist/integration/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Layout from "../components/Layout";
import "../styles/bootstrap.css";
import "../styles/globals.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

/** Pages of one visitor, kept out of search results. */
const PERSONAL_PAGES = ["/login", "/register", "/profile", "/change-password", "/forgot-password", "/reset-password"];

function MyApp({ Component, pageProps, router }: AppProps) {
  const queryClient = new QueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      {PERSONAL_PAGES.indexOf(router.pathname) !== -1 && (
        <Head>
          <meta name="robots" content="noindex" />
        </Head>
      )}
      <div>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            {() => (
              <div className="content-wrapper">
                <ToastContainer/>
                <Layout>
                  <Component {...pageProps} />
                </Layout>
              </div>
            )}
          </PersistGate>
        </Provider>
      </div>

        
    </QueryClientProvider>
  );
}
export default MyApp;
