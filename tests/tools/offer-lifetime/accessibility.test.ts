import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { OfferLifetimePanel } from "@/app/tools/offer-lifetime/components/OfferLifetimePanel";
import { OfferLifetimeForm } from "@/app/tools/offer-lifetime/components/OfferLifetimeForm";
import { OfferLifetimeResult } from "@/app/tools/offer-lifetime/components/OfferLifetimeResult";
import { OfferVersionsView } from "@/app/tools/offer-lifetime/components/OfferVersionsView";
import { runOfferLifetime } from "@/app/tools/offer-lifetime/lib/offerLifetime";
import { validateOfferLifetimeInput } from "@/app/tools/offer-lifetime/schema";
import { normalEffects } from "@/tests/tools/offer-lifetime/fixtures/normal.fixture";

describe("accessibility", () => {
  it("labels the input and keeps helper text associated", () => {
    const html = renderToStaticMarkup(createElement(OfferLifetimePanel));
    expect(html).toContain('for="offer-lifetime-json"');
    expect(html).toContain('id="offer-lifetime-json"');
    expect(html).toContain("Local processing only");
    expect(html).toContain("Do not paste a secret key");
  });

  it("exposes validation errors on the field", () => {
    const html = renderToStaticMarkup(
      createElement(OfferLifetimeForm, {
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
    const validated = validateOfferLifetimeInput(JSON.stringify(normalEffects));
    if (!validated.ok) throw new Error(validated.error.message);
    const result = runOfferLifetime(validated.input);
    const summary = renderToStaticMarkup(createElement(OfferLifetimeResult, { result }));
    expect(summary).toContain('aria-pressed="true"');
    expect(summary).toContain("Offer summary");
    expect(summary).toContain("<details");
    expect(summary).toContain("<summary");
    const detail = renderToStaticMarkup(createElement(OfferVersionsView, { group: result.groups[0] }));
    expect(detail).toContain("Lifecycle detail");
    expect(detail).toContain("Source");
  });
});
