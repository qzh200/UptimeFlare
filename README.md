# UptimeFlare

一个完全跑在 **Cloudflare Workers** 上的 uptime 监控 + 状态页方案：无服务器、自带好看的前端、
零运维成本。

> GitHub：<https://github.com/lyc8503/UptimeFlare>

## 这是什么

UptimeFlare 让你用一个 `uptime.config.ts` 文件描述"我要监控哪些目标、各自怎么算挂、
挂了通知谁"，Cloudflare Workers 替你按 1 分钟的频率去全球 310+ 个城市打这些目标，
把结果记到 D1，再渲染出一个公开 / 半公开的状态页。

整套东西**不需要任何本地工具**——不装 Node、不买服务器、不养数据库；只要在 Cloudflare
Dashboard 上点几下就能上线。

## ⚠️ 重要：安全公告 2026/03/04

修复了一处可能将 `uptime.config.ts` 里的监控配置与凭据泄露给客户端的漏洞
（[CVE-2026-29779](https://github.com/lyc8503/UptimeFlare/security/advisories/GHSA-36q9-v7p3-vj6v)）。

**影响范围**：2025-09-21（commit `41257c6` 起）至 2026-03-04 之间的版本。

**强烈建议**：受影响用户立即升级到最新版本，并 review 自己的 `uptime.config.ts` 里是否
存过任何敏感凭据。

## 近期更新

**2026/01/03**：

- 存储后端从 **KV 迁移到 D1**，顺手解决了长期以来的性能问题
- Terraform 的 Cloudflare provider 升级到 v5
- 改进了部署流程
- 新用户直接部署即可；老用户走自动迁移脚本即可

## 功能特性

### 监控能力

- 最多 50 个监控项，1 分钟精度
- 全球 [310+ 城市](https://www.cloudflare.com/network/) 节点
- 支持 **HTTP / HTTPS / TCP** 端口监控
- 最多 **90 天** uptime 历史 + 可用率统计
- HTTP(s) 请求方法、头、体均可自定义
- HTTP(s) 状态码 + 关键字检查可自定义
- 宕机通知支持 [100+ 渠道](https://github.com/caronc/apprise/wiki)（Telegram / Discord /
  Slack / 邮件 / Webhook …）
- 自定义 Webhook
- 多语言支持（中文 / 英文）

### 状态页

- 所有类型监控均提供可交互的 **ping（响应时间）图表**
- 计划维护公告 + **故障历史**页
- 响应式 UI，跟随系统亮 / 暗主题
- 状态页高度可定制
- 支持自有域名（CNAME）
- 可选密码保护（私有状态页）
- 用于获取实时状态的 **JSON API**

## 在线演示

上游作者的状态页：<https://uptimeflare.pages.dev/>

![桌面端 - 浅色主题](docs/desktop.png)

## 快速入门

所有文档在 [Wiki](https://github.com/lyc8503/UptimeFlare/wiki)，**全程不需要本地工具**，
按步骤在浏览器里点完即可上线。

## 升级已有部署

参考 [同步上游更新流程](https://github.com/lyc8503/UptimeFlare/wiki/Synchronize-updates-from-upstream)。

迁移到 D1 的脚本也是这一步里的一部分。

## 开发者

想贡献新功能、或者基于自己的部署再做定制，先看
[开发者文档](https://github.com/lyc8503/UptimeFlare/wiki/How-to-develop)。

## 新功能（TODO 进展）

### 已完成

- [x] 为监控项指定地区
- [x] TCP `opened` 状态判断
- [x] 通过 apprise 支持多种通知渠道
- [x] 用更易懂的示例补全文档
- [x] 通知宽限期
- [x] 故障历史
- [x] 改进 `checkLocationWorkerRoute` 并修复偶发的 `proxy failed`
- [x] 分组
- [x] 自动清理过期故障记录
- [x] 兼容性日期更新
- [x] 计划维护（含 IIFE、即将到来的维护）
- [x] 迁移到 Terraform Cloudflare provider v5
- [x] **Cloudflare D1 数据库**（替代 KV）
- [x] 更简化的配置示例
- [x] 通用 Webhook 升级
- [x] 默认 UA
- [x] 可自定义页脚
- [x] 新的头部 logo
- [x] 改进 CPU 时间占用
- [x] 本地部署（文档 WIP）
- [x] 增加开发者文档

### 还没做

- [ ] SSL 证书检查
- [ ] 通过代理实现 ICMP？

## 许可

遵循上游仓库 [LICENSE](https://github.com/lyc8503/UptimeFlare)。
