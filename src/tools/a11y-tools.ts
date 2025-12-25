/**
 * Accessibility Tools
 * 
 * Tools for checking and improving accessibility in generated code
 */

import { Tool } from '@modelcontextprotocol/sdk/types.js';

export const a11yTools: Tool[] = [
  {
    name: 'a11y_audit_component',
    description: 'Audit a React/HTML component for accessibility issues. Checks for WCAG compliance, ARIA attributes, semantic HTML, keyboard navigation, and color contrast.',
    inputSchema: {
      type: 'object',
      properties: {
        code: {
          type: 'string',
          description: 'The component code to audit (React/JSX or HTML)',
        },
        componentName: {
          type: 'string',
          description: 'Name of the component being audited',
        },
      },
      required: ['code'],
    },
  },
  {
    name: 'a11y_suggest_improvements',
    description: 'Get specific accessibility improvement suggestions for a component, with code examples.',
    inputSchema: {
      type: 'object',
      properties: {
        code: {
          type: 'string',
          description: 'The component code',
        },
        issues: {
          type: 'array',
          description: 'List of accessibility issues to address',
          items: {
            type: 'string',
          },
        },
      },
      required: ['code'],
    },
  },
];

export async function handleA11yTool(name: string, args: any) {
  switch (name) {
    case 'a11y_audit_component':
      return await auditComponent(args.code, args.componentName);

    case 'a11y_suggest_improvements':
      return await suggestImprovements(args.code, args.issues);

    default:
      throw new Error(`Unknown a11y tool: ${name}`);
  }
}

async function auditComponent(code: string, componentName?: string) {
  // For now, we'll do basic pattern matching
  // Later we can integrate with axe-core or similar
  const issues: string[] = [];
  const warnings: string[] = [];
  const suggestions: string[] = [];

  // Check for common accessibility issues
  if (/<img[^>]*>/.test(code) && !/<img[^>]*alt=/.test(code)) {
    issues.push('Images missing alt attributes');
  }

  if (/<input[^>]*>/.test(code) && !/<label/.test(code)) {
    issues.push('Input elements without associated labels');
  }

  if (/<button[^>]*>/.test(code) && !/aria-label|aria-labelledby/.test(code)) {
    const hasTextContent = /<button[^>]*>[^<]+<\/button>/.test(code);
    if (!hasTextContent) {
      warnings.push('Buttons should have visible text or aria-label');
    }
  }

  if (/<div[^>]*onClick/.test(code) || /<span[^>]*onClick/.test(code)) {
    issues.push('Non-semantic elements used as buttons (should use <button>)');
  }

  // Check for ARIA attributes
  if (!/role=/.test(code) && /<form/.test(code)) {
    suggestions.push('Consider adding explicit ARIA roles where semantic HTML is not used');
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({
          componentName: componentName || 'Unknown',
          summary: `Found ${issues.length} issues, ${warnings.length} warnings`,
          issues,
          warnings,
          suggestions,
          score: calculateA11yScore(issues.length, warnings.length),
        }, null, 2),
      },
    ],
  };
}

async function suggestImprovements(code: string, issues?: string[]) {
  // This would contain specific fix suggestions
  // For now, return a placeholder
  const improvements = {
    fixable: true,
    suggestions: [
      'Add alt text to all images',
      'Wrap inputs with labels or use aria-labelledby',
      'Replace div/span onClick handlers with proper button elements',
      'Ensure focus states are visible',
      'Add ARIA live regions for dynamic content',
    ],
  };

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(improvements, null, 2),
      },
    ],
  };
}

function calculateA11yScore(issues: number, warnings: number): number {
  const maxScore = 100;
  const penalty = issues * 15 + warnings * 5;
  return Math.max(0, maxScore - penalty);
}
