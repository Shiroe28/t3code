import { describe, expect, it } from "@effect/vitest";

import { bashCommandIsForcePush } from "./claudeForcePush.ts";

describe("bashCommandIsForcePush", () => {
  it("matches a force push and ignores lease and ordinary pushes", () => {
    expect(bashCommandIsForcePush("git push --force origin main")).toBe(true);
    expect(bashCommandIsForcePush("git push -f origin HEAD")).toBe(true);
    expect(bashCommandIsForcePush("git -C repo push --force")).toBe(true);
    expect(bashCommandIsForcePush("cd app && git push --force origin main")).toBe(true);
    expect(bashCommandIsForcePush("git push --force-with-lease")).toBe(false);
    expect(bashCommandIsForcePush("git push origin main")).toBe(false);
    expect(bashCommandIsForcePush("git status")).toBe(false);
    expect(bashCommandIsForcePush("echo 'git push --force'")).toBe(false);
  });
});
