import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { get_access_token } from "@/store/slices/auth_slice/login_slice";
import { getMyApplications } from "@/services/api/candidate/candidate-api";
import { CandidateApplication } from "@/interfaces/candidate-interface";

// While an answer or an upload waits for the HR system, the list is read again.
const POLL_MS = 30000;
const MAX_POLLS = 20;

interface ApplicationsState {
  applications: CandidateApplication[];
  isLoading: boolean;
  /** Text to show; empty when all is well or when the portal lacks the call. */
  error: string;
}

const EMPTY: ApplicationsState = { applications: [], isLoading: false, error: "" };

const isWaiting = (application: CandidateApplication): boolean =>
  application.interviews.some((interview) => interview.reply?.state === "waiting") ||
  application.offer?.reply?.state === "waiting" ||
  Boolean(application.offer?.documents.some((document) => document.state === "waiting"));

/**
 * The signed-in candidate's applications from the portal's `my_applications`.
 * The list is empty for a visitor who is not signed in and for a portal that
 * does not have the call yet, so the pages then look as they did before.
 */
const useMyApplications = () => {
  const token: string = useSelector(get_access_token)?.token || "";
  const [state, setState] = useState<ApplicationsState>(EMPTY);
  const latest = useRef(0);
  const polls = useRef(0);

  const load = useCallback(
    async (quiet: boolean) => {
      latest.current += 1;
      const mine = latest.current;
      if (!token) {
        setState(EMPTY);
        return;
      }
      if (!quiet) setState((old) => ({ ...old, isLoading: true }));
      const result = await getMyApplications(token);
      // A newer read, or leaving the page, makes this answer stale.
      if (mine !== latest.current) return;
      if (result.ok) {
        setState({ applications: result.data, isLoading: false, error: "" });
        return;
      }
      const silent = result.unavailable || result.error === "Please log in.";
      setState((old) =>
        quiet
          ? { ...old, isLoading: false }
          : { applications: [], isLoading: false, error: silent ? "" : result.error }
      );
    },
    [token]
  );

  useEffect(() => {
    polls.current = 0;
    load(false);
    return () => {
      latest.current += 1;
    };
  }, [load]);

  useEffect(() => {
    if (polls.current >= MAX_POLLS || !state.applications.some(isWaiting)) return;
    const timer = setTimeout(() => {
      polls.current += 1;
      load(true);
    }, POLL_MS);
    return () => clearTimeout(timer);
  }, [state, load]);

  /** Reads the list again without a spinner, after the candidate did something. */
  const refresh = useCallback(() => {
    polls.current = 0;
    return load(true);
  }, [load]);

  /** Reads the list again after a failed first read. */
  const retry = useCallback(() => load(false), [load]);

  return { ...state, refresh, retry };
};

export default useMyApplications;
