
 // Version: 2026.12.10-iOS-v5.1-Stable
// 适用客户端: iOS Clash Mi（Mihomo / Clash Meta 内核）
// 设计目标: iOS 轻量化、防后台清理；保留 Apple 推送与系统服务例外。
// 注意: 本脚本会覆盖订阅中的 proxy-groups / rules / rule-providers / dns / tun / sniffer。

function main(config) {
  return buildBaseConfig(config, {
    tunStack: "mixed",
    testInterval: 600,
    extraFakeIpFilter: [
      "+.push.apple.com",
      "+.icloud.com",
      "+.icloud-content.com",
      "+.mzstatic.com",
      "+.itunes.apple.com",
      "time.*.apple.com",
      "*.tailscale.com",
      "*.ts.net"
    ],
    extraTunConfig: {
      // iOS 保留非严格路由，降低与系统网络、局域网及其他 VPN 配置冲突的概率。
      "strict-route": false
    },
    ruleProviders: {
      private: {
        type: "http",
        behavior: "domain",
        format: "text",
        url: "https://ghfast.top/https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/private.txt",
        path: "./ruleset/private.txt",
        interval: 86400
      },
      telegramcidr: {
        type: "http",
        behavior: "ipcidr",
        format: "text",
        url: "https://ghfast.top/https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/telegramcidr.txt",
        path: "./ruleset/telegramcidr.txt",
        interval: 86400
      }
    },
    rules: [
      // 1. 本地及私有网络
      "RULE-SET,private,DIRECT",
      "GEOIP,PRIVATE,DIRECT,no-resolve",

      // 2. Apple 推送与时间服务优先直连
      "DOMAIN-SUFFIX,push.apple.com,DIRECT",
      "DOMAIN,time.apple.com,DIRECT",

      // 3. 常见广告域名
      "DOMAIN,s.youtube.com,REJECT",
      "DOMAIN,video-stats.l.google.com,REJECT",
      "DOMAIN-SUFFIX,doubleclick.net,REJECT",
      "DOMAIN-SUFFIX,googleadservices.com,REJECT",
      "DOMAIN-SUFFIX,googlesyndication.com,REJECT",

      // 4. Gemini 专属规则放在 Google 通用规则之前
      "DOMAIN-SUFFIX,generativelanguage.googleapis.com,🤖 AI 服务",
      "DOMAIN-SUFFIX,aistudio.google.com,🤖 AI 服务",
      "DOMAIN-SUFFIX,makersuite.google.com,🤖 AI 服务",
      "DOMAIN-SUFFIX,ai.google.dev,🤖 AI 服务",
      "DOMAIN-SUFFIX,gemini.google.com,🤖 AI 服务",

      // 5. AI 服务
      "GEOSITE,openai,🤖 AI 服务",
      "GEOSITE,anthropic,🤖 AI 服务",
      "DOMAIN-SUFFIX,claude.ai,🤖 AI 服务",
      "DOMAIN-SUFFIX,perplexity.ai,🤖 AI 服务",

      // 6. TikTok / 国外媒体
      "GEOSITE,tiktok,🎵 TikTok",
      "GEOSITE,youtube,🎬 国外媒体",
      "DOMAIN-SUFFIX,googlevideo.com,🎬 国外媒体",
      "GEOSITE,netflix,🎬 国外媒体",
      "GEOSITE,spotify,🎬 国外媒体",

      // 7. Google / GitHub / Telegram
      "GEOSITE,google,🔍 谷歌服务",
      "GEOSITE,github,🚀 节点选择",
      "GEOSITE,telegram,🚀 节点选择",
      "RULE-SET,telegramcidr,🚀 节点选择,no-resolve",

      // 8. Apple / Microsoft / Steam
      "GEOSITE,apple,🍎 苹果服务",
      "GEOSITE,microsoft,🪟 微软服务",
      "GEOSITE,steam,DIRECT",

      // 9. 国内直连与最终兜底
      "GEOSITE,cn,DIRECT",
      "GEOIP,CN,DIRECT,no-resolve",
      "MATCH,🐟 漏网之鱼"
    ]
  });
}

// ================================================================
// 节点过滤与地区配置
// ================================================================

// 过滤机场公告与流量信息伪节点；不按倍率过滤真实节点。
const invalidRegex = /(群|邀请|返利|循环|官网|客服|网站|网址|获取|订阅|到期|下次|重置|剩余流量|已用|联系|邮箱|工单|贩卖|通知|倒卖|防止|无法|说明|特别|教程|关注|更新|作者|加入|超时|失联|\b(USE|USED|TOTAL|EXPIRE|EMAIL|Panel|Channel|Traffic)\b|\d{4}-\d{2}-\d{2})/i;

