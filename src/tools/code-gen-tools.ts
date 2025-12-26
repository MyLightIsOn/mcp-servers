/**
 * Code Generation Tools
 * 
 * Tools for generating React components from Figma designs
 */

import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { ReactGenerator } from '../services/react-generator.js';

export const codeGenTools: Tool[] = [
  {
    name: 'codegen_react_component',
    description: 'Generate a React component from Figma component data. Creates accessible, production-ready code with TypeScript support.',
    inputSchema: {
      type: 'object',
      properties: {
        componentData: {
          type: 'object',
          description: 'Figma component data (from figma_get_component)',
        },
        componentName: {
          type: 'string',
          description: 'Desired component name in PascalCase',
        },
        includeTypes: {
          type: 'boolean',
          description: 'Include TypeScript types/interfaces',
          default: true,
        },
      },
      required: ['componentData', 'componentName'],
    },
  },
  {
    name: 'codegen_design_tokens',
    description: 'Generate CSS variables or TypeScript design tokens from Figma design system.',
    inputSchema: {
      type: 'object',
      properties: {
        tokens: {
          type: 'object',
          description: 'Design tokens extracted from Figma',
        },
        format: {
          type: 'string',
          enum: ['css', 'scss', 'typescript', 'json'],
          description: 'Output format',
          default: 'css',
        },
      },
      required: ['tokens'],
    },
  },
];

export async function handleCodeGenTool(name: string, args: any) {
  switch (name) {
    case 'codegen_react_component':
      return await generateReactComponent(
        args.componentData,
        args.componentName,
        args.includeTypes ?? true
      );

    case 'codegen_design_tokens':
      return await generateDesignTokens(args.tokens, args.format || 'css');

    default:
      throw new Error(`Unknown code generation tool: ${name}`);
  }
}

async function generateReactComponent(
  componentData: any,
  componentName: string,
  includeTypes: boolean
) {
  const generator = new ReactGenerator();
  
  // Extract the actual component node from the response
  const node = componentData.component || componentData;
  
  // Generate the React component code
  const code = generator.generateComponent(componentName, node, includeTypes);

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({
          componentName,
          code,
          hasTypes: includeTypes,
          message: 'Component generated successfully from Figma design',
        }, null, 2),
      },
    ],
  };
}

async function generateDesignTokens(tokens: any, format: string) {
  // Placeholder
  const output = format === 'css' 
    ? `:root {
  /* Design tokens from Figma */
  --color-primary: #0052CC;
  --spacing-base: 8px;
}`
    : '// Design tokens will be generated here';

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({
          format,
          tokens: output,
          message: 'Tokens generated (placeholder)',
        }, null, 2),
      },
    ],
  };
}
