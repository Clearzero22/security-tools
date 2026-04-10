# 🔐 Security Tools Collection

网络安全工具集合 - 专为学习和教育目的设计

## 🚀 快速开始

### 安装依赖
```bash
bun install
```

## 🛠️ 工具列表

### 1. 端口扫描器 (Port Scanner)
发现目标主机上开放的网络服务。

```bash
# 扫描常用端口 (1-1024)
bun run scan example.com

# 扫描指定端口范围
bun run scan 192.168.1.1 1 1000

# 扫描本地主机
bun run scan localhost 20 100
```

**功能特性：**
- ✅ 并发扫描提高效率
- ✅ 超时控制防止阻塞
- ✅ 自动识别常见服务
- ✅ 延迟测量
- ✅ 详细的扫描报告

### 2. HTTP头分析器 (Header Analyzer)
检查网站的安全头配置。

```bash
# 分析网站安全头
bun run headers example.com

# 分析特定URL
bun run headers https://api.example.com/v1
```

**检查项目：**
- 🔒 安全头配置 (HSTS, CSP, X-Frame-Options等)
- ⚠️ 信息泄露问题
- 📊 安全评分系统
- 💡 详细的安全建议

### 3. 目录扫描器 (Directory Scanner)
发现隐藏的文件和目录。

```bash
# 扫描网站目录
bun run dirscan https://example.com

# 扫描本地测试环境
bun run dirscan http://localhost:8080
```

**扫描内容：**
- 📁 管理后台和面板
- ⚙️ 配置文件
- 💾 备份文件
- 🔧 开发端点
- 📋 常见Web路径

### 4. SQL注入测试器 (SQL Injection Tester)
教育性SQL注入漏洞检测工具。

```bash
# 测试URL参数
bun run sqli "https://example.com/page?id=1"

# 测试特定参数
bun run sqli "https://example.com/search" id query
```

**测试技术：**
- 💉 基础SQL注入
- ⏱️ 时间盲注
- 🔀 布尔盲注
- 📊 错误注入
- 🔗 Union查询注入

## 📚 学习要点

### 网络安全基础
1. **端口与服务** - 不同端口号对应不同的网络服务
2. **HTTP协议** - 请求/响应结构、头部字段
3. **注入攻击** - SQL注入原理和防护方法
4. **信息收集** - 被动和主动信息收集技术

### 编程技能
1. **异步编程** - Promise 和 async/await
2. **网络编程** - HTTP请求、Socket连接
3. **并发处理** - 批处理和并发控制
4. **错误处理** - 优雅处理网络异常

### 安全思维
1. **攻击者视角** - 了解攻击技术才能更好防护
2. **防御深度** - 多层防护策略
3. **最小权限** - 限制暴露面
4. **安全开发生命周期** - 从设计阶段考虑安全

## ⚠️ 重要法律和道德提醒

**绝对重要：**
- ✅ 只扫描自己拥有的设备或获得明确授权的系统
- ❌ 未经授权扫描他人设备是违法行为
- 🎓 建议在隔离的虚拟机环境中测试
- 📖 本工具仅供学习和教育目的使用
- ⚖️ 违反计算机犯罪法律可能导致严重后果

## 🎯 推荐学习路线

### 初级阶段
1. **理解工具原理** - 学习网络基础和HTTP协议
2. **本地测试** - 在虚拟机中搭建测试环境
3. **代码阅读** - 理解每个工具的实现原理
4. **基础防护** - 学习基本的安全配置

### 中级阶段
1. **扩展工具** - 添加新功能和检测规则
2. **真实环境** - 在授权的测试环境中练习
3. **漏洞研究** - 学习公开漏洞的案例分析
4. **防护技术** - 学习WAF、IDS等防护设备

### 高级阶段
1. **漏洞挖掘** - 参与负责任的漏洞披露
2. **工具开发** - 开发自己的安全工具
3. **安全研究** - 深入研究特定领域的安全
4. **认证考试** - 考取CEH、OSCP等专业认证

## 📖 推荐学习资源

### 在线平台
- [PortSwigger Web Security Academy](https://portswigger.net/web-security) - 免费Web安全学习
- [OWASP Top 10](https://owasp.org/www-project-top-ten/) - Web应用安全风险
- [Hack The Box](https://www.hackthebox.com/) - 实战渗透测试练习
- [TryHackMe](https://tryhackme.com/) - 适合初学者的安全学习平台

### 书籍推荐
- 《Web应用安全权威指南》
- 《Metasploit渗透测试指南》
- 《Python黑帽子：黑客与渗透测试编程之道》
- 《SQL注入与防御》

### 实践环境
- **DVWA** (Damn Vulnerable Web Application) - 易受攻击的Web应用
- **OWASP Juice Shop** - 现代化的Web安全练习平台
- **Metasploitable** - 易受攻击的Linux系统
- **WebGoat** - Java Web应用安全练习

## 🚀 下一步计划

1. **完善现有工具** - 增加更多检测规则和功能
2. **新工具开发** - XSS检测器、子域名枚举等
3. **报告生成** - 生成专业的安全测试报告
4. **GUI界面** - 开发图形化界面
5. **集成框架** - 将工具集成到统一框架中

## 📞 支持与贡献

这是一个教育项目，欢迎：
- 📝 报告bug和问题
- 💡 提出改进建议
- 🔧 贡献代码和新工具
- 📚 分享学习经验

---

**记住：** 网络安全技术应该用于保护而非破坏。永远遵守法律和道德规范！

🔐 **Happy Learning & Stay Safe!**
