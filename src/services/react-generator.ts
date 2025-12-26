/**
 * React Component Generator
 * Generates React/TypeScript code from Figma component data
 */

export class ReactGenerator {
  /**
   * Generate a React component from Figma data
   */
  generateComponent(componentName: string, figmaNode: any, includeTypes: boolean = true): string {
    const props = this.inferProps(figmaNode);
    const styles = this.extractStyles(figmaNode);
    
    return this.buildComponentCode(componentName, props, styles, includeTypes);
  }

  private inferProps(node: any): string[] {
    const props: string[] = [];
    const name = node.name?.toLowerCase() || '';

    // Infer props based on component type
    if (name.includes('button')) {
      props.push('onClick?: () => void');
      props.push('disabled?: boolean');
      props.push('children: React.ReactNode');
    } else if (name.includes('input') || name.includes('textfield')) {
      props.push('value?: string');
      props.push('onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void');
      props.push('placeholder?: string');
      props.push('disabled?: boolean');
    } else {
      props.push('children?: React.ReactNode');
    }

    return props;
  }

  private extractStyles(node: any): Record<string, string> {
    const styles: Record<string, string> = {};

    // Extract padding
    if (node.paddingTop) styles.paddingTop = `${node.paddingTop}px`;
    if (node.paddingRight) styles.paddingRight = `${node.paddingRight}px`;
    if (node.paddingBottom) styles.paddingBottom = `${node.paddingBottom}px`;
    if (node.paddingLeft) styles.paddingLeft = `${node.paddingLeft}px`;

    // Extract border radius
    if (node.cornerRadius) styles.borderRadius = `${node.cornerRadius}px`;

    // Extract background color
    if (node.fills && node.fills.length > 0) {
      const fill = node.fills[0];
      if (fill.type === 'SOLID' && fill.color) {
        styles.backgroundColor = this.rgbToHex(fill.color.r, fill.color.g, fill.color.b);
      }
    }

    return styles;
  }

  private buildComponentCode(
    name: string, 
    props: string[], 
    styles: Record<string, string>,
    includeTypes: boolean
  ): string {
    const propsInterface = includeTypes ? `
interface ${name}Props {
  ${props.join(';\n  ')};
}
` : '';

    const propsParam = includeTypes ? `props: ${name}Props` : 'props';
    
    // Determine the semantic HTML element
    const element = this.getSemanticElement(name);
    const elementProps = this.getElementProps(name);
    
    const styleObject = Object.keys(styles).length > 0 
      ? `style={{ ${Object.entries(styles).map(([k, v]) => `${k}: '${v}'`).join(', ')} }}`
      : '';

    const className = `className="${name.toLowerCase()}"`;
    
    // Build the JSX
    const jsxContent = element === 'button' || element === 'input'
      ? `<${element} ${className} ${elementProps} ${styleObject}>${element === 'button' ? '{props.children}' : ''}</${element}>`
      : `<div ${className} ${styleObject}>{props.children}</div>`;

    return `
import React from 'react';
${propsInterface}
export const ${name}${includeTypes ? `: React.FC<${name}Props>` : ''} = (${propsParam}) => {
  return (
    ${jsxContent}
  );
};
`.trim();
  }

  private getSemanticElement(name: string): string {
    const lower = name.toLowerCase();
    if (lower.includes('button')) return 'button';
    if (lower.includes('input') || lower.includes('textfield')) return 'input';
    return 'div';
  }

  private getElementProps(name: string): string {
    const lower = name.toLowerCase();
    if (lower.includes('button')) {
      return 'type="button" onClick={props.onClick} disabled={props.disabled}';
    }
    if (lower.includes('input') || lower.includes('textfield')) {
      return 'type="text" value={props.value} onChange={props.onChange} placeholder={props.placeholder} disabled={props.disabled}';
    }
    return '';
  }

  private rgbToHex(r: number, g: number, b: number): string {
    const toHex = (n: number) => Math.round(n * 255).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }
}
