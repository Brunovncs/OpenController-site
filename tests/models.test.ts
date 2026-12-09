import { describe, expect, it } from "vitest";
import models from "@/data/models.json";
import pads from "@/data/pads.json";
import { gamepadName, haystackOf, lookup, MODELS, modelsPayload, parseGamepadId, search } from "@/lib/models";

describe("parseGamepadId", () => {
  it("reads Chromium's ids", () => {
    // Chrome and Edge on Windows and macOS.
    expect(parseGamepadId("DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)")).toEqual({ vendor: "054c", product: "0ce6" });
    // Chrome on Linux, with the maker's name in front.
    expect(parseGamepadId("Sony Interactive Entertainment Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)")).toEqual({
      vendor: "054c",
      product: "09cc",
    });
    // Without the standard mapping.
    expect(parseGamepadId("Pro Controller (Vendor: 057e Product: 2009)")).toEqual({ vendor: "057e", product: "2009" });
  });

  it("reads Firefox's ids", () => {
    expect(parseGamepadId("054c-0ce6-DualSense Wireless Controller")).toEqual({ vendor: "054c", product: "0ce6" });
    expect(parseGamepadId("2dc8-6012-8BitDo Ultimate 2 Wireless Controller")).toEqual({ vendor: "2dc8", product: "6012" });
  });

  it("reads Safari's ids, which drop leading zeros", () => {
    expect(parseGamepadId("54c-ce6-DualSense Wireless Controller")).toEqual({ vendor: "054c", product: "0ce6" });
    expect(parseGamepadId("45e-b13-Xbox Wireless Controller")).toEqual({ vendor: "045e", product: "0b13" });
  });

  it("has no ids for what the browser hides", () => {
    // Windows hands an XInput pad over without its ids.
    expect(parseGamepadId("Xbox 360 Controller (XInput STANDARD GAMEPAD)")).toBeNull();
    // Safari through Apple's GameController framework.
    expect(parseGamepadId("DualSense Wireless Controller Extended Gamepad")).toBeNull();
  });

  it("finds the model by what it reads", () => {
    const id = parseGamepadId("DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)")!;
    expect(lookup(id.vendor, id.product)?.family).toBe("DualSense");
  });
});

describe("gamepadName", () => {
  it("keeps only the readable name", () => {
    expect(gamepadName("DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)")).toBe("DualSense Wireless Controller");
    expect(gamepadName("054c-0ce6-DualSense Wireless Controller")).toBe("DualSense Wireless Controller");
    expect(gamepadName("Xbox 360 Controller (XInput STANDARD GAMEPAD)")).toBe("Xbox 360 Controller");
  });
});

describe("data", () => {
  it("has a drawing for every model that names one", () => {
    const missing = (models as { name: string; drawing: string | null }[]).filter((m) => m.drawing && !(m.drawing in pads)).map((m) => m.name);
    expect(missing).toEqual([]);
  });
});

describe("/models.json", () => {
  it("rebuilds in the browser the same search text the server has", () => {
    const { words, models } = modelsPayload();
    const rebuilt = models.map((m) => ({ ...m, haystack: haystackOf(m, words[m.family]) }));
    expect(rebuilt).toEqual(MODELS);
    expect(search(rebuilt, "dualsense edge", "all").map((m) => m.key)).toEqual(search(MODELS, "dualsense edge", "all").map((m) => m.key));
  });
});
