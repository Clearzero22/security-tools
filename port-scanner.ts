#!/usr/bin/env bun
/**
 * Port Scanner - Simple network port scanning tool
 * Usage: bun run port-scanner.ts <host> [startPort] [endPort]
 */

interface ScanResult {
  port: number;
  status: 'open' | 'closed' | 'filtered';
  service?: string;
  latency?: number;
}

interface ScanOptions {
  host: string;
  startPort: number;
  endPort: number;
  timeout: number;
  concurrency: number;
}

// 常用服务端口映射
const COMMON_SERVICES: Record<number, string> = {
  21: 'FTP',
  22: 'SSH',
  23: 'Telnet',
  25: 'SMTP',
  53: 'DNS',
  80: 'HTTP',
  110: 'POP3',
  143: 'IMAP',
  443: 'HTTPS',
  445: 'SMB',
  3306: 'MySQL',
  3389: 'RDP',
  5432: 'PostgreSQL',
  6379: 'Redis',
  8080: 'HTTP-Proxy',
  27017: 'MongoDB',
};

/**
 * 扫描单个端口
 */
async function scanPort(host: string, port: number, timeout: number): Promise<ScanResult> {
  const startTime = Date.now();

  try {
    const socket = await Bun.connect({
      hostname: host,
      port: port,
      timeout: timeout,
    });

    const latency = Date.now() - startTime;
    socket.end(); // 关闭连接

    return {
      port,
      status: 'open',
      service: COMMON_SERVICES[port],
      latency,
    };
  } catch (error) {
    const latency = Date.now() - startTime;

    // 区分关闭和过滤状态
    if (error instanceof Error) {
      if (error.message.includes('timeout') || error.message.includes('refused')) {
        return {
          port,
          status: 'closed',
          latency,
        };
      }
    }

    return {
      port,
      status: 'filtered',
      latency,
    };
  }
}

/**
 * 批量扫描端口
 */
async function scanPorts(options: ScanOptions): Promise<ScanResult[]> {
  const { host, startPort, endPort, timeout, concurrency } = options;
  const results: ScanResult[] = [];
  const ports = Array.from(
    { length: endPort - startPort + 1 },
    (_, i) => startPort + i
  );

  console.log(`🎯 Scanning ${host} from port ${startPort} to ${endPort}`);
  console.log(`⚡ Concurrency: ${concurrency}, Timeout: ${timeout}ms\n`);

  // 分批并发扫描
  for (let i = 0; i < ports.length; i += concurrency) {
    const batch = ports.slice(i, i + concurrency);
    const batchPromises = batch.map(port =>
      scanPort(host, port, timeout)
    );

    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);

    // 显示进度
    const progress = Math.min(i + concurrency, ports.length);
    // 使用 console.log 避免 TypeScript 类型问题
    if (progress % 100 === 0 || progress === ports.length) {
      console.log(`📊 Progress: ${progress}/${ports.length} ports scanned`);
    }
  }

  console.log('\n'); // 换行
  return results;
}

/**
 * 格式化并显示扫描结果
 */
function displayResults(results: ScanResult[], host: string): void {
  const openPorts = results.filter(r => r.status === 'open');
  const closedPorts = results.filter(r => r.status === 'closed');
  const filteredPorts = results.filter(r => r.status === 'filtered');

  console.log('═════════════════════════════════════════════════════');
  console.log(`📋 Scan Report for ${host}`);
  console.log('═════════════════════════════════════════════════════\n');

  if (openPorts.length > 0) {
    console.log('✅ OPEN PORTS:');
    console.log('───────────────────────────────────────────────────');
    console.log('PORT\t\tSERVICE\t\tLATENCY');
    console.log('────\t\t───────\t\t───────');

    openPorts.forEach(result => {
      const port = result.port.toString().padEnd(8);
      const service = (result.service || 'unknown').padEnd(8);
      const latency = `${result.latency}ms`.padEnd(8);
      console.log(`${port}\t${service}\t${latency}`);
    });

    console.log();
  }

  console.log('📊 SUMMARY:');
  console.log('───────────────────────────────────────────────────');
  console.log(`Open:     ${openPorts.length}`);
  console.log(`Closed:   ${closedPorts.length}`);
  console.log(`Filtered: ${filteredPorts.length}`);
  console.log('───────────────────────────────────────────────────');
}

/**
 * 主函数
 */
async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log(`
🔐 Port Scanner - Network Security Tool

Usage:
  bun run port-scanner.ts <host> [startPort] [endPort]

Examples:
  bun run port-scanner.ts example.com
  bun run port-scanner.ts 192.168.1.1 1 1000
  bun run port-scanner.ts localhost 20 100

Options:
  host        Target hostname or IP address
  startPort   Starting port (default: 1)
  endPort     Ending port (default: 1024)
    `);
    process.exit(1);
  }

  const host = args[0];
  const startPort = parseInt(args[1]) || 1;
  const endPort = parseInt(args[2]) || 1024;

  const options: ScanOptions = {
    host,
    startPort: Math.max(1, startPort),
    endPort: Math.min(65535, endPort),
    timeout: 1000,
    concurrency: 50,
  };

  console.log('🔐 Starting Port Scanner...\n');

  const results = await scanPorts(options);
  displayResults(results, host);
}

// 运行主函数
main().catch(console.error);
