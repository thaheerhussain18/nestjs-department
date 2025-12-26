#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { generateReport } = require('./index');

// Parse command line arguments
const args = process.argv.slice(2);
const config = {
  input: 'test-results.json',
  output: 'test-report.html',
  title: 'Test Report',
  subtitle: `Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`,
};

// Parse arguments
for (let i = 0; i < args.length; i++) {
  switch (args[i]) {
    case '-i':
    case '--input':
      config.input = args[++i];
      break;
    case '-o':
    case '--output':
      config.output = args[++i];
      break;
    case '-t':
    case '--title':
      config.title = args[++i];
      break;
    case '-s':
    case '--subtitle':
      config.subtitle = args[++i];
      break;
    case '-h':
    case '--help':
      console.log(`
Jest HTML Report Pro - Professional Test Report Generator

Usage:
  jest-html-report [options]

Options:
  -i, --input <file>      Input JSON file from Jest (default: test-results.json)
  -o, --output <file>     Output HTML file (default: test-report.html)
  -t, --title <title>     Report title (default: Test Report)
  -s, --subtitle <text>   Report subtitle (default: Generated on [date])
  -h, --help              Show this help message

Example:
  jest-html-report -i ./test-results.json -o ./report.html -t "My Project Tests"

  # First, run jest with JSON output:
  jest --json --outputFile=test-results.json
  
  # Then generate the HTML report:
  jest-html-report -i test-results.json -o test-report.html
      `);
      process.exit(0);
    default:
      console.error(`Unknown option: ${args[i]}`);
      console.log('Use -h or --help for usage information');
      process.exit(1);
  }
}

// Check if input file exists
if (!fs.existsSync(config.input)) {
  console.error(`❌ Error: Input file '${config.input}' not found!`);
  console.log('\n💡 Tip: First run jest with JSON output:');
  console.log('   jest --json --outputFile=test-results.json\n');
  process.exit(1);
}

try {
  // Read and parse Jest JSON results
  const jestResults = JSON.parse(fs.readFileSync(config.input, 'utf8'));
  
  // Generate HTML report
  const html = generateReport(jestResults, config);
  
  // Write output file
  fs.writeFileSync(config.output, html, 'utf8');
  
  console.log('✓ HTML Test Report Generated Successfully!\n');
  console.log(`📊 Features:`);
  console.log(`   • Interactive Chart.js visualizations`);
  console.log(`   • Doughnut chart for test category distribution`);
  console.log(`   • Bar chart for tests per functionality`);
  console.log(`   • Animated checkmarks and hover effects`);
  console.log(`   • Gradient backgrounds and modern UI\n`);
  console.log(`📁 Report Location: ${path.resolve(config.output)}\n`);
  console.log(`🚀 Open in browser: start ${config.output}`);
} catch (error) {
  console.error('❌ Error generating report:', error.message);
  process.exit(1);
}
