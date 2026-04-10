#!/usr/bin/env bun
/**
 * Directory Scanner - Discover hidden files and directories
 * Usage: bun run dir-scanner.ts <url>
 */

interface DirScanResult {
  path: string;
  status: number;
  size?: number;
  contentType?: string;
}

interface DirScanOptions {
  url: string;
  wordlist: string[];
  timeout: number;
  concurrency: number;
  userAgent: string;
}

// 常见的目录和文件字典
const COMMON_PATHS = [
  // 管理后台
  'admin', 'administrator', 'admin-panel', 'admin/login', 'admin/dashboard',
  'wp-admin', 'phpmyadmin', 'mysql', 'sql', 'database',
  'cpanel', 'panel', 'control', 'dashboard', 'backend',

  // 开发相关
  'api', 'graphql', 'rest', 'v1', 'v2', 'v3', 'api/v1', 'api/v2',
  'test', 'testing', 'dev', 'staging', 'demo', 'beta',
  'debug', 'console', 'shell', 'terminal', 'cli',

  // 配置文件
  'config', 'configuration', 'settings', 'options', 'preferences',
  '.env', '.env.local', '.env.development', '.env.production',
  'config.php', 'config.ini', 'config.json', 'config.yaml',
  'web.config', 'application.properties',

  // 敏感文件
  'robots.txt', 'sitemap.xml', '.htaccess', '.git',
  'readme', 'changelog', 'license', 'install', 'setup',
  'backup', 'backup.sql', 'backup.zip', 'backup.tar.gz',
  'dump.sql', 'database.sql', 'db.sql', 'data.sql',

  // 日志和临时文件
  'logs', 'log', 'tmp', 'temp', 'cache', 'sessions',
  'error.log', 'access.log', 'debug.log', 'php_errors.log',
  'console.log', 'logs/error', 'logs/access',

  // 上传和下载
  'upload', 'uploads', 'upload.php', 'upload.html',
  'download', 'downloads', 'files', 'static', 'assets',
  'images', 'img', 'css', 'js', 'fonts', 'media',

  // 常见文件
  'index.php', 'index.html', 'index.jsp', 'index.aspx',
  'readme.html', 'readme.txt', 'license.txt', 'install.php',
  'login', 'login.php', 'signin', 'signin.php',
  'register', 'register.php', 'signup', 'signup.php',
  'contact', 'contact.php', 'about', 'about.php',

  // 其他常见路径
  'docs', 'documentation', 'help', 'support', 'faq',
  'search', 'user', 'users', 'profile', 'account',
  'cart', 'checkout', 'payment', 'order', 'orders',
  'blog', 'news', 'articles', 'posts', 'archive'
];

/**
 * 扫描单个路径
 */
