import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { OfferLifetimeForm } from "@/app/tools/offer-lifetime/components/OfferLifetimeForm";
import { createOfferLifetimeController } from "@/app/tools/offer-lifetime/lib/controller";
import { annotatedSample } from "@/app/tools/offer-lifetime/sample";
import { missingCreationEvent } from "@/tests/tools/offer-lifetime/fixtures/incomplete.fixture";

describe("panel interaction", () => {
  it("exposes load, inspect and reset controls for replacing the sample", () => {
    const html = renderToStaticMarkup(
      createElement(OfferLifetimeForm, { onSubmit: () => {}, onReset: () => {}, loading: false })
    );
    expect(html).toContain("Load annotated sample");
    expect(html).toContain("Inspect offer lifetimes");
    expect(html).toContain("Reset");
    expect(html).toContain("Replace the sample by pasting your own JSON");
  });

  it("loads the sample, replaces it with other input, and drops the previous result", async () => {
    const controller = createOfferLifetimeController();
    await controller.submit(annotatedSample.json);
    const loaded = controller.getState();
    expect(loaded.status).toBe("success");
    if (loaded.status === "success") expect(loaded.result.groups).toHaveLength(3);

    await controller.submit(JSON.stringify([missingCreationEvent]));
    const replaced = controller.getState();
    expect(replaced.status).toBe("success");
    if (replaced.status === "success") {
      expect(replaced.result.groups).toHaveLength(1);
      expect(replaced.result.groups[0]?.offerId).toBe("303");
    }

    controller.reset();
    expect(controller.getState()).toEqual({ status: "idle" });
  });
});
