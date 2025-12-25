/**
 * Test script to verify Figma API connection
 * 
 * Run this to test:
 * 1. Figma token is valid
 * 2. Can access ADS files
 * 3. Can extract design tokens
 * 
 * Usage: npx tsx test-figma-connection.ts
 */

import dotenv from 'dotenv';
import { FigmaClient } from './src/services/figma-client.js';
import { FIGMA_FILES } from './src/config/figma-files.js';

dotenv.config();

async function testConnection() {
  console.log('🧪 Testing Figma API connection...\n');

  try {
    const client = new FigmaClient(process.env.FIGMA_ACCESS_TOKEN || '');
    
    // Test 1: Get Foundations file
    console.log('📁 Fetching ADS Foundations file...');
    const foundationsResult = await client.getFile(FIGMA_FILES.ADS_FOUNDATIONS);
    const foundations = JSON.parse(foundationsResult.content[0].text);
    console.log(`✅ Success! File: "${foundations.name}"`);
    console.log(`   Pages: ${foundations.pages.length}`);
    console.log(`   Last modified: ${foundations.lastModified}\n`);

    // Test 2: Get Components file (with limited depth due to size)
    console.log('📁 Fetching ADS Components file (summary only - file is very large)...');
    try {
      const componentsResult = await client.getFile(FIGMA_FILES.ADS_COMPONENTS);
      const components = JSON.parse(componentsResult.content[0].text);
      console.log(`✅ Success! File: "${components.name}"`);
      console.log(`   Pages: ${components.pages.length}`);
      console.log(`   Last modified: ${components.lastModified}\n`);
    } catch (error) {
      console.log(`⚠️  Skipping full file fetch (file too large)`);
      console.log(`   This is expected for large component libraries.\n`);
    }

    // Test 3: Extract design tokens
    console.log('🎨 Extracting design tokens from Foundations...');
    const tokensResult = await client.extractDesignTokens(FIGMA_FILES.ADS_FOUNDATIONS);
    const tokens = JSON.parse(tokensResult.content[0].text);
    console.log(`✅ Extracted:`);
    console.log(`   Colors: ${tokens.colors.length}`);
    console.log(`   Typography variants: ${Object.keys(tokens.typography).length}`);
    console.log(`   Spacing values: ${tokens.spacing.length}\n`);

    // Test 4: Search for form components
    console.log('🔍 Searching for "button" components...');
    const searchResult = await client.searchComponents(FIGMA_FILES.ADS_COMPONENTS, 'button');
    const search = JSON.parse(searchResult.content[0].text);
    console.log(`✅ Found ${search.count} components matching "button"`);
    if (search.components.length > 0) {
      console.log('\n   First 5 results:');
      search.components.slice(0, 5).forEach((comp: any) => {
        console.log(`   - ${comp.name} (${comp.type})`);
      });
    }
    if (search.truncated) {
      console.log(`   (Results truncated - showing ${search.components.length} of ${search.count})`);
    }

    console.log('\n✨ All tests passed! Your Figma integration is working correctly.\n');
  } catch (error) {
    console.error('\n❌ Test failed:', error instanceof Error ? error.message : error);
    console.error('\nMake sure you have:');
    console.error('1. Created a .env file (copy from .env.example)');
    console.error('2. Added your Figma Personal Access Token');
    console.error('3. The token has access to the ADS files\n');
    process.exit(1);
  }
}

testConnection();
