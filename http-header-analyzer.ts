#!/usr/bin/env bun
/**
 * HTTP Header Analyzer - Security header inspection tool
 * Usage: bun run http-header-analyzer.ts <url>
 */

interface SecurityHeader {
  name: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  recommendation: string;
}

interface AnalysisResult {
  url: string;
  statusCode: number;
  headers: Record<string, string>;
  missingSecurityHeaders: SecurityHeader[];
  presentSecurityHeaders: string[];
  issues: string[];
  score: number;
}

// 安全头部检查规则
const SECURITY_HEADERS: SecurityHeader[] = [
  {
    name: 'Strict-Transport-Security',
    description: '强制使用HTTPS连接',
    severity: 'critical',
    recommendation: 'max-age=31536000; includeSubDomains; preload'
  },
  {
    name: 'Content-Security-Policy',
    description: '防止XSS、点击劫持等攻击',
    severity: 'critical',
    recommendation: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'"
  },
  {
    name: 'X-Frame-Options',
    description: '防止点击劫持攻击',
    severity: 'high',
    recommendation: 'DENY 或 SAMEORIGIN'
  },
  {
    name: 'X-Content-Type-Options',
    description: '防止MIME类型嗅探',
    severity: 'medium',
    recommendation: 'nosniff'
  },
  {
    name: 'X-XSS-Protection',
    description: '启用浏览器XSS过滤',
    severity: 'medium',
    recommendation: '1; mode=block'
  },
  {
    name: 'Referrer-Policy',
    description: '控制Referrer信息泄露',
    severity: 'medium',
    recommendation: 'strict-origin-when-cross-origin'
  },
  {
    name: 'Permissions-Policy',
    description: '控制浏览器功能权限',
    severity: 'low',
    recommendation: 'geolocation=(), microphone=(), camera=()'
  },
  {
    name: 'Cross-Origin-Opener-Policy',
    description: '隔离跨源窗口',
    severity: 'low',
    recommendation: 'same-origin'
  },
  {
    name: 'Cross-Origin-Resource-Policy',
    description: '控制跨源资源访问',
    severity: 'low',
    recommendation: 'same-origin'
  }
];

// 信息泄露头部检查
const INFO_LEAK_HEADERS = [
  { name: 'Server', severity: 'info', description: '服务器版本信息泄露' },
  { name: 'X-Powered-By', severity: 'info', description: '技术栈信息泄露' },
  { name: 'X-AspNet-Version', severity: 'info', description: 'ASP.NET版本信息' },
  { name: 'X-AspNetMvc-Version', severity: 'info', description: 'ASP.NET MVC版本' }
];

/**
 * 分析HTTP头部
 */