const qureBase = "https://ghfast.top/https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/";
const perfectIconBase = "https://ghfast.top/https://raw.githubusercontent.com/n0de-sudo/Perfect-Rules/main/Clash/icons/";

const regionConfig = [
  { name: "🇭🇰 香港节点", regex: /香港|🇭🇰|\b(HK|HKG|Hong\s*Kong|HongKong)\b/i, icon: qureBase + "Hong_Kong.png" },
  { name: "🇹🇼 台湾节点", regex: /台湾|台灣|台北|🇹🇼|\b(TW|TWN|TPE|Taiwan|Taipei)\b/i, icon: qureBase + "Taiwan.png" },
  { name: "🇯🇵 日本节点", regex: /日本|东京|大阪|🇯🇵|\b(JP|JPN|NRT|HND|KIX|Japan|Tokyo|Osaka)\b/i, icon: qureBase + "Japan.png" },
  { name: "🇸🇬 新加坡节点", regex: /新加坡|狮城|🇸🇬|\b(SG|SGP|SIN|Singapore)\b/i, icon: qureBase + "Singapore.png" },
  { name: "🇰🇷 韩国节点", regex: /韩国|首尔|🇰🇷|\b(KR|KOR|Korea|Seoul)\b/i, icon: qureBase + "Korea.png" },
  { name: "🇺🇸 美国节点", regex: /美国|洛杉矶|圣何塞|西雅图|硅谷|🇺🇸|\b(US|USA|United\s*States|America|Los\s*Angeles|San\s*Jose|Seattle)\b/i, icon: qureBase + "United_States.png" },
  { name: "🇨🇦 加拿大节点", regex: /加拿大|多伦多|温哥华|🇨🇦|\b(CA|CAN|Canada|Toronto|Vancouver)\b/i, icon: qureBase + "Canada.png" },
  { name: "🇬🇧 英国节点", regex: /英国|伦敦|🇬🇧|\b(UK|GB|GBR|United\s*Kingdom|Britain|London)\b/i, icon: qureBase + "United_Kingdom.png" }
];

