import { useCallback, useRef, useState } from "react";

/**
 * Runs one action at a time: a second click while the first still runs does
 * nothing. `busy` holds the name of the running action, or is empty.
 */
const useSingleAction = () => {
  const running = useRef(false);
  const [busy, setBusy] = useState("");

  const run = useCallback(async (name: string, work: () => Promise<void>) => {
    if (running.current) return;
    running.current = true;
    setBusy(name);
    try {
      await work();
    } finally {
      running.current = false;
      setBusy("");
    }
  }, []);

  return { busy, run };
};

export default useSingleAction;
