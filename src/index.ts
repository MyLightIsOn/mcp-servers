#!/usr/bin/env node

/**
 * Personal MCP Server
 * 
 * This server provides various development tools via the Model Context Protocol:
 * - Figma design system integration
 * - Accessibility checking and recommendations
 * - Code generation from designs
 * - (More tools to be added over time)
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import tool handlers
import { figmaTools, handleFigmaTool } from './tools/figma-tools.js';
import { a11yTools, handleA11yTool } from './tools/a11y-tools.js';
import { codeGenTools, handleCodeGenTool } from './tools/code-gen-tools.js';

// Create MCP server instance
const server = new Server(
  {
    name: 'lawrence-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Combine all tools
const allTools = [
  ...figmaTools,
  ...a11yTools,
  ...codeGenTools,
];

// Handle tool listing
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: allTools,
  };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    // Route to appropriate tool handler
    if (name.startsWith('figma_')) {
      return await handleFigmaTool(name, args);
    } else if (name.startsWith('a11y_')) {
      return await handleA11yTool(name, args);
    } else if (name.startsWith('codegen_')) {
      return await handleCodeGenTool(name, args);
    }

    throw new Error(`Unknown tool: ${name}`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: 'text',
          text: `Error executing ${name}: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('MCP Server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
