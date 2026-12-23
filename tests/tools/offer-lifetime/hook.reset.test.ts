import { describe, expect, it } from "vitest";
import { createOfferLifetimeController } from "@/app/tools/offer-lifetime/lib/controller";
import { useOfferLifetime } from "@/app/tools/offer-lifetime/hooks/useOfferLifetime";
import { annotatedSample } from "@/app/tools/offer-lifetime/sample";
import { malformedAmountEvent } from "@/tests/tools/offer-lifetime/fixtures/malformed.fixture";

describe("hook reset", () => {
  it("exports a resettable hook state machine", () => {
    expect(typeof useOfferLifetime).toBe("function");
  });

  it("clears success, error and in-flight work without retaining old results", async () => {
    const controller = createOfferLifetimeController();
    await controller.submit(annotatedSample.json);
    expect(controller.getState().status).toBe("success");

    controller.reset();
    expect(controller.getState()).toEqual({ status: "idle" });

    await controller.submit(JSON.stringify([malformedAmountEvent]));
    expect(controller.getState().status).toBe("error");
    controller.reset();
    expect(controller.getState()).toEqual({ status: "idle" });

    const pending = controller.submit(annotatedSample.json);
    controller.reset();
    await pending;
    expect(controller.getState()).toEqual({ status: "idle" });
  });
});
