import { test, expect } from "@playwright/test";

const SAMPLE_INTERSECTIONS = [
  { name: "Connaught Place Inner Circle", x: 0, z: 128, heading: -Math.PI / 2 },
  { name: "India Gate Kartavya Path", x: 1102, z: 2071, heading: -Math.PI / 2 },
  { name: "Chandni Chowk Red Fort Approach", x: 1980, z: -2750, heading: -Math.PI / 2 },
  { name: "Khan Market Loop", x: 927, z: 3496, heading: Math.PI },
  { name: "Barakhamba Road Corridor", x: 520, z: 0, heading: -Math.PI / 2 },
  { name: "Lodhi Garden Heritage Ave", x: 293, z: 4115, heading: -Math.PI / 2 },
];

test("Bot Cyclist Navigation, Draw-Call Budget & Console Hygiene", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`PAGEERROR: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`CONSOLE ERROR: ${msg.text()}`);
  });

  await page.goto("http://localhost:5173/?qa=1", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean((window as unknown as { __QA_STATE__?: unknown }).__QA_STATE__), {
    timeout: 30_000,
  });
  await page.waitForTimeout(1500);

  const stuckReports: string[] = [];

  for (const node of SAMPLE_INTERSECTIONS) {
    await page.evaluate(
      ({ x, z, heading }) =>
        (window as unknown as { __QA_DROP__: (x: number, z: number, h?: number) => void }).__QA_DROP__(x, z, heading),
      node
    );
    await page.waitForTimeout(900);

    const start = await page.evaluate(() =>
      (window as unknown as { __QA_STATE__: () => { x: number; z: number; drawCalls: number; fps: number } }).__QA_STATE__()
    );
    await page.keyboard.down("KeyW");
    await page.waitForTimeout(4500);
    await page.keyboard.up("KeyW");
    const end = await page.evaluate(() =>
      (window as unknown as { __QA_STATE__: () => { x: number; z: number; drawCalls: number; fps: number; loadedChunks: number } }).__QA_STATE__()
    );

    const moved = Math.hypot(end.x - start.x, end.z - start.z);
    if (moved < 10.0) {
      stuckReports.push(`${node.name}: moved only ${moved.toFixed(1)}m`);
    }
    expect(end.drawCalls, `Draw call budget exceeded at ${node.name}`).toBeLessThanOrEqual(160);
    console.log(
      `[QA] ${node.name}: moved=${moved.toFixed(1)}m dc=${end.drawCalls} chunks=${end.loadedChunks} fps=${end.fps}`
    );
  }

  expect(stuckReports, `Stuck spots found:\n${stuckReports.join("\n")}`).toHaveLength(0);
  expect(errors, `Runtime errors found:\n${errors.join("\n")}`).toHaveLength(0);
});
