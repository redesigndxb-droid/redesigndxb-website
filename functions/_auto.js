// Recognises visits that are not people: search and preview robots, code tools, website checkers and browsers running
// in data centres (Claude's own checks, GitHub, Amazon, Google Cloud, Microsoft Azure...). They are left out of the admin stats.
// Only counting is affected: pages, forms, estimates and re imagine keep working for everyone.
// Cloudflare's network is NOT in the list on purpose: iPhones with iCloud Private Relay come through it. Its tools are caught by name.
const ROBOTS = /(?<!cu)bot(\b|_)|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternal|facebookcatalog|meta-external|cloudflare|github|claude|anthropic|chatgpt|openai|perplexity|bytespider|google-inspection|googleother|apis-google|mediapartners|playwright|puppeteer|selenium|phantomjs|electron|cypress|uptime|pingdom|monitor|statuscake|gtmetrix|curl|wget|python|axios|node-fetch|okhttp|go-http|java\/|libwww|httpclient|postman|insomnia/i;
const DATA_CENTRES = new Set([
  399358,                 // Anthropic (Claude)
  36459,                  // GitHub
  16509, 14618,           // Amazon AWS
  396982,                 // Google Cloud
  8075,                   // Microsoft Azure (also GitHub's servers)
  31898,                  // Oracle Cloud
  32934,                  // Meta's own servers (link previews and ad checks)
  14061,                  // DigitalOcean
  24940, 213230,          // Hetzner
  63949,                  // Akamai Linode
  45102, 132203           // Alibaba and Tencent Cloud
]);
export function isAutomated(request) {
  const ua = request.headers.get('user-agent') || '', cf = request.cf || {};
  return !ua || ROBOTS.test(ua) || DATA_CENTRES.has(Number(cf.asn)) || !!cf.verifiedBotCategory;
}
