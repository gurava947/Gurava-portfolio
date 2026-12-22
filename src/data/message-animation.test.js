import { expect, it } from "vitest";
import animation from "./message-animation.json";

// The site's security policy blocks eval, so the drawing may not use Lottie expressions ("x" on a
// property), and home.css colours each layer through its class name.
it("draws without expressions, and names every layer for the theme colours", () => {
  const properties = [];
  JSON.stringify(animation, (key, value) => {
    if (value && typeof value === "object" && "a" in value && "k" in value) properties.push(value);
    return value;
  });
  expect(properties.length).toBeGreaterThan(20);
  properties.forEach((property) => expect(property).not.toHaveProperty("x"));
  animation.layers.forEach((layer) => expect(layer.cl).toMatch(/^msg-/));
});
