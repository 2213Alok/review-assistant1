#!/usr/bin/env node

/**
 * Utility script to add Vercel Speed Insights to HTML files
 * 
 * Usage: node add-speed-insights.js <html-file>
 * Example: node add-speed-insights.js public/create.html
 */

const fs = require('fs');
const path = require('path');

const speedInsightsScript = `  <!-- Vercel Speed Insights -->
  <script>
    window.si = window.si || function () { (window.siq = window.siq || []).push(arguments); };
  </script>
  <script defer src="/_vercel/speed-insights/script.js"></script>
`;

function addSpeedInsights(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`Error: File not found: ${filePath}`);
    process.exit(1);
  }

  let content = fs.readFileSync(filePath, 'utf8');

  // Check if Speed Insights is already added
  if (content.includes('/_vercel/speed-insights/script.js')) {
    console.log(`✓ Speed Insights already present in ${filePath}`);
    return;
  }

  // Try to find </head> tag and insert before it
  if (content.includes('</head>')) {
    content = content.replace('</head>', speedInsightsScript + '</head>');
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✓ Added Speed Insights to ${filePath}`);
  } else {
    console.error(`Error: Could not find </head> tag in ${filePath}`);
    console.log('Please add the following scripts manually to your <head> section:');
    console.log(speedInsightsScript);
    process.exit(1);
  }
}

// Main execution
const args = process.argv.slice(2);

if (args.length === 0) {
  console.log('Usage: node add-speed-insights.js <html-file> [<html-file2> ...]');
  console.log('Example: node add-speed-insights.js public/create.html public/r.html');
  console.log('\nThis script adds Vercel Speed Insights tracking scripts to HTML files.');
  process.exit(0);
}

console.log('Adding Vercel Speed Insights to HTML files...\n');

args.forEach(filePath => {
  try {
    addSpeedInsights(filePath);
  } catch (error) {
    console.error(`Error processing ${filePath}:`, error.message);
  }
});

console.log('\n✓ Done!');