async function analyzeHeaders(url: string): Promise<AnalysisResult> {
  try {
    // 标准化URL
    const targetUrl = url.startsWith('http') ? url : `https://${url}`;

    const response = await fetch(targetUrl, {
      redirect: 'follow',
      headers: {
        'User-Agent': 'Security-Scanner/1.0'
      }
    });

    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });

    const missingHeaders: SecurityHeader[] = [];
    const presentHeaders: string[] = [];
    const issues: string[] = [];
    let score = 100;

    // 检查安全头部
    for (const securityHeader of SECURITY_HEADERS) {
      if (headers[securityHeader.name]) {
        presentHeaders.push(securityHeader.name);
        // 根据严重程度评分
        switch (securityHeader.severity) {
          case 'critical': score += 5; break;
          case 'high': score += 3; break;
          case 'medium': score += 2; break;
          case 'low': score += 1; break;
        }
      } else {
        missingHeaders.push(securityHeader);
        // 根据严重程度扣分
        switch (securityHeader.severity) {
          case 'critical': score -= 10; break;
          case 'high': score -= 5; break;
          case 'medium': score -= 3; break;
          case 'low': score -= 1; break;
        }
      }
    }

    // 检查信息泄露
    for (const leakHeader of INFO_LEAK_HEADERS) {
      if (headers[leakHeader.name]) {
        issues.push(
          `⚠️  ${leakHeader.name}: ${leakHeader.description} - "${headers[leakHeader.name]}"`
        );
        score -= 2;
      }
    }

    // 确保分数在合理范围内
    score = Math.max(0, Math.min(100, score));

    return {
      url: targetUrl,
      statusCode: response.status,
      headers,
      missingSecurityHeaders: missingHeaders,
      presentSecurityHeaders: presentHeaders,
      issues,
      score
    };

  } catch (error) {
    throw new Error(`Failed to analyze ${url}: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * 格式化并显示分析结果
 */
function displayResults(result: AnalysisResult): void {
  console.log('\n═════════════════════════════════════════════════════');
  console.log('🔐 HTTP Header Security Analysis');
  console.log('═════════════════════════════════════════════════════\n');

  console.log(`📊 Target: ${result.url}`);
  console.log(`📡 Status: ${result.statusCode}`);
  console.log(`🎯 Security Score: ${result.score}/100`);

  // 安全评分等级
  let grade = 'F';
  let emoji = '🔴';
  if (result.score >= 90) { grade = 'A+'; emoji = '🟢'; }
  else if (result.score >= 80) { grade = 'A'; emoji = '🟢'; }
  else if (result.score >= 70) { grade = 'B'; emoji = '🟡'; }
  else if (result.score >= 60) { grade = 'C'; emoji = '🟠'; }
  else if (result.score >= 50) { grade = 'D'; emoji = '🔴'; }

  console.log(`📈 Grade: ${emoji} ${grade}\n`);

  // 缺失的安全头部
  if (result.missingSecurityHeaders.length > 0) {
    console.log('❌ Missing Security Headers:');
    console.log('───────────────────────────────────────────────────');

    // 按严重程度分组
    const critical = result.missingSecurityHeaders.filter(h => h.severity === 'critical');
    const high = result.missingSecurityHeaders.filter(h => h.severity === 'high');
    const medium = result.missingSecurityHeaders.filter(h => h.severity === 'medium');
    const low = result.missingSecurityHeaders.filter(h => h.severity === 'low');

    const displayHeaders = (headers: SecurityHeader[], indent: string = '') => {
      headers.forEach(h => {
        console.log(`${indent}🔸 ${h.name}`);
        console.log(`${indent}   ${h.description}`);
        console.log(`${indent}   💡 建议: ${h.recommendation}\n`);
      });
    };

    if (critical.length > 0) displayHeaders(critical, '');
    if (high.length > 0) displayHeaders(high, '');
    if (medium.length > 0) displayHeaders(medium, '  ');
    if (low.length > 0) displayHeaders(low, '    ');
  }

  // 已存在的安全头部
  if (result.presentSecurityHeaders.length > 0) {
    console.log('✅ Present Security Headers:');
    console.log('───────────────────────────────────────────────────');
    result.presentSecurityHeaders.forEach(header => {
      const value = result.headers[header];
      console.log(`✓ ${header}: ${value.substring(0, 50)}${value.length > 50 ? '...' : ''}`);
    });
    console.log();
  }

  // 信息泄露问题
  if (result.issues.length > 0) {
    console.log('⚠️  Information Disclosure Issues:');
    console.log('───────────────────────────────────────────────────');
    result.issues.forEach(issue => console.log(issue));
    console.log();
  }

  // 所有响应头部
  console.log('📋 All Response Headers:');
  console.log('───────────────────────────────────────────────────');
  Object.entries(result.headers).forEach(([key, value]) => {
    console.log(`${key}: ${value}`);
  });

  console.log('\n═════════════════════════════════════════════════════');
}

/**
 * 主函数
 */
async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log(`
🔐 HTTP Header Analyzer - Security header inspection tool

Usage:
  bun run http-header-analyzer.ts <url>

Examples:
  bun run http-header-analyzer.ts example.com
  bun run http-header-analyzer.ts https://example.com
  bun run http-header-analyzer.ts https://api.example.com/v1

This tool checks for:
  • Security headers (HSTS, CSP, X-Frame-Options, etc.)
  • Information disclosure issues
  • Best practices compliance
    `);
    process.exit(1);
  }

  const url = args[0];

  console.log('🔐 Starting HTTP Header Analysis...\n');

  try {
    const result = await analyzeHeaders(url);
    displayResults(result);
  } catch (error) {
    console.error(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    process.exit(1);
  }
}

// 运行主函数
main().catch(console.error);