function buildBaseConfig(config, platformOptions) {
  // 1. 节点预检查：过滤无效类型、空名称、公告节点，并去重。
  const rawProxies = Array.isArray(config.proxies) ? config.proxies : [];
  const allProxyNames = [...new Set(rawProxies
    .filter(p => p && typeof p.name === "string")
    .map(p => p.name.trim())
    .filter(name =>
      name &&
      name !== "DIRECT" &&
      name !== "REJECT" &&
      !invalidRegex.test(name)
    )
  )];

  // 无有效节点时不生成空策略组，保留原始订阅。
  if (allProxyNames.length === 0) return config;

  // 2. 动态生成地区分组：只有存在真实节点的地区才创建。
  const matchedSet = new Set();
  const regionGroups = [];
  const availableRegionNames = [];

  for (const reg of regionConfig) {
    const matched = allProxyNames.filter(name => reg.regex.test(name));
    if (matched.length > 0) {
      matched.forEach(name => matchedSet.add(name));
      availableRegionNames.push(reg.name);
      regionGroups.push({
        name: reg.name,
        type: "url-test",
        url: "https://www.gstatic.com/generate_204",
        interval: platformOptions.testInterval,
        tolerance: 80,
        timeout: 5000,
        "max-failed-times": 3,
        "expected-status": 204,
        lazy: true,
        proxies: matched,
        icon: reg.icon
      });
    }
  }

  // 未识别地区节点单独测速。
  const otherProxies = allProxyNames.filter(name => !matchedSet.has(name));
  if (otherProxies.length > 0) {
    availableRegionNames.push("🌐 其他地区");
    regionGroups.push({
      name: "🌐 其他地区",
      type: "url-test",
      url: "https://www.gstatic.com/generate_204",
      interval: platformOptions.testInterval,
      tolerance: 80,
      timeout: 5000,
      "max-failed-times": 3,
      "expected-status": 204,
      lazy: true,
      proxies: otherProxies,
      icon: qureBase + "Global.png"
    });
  }

  // 3. 核心策略组
  const mainSelectorOptions = [
    "♻️ 自动选择",
    "🎯 手动选择",
    ...availableRegionNames,
    "DIRECT"
  ];

  const serviceSelectorOptions = [
    "🚀 节点选择",
    "🎯 手动选择",
    ...availableRegionNames,
    "♻️ 自动选择",
    "DIRECT"
  ];

  // AI / TikTok：非香港地区组 + 手动选择，不放入“其他地区”和总节点组。
  const nonHkSelectorOptions = [
    ...availableRegionNames.filter(
      name => !name.includes("香港") && name !== "🌐 其他地区"
    ),
    "🎯 手动选择"
  ];

  const serviceGroups = [
    {
      name: "🚀 节点选择",
      type: "select",
      proxies: mainSelectorOptions,
      icon: qureBase + "Proxy.png"
    },
    {
      name: "♻️ 自动选择",
      type: "url-test",
      url: "https://www.gstatic.com/generate_204",
      interval: platformOptions.testInterval,
      tolerance: 80,
      timeout: 5000,
      "max-failed-times": 3,
      "expected-status": 204,
      lazy: true,
      proxies: allProxyNames,
      icon: qureBase + "Auto.png"
    },
    {
      name: "🎯 手动选择",
      type: "select",
      proxies: allProxyNames,
      icon: qureBase + "Direct.png"
    },
    {
      name: "🤖 AI 服务",
      type: "select",
      proxies: nonHkSelectorOptions,
      icon: qureBase + "ChatGPT.png"
    },
    {
      name: "🎵 TikTok",
      type: "select",
      proxies: nonHkSelectorOptions,
      icon: qureBase + "TikTok.png"
    },
    {
      name: "🎬 国外媒体",
      type: "select",
      proxies: serviceSelectorOptions,
      icon: perfectIconBase + "YouTube.png"
    },
    {
      name: "🔍 谷歌服务",
      type: "select",
      proxies: serviceSelectorOptions,
      icon: perfectIconBase + "Google.png"
    },
    {
      name: "🍎 苹果服务",
      type: "select",
      proxies: ["DIRECT", ...serviceSelectorOptions],
      icon: perfectIconBase + "Apple.png"
    },
    {
      name: "🪟 微软服务",
      type: "select",
      proxies: ["DIRECT", ...serviceSelectorOptions],
      icon: qureBase + "Microsoft.png"
    },
    {
      name: "🐟 漏网之鱼",
      type: "select",
      proxies: ["🚀 节点选择", "DIRECT"],
      icon: qureBase + "Final.png"
    }
  ];

  config["proxy-groups"] = [...serviceGroups, ...regionGroups];

  // 4. DNS：保留 iOS 原有本地监听方式，国内直连解析，境外经代理解析。
  config["dns"] = {
    "enable": true,
    "listen": "0.0.0.0:1053",
    "ipv6": false,
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    "use-hosts": true,
    "use-system-hosts": true,
    "respect-rules": true,
    "default-nameserver": [
      "223.5.5.5",
      "119.29.29.29"
    ],
    "proxy-server-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],
    "direct-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],
    "direct-nameserver-follow-policy": false,
    "nameserver": [
      "https://dns.google/dns-query#🚀 节点选择",
      "https://cloudflare-dns.com/dns-query#🚀 节点选择"
    ],
    "nameserver-policy": {
      "geosite:cn,private": [
        "https://dns.alidns.com/dns-query#DIRECT",
        "https://doh.pub/dns-query#DIRECT"
      ],
      "geosite:geolocation-!cn": [
        "https://dns.google/dns-query#🚀 节点选择",
        "https://cloudflare-dns.com/dns-query#🚀 节点选择"
      ]
    },
    "fake-ip-filter": [
      "*.lan",
      "*.local",
      "+.localhost",
      "+.home.arpa",
      "localhost.ptlogin2.qq.com",
      "+.srv.nintendo.net",
      "+.stun.playstation.net",
      "xbox.*.microsoft.com",
      "+.xboxlive.com",
      "+.msftconnecttest.com",
      "+.msftncsi.com",
      "time.*.com",
      "ntp.*.com",
      "+.pool.ntp.org",
      ...platformOptions.extraFakeIpFilter
    ]
  };

  // 5. TUN：保留 iOS 原版 mixed + strict-route false。
  config["tun"] = {
    "enable": true,
    "stack": platformOptions.tunStack,
    "dns-hijack": ["any:53", "tcp://any:53"],
    "auto-route": true,
    "auto-detect-interface": true,
    ...platformOptions.extraTunConfig
  };

  // 6. Sniffer：统一覆盖目标地址配置，避免只对 HTTP 生效。
  config["sniffer"] = {
    "enable": true,
    "parse-pure-ip": false,
    "force-dns-mapping": true,
    "override-destination": true,
    "sniff": {
      "HTTP": { "ports": [80, "8080-8880"] },
      "TLS": { "ports": [443, 8443] },
      "QUIC": { "ports": [443, 8443] }
    }
  };

  config["rule-providers"] = platformOptions.ruleProviders;
  config["rules"] = platformOptions.rules;

  return config;
}
