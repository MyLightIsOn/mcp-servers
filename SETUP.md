# MCP Server Setup Checklist

## Step 1: Configure Environment

1. **Create `.env` file** (if you haven't already):
   ```bash
   cp .env.example .env
   ```

2. **Add your Figma Personal Access Token** to `.env`:
   ```
   FIGMA_ACCESS_TOKEN=figd_your_token_here
   ```

   **How to get a Figma token:**
   - Go to Figma → Settings → Personal Access Tokens
   - Click "Create a new personal access token"
   - Give it a name (e.g., "MCP Server")
   - Copy the token and paste it in `.env`

## Step 2: Test Figma Connection

Run the test script to verify everything works:

```bash
npx tsx test-figma-connection.ts
```

**Expected output:**
```
🧪 Testing Figma API connection...

📁 Fetching ADS Foundations file...
✅ Success! File: "ADS Foundations – Community"
   Pages: X
   Last modified: ...

📁 Fetching ADS Components file...
✅ Success! File: "ADS Components – Community"
   Pages: X
   Last modified: ...

🎨 Extracting design tokens...
✅ Extracted: X colors, X typography variants, X spacing values

🔍 Searching for "form" components...
✅ Found X components

✨ All tests passed!
```

## Step 3: Build the MCP Server

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist/` folder.

## Step 4: Configure Claude Desktop

**MacOS:** Edit `~/Library/Application Support/Claude/claude_desktop_config.json`

**Windows:** Edit `%APPDATA%\Claude\claude_desktop_config.json`

Add this to the `mcpServers` section:

```json
{
  "mcpServers": {
    "lawrence-mcp": {
      "command": "node",
      "args": ["/Users/lawrence/dev/mcp-server/dist/index.js"]
    }
  }
}
```

## Step 5: Restart Claude Desktop

After editing the config, **completely quit and restart Claude Desktop** for changes to take effect.

## Step 6: Test in Claude Desktop

Open Claude Desktop and try:

```
Can you list the available MCP tools?
```

You should see tools like:
- `figma_get_file`
- `figma_get_component`
- `figma_extract_design_tokens`
- `figma_search_components`
- `a11y_audit_component`
- `codegen_react_component`

## Verify It's Working

Try this prompt in Claude Desktop:

```
Use the figma_search_components tool to find all "button" 
components in the ADS Components file (file key: C3ffSlzDqL2UAKqWaAtrju)
```

If you see results, you're all set! 🎉

---

## Troubleshooting

**"Figma access token is required"**
- Make sure `.env` file exists and has `FIGMA_ACCESS_TOKEN=...`

**"Failed to fetch Figma file"**
- Check your token is valid
- Make sure the files are accessible (they should be public Community files)

**Claude Desktop doesn't show the tools**
- Check the path in `claude_desktop_config.json` is correct
- Make sure you ran `npm run build`
- Try completely quitting Claude Desktop (not just closing the window)
