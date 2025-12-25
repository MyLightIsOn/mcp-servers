/**
 * Figma Tools
 * 
 * Tools for interacting with Figma API to fetch designs, components, and design tokens
 */

import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { FigmaClient } from '../services/figma-client.js';

// Lazy-load the client only when needed
let figmaClient: FigmaClient | null = null;

function getClient(): FigmaClient {
  if (!figmaClient) {
    const token = process.env.FIGMA_ACCESS_TOKEN || '';
    figmaClient = new FigmaClient(token);
  }
  return figmaClient;
}

export const figmaTools: Tool[] = [
  {
    name: 'figma_get_file',
    description: 'Fetch a Figma file structure and metadata. Returns the full file tree including all pages, frames, and components.',
    inputSchema: {
      type: 'object',
      properties: {
        fileKey: {
          type: 'string',
          description: 'The Figma file key (from the URL: figma.com/file/FILE_KEY/...)',
        },
      },
      required: ['fileKey'],
    },
  },
  {
    name: 'figma_get_component',
    description: 'Get detailed information about a specific component in a Figma file, including its properties, variants, and styling.',
    inputSchema: {
      type: 'object',
      properties: {
        fileKey: {
          type: 'string',
          description: 'The Figma file key',
        },
        nodeId: {
          type: 'string',
          description: 'The node ID of the component',
        },
      },
      required: ['fileKey', 'nodeId'],
    },
  },
  {
    name: 'figma_extract_design_tokens',
    description: 'Extract design tokens (colors, typography, spacing, etc.) from a Figma file. Useful for generating CSS variables or theme files.',
    inputSchema: {
      type: 'object',
      properties: {
        fileKey: {
          type: 'string',
          description: 'The Figma file key',
        },
      },
      required: ['fileKey'],
    },
  },
  {
    name: 'figma_search_components',
    description: 'Search for components in a Figma file by name or type (e.g., "button", "input", "form").',
    inputSchema: {
      type: 'object',
      properties: {
        fileKey: {
          type: 'string',
          description: 'The Figma file key',
        },
        query: {
          type: 'string',
          description: 'Search query (component name or type)',
        },
      },
      required: ['fileKey', 'query'],
    },
  },
];

export async function handleFigmaTool(name: string, args: any) {
  const client = getClient();
  
  switch (name) {
    case 'figma_get_file':
      return await client.getFile(args.fileKey);

    case 'figma_get_component':
      return await client.getComponent(args.fileKey, args.nodeId);

    case 'figma_extract_design_tokens':
      return await client.extractDesignTokens(args.fileKey);

    case 'figma_search_components':
      return await client.searchComponents(args.fileKey, args.query);

    default:
      throw new Error(`Unknown Figma tool: ${name}`);
  }
}
