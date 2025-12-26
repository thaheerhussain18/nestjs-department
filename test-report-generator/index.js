/**
 * Jest HTML Report Pro
 * Professional HTML test report generator with interactive charts
 */

function parseJestResults(jestResults) {
  const results = {
    totalTests: jestResults.numTotalTests || 0,
    passedTests: jestResults.numPassedTests || 0,
    failedTests: jestResults.numFailedTests || 0,
    successRate: 0,
    functionalities: [],
    categories: {
      happyPath: 0,
      errorPaths: 0,
      edgeCases: 0,
    },
  };

  results.successRate = results.totalTests > 0 
    ? Math.round((results.passedTests / results.totalTests) * 100) 
    : 0;

  // Parse test results
  if (jestResults.testResults && jestResults.testResults.length > 0) {
    jestResults.testResults.forEach(testFile => {
      if (testFile.assertionResults) {
        const functionalityMap = new Map();

        testFile.assertionResults.forEach(test => {
          const ancestorTitles = test.ancestorTitles || [];
          const testTitle = test.title || '';
          const status = test.status || 'unknown';

          if (ancestorTitles.length >= 2) {
            const functionality = ancestorTitles[1];
            const category = ancestorTitles[2] || 'General';

            // Count categories
            if (category.toLowerCase().includes('happy')) {
              results.categories.happyPath++;
            } else if (category.toLowerCase().includes('error')) {
              results.categories.errorPaths++;
            } else if (category.toLowerCase().includes('edge')) {
              results.categories.edgeCases++;
            }

            // Group by functionality
            if (!functionalityMap.has(functionality)) {
              functionalityMap.set(functionality, {
                name: functionality,
                categories: new Map(),
              });
            }

            const func = functionalityMap.get(functionality);
            if (!func.categories.has(category)) {
              func.categories.set(category, []);
            }

            func.categories.get(category).push({
              title: testTitle,
              status: status,
            });
          }
        });

        // Convert Map to array
        functionalityMap.forEach(func => {
          const categories = [];
          func.categories.forEach((tests, categoryName) => {
            categories.push({
              name: categoryName,
              tests: tests,
            });
          });
          results.functionalities.push({
            name: func.name,
            categories: categories,
          });
        });
      }
    });
  }

  return results;
}

