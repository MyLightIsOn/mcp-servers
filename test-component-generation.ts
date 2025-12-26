/**
 * Test Component Generation
 * 
 * Tests the React code generation without hitting Figma API
 * Run: npx tsx test-component-generation.ts
 */

import { ReactGenerator } from './src/services/react-generator.js';

// Sample Figma button component data (based on typical ADS button structure)
const sampleButtonData = {
  id: "123:456",
  name: "Button / Primary",
  type: "COMPONENT",
  children: [
    {
      id: "123:457",
      name: "Label",
      type: "TEXT",
      characters: "Button Text"
    }
  ],
  fills: [
    {
      type: "SOLID",
      color: { r: 0.0, g: 0.32, b: 0.8 } // #0052CC (Atlassian blue)
    }
  ],
  paddingTop: 8,
  paddingRight: 16,
  paddingBottom: 8,
  paddingLeft: 16,
  cornerRadius: 4,
  layoutMode: "HORIZONTAL",
  itemSpacing: 8
};

// Sample input field data
const sampleInputData = {
  id: "789:012",
  name: "TextField / Default",
  type: "COMPONENT",
  children: [
    {
      id: "789:013",
      name: "Input",
      type: "TEXT",
      characters: "Placeholder text"
    }
  ],
  fills: [
    {
      type: "SOLID",
      color: { r: 1, g: 1, b: 1 }
    }
  ],
  paddingTop: 12,
  paddingRight: 12,
  paddingBottom: 12,
  paddingLeft: 12,
  cornerRadius: 3
};

async function testGeneration() {
  console.log('🧪 Testing React Component Generation\n');

  const generator = new ReactGenerator();

  // Test 1: Generate Button component
  console.log('📦 Test 1: Generating Button Component');
  console.log('─'.repeat(60));
  const buttonCode = generator.generateComponent('Button', sampleButtonData, true);
  console.log(buttonCode);
  console.log('\n');

  // Test 2: Generate TextField component
  console.log('📦 Test 2: Generating TextField Component');
  console.log('─'.repeat(60));
  const inputCode = generator.generateComponent('TextField', sampleInputData, true);
  console.log(inputCode);
  console.log('\n');

  // Test 3: Generate without TypeScript
  console.log('📦 Test 3: Generating Button (JavaScript only)');
  console.log('─'.repeat(60));
  const jsCode = generator.generateComponent('Button', sampleButtonData, false);
  console.log(jsCode);
  console.log('\n');

  console.log('✨ All tests complete!\n');
}

testGeneration();
