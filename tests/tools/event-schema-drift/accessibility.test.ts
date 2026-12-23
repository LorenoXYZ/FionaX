import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { a11y } from "@/app/tools/event-schema-drift/lib/a11y";
import { copy } from "@/app/tools/event-schema-drift/copy";

const root = path.resolve("app/tools/event-schema-drift/components");

function readComponent(name: string) {
  return readFileSync(path.join(root, name), "utf8");
}

describe("accessibility", () => {
  it("labels the input and keeps helper text associated", () => {
    const form = readComponent("EventSchemaDriftForm.tsx");
    expect(form).toContain("htmlFor={a11y.inputId}");
    expect(form).toContain("aria-describedby={a11y.helpId}");
    expect(form).toContain('type="button"');
    expect(copy.inputLabel.length).toBeGreaterThan(0);
    expect(a11y.inputId).toBe("event-schema-drift-input");
  });

  it("makes summary and detail views keyboard focusable", () => {
    const result = readComponent("EventSchemaDriftResult.tsx");
    const shapes = readComponent("EventShapesView.tsx");
    const diff = readComponent("VariantDiffView.tsx");
    expect(result).toContain("tabIndex={0}");
    expect(result).toContain("aria-labelledby");
    expect(shapes).toContain("tabIndex={0}");
    expect(shapes).toContain("tabIndex={-1}");
    expect(diff).toContain("tabIndex={0}");
    expect(diff).toContain('type="button"');
    expect(a11y.keyboardHint.toLowerCase()).toContain("tab");
  });

  it("uses a mobile stack and a wider desktop grid", () => {
    const result = readComponent("EventSchemaDriftResult.tsx");
    const form = readComponent("EventSchemaDriftForm.tsx");
    const panel = readComponent("EventSchemaDriftPanel.tsx");
    expect(result).toContain("lg:grid-cols-2");
    expect(form).toContain("sm:flex-row");
    expect(panel).toContain("max-w-5xl");
  });

  it("announces errors and distinguishes empty and incomplete copy", () => {
    const issues = readComponent("ValidationIssues.tsx");
    expect(issues).toContain('role="alert"');
    expect(copy.outcome.empty).not.toBe(copy.outcome.incomplete);
    expect(copy.errors.invalid_input).not.toBe(copy.errors.malformed_data);
    expect(copy.keyboardHint.length).toBeGreaterThan(20);
  });
});
