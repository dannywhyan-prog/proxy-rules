// Version: 2026.12.09-Personal-v5
// 适用设备: 个人主力机 (小米 14 Android FlClash / Mihomo 内核专属融合版)
// 融合特性: v5 精简策略组与精确地区正则 + 零 DNS 泄露四段隔离 + 个人专属小米/微信/京东/抖音防卡顿白名单 + gVisor 高性能栈

const main = (config) => {
  // ================================================================
  // 1. 基础运行参数 (沿用个人高并发与长连接优化)
  // ================================================================
  config["mixed-port"] = 7890;
  config["mode"] = "rule";
  config["unified-delay"] = true;
  config["tcp-concurrent"] = true;
  config["log-level"] = "error";
  config["ipv6"] = false;
  config["allow-lan"] = false;
  config["find-process-mode"] = "always";
  config["keep-alive-interval"] = 30;
  config["keep-alive-idle"] = 30;

  config["profile"] = {
    "store-selected": true,
    "store-fake-ip": true
  };

  // ================================================================
  // 2. DNS 配置 (v5 零泄露四段式隔离 + 个人高频 App Fake-IP 放行)
  // ================================================================
  config["dns"] = {
    "enable": true,
    "listen": "0.0.0.0:1053",
    "prefer-h3": false,
    "ipv6": false,
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    "use-hosts": true,
    "respect-rules": true,
    "fake-ip-filter": [
      "*.lan", "*.local", "+.localhost", "+.home.arpa",
      "+.ithome.com", "+.ruanmei.com",
      "+.jd.com", "+.360buyimg.com", "+.360buy.com", "+.jcloudcs.com",
      "+.douyin.com", "+.amemv.com", "+.pstatp.com",
      "+.weixin.qq.com", "+.wechat.com", "+.qpic.cn",
      "+.wx.qq.com", "+.qlogo.cn", "+.tenpay.com", "+.wechatpay.cn", "+.servicewechat.com",
      "+.market.xiaomi.com", "+.kspkg.com",
      "localhost.ptlogin2.qq.com",
      "time.*.com", "time.*.gov", "ntp.*.com", "+.pool.ntp.org",
      "+.push.apple.com", "mesu.apple.com", "swscan.apple.com",
      "captive.apple.com", "connectivitycheck.gstatic.com",
      "connectivitycheck.android.com", "www.msftconnecttest.com", "www.msftncsi.com"
    ],
    "default-nameserver": [
      "223.5.5.5",
      "119.29.29.29"
    ],
    "proxy-server-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],
    "nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],
    "nameserver-policy": {
      "geosite:cn,private": [
        "https://dns.alidns.com/dns-query",
        "https://doh.pub/dns-query"
      ],
      "geosite:geolocation-!cn": [
        "https://dns.google/dns-query#🚀 节点选择",
        "https://cloudflare-dns.com/dns-query#🚀 节点选择"
      ]
    }
  };

  // ================================================================
  // 3. TUN 与嗅探配置 (保留个人 gVisor 栈、MTU 1400 与国内 App 跳过嗅探)
  // ================================================================
  config["tun"] = {
    "enable": true,
    "device": "FlClash",
    "stack": "gvisor",
    "dns-hijack": ["any:53", "tcp://any:53"],
    "auto-route": true,
    "auto-detect-interface": true,
    "strict-route": false,
    "mtu": 1400,
    "inet4-address": ["172.19.0.1/30"],
    "disable-icmp-forwarding": true
  };

  config["sniffer"] = {
    "enable": true,
    "parse-pure-ip": false,
    "force-dns-mapping": true,
    "override-destination": true,
    "sniff": {
      "HTTP": { "ports": [80, "8080-8880"] },
      "TLS": { "ports": [443, 8443] },
      "QUIC": { "ports": [443, 8443] }
    },
    "skip-domain": [
      "+.push.apple.com",
      "+.mijia.cloud",
      "+.jd.com",
      "+.360buyimg.com",
      "+.jcloudcs.com",
      "+.douyin.com",
      "+.amemv.com",
      "+.qpic.cn",
      "+.weixin.qq.com",
      "+.wechat.com",
      "+.wx.qq.com",
      "+.qlogo.cn",
      "+.tenpay.com",
      "+.wechatpay.cn",
      "+.servicewechat.com",
      "+.market.xiaomi.com",
      "+.kspkg.com"
    ]
  };

  // ================================================================
  // 4. 节点过滤与精确地区分组 (v5 严格正则边界 + ghfast 加速图标)
  // ================================================================
  const originalProxies = Array.isArray(config["proxies"]) ? config["proxies"] : [];
  const invalidRegex = /(群|邀请|返利|循环|官网|客服|网站|网址|获取|订阅|到期|下次|重置|剩余流量|已用|联系|邮箱|工单|贩卖|通知|倒卖|防止|无法|说明|特别|教程|关注|更新|作者|加入|超时|失联|\b(USE|USED|TOTAL|EXPIRE|EMAIL|Panel|Channel|Traffic)\b|\d{4}-\d{2}-\d{2})/i;

  const allProxyNames = originalProxies
    .filter(p => p && p.name && !invalidRegex.test(p.name))
    .map(p => p.name);

  if (allProxyNames.length === 0) return config;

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

  const matchedSet = new Set();
  const regionGroups = [];
  const availableRegionNames = [];

  for (const reg of regionConfig) {
    const matched = allProxyNames.filter(name => reg.regex.test(name));
    if (matched.length > 0) {
      matched.forEach(n => matchedSet.add(n));
      availableRegionNames.push(reg.name);
      regionGroups.push({
        name: reg.name,
        type: "url-test",
        url: "https://www.gstatic.com/generate_204",
        interval: 300,
        tolerance: 50,
        lazy: true,
        proxies: matched,
        icon: reg.icon
      });
    }
  }

  const otherProxies = allProxyNames.filter(name => !matchedSet.has(name));
  if (otherProxies.length > 0) {
    availableRegionNames.push("🌐 其他地区");
    regionGroups.push({
      name: "🌐 其他地区",
      type: "select",
      proxies: otherProxies,
      icon: qureBase + "Global.png"
    });
  }

  // ================================================================
  // 5. 精简核心策略组 (v5 清爽结构 + 补全 TikTok / 微软服务)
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

  const nonHkSelectorOptions = [
    ...availableRegionNames.filter(n => !n.includes("香港")),
    "🎯 手动选择",
    "🚀 节点选择"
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
      interval: 300,
      tolerance: 50,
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

  // ================================================================
  // 6. 规则集提供器 (统一走 ghfast 加速拉取)
  // ================================================================
  config["rule-providers"] = {
    private: {
      type: "http",
      behavior: "domain",
      url: "https://ghfast.top/https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/private.txt",
      path: "./ruleset/private.yaml",
      interval: 86400
    },
    direct: {
      type: "http",
      behavior: "domain",
      url: "https://ghfast.top/https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/direct.txt",
      path: "./ruleset/direct.yaml",
      interval: 86400
    },
    proxy: {
      type: "http",
      behavior: "domain",
      url: "https://ghfast.top/https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/proxy.txt",
      path: "./ruleset/proxy.yaml",
      interval: 86400
    },
    telegramcidr: {
      type: "http",
      behavior: "ipcidr",
      url: "https://ghfast.top/https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/telegramcidr.txt",
      path: "./ruleset/telegramcidr.yaml",
      interval: 86400
    }
  };

  // ================================================================
  // 7. 路由分流规则 (局域网 -> 个人专属白名单 -> YouTube 精准去广告 -> 业务分流 -> 兜底)
  // ================================================================
  config["rules"] = [
    // 1. 本地局域网与私有地址
    "RULE-SET,private,DIRECT",
    "GEOIP,PRIVATE,DIRECT,no-resolve",

    // 2. 个人专属国内核心应用白名单
    // 小米系统与应用商店全量下载分发（彻底解决 0% 卡死）
    "DOMAIN-SUFFIX,market.xiaomi.com,DIRECT",
    "DOMAIN-SUFFIX,market.intl.xiaomi.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomi.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomi.net,DIRECT",
    "DOMAIN-SUFFIX,mi-img.com,DIRECT",
    "DOMAIN-SUFFIX,mi.com,DIRECT",
    "DOMAIN-SUFFIX,kspkg.com,DIRECT",
    "DOMAIN-SUFFIX,ksyun.com,DIRECT",
    "DOMAIN-KEYWORD,appmifile,DIRECT",
    "DOMAIN-KEYWORD,market-app,DIRECT",

    // 微信通信、支付与朋友圈长连接
    "DOMAIN-SUFFIX,weixin.qq.com,DIRECT",
    "DOMAIN-SUFFIX,wechat.com,DIRECT",
    "DOMAIN-SUFFIX,qpic.cn,DIRECT",
    "DOMAIN-SUFFIX,weixin.com,DIRECT",
    "DOMAIN-SUFFIX,wx.qq.com,DIRECT",
    "DOMAIN-SUFFIX,qlogo.cn,DIRECT",
    "DOMAIN-SUFFIX,tenpay.com,DIRECT",
    "DOMAIN-SUFFIX,wechatpay.cn,DIRECT",
    "DOMAIN-SUFFIX,servicewechat.com,DIRECT",
    "DOMAIN-KEYWORD,weixin,DIRECT",
    "IP-CIDR,101.32.0.0/16,DIRECT,no-resolve",
    "IP-CIDR,109.244.0.0/16,DIRECT,no-resolve",
    "IP-CIDR,129.226.0.0/16,DIRECT,no-resolve",
    "IP-CIDR,183.3.224.0/19,DIRECT,no-resolve",
    "AND,((DST-PORT,80),(GEOIP,cn)),DIRECT",

    // 字节 / 懂车帝 / 抖音
    "DOMAIN-SUFFIX,byteimg.com,DIRECT",
    "DOMAIN-SUFFIX,dcdapp.com,DIRECT",
    "DOMAIN-SUFFIX,dongchedi.com,DIRECT",
    "DOMAIN-KEYWORD,douyinvod,DIRECT",
    "DOMAIN-SUFFIX,amemv.com,DIRECT",
    "DOMAIN-SUFFIX,pstatp.com,DIRECT",
    "DOMAIN-SUFFIX,douyin.com,DIRECT",

    // 京东全量业务
    "DOMAIN-SUFFIX,jd.com,DIRECT",
    "DOMAIN-SUFFIX,360buy.com,DIRECT",
    "DOMAIN-SUFFIX,360buyimg.com,DIRECT",
    "DOMAIN-SUFFIX,jcloudcs.com,DIRECT",
    "DOMAIN-SUFFIX,jdpay.com,DIRECT",

    // IT之家等其他日常 App
    "DOMAIN-SUFFIX,ithome.com,DIRECT",
    "DOMAIN-SUFFIX,ruanmei.com,DIRECT",

    // 3. 封锁 YouTube QUIC（强制走 TCP，提升去广告效果并防转圈卡顿）
    "AND,((DST-PORT,443),(NETWORK,UDP),(DOMAIN-SUFFIX,googlevideo.com)),REJECT",
    "AND,((DST-PORT,443),(NETWORK,UDP),(DOMAIN-SUFFIX,youtube.com)),REJECT",

    // 4. YouTube 专属精准广告与打点拦截（保留个人脚本精修规则）
    "DOMAIN,s.youtube.com,REJECT",
    "DOMAIN,video-stats.l.google.com,REJECT",
    "DOMAIN-SUFFIX,doubleclick.net,REJECT",
    "DOMAIN-SUFFIX,googlesyndication.com,REJECT",
    "DOMAIN-SUFFIX,googleadservices.com,REJECT",
    "DOMAIN,youtubei.googleapis.com,🎬 国外媒体",

    // 5. 核心业务精准分流
    "GEOSITE,openai,🤖 AI 服务",
    "GEOSITE,anthropic,🤖 AI 服务",
    "DOMAIN-SUFFIX,gemini.google.com,🤖 AI 服务",
    "DOMAIN-SUFFIX,claude.ai,🤖 AI 服务",
    "DOMAIN-SUFFIX,perplexity.ai,🤖 AI 服务",

    "GEOSITE,tiktok,🎵 TikTok",
    "GEOSITE,youtube,🎬 国外媒体",
    "GEOSITE,netflix,🎬 国外媒体",
    "GEOSITE,spotify,🎬 国外媒体",

    "GEOSITE,google,🔍 谷歌服务",
    "GEOSITE,github,🚀 节点选择",
    "GEOSITE,telegram,🚀 节点选择",
    "RULE-SET,telegramcidr,🚀 节点选择,no-resolve",

    "GEOSITE,apple,🍎 苹果服务",
    "GEOSITE,microsoft,🪟 微软服务",
    "GEOSITE,steam,DIRECT",

    // 6. 国内直连与海外代理兜底
    "RULE-SET,direct,DIRECT",
    "GEOSITE,cn,DIRECT",
    "GEOIP,CN,DIRECT,no-resolve",
    "RULE-SET,proxy,🚀 节点选择",
    "MATCH,🐟 漏网之鱼"
  ];

  return config;
};
