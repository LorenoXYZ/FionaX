"use client";

import { useRef, useState } from "react";
import { createSignerReviewController, idleSession, type SignerReviewSession } from "@/app/tools/signer-review/lib/session";
import type { WindowFields } from "@/app/tools/signer-review/types";

export function resetSignerReviewState(): SignerReviewSession {
  return idleSession();
}

export function useSignerReview() {
  const controller = useRef(createSignerReviewController());
  const [session, setSession] = useState<SignerReviewSession>(idleSession());

  function sync() {
    setSession({ ...controller.current.getSession(), window: { ...controller.current.getSession().window } });
  }

  function load(document: string, window: WindowFields) {
    controller.current.load(document, window);
    sync();
  }

  function replace(document: string) {
    controller.current.replace(document);
    sync();
  }

  function reset() {
    controller.current.reset();
    sync();
  }

  function inspect() {
    controller.current.inspect();
    sync();
  }

  return { session, state: session.state, load, replace, reset, inspect };
}
