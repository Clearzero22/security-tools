#!/usr/bin/env bun
/**
 * Security Tools Demo - Quick demonstration of all tools
 */

console.log('🔐 Security Tools Collection - Demo\n');
console.log('═════════════════════════════════════════════════════\n');

console.log('Available Tools:\n');

console.log('1. 📡 Port Scanner');
console.log('   Scan for open ports and services');
console.log('   Usage: bun run scan <host> [startPort] [endPort]');
console.log('   Example: bun run scan localhost 1 100\n');

console.log('2. 🔒 HTTP Header Analyzer');
console.log('   Check security headers configuration');
console.log('   Usage: bun run headers <url>');
console.log('   Example: bun run headers https://example.com\n');

console.log('3. 📁 Directory Scanner');
console.log('   Discover hidden files and directories');
console.log('   Usage: bun run dirscan <url>');
console.log('   Example: bun run dirscan https://example.com\n');

console.log('4. 💉 SQL Injection Tester');
console.log('   Test for SQL injection vulnerabilities');
console.log('   Usage: bun run sqli <url>');
console.log('   Example: bun run sqli "https://example.com/page?id=1"\n');

console.log('═════════════════════════════════════════════════════\n');

console.log('⚠️  IMPORTANT REMINDER:\n');
console.log('• Only use these tools on systems you own or have permission to test');
console.log('• Unauthorized testing is illegal and unethical');
console.log('• These tools are for educational purposes only');
console.log('• Always follow responsible disclosure practices\n');

console.log('📚 Quick Test Examples:\n');
console.log('1. Scan your local machine:');
console.log('   bun run scan localhost 1 1000\n');

console.log('2. Check a website\'s security headers:');
console.log('   bun run headers https://httpbin.org\n');

console.log('3. Scan for common directories:');
console.log('   bun run dirscan https://httpbin.org\n');

console.log('\n🔐 Stay safe and keep learning!\n');
