import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SubmissionTimelinePanel } from "@/app/tools/submission-timeline/components/SubmissionTimelinePanel";
import { SubmissionTimelineForm } from "@/app/tools/submission-timeline/components/SubmissionTimelineForm";
import { SubmissionTimelineResult } from "@/app/tools/submission-timeline/components/SubmissionTimelineResult";
import { StatusTimelineView } from "@/app/tools/submission-timeline/components/StatusTimelineView";
import { runSubmissionTimeline } from "@/app/tools/submission-timeline/lib/submissionTimeline";
import { validateSubmissionTimelineInput } from "@/app/tools/submission-timeline/schema";
import { normalAttempts } from "@/tests/tools/submission-timeline/fixtures/normal.fixture";

describe("accessibility", () => {
  it("labels the input and keeps helper text associated", () => {
    const html = renderToStaticMarkup(createElement(SubmissionTimelinePanel));
    expect(html).toContain('for="submission-timeline-json"');
    expect(html).toContain('id="submission-timeline-json"');
    expect(html).toContain("Local processing only");
    expect(html).toContain("Do not paste a secret key");
  });

  it("exposes validation errors on the field", () => {
    const html = renderToStaticMarkup(
      createElement(SubmissionTimelineForm, {
        onSubmit: () => {},
        onReset: () => {},
        loading: false,
        error: "Paste valid JSON."
      })
    );
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain("Paste valid JSON.");
  });

  it("keeps summary and detail keyboard accessible", () => {
    const validated = validateSubmissionTimelineInput(JSON.stringify(normalAttempts));
    if (!validated.ok) throw new Error(validated.error.message);
    const result = runSubmissionTimeline(validated.input);
    const summary = renderToStaticMarkup(createElement(SubmissionTimelineResult, { result }));
    expect(summary).toContain('aria-pressed="true"');
    expect(summary).toContain("Attempt summary");
    expect(summary).toContain("<details");
    expect(summary).toContain("<summary");
    const detail = renderToStaticMarkup(createElement(StatusTimelineView, { timeline: result.timelines[0] }));
    expect(detail).toContain("Status timeline detail");
    expect(detail).toContain("Source");
  });
});
