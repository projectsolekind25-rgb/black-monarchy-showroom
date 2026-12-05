// @vitest-environment node
import { readFile } from "node:fs/promises";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { armGitHubPagesExitWatchdog } from "../../scripts/github-pages-exit";

vi.mock("node:fs/promises", () => ({ readFile: vi.fn() }));

describe("GitHub Pages completion watchdog", () => {
  const previousExitCode = process.exitCode;

  beforeEach(() => {
    vi.useFakeTimers();
    process.exitCode = 0;
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.mocked(readFile).mockReset();
    process.exitCode = previousExitCode;
  });

  it("exits five seconds after a complete shell is confirmed", async () => {
    vi.mocked(readFile).mockResolvedValue("<html><script src='/assets/app.js'></script></html>");
    const exit = vi.spyOn(process, "exit").mockImplementation(() => { throw new Error("exit intercepted"); });
    await armGitHubPagesExitWatchdog();
    expect(readFile).toHaveBeenCalledWith("dist/client/_shell.html", "utf8");
    vi.advanceTimersByTime(4999);
    expect(exit).not.toHaveBeenCalled();
    expect(() => vi.advanceTimersByTime(1)).toThrow("exit intercepted");
    expect(exit).toHaveBeenCalledWith(0);
  });

  it("preserves a failing exit status instead of reporting success", async () => {
    vi.mocked(readFile).mockResolvedValue("<html><script></script></html>");
    const exit = vi.spyOn(process, "exit").mockImplementation(() => { throw new Error("exit intercepted"); });
    await armGitHubPagesExitWatchdog();
    process.exitCode = 1;
    expect(() => vi.advanceTimersByTime(5000)).toThrow("exit intercepted");
    expect(exit).toHaveBeenCalledWith(1);
  });

  it("does not arm an exit timer when the shell is missing", async () => {
    vi.mocked(readFile).mockRejectedValue(new Error("missing shell"));
    await expect(armGitHubPagesExitWatchdog()).rejects.toThrow("missing shell");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("rejects incomplete output without arming an exit timer", async () => {
    vi.mocked(readFile).mockResolvedValue("<html></html>");
    await expect(armGitHubPagesExitWatchdog()).rejects.toThrow("usable application shell");
    expect(vi.getTimerCount()).toBe(0);
  });
});