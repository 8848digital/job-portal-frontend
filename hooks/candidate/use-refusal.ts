import { useEffect, useRef, useState } from "react";
import { ReplyState } from "@/interfaces/candidate-interface";

/**
 * The text of the last refusal. It stays when the list read after it shows another
 * answer, so that the candidate learns that this one did not count, and goes once an
 * answer that was waiting has its result.
 */
const useRefusal = (replyState: ReplyState | undefined) => {
  const [refusal, setRefusal] = useState("");
  const before = useRef(replyState);

  useEffect(() => {
    if (before.current === "waiting" && replyState !== "waiting") setRefusal("");
    before.current = replyState;
  }, [replyState]);

  return [refusal, setRefusal] as const;
};

export default useRefusal;
