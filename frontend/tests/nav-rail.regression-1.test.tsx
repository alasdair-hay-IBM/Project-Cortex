import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { NavRail } from "../src/components/ui/NavRail";

describe("NavRail accessibility", () => {
  test("collapsed nav keeps accessible names for icon-only buttons", () => {
    // Regression: ISSUE-001 — collapsed mobile nav lost accessible names
    // Found by /qa on 2026-04-14
    // Report: .gstack/qa-reports/qa-report-localhost-5173-2026-04-14.md
    const markup = renderToStaticMarkup(
      <NavRail activeMode="dashboard" onModeChange={() => undefined} collapsed />
    );

    expect(markup).toContain('aria-label="Dashboard"');
    expect(markup).toContain('aria-label="Focus"');
    expect(markup).toContain('aria-label="Brain Dump"');
    expect(markup).toContain('aria-label="Weekly"');
    expect(markup).toContain('aria-label="Settings coming soon"');
  });

  test("mobile tab bar keeps visible route labels", () => {
    const markup = renderToStaticMarkup(
      <NavRail activeMode="dashboard" onModeChange={() => undefined} layout="tabbar" />
    );

    expect(markup).toContain(">Dashboard<");
    expect(markup).toContain(">Focus<");
    expect(markup).toContain(">Brain Dump<");
    expect(markup).toContain(">Weekly<");
  });
});
