import { expect, it } from "vitest";
import { journey } from "@/lib/journey";

const states = (s: Parameters<typeof journey>[0]) => journey(s)?.map((p) => p.state).join(" ");

it("lights the stars up to the current step", () => {
  expect(states("submitted")).toBe("now todo todo todo");
  expect(states("assessment")).toBe("done done now todo");
  expect(states("offered")).toBe("done done done now");
  expect(journey("offered")?.[3]?.name).toBe("Place offered");
  expect(journey("declined")?.[3]?.name).toBe("Not offered");
  expect(journey("withdrawn")).toBeNull();
});
