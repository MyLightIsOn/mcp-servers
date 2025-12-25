/**
 * Figma API Client
 * 
 * Wrapper around the Figma API for fetching files, components, and design data
 */

import * as Figma from 'figma-api';

export class FigmaClient {
  private client: Figma.Api;

  constructor(token: string) {
    if (!token) {
      throw new Error('Figma access token is required. Set FIGMA_ACCESS_TOKEN in .env');
    }
    this.client = new Figma.Api({ personalAccessToken: token });
  }

  async getFile(fileKey: string, options?: { depth?: number; geometry?: string }) {
    try {
      // For large files, limit the depth to avoid memory issues
      const file = await this.client.getFile(fileKey, {
        depth: options?.depth || 1, // Only get top-level structure by default
        geometry: options?.geometry || 'paths', // Skip complex geometry
      });
      
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              name: file.name,
              lastModified: file.lastModified,
              thumbnailUrl: file.thumbnailUrl,
              version: file.version,
              pages: file.document.children.map((page: any) => ({
                id: page.id,
                name: page.name,
                type: page.type,
                childCount: page.children?.length || 0,
              })),
              // Don't include full document for large files - use getComponent instead
              documentSummary: {
                type: file.document.type,
                name: file.document.name,
                pageCount: file.document.children.length,
              },
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      throw new Error(`Failed to fetch Figma file: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async getComponent(fileKey: string, nodeId: string) {
    try {
      const file = await this.client.getFile(fileKey, { ids: [nodeId] });
      const nodes = file.nodes;
      
      if (!nodes || !nodes[nodeId]) {
        throw new Error(`Component with node ID ${nodeId} not found`);
      }

      const component = nodes[nodeId];

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              nodeId,
              component: component.document,
              styles: this.extractStyles(component.document),
              properties: this.extractProperties(component.document),
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      throw new Error(`Failed to fetch component: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async extractDesignTokens(fileKey: string) {
    try {
      const file = await this.client.getFile(fileKey);
      const styles = await this.client.getFileStyles(fileKey);

      // Extract color tokens
      const colors = this.extractColors(file.document);
      
      // Extract typography tokens
      const typography = this.extractTypography(file.document);
      
      // Extract spacing tokens
      const spacing = this.extractSpacing(file.document);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              colors,
              typography,
              spacing,
              styles: styles,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      throw new Error(`Failed to extract design tokens: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async searchComponents(fileKey: string, query: string) {
    try {
      // First get just the page structure
      const file = await this.client.getFile(fileKey, { depth: 1 });
      const pages = file.document.children;
      
      console.error(`Searching across ${pages.length} pages...`);
      
      const components: any[] = [];
      let pagesSearched = 0;

      // Search each page individually to avoid memory issues
      for (const page of pages) {
        try {
          const pageNodes = await this.client.getFileNodes(fileKey, [page.id]);
          const pageData = pageNodes.nodes[page.id];
          
          if (pageData?.document) {
            this.searchNodeRecursive(pageData.document, query, components);
          }
          pagesSearched++;
        } catch (error) {
          console.error(`Warning: Could not search page ${page.name}`);
        }
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              query,
              pagesSearched,
              count: components.length,
              components: components.slice(0, 20), // Limit results to prevent huge responses
              truncated: components.length > 20,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      throw new Error(`Failed to search components: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private searchNodeRecursive(node: any, query: string, results: any[]) {
    if (node.type === 'COMPONENT' || node.type === 'COMPONENT_SET') {
      if (node.name.toLowerCase().includes(query.toLowerCase())) {
        results.push({
          id: node.id,
          name: node.name,
          type: node.type,
          description: node.description || '',
        });
      }
    }

    if (node.children) {
      node.children.forEach((child: any) => this.searchNodeRecursive(child, query, results));
    }
  }

  private extractStyles(node: any): any {
    const styles: any = {};

    if (node.fills && node.fills.length > 0) {
      styles.fills = node.fills;
    }

    if (node.strokes && node.strokes.length > 0) {
      styles.strokes = node.strokes;
    }

    if (node.effects && node.effects.length > 0) {
      styles.effects = node.effects;
    }

    if (node.style) {
      styles.textStyle = node.style;
    }

    return styles;
  }

  private extractProperties(node: any): any {
    return {
      width: node.absoluteBoundingBox?.width,
      height: node.absoluteBoundingBox?.height,
      constraints: node.constraints,
      layoutMode: node.layoutMode,
      padding: {
        top: node.paddingTop,
        right: node.paddingRight,
        bottom: node.paddingBottom,
        left: node.paddingLeft,
      },
      cornerRadius: node.cornerRadius,
    };
  }

  private extractColors(node: any): any {
    const colors = new Set<string>();

    const traverse = (n: any) => {
      if (n.fills) {
        n.fills.forEach((fill: any) => {
          if (fill.type === 'SOLID' && fill.color) {
            const { r, g, b, a = 1 } = fill.color;
            const hex = this.rgbToHex(r, g, b);
            colors.add(hex);
          }
        });
      }

      if (n.children) {
        n.children.forEach(traverse);
      }
    };

    traverse(node);
    return Array.from(colors);
  }

  private extractTypography(node: any): any {
    const typography = new Map<string, any>();

    const traverse = (n: any) => {
      if (n.style) {
        const key = `${n.style.fontFamily}-${n.style.fontSize}-${n.style.fontWeight}`;
        if (!typography.has(key)) {
          typography.set(key, {
            fontFamily: n.style.fontFamily,
            fontSize: n.style.fontSize,
            fontWeight: n.style.fontWeight,
            lineHeight: n.style.lineHeightPx,
            letterSpacing: n.style.letterSpacing,
          });
        }
      }

      if (n.children) {
        n.children.forEach(traverse);
      }
    };

    traverse(node);
    return Object.fromEntries(typography);
  }

  private extractSpacing(node: any): any {
    const spacing = new Set<number>();

    const traverse = (n: any) => {
      if (n.paddingTop) spacing.add(n.paddingTop);
      if (n.paddingRight) spacing.add(n.paddingRight);
      if (n.paddingBottom) spacing.add(n.paddingBottom);
      if (n.paddingLeft) spacing.add(n.paddingLeft);
      if (n.itemSpacing) spacing.add(n.itemSpacing);

      if (n.children) {
        n.children.forEach(traverse);
      }
    };

    traverse(node);
    return Array.from(spacing).sort((a, b) => a - b);
  }

  private rgbToHex(r: number, g: number, b: number): string {
    const toHex = (n: number) => {
      const hex = Math.round(n * 255).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }
}
