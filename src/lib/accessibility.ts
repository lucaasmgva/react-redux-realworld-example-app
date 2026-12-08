/* eslint-disable no-console -- This development-only utility intentionally reports axe diagnostics in DevTools. */

interface AxeViolation {
  id: string;
  help: string;
  nodes: Array<{
    target: string[];
    html: string;
    failureSummary: string;
  }>;
}

interface AxeResults {
  violations: AxeViolation[];
  passes: unknown[];
  incomplete: unknown[];
  inapplicable: unknown[];
}

export const auditAccessibility = async (): Promise<void> => {
  if (!import.meta.env.DEV) {
    return;
  }

  try {
    const { default: axe } = await import('axe-core');
    const results = (await axe.run(document)) as AxeResults;
    const violations = results.violations;

    if (violations.length > 0) {
      console.group('♿ Axe Accessibility Violations');
      violations.forEach((v: AxeViolation) => {
        console.error(`  • ${v.help} (${v.id})`);
        v.nodes.forEach((n: { target: string[]; html: string; failureSummary: string }) => {
          console.error(`    Target: ${n.target.join(', ')}`);
          console.error(`    HTML: ${n.html}`);
          console.error(`    Failure: ${n.failureSummary}`);
        });
      });
      console.groupEnd();
    } else {
      console.log('♿ Axe Accessibility: no violations detected');
    }
  } catch (error) {
    console.error('Axe accessibility audit failed:', error);
  }
};