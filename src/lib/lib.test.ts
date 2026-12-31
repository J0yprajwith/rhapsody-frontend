import { describe, expect, it } from "vitest";
import { randomCode } from "./coupon";
import { errorMessage } from "./errors";
import { lastMonths, money, photoUrl, plural, saving } from "./format";

describe("format", () => {
  it("writes rupees the Indian way", () => {
    expect(money(125000)).toBe("₹1,25,000");
    expect(money(19.99)).toBe("₹19.99");
  });

  it("handles one and many", () => {
    expect(plural(1, "item")).toBe("1 item");
    expect(plural(3, "item")).toBe("3 items");
  });

  it("lists months across a new year", () => {
    expect(lastMonths(4, new Date(2027, 1, 15))).toEqual(["Nov", "Dec", "Jan", "Feb"]);
    expect(new Set(lastMonths(12, new Date(2026, 11, 31))).size).toBe(12);
  });

  it("only calls it a saving when the printed price is higher", () => {
    expect(saving({ price: 80, mrp: 100 })).toBe(20);
    expect(saving({ price: 80, mrp: 0 })).toBe(0);
    expect(saving({ price: 80 })).toBe(0);
  });

  it("leaves full photo addresses alone and fixes old server paths", () => {
    expect(photoUrl("https://res.cloudinary.com/x.jpg")).toBe("https://res.cloudinary.com/x.jpg");
    expect(photoUrl("/products/honey.svg")).toBe("/products/honey.svg");
    expect(photoUrl("uploads\\x.jpg")).toMatch(/\/uploads\/x\.jpg$/);
  });
});

describe("errors", () => {
  it("always has something to say", () => {
    expect(errorMessage({ status: 409, data: { message: "Only 2 left" } })).toBe("Only 2 left");
    expect(errorMessage({ status: "FETCH_ERROR", error: "x" })).toMatch(/could not reach/);
    expect(errorMessage(undefined)).toMatch(/went wrong/);
  });
});

describe("coupon codes", () => {
  it("avoids characters that look alike", () => {
    expect(randomCode(200)).toMatch(/^[A-HJ-NP-Z2-9]{200}$/);
  });
});