function generateHTML(data, config) {
  const emojis = ['👤', '🔍', '✏️', '📄', '🔄', '⚡', '✅', '📝', '📊', '🔗'];
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${config.title}</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; min-height: 100vh; }
        .container { max-width: 1400px; margin: 0 auto; background: white; border-radius: 15px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); overflow: hidden; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; text-align: center; position: relative; overflow: hidden; }
        .header::before { content: ""; position: absolute; top: -50%; left: -50%; width: 200%; height: 200%; background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%); animation: pulse 15s infinite; }
        @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
        .header h1 { font-size: 2.5em; margin-bottom: 10px; position: relative; z-index: 1; text-shadow: 2px 2px 4px rgba(0,0,0,0.3); }
        .header .subtitle { font-size: 1.2em; opacity: 0.95; position: relative; z-index: 1; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 25px; padding: 40px; background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); }
        .stat-card { background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); text-align: center; transition: all 0.3s; position: relative; overflow: hidden; }
        .stat-card::before { content: ""; position: absolute; top: 0; left: 0; width: 100%; height: 4px; background: linear-gradient(90deg, #667eea 0%, #764ba2 100%); }
        .stat-card:hover { transform: translateY(-5px); box-shadow: 0 8px 25px rgba(0,0,0,0.15); }
        .stat-card .number { font-size: 3em; font-weight: bold; color: #667eea; margin: 15px 0; }
        .stat-card .label { color: #666; font-size: 1em; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600; }
        .charts-section { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; padding: 40px; background: #f8f9fa; }
        .chart-container { background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.08); }
        .chart-title { font-size: 1.3em; color: #333; margin-bottom: 20px; text-align: center; font-weight: 600; }
        .content { padding: 40px; }
        .functionality { margin-bottom: 45px; background: #fff; padding: 25px; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); transition: all 0.3s; }
        .functionality:hover { box-shadow: 0 5px 20px rgba(0,0,0,0.1); }
        .functionality-title { font-size: 1.6em; color: #333; margin-bottom: 25px; padding-bottom: 15px; border-bottom: 3px solid; border-image: linear-gradient(90deg, #667eea 0%, #764ba2 100%) 1; display: flex; align-items: center; }
        .functionality-title .emoji { margin-right: 12px; font-size: 1.2em; }
        .test-category { margin-bottom: 30px; padding-left: 25px; }
        .category-title { font-size: 1.3em; color: #555; margin-bottom: 18px; font-weight: 600; position: relative; padding-left: 15px; }
        .category-title::before { content: ""; position: absolute; left: 0; top: 50%; transform: translateY(-50%); width: 4px; height: 70%; background: linear-gradient(180deg, #667eea 0%, #764ba2 100%); border-radius: 2px; }
        .test-item { display: flex; align-items: center; padding: 15px 20px; margin: 10px 0; background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); border-radius: 8px; transition: all 0.3s; }
        .test-item.pass { border-left: 4px solid #28a745; }
        .test-item.fail { border-left: 4px solid #dc3545; }
        .test-item:hover { background: linear-gradient(135deg, #e9ecef 0%, #dee2e6 100%); transform: translateX(8px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
        .test-item .icon { font-size: 1.8em; margin-right: 18px; animation: checkmark 0.5s ease-in-out; }
        @keyframes checkmark { 0% { transform: scale(0); } 50% { transform: scale(1.2); } 100% { transform: scale(1); } }
        .test-item .icon.pass { color: #28a745; }
        .test-item .icon.fail { color: #dc3545; }
        .test-item .text { flex: 1; color: #333; font-size: 1.05em; }
        .footer { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white; }
        .pass-badge { background: #28a745; color: white; padding: 15px 35px; border-radius: 30px; font-weight: bold; display: inline-block; font-size: 1.2em; box-shadow: 0 4px 15px rgba(40, 167, 69, 0.3); animation: pulse-badge 2s infinite; }
        .fail-badge { background: #dc3545; }
        @keyframes pulse-badge { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
        .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-top: 20px; }
        .mini-stat { background: rgba(255,255,255,0.1); padding: 15px; border-radius: 8px; }
        .mini-stat-value { font-size: 1.5em; font-weight: bold; }
        .mini-stat-label { font-size: 0.9em; opacity: 0.9; margin-top: 5px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🧪 ${config.title}</h1>
            <div class="subtitle">${config.subtitle}</div>
        </div>
        
        <div class="summary">
            <div class="stat-card">
                <div class="label">Total Tests</div>
                <div class="number">${data.totalTests}</div>
            </div>
            <div class="stat-card">
                <div class="label">Passed Tests</div>
                <div class="number" style="color: #28a745;">${data.passedTests}</div>
            </div>
            <div class="stat-card">
                <div class="label">Failed Tests</div>
                <div class="number" style="color: #dc3545;">${data.failedTests}</div>
            </div>
            <div class="stat-card">
                <div class="label">Success Rate</div>
                <div class="number" style="color: ${data.successRate === 100 ? '#28a745' : '#ffc107'};">${data.successRate}%</div>
            </div>
        </div>

        ${data.categories.happyPath + data.categories.errorPaths + data.categories.edgeCases > 0 ? `
        <div class="charts-section">
            <div class="chart-container">
                <div class="chart-title">Test Distribution by Category</div>
                <canvas id="categoryChart"></canvas>
            </div>
            <div class="chart-container">
                <div class="chart-title">Tests by Functionality</div>
                <canvas id="functionalityChart"></canvas>
            </div>
        </div>
        ` : ''}
        
        <div class="content">
            ${data.functionalities.map((func, idx) => `
            <div class="functionality">
                <div class="functionality-title"><span class="emoji">${emojis[idx % emojis.length]}</span> ${func.name}</div>
                ${func.categories.map(category => `
                <div class="test-category">
                    <div class="category-title">${category.name}</div>
                    ${category.tests.map(test => `
                    <div class="test-item ${test.status}">
                        <div class="icon ${test.status}">${test.status === 'passed' ? '✓' : '✗'}</div>
                        <div class="text">${test.title}</div>
                    </div>
                    `).join('')}
                </div>
                `).join('')}
            </div>
            `).join('')}
        </div>
        
        <div class="footer">
            <div class="pass-badge ${data.failedTests > 0 ? 'fail-badge' : ''}">${data.failedTests === 0 ? '✓' : '✗'} ${data.failedTests === 0 ? 'ALL TESTS PASSED' : 'SOME TESTS FAILED'}</div>
            <div class="stats-grid">
                <div class="mini-stat">
                    <div class="mini-stat-value">${data.functionalities.length}</div>
                    <div class="mini-stat-label">Functionalities</div>
                </div>
                <div class="mini-stat">
                    <div class="mini-stat-value">${data.passedTests}/${data.totalTests}</div>
                    <div class="mini-stat-label">Pass Rate</div>
                </div>
                <div class="mini-stat">
                    <div class="mini-stat-value">${data.successRate}%</div>
                    <div class="mini-stat-label">Success</div>
                </div>
            </div>
            <p style="margin-top: 20px; opacity: 0.9;">Generated with Jest HTML Report Pro | Powered by Chart.js</p>
        </div>
    </div>

    <script>
        ${data.categories.happyPath + data.categories.errorPaths + data.categories.edgeCases > 0 ? `
        // Category Distribution Chart
        const categoryCtx = document.getElementById("categoryChart").getContext("2d");
        new Chart(categoryCtx, {
            type: "doughnut",
            data: {
                labels: ["Happy Path", "Error Paths", "Edge Cases"],
                datasets: [{
                    data: [${data.categories.happyPath}, ${data.categories.errorPaths}, ${data.categories.edgeCases}],
                    backgroundColor: [
                        "rgba(102, 126, 234, 0.8)",
                        "rgba(118, 75, 162, 0.8)",
                        "rgba(40, 167, 69, 0.8)"
                    ],
                    borderColor: [
                        "rgba(102, 126, 234, 1)",
                        "rgba(118, 75, 162, 1)",
                        "rgba(40, 167, 69, 1)"
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: "bottom",
                        labels: { font: { size: 14 }, padding: 15 }
                    }
                }
            }
        });

        // Functionality Tests Chart
        const funcCtx = document.getElementById("functionalityChart").getContext("2d");
        const funcData = ${JSON.stringify(data.functionalities.map(f => ({
          name: f.name.length > 15 ? f.name.substring(0, 15) + '...' : f.name,
          count: f.categories.reduce((sum, cat) => sum + cat.tests.length, 0)
        })))};
        
        new Chart(funcCtx, {
            type: "bar",
            data: {
                labels: funcData.map(f => f.name),
                datasets: [{
                    label: "Number of Tests",
                    data: funcData.map(f => f.count),
                    backgroundColor: "rgba(102, 126, 234, 0.7)",
                    borderColor: "rgba(102, 126, 234, 1)",
                    borderWidth: 2,
                    borderRadius: 5
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { stepSize: 1 }
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });
        ` : ''}
    </script>
</body>
</html>`;
}

function generateReport(jestResults, config = {}) {
  const defaultConfig = {
    title: 'Test Report',
    subtitle: `Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`,
  };

  const mergedConfig = { ...defaultConfig, ...config };
  const parsedData = parseJestResults(jestResults);
  return generateHTML(parsedData, mergedConfig);
}

module.exports = {
  generateReport,
  parseJestResults,
  generateHTML,
};
