import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const indexSource = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const stylesSource = readFileSync(new URL("../styles.css", import.meta.url), "utf8");

test("routing analysis figure follows the model image with its caption", () => {
  const modelPosition = indexSource.indexOf("./assets/pics/model.png");
  const routingPosition = indexSource.indexOf("./assets/pics/moe_routing_analysis.png");
  const captionPosition = indexSource.indexOf("Routing visualization and expert utilization");

  assert.ok(modelPosition >= 0, "Missing model image");
  assert.ok(routingPosition > modelPosition, "Routing analysis image must follow model image");
  assert.ok(captionPosition > routingPosition, "Routing analysis caption must follow its image");
});

test("routing analysis figure matches the model width and centers its caption", () => {
  assert.match(stylesSource, /\.analysis-figure\s*{[^}]*width:\s*100%/s);
  assert.match(stylesSource, /\.analysis-caption\s*{[^}]*text-align:\s*center/s);
});
