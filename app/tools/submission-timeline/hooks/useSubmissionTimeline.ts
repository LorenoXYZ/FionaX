"use client";

import { useRef, useState } from "react";
import { validateSubmissionTimelineInput } from "@/app/tools/submission-timeline/schema";
import { runSubmissionTimeline } from "@/app/tools/submission-timeline/lib/submissionTimeline";
import { toToolError } from "@/app/tools/submission-timeline/lib/submissionTimeline.errors";
import type { SubmissionTimelineState } from "@/app/tools/submission-timeline/lib/controller";

export function useSubmissionTimeline() {
  const [state, setState] = useState<SubmissionTimelineState>({ status: "idle" });
  const generation = useRef(0);

  function reset() {
    generation.current += 1;
    setState({ status: "idle" });
  }

  async function submit(raw: string) {
    const current = ++generation.current;
    const validated = validateSubmissionTimelineInput(raw);
    if (!validated.ok) {
      setState({ status: "error", error: validated.error });
      return;
    }
    setState({ status: "loading" });
    await Promise.resolve();
    if (current !== generation.current) return;
    try {
      const result = runSubmissionTimeline(validated.input);
      if (current !== generation.current) return;
      if (result.empty && result.rowErrors.length > 0) {
        setState({
          status: "error",
          error: {
            code: "malformed_data",
            message: result.rowErrors[0]?.message ?? "No usable RPC attempts remained after validation.",
            fieldErrors: result.rowErrors
          }
        });
        return;
      }
      setState(result.empty ? { status: "empty", result } : { status: "success", result });
    } catch (error) {
      if (current === generation.current) setState({ status: "error", error: toToolError(error) });
    }
  }

  return { state, submit, reset };
}
