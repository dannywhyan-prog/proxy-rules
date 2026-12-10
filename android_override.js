
// Version: 2026.12.10-Android-v5.1-Stable
// 适用客户端: Android FlClash / Clash Meta for Android（Mihomo 内核）
// 设计目标: 通用安卓端；稳定优先；国内常用服务直连；AI/TikTok 默认避开香港；流媒体保留 QUIC。
// 注意: 本脚本会覆盖订阅中的 proxy-groups / rules / rule-providers / dns / tun / sniffer。

function main(config) {
  return buildBaseConfig(config, {
    tunStack: "mixed",
    testInterval: 600,

    extraFakeIpFilter: [
      "+.push.apple.com",
      "+.xiaomi.com",
      "+.miui.com",
      "+.hicloud.com",
      "+.dbankcloud.cn",
      "+.vivo.com.cn",
      "+.heytapmobi.com",
      "+.meizu.com"
    ],

    extraTunConfig: {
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
      direct: {
        type: "http",
        behavior: "domain",
        format: "text",
        url: "https://ghfast.top/https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/direct.txt",
        path: "./ruleset/direct.txt",
        interval: 86400
      },
      proxy: {
        type: "http",
        behavior: "domain",
        format: "text",
        url: "https://ghfast.top/https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/proxy.txt",
        path: "./ruleset/proxy.txt",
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
      // 1. 本地与私有网络
      "RULE-SET,private,DIRECT",
      "GEOIP,PRIVATE,DIRECT,no-resolve",

      // 2. YouTube 广告与打点域名
      // 不拦截 UDP/443，保留 QUIC
      "DOMAIN,s.youtube.com,REJECT",
      "DOMAIN,video-stats.l.google.com,REJECT",
      "DOMAIN-SUFFIX,doubleclick.net,REJECT",
      "DOMAIN-SUFFIX,googleadservices.com,REJECT",
      "DOMAIN-SUFFIX,googlesyndication.com,REJECT",

      // 3. Gemini 专属规则，优先于 Google 通用规则
      "DOMAIN-SUFFIX,generativelanguage.googleapis.com,🤖 AI 服务",
      "DOMAIN-SUFFIX,aistudio.google.com,🤖 AI 服务",
      "DOMAIN-SUFFIX,makersuite.google.com,🤖 AI 服务",
      "DOMAIN-SUFFIX,ai.google.dev,🤖 AI 服务",
      "DOMAIN-SUFFIX,gemini.google.com,🤖 AI 服务",

      // 4. AI 服务
      "GEOSITE,openai,🤖 AI 服务",
      "GEOSITE,anthropic,🤖 AI 服务",
      "DOMAIN-SUFFIX,claude.ai,🤖 AI 服务",
      "DOMAIN-SUFFIX,perplexity.ai,🤖 AI 服务",

      // TikTok 与国外媒体
      "GEOSITE,tiktok,🎵 TikTok",
      "GEOSITE,youtube,🎬 国外媒体",
      "DOMAIN,youtubei.googleapis.com,🎬 国外媒体",
      "GEOSITE,netflix,🎬 国外媒体",
      "GEOSITE,spotify,🎬 国外媒体",

      // Google / GitHub / Telegram
      "GEOSITE,google,🔍 谷歌服务",
      "DOMAIN-SUFFIX,googlevideo.com,🎬 国外媒体",
      "GEOSITE,github,🚀 节点选择",
      "GEOSITE,telegram,🚀 节点选择",
      "RULE-SET,telegramcidr,🚀 节点选择,no-resolve",

      // Apple / Microsoft / Steam
      "GEOSITE,apple,🍎 苹果服务",
      "GEOSITE,microsoft,🪟 微软服务",
      "GEOSITE,steam,DIRECT",

      // 5. 国内直连与海外代理兜底
      "RULE-SET,direct,DIRECT",
      "GEOSITE,cn,DIRECT",
      "GEOIP,CN,DIRECT,no-resolve",
      "RULE-SET,proxy,🚀 节点选择",
      "MATCH,🐟 漏网之鱼"
    ]
  });
}

// ================================================================
// 节点过滤与地区配置
// ================================================================

// 过滤机场公告与流量信息伪节点；保留真实节点，包括倍率节点。
const invalidRegex = /(群|邀请|返利|循环|官网|客服|网站|网址|获取|订阅|到期|下次|重置|剩余流量|已用|联系|邮箱|工单|贩卖|通知|倒卖|防止|无法|说明|特别|教程|关注|更新|作者|加入|超时|失联|\b(USE|USED|TOTAL|EXPIRE|EMAIL|Panel|Channel|Traffic)\b|\d{4}-\d{2}-\d{2})/i;

const qureBase = "https://ghfast.top/https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/";
const perfectIconBase = "https://ghfast.top/https://raw.githubusercontent.com/n0de-sudo/Perfect-Rules/main/Clash/icons/";

const regionConfig = [
  {
    name: "🇭🇰 香港节点",
    regex: /香港|🇭🇰|\b(HK|HKG|Hong\s*Kong|HongKong)\b/i,
    icon: qureBase + "Hong_Kong.png"
  },
  {
    name: "🇹🇼 台湾节点",
    regex: /台湾|台灣|台北|🇹🇼|\b(TW|TWN|TPE|Taiwan|Taipei)\b/i,
    icon: qureBase + "Taiwan.png"
  },
  {
    name: "🇯🇵 日本节点",
    regex: /日本|东京|大阪|🇯🇵|\b(JP|JPN|NRT|HND|KIX|Japan|Tokyo|Osaka)\b/i,
    icon: qureBase + "Japan.png"
  },
  {
    name: "🇸🇬 新加坡节点",
    regex: /新加坡|狮城|🇸🇬|\b(SG|SGP|SIN|Singapore)\b/i,
    icon: qureBase + "Singapore.png"
  },
  {
    name: "🇰🇷 韩国节点",
    regex: /韩国|首尔|🇰🇷|\b(KR|KOR|Korea|Seoul)\b/i,
    icon: qureBase + "Korea.png"
  },
  {
    name: "🇺🇸 美国节点",
    regex: /美国|洛杉矶|圣何塞|西雅图|硅谷|🇺🇸|\b(US|USA|United\s*States|America|Los\s*Angeles|San\s*Jose|Seattle)\b/i,
    icon: qureBase + "United_States.png"
  },
  {
    name: "🇨🇦 加拿大节点",
    regex: /加拿大|多伦多|温哥华|蒙特利尔|🇨🇦|\b(CA|CAN|Canada|Toronto|Vancouver|Montreal|YVR|YYZ)\b/i,
    icon: qureBase + "Canada.png"
  },
  {
    name: "🇬🇧 英国节点",
    regex: /英国|伦敦|🇬🇧|\b(UK|GB|GBR|United\s*Kingdom|Britain|London)\b/i,
    icon: qureBase + "United_Kingdom.png"
  }
];

// ================================================================
// 核心配置生成函数
// ================================================================

function buildBaseConfig(config, platformOptions) {

  // ================================================================
  // 1. 节点预检查：在覆盖任何配置前完成
  // ================================================================

  const rawProxies = Array.isArray(config.proxies)
    ? config.proxies
    : [];

  const allProxyNames = [...new Set(
    rawProxies
      .filter(p => p && typeof p.name === "string")
      .map(p => p.name.trim())
      .filter(name =>
        name &&
        name !== "DIRECT" &&
        name !== "REJECT" &&
        !invalidRegex.test(name)
      )
  )];

  // 无有效节点时返回原配置，避免生成空策略组或留下半套覆写。
  if (allProxyNames.length === 0) return config;

  // ================================================================
  // 2. 动态地区分组
  // ================================================================

  const matchedSet = new Set();
  const regionGroups = [];
  const availableRegionNames = [];

  for (const reg of regionConfig) {

    const matched = allProxyNames.filter(
      name => reg.regex.test(name)
    );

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

  // 未识别地区也使用测速组。
  const otherProxies = allProxyNames.filter(
    name => !matchedSet.has(name)
  );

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

  // ================================================================
  // 3. 核心策略组
  // ================================================================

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

  // AI / TikTok 默认仅展示非香港地区测速组 + 全量手动选择。
  // 排除其他地区和总节点选择，避免默认选到未知地区或香港。
  const nonHkSelectorOptions = [
    ...availableRegionNames.filter(
      name =>
        !name.includes("香港") &&
        name !== "🌐 其他地区"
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

  config["proxy-groups"] = [
    ...serviceGroups,
    ...regionGroups
  ];

  // ================================================================
  // 4. DNS 配置
  // ================================================================

  config["dns"] = {

    "enable": true,
    "listen": "0.0.0.0:1053",
    "prefer-h3": false,
    "ipv6": false,

    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",

    "use-hosts": true,
    "use-system-hosts": true,
    "cache-algorithm": "arc",
    "respect-rules": true,

    "default-nameserver": [
      "223.5.5.5",
      "119.29.29.29"
    ],

    // 解析机场节点域名，避免代理 DNS 依赖代理自身形成解析环路。
    "proxy-server-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],

    // DIRECT 流量使用国内 DNS。
    "direct-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],

    "direct-nameserver-follow-policy": false,

    // 默认海外 DNS 通过节点选择访问。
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

  // ================================================================
  // 5. TUN 配置
  // ================================================================

  config["tun"] = {

    "enable": true,
    "stack": platformOptions.tunStack,

    "dns-hijack": [
      "any:53",
      "tcp://any:53"
    ],

    "auto-route": true,
    "auto-detect-interface": true,

    ...platformOptions.extraTunConfig
  };

  // ================================================================
  // 6. Sniffer 配置
  // ================================================================

  config["sniffer"] = {

    "enable": true,
    "parse-pure-ip": false,
    "force-dns-mapping": true,
    "override-destination": true,

    "sniff": {

      "HTTP": {
        "ports": [80, "8080-8880"]
      },

      "TLS": {
        "ports": [443, 8443]
      },

      "QUIC": {
        "ports": [443, 8443]
      }
    }
  };

  // ================================================================
  // 7. 写入规则
  // ================================================================

  config["rule-providers"] = platformOptions.ruleProviders;
  config["rules"] = platformOptions.rules;

  return config;
}