async function scanPath(
  baseUrl: string,
  path: string,
  timeout: number,
  userAgent: string
): Promise<DirScanResult | null> {
  const url = `${baseUrl}/${path}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': userAgent
      },
      signal: controller.signal,
      redirect: 'manual'
    });

    clearTimeout(timeoutId);

    // 只记录成功的响应
    if (response.status !== 404) {
      const size = response.headers.get('content-length');
      const contentType = response.headers.get('content-type') || undefined;

      return {
        path: `/${path}`,
        status: response.status,
        size: size ? parseInt(size) : undefined,
        contentType
      };
    }

    return null;

  } catch (error) {
    // 忽略错误，返回null
    return null;
  }
}

/**
 * 批量扫描路径
 */
async function scanPaths(options: DirScanOptions): Promise<DirScanResult[]> {
  const { url, wordlist, timeout, concurrency, userAgent } = options;
  const results: DirScanResult[] = [];

  console.log(`🎯 Target: ${url}`);
  console.log(`📝 Wordlist size: ${wordlist.length} paths`);
  console.log(`⚡ Concurrency: ${concurrency}, Timeout: ${timeout}ms\n`);

  // 分批并发扫描
  for (let i = 0; i < wordlist.length; i += concurrency) {
    const batch = wordlist.slice(i, i + concurrency);
    const batchPromises = batch.map(path =>
      scanPath(url, path, timeout, userAgent)
    );

    const batchResults = await Promise.all(batchPromises);
    const validResults = batchResults.filter((r): r is DirScanResult => r !== null);

    results.push(...validResults);

    // 实时显示发现的路径
    validResults.forEach(result => {
      const statusEmoji = result.status < 400 ? '✅' : result.status < 500 ? '⚠️' : '❌';
      const size = result.size ? ` (${formatSize(result.size)})` : '';
      console.log(`${statusEmoji} [${result.status}] ${result.path}${size}`);
    });

    // 显示进度
    const progress = Math.min(i + concurrency, wordlist.length);
    const found = results.length;
    console.log(`📊 Progress: ${progress}/${wordlist.length} | Found: ${found}\n`);
  }

  return results;
}

/**
 * 格式化文件大小
 */
function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

/**
 * 分析扫描结果
 */
function analyzeResults(results: DirScanResult[]): void {
  if (results.length === 0) {
    console.log('\n😕 No paths found. The target may have proper security measures.');
    return;
  }

  const statusGroups = results.reduce((acc, result) => {
    const statusRange = Math.floor(result.status / 100) * 100;
    if (!acc[statusRange]) acc[statusRange] = [];
    acc[statusRange].push(result);
    return acc;
  }, {} as Record<number, DirScanResult[]>);

  // 2xx 成功响应
  if (statusGroups[200]) {
    console.log('\n✅ SUCCESSFUL PATHS (200):');
    console.log('───────────────────────────────────────────────────');
    statusGroups[200].forEach(result => {
      const size = result.size ? ` | Size: ${formatSize(result.size)}` : '';
      const type = result.contentType ? ` | Type: ${result.contentType}` : '';
      console.log(`   ${result.path}${size}${type}`);
    });
  }

  // 3xx 重定向
  if (statusGroups[300]) {
    console.log('\n↗️  REDIRECTS (3xx):');
    console.log('───────────────────────────────────────────────────');
    statusGroups[300].forEach(result => {
      console.log(`   [${result.status}] ${result.path}`);
    });
  }

  // 4xx 客户端错误
  if (statusGroups[400]) {
    console.log('\n⚠️  CLIENT ERRORS (4xx):');
    console.log('───────────────────────────────────────────────────');
    statusGroups[400].forEach(result => {
      console.log(`   [${result.status}] ${result.path}`);
    });
  }

  // 5xx 服务器错误
  if (statusGroups[500]) {
    console.log('\n❌ SERVER ERRORS (5xx):');
    console.log('───────────────────────────────────────────────────');
    statusGroups[500].forEach(result => {
      console.log(`   [${result.status}] ${result.path}`);
    });
  }

  // 统计信息
  console.log('\n📊 STATISTICS:');
  console.log('───────────────────────────────────────────────────');
  console.log(`Total found: ${results.length}`);

  Object.entries(statusGroups).forEach(([status, paths]) => {
    console.log(`${status}xx responses: ${paths.length}`);
  });
}

/**
 * 主函数
 */
async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log(`
🔐 Directory Scanner - Discover hidden files and directories

Usage:
  bun run dir-scanner.ts <url>

Examples:
  bun run dir-scanner.ts https://example.com
  bun run dir-scanner.ts http://192.168.1.100
  bun run dir-scanner.ts https://api.example.com

This tool scans for:
  • Admin panels and dashboards
  • Configuration files
  • Backup files
  • Development endpoints
  • Sensitive directories
  • Common web paths

⚠️  Warning: Only scan authorized targets!
    `);
    process.exit(1);
  }

  const url = args[0].replace(/\/$/, ''); // 移除尾部斜杠

  const options: DirScanOptions = {
    url,
    wordlist: COMMON_PATHS,
    timeout: 5000,
    concurrency: 20,
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  };

  console.log('🔐 Starting Directory Scanner...\n');

  try {
    const results = await scanPaths(options);

    console.log('\n═════════════════════════════════════════════════════');
    console.log('📋 SCAN RESULTS');
    console.log('═════════════════════════════════════════════════════');

    analyzeResults(results);

    console.log('\n═════════════════════════════════════════════════════');

    // 安全建议
    if (results.length > 0) {
      console.log('\n💡 SECURITY RECOMMENDATIONS:');
      console.log('───────────────────────────────────────────────────');
      console.log('1. Remove or restrict access to sensitive paths');
      console.log('2. Use strong authentication for admin panels');
      console.log('3. Disable directory listing');
      console.log('4. Implement proper access controls');
      console.log('5. Keep software updated to patch vulnerabilities');
      console.log('6. Use security headers to prevent information disclosure');
    }

  } catch (error) {
    console.error(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    process.exit(1);
  }
}

// 运行主函数
main().catch(console.error);
