<p align="center">
  <a href="https://ckgiri.github.io/known-ai-bots/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ckgiri/known-ai-bots/main/assets/logo-dark.svg">
      <img src="https://raw.githubusercontent.com/ckgiri/known-ai-bots/main/assets/logo.svg" alt="Known AI Bots" width="330">
    </picture>
  </a>
</p>

# Known AI Bots

**An open list of known AI bots:** crawlers, AI search bots and agents, with who runs each one, what it's for, and how to verify it.

Use it to block AI training and scraping, to keep the AI search bots that send you visitors, or to look up a bot you saw in your logs.

[![npm version](https://img.shields.io/npm/v/known-ai-bots.svg)](https://www.npmjs.com/package/known-ai-bots)
[![CI](https://github.com/ckgiri/known-ai-bots/actions/workflows/ci.yml/badge.svg)](https://github.com/ckgiri/known-ai-bots/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/known-ai-bots.svg)](https://github.com/ckgiri/known-ai-bots/blob/main/LICENSE)

**Website: [ckgiri.github.io/known-ai-bots](https://ckgiri.github.io/known-ai-bots/)** · search the list, look up a User-Agent from your logs, and build a robots.txt.

<p align="center">
  <a href="https://ckgiri.github.io/known-ai-bots/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ckgiri/known-ai-bots/main/assets/screenshot-dark.png">
      <img src="https://raw.githubusercontent.com/ckgiri/known-ai-bots/main/assets/screenshot.png" alt="The Known AI Bots website: 102 AI bots by purpose (29 AI training, 26 AI search, 26 user fetch, 21 other), a User-Agent lookup identifying GPTBot from OpenAI, and the searchable list" width="100%">
    </picture>
  </a>
</p>

| File | What it's for |
|---|---|
| [`bots.json`](bots.json) | The list, as data ([schema](schema.json)) |
| [`robots.txt`](robots.txt) | Blocks every AI bot |
| [`robots-training.txt`](robots-training.txt) | Blocks AI training only; keeps AI search and user fetches |
| [`.htaccess`](.htaccess) | Apache: answers AI bots with 403 |
| [`nginx-block-ai-bots.conf`](nginx-block-ai-bots.conf) | nginx: sets `$ai_bot`, then `if ($ai_bot) { return 403; }` |
| [`Caddyfile`](Caddyfile) | Caddy: matcher and `respond 403` |
| [`cloudflare-expression.txt`](cloudflare-expression.txt) | Cloudflare WAF custom rule (Security → WAF → Custom rules → Edit expression → Block) |

## What makes this list different

- **Every bot has a purpose.** `training`, `search`, `user` or `other`, so you can block AI training without disappearing from ChatGPT search or Perplexity.
- **Ways to verify.** Where an operator publishes them, each bot lists its official IP ranges or reverse-DNS names, so you can tell a real GPTBot from a scraper pretending to be one.
- **No generic tokens.** Names like `Spider`, `Code` or `facebookexternalhit` would block ordinary tools and link previews, so they aren't on the list.
- **Checked every week** against the operators' IP-range files and community bot lists. New names open an issue for review, and each one is checked against its operator's own documentation before it's added.

## Use the data

```bash
curl https://cdn.jsdelivr.net/npm/known-ai-bots/bots.json
```

```js
// npm install known-ai-bots
import { bots } from "known-ai-bots";

bots.filter((b) => b.purpose === "training").map((b) => b.name);
```

Each bot:

| Field | |
|---|---|
| `name` | The product token: what the bot sends in its User-Agent and obeys in robots.txt |
| `operator` | Who runs it |
| `purpose` | `training` (collects pages to train AI models), `search` (powers an AI search or answer product), `user` (fetches a page because a person asked an assistant or agent to), `other` |
| `robotsTxtOnly` | Only used in robots.txt, never sent as a User-Agent (Google-Extended, Applebot-Extended) |
| `userAgentTokens` | Extra strings that identify the bot in a User-Agent |
| `ipRanges` | The operator's official JSON list of IP ranges |
| `reverseDns` | Hostnames real requests resolve to |
| `docs` | The operator's documentation of the bot |

To detect, verify and block these bots from Node code, see [aicrawlers](https://github.com/ckgiri/aicrawlers).

## The list

<!-- bots:start -->
**102 bots**, updated 2026-12-02. 71 link to the operator's own documentation; the others are marked as undocumented.

| Bot | Operator | Purpose | Obeys robots.txt | Verify by | Notes |
|---|---|---|---|---|---|
| QwenBot | Alibaba | AI training |  |  |  |
| TongyiBot | Alibaba | User fetch |  |  |  |
| [AI2Bot](https://allenai.org/crawler) | Allen Institute for AI | AI training |  |  |  |
| Ai2Bot-Dolma | Allen Institute for AI | AI training |  |  |  |
| [amazon-kendra](https://docs.aws.amazon.com/kendra/latest/dg/stop-web-crawler.html) | Amazon | AI search | yes |  |  |
| [amazon-QBusiness](https://docs.aws.amazon.com/amazonq/latest/qbusiness-ug/stop-web-crawler.html) | Amazon | AI search | yes |  |  |
| [Amazonbot](https://developer.amazon.com/amazonbot) | Amazon | AI training | yes | reverse DNS |  |
| [Amzn-SearchBot](https://developer.amazon.com/amazonbot) | Amazon | AI search | yes |  |  |
| [Amzn-User](https://developer.amazon.com/amazonbot) | Amazon | User fetch | partly |  |  |
| [bedrockbot](https://docs.aws.amazon.com/bedrock/latest/userguide/webcrawl-data-source-connector.html) | Amazon | Other AI | yes |  |  |
| NovaAct | Amazon | User fetch |  |  |  |
| anthropic-ai | Anthropic | AI training |  |  |  |
| [Claude-Agent](https://support.claude.com/en/articles/18234133-how-do-anthropic-hosted-browsers-identify-themselves-when-they-browse-the-web-on-a-user-s-behalf) | Anthropic | User fetch |  |  |  |
| [Claude-SearchBot](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) | Anthropic | AI search | yes |  |  |
| [Claude-User](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) | Anthropic | User fetch | yes |  |  |
| Claude-Web | Anthropic | Other AI |  |  |  |
| [ClaudeBot](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) | Anthropic | AI training | yes |  |  |
| [Applebot](https://support.apple.com/en-us/119829) | Apple | AI search | yes | IP ranges |  |
| [Applebot-Extended](https://support.apple.com/en-us/119829) | Apple | AI training | yes |  | robots.txt only |
| [atlassian-bot](https://support.atlassian.com/organization-administration/docs/connect-custom-website-to-rovo/) | Atlassian | AI search | yes |  |  |
| ERNIEBot | Baidu | AI training |  |  |  |
| YiyanBot | Baidu | User fetch |  |  |  |
| Bravebot | Brave | AI search |  |  |  |
| [Brightbot](https://brightdata.com/brightbot) | Bright Data | Other AI |  |  |  |
| Bytespider | ByteDance | AI training |  |  |  |
| DoubaoBot | ByteDance | Other AI |  |  |  |
| TikTokSpider | ByteDance | AI training |  |  |  |
| [TerraCotta](https://github.com/CeramicTeam/CeramicTerracotta) | Ceramic AI | AI search | yes |  |  |
| [Channel3Bot](https://channel3.ai/channel3bot) | Channel3 | AI search | yes | reverse DNS |  |
| [Cloudflare-AI-Search](https://developers.cloudflare.com/ai-search/platform/release-note/) | Cloudflare | AI search | yes |  |  |
| [Cloudflare-AutoRAG](https://developers.cloudflare.com/ai-search/platform/release-note/) | Cloudflare | AI search | yes |  | robots.txt only |
| cohere-ai | Cohere | Other AI |  |  |  |
| cohere-training-data-crawler | Cohere | AI training |  |  |  |
| [CCBot](https://commoncrawl.org/ccbot) | Common Crawl | AI training | yes | IP ranges |  |
| DeepSeekBot | DeepSeek | AI training |  |  |  |
| [Diffbot](https://www.diffbot.com/docs/crawl/faq/robots-txt) | Diffbot | Other AI | partly |  |  |
| [Diffbot-User](https://www.diffbot.com/docs/crawl/faq/robots-txt) | Diffbot | User fetch |  |  |  |
| [DuckAssistBot](https://duckduckgo.com/duckduckgo-help-pages/results/duckassistbot) | DuckDuckGo | AI search | yes | IP ranges |  |
| [ElevenlabsBot](https://elevenlabs.io/docs/bots) | ElevenLabs | User fetch | yes |  |  |
| [ElevenlabsCrawler](https://elevenlabs.io/docs/bots) | ElevenLabs | AI training | yes |  |  |
| [ExaSearchBot](https://crawler.exa.ai/) | Exa | AI search | yes |  |  |
| [ExaUser](https://exauser.crawler.exa.ai/) | Exa | User fetch | no |  |  |
| [FirecrawlAgent](https://docs.firecrawl.dev/advanced-scraping-guide) | Firecrawl | Other AI | yes |  |  |
| Gemini-Deep-Research | Google | User fetch |  |  |  |
| [Google-Agent](https://developers.google.com/crawling/docs/crawlers-fetchers/google-agent) | Google | User fetch | no | IP ranges |  |
| [Google-CloudVertexBot](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) | Google | Other AI | yes | IP ranges |  |
| [Google-Extended](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) | Google | AI training | yes |  | robots.txt only |
| [Google-GeminiNotebook](https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers) | Google | User fetch | no | reverse DNS |  |
| [Google-NotebookLM](https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers) | Google | User fetch | no | reverse DNS |  |
| GoogleAgent-Mariner | Google | User fetch |  |  |  |
| [GoogleOther](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) | Google | Other AI | yes | IP ranges |  |
| [GoogleOther-Image](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) | Google | Other AI | yes | IP ranges |  |
| [GoogleOther-Video](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) | Google | Other AI | yes | IP ranges |  |
| [Haiku-SearchBot](https://haiku.fr/robots-doc) | Haiku | User fetch |  |  |  |
| [ImagesiftBot](https://imagesift.com/about) | Hive | Other AI | yes |  |  |
| PanguBot | Huawei | AI training |  |  |  |
| [PetalBot](https://webmaster.petalsearch.com/site/petalbot) | Huawei | AI search | yes | reverse DNS |  |
| iaskspider | iAsk.ai | AI search |  |  |  |
| [img2dataset](https://github.com/rom1504/img2dataset) | img2dataset | AI training |  |  |  |
| kagi-fetcher | Kagi | User fetch |  |  |  |
| Kangaroo Bot | Kangaroo LLM | AI training |  |  |  |
| [KlaviyoAIBot](https://help.klaviyo.com/hc/en-us/articles/40496146232219) | Klaviyo | Other AI | yes |  |  |
| [Liner-User](https://liner-bot.liner.com/docs/liner-bot) | Liner | User fetch | yes |  |  |
| LinerBot | Liner | Other AI |  |  |  |
| [LinkupBot](https://linkup.so/bot) | Linkup | AI search | yes |  |  |
| Manus-User | Manus | User fetch |  |  |  |
| FacebookBot | Meta | AI training |  |  |  |
| [Meta-ExternalAgent](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers) | Meta | AI training | yes |  |  |
| [Meta-ExternalFetcher](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers) | Meta | User fetch | partly |  |  |
| [Meta-WebIndexer](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers) | Meta | AI search | yes |  |  |
| AzureAI-SearchBot | Microsoft | AI search |  |  |  |
| [MistralAI-Index](https://docs.mistral.ai/robots) | Mistral | AI search |  | IP ranges |  |
| [MistralAI-Training](https://docs.mistral.ai/robots) | Mistral | AI training | yes |  |  |
| [MistralAI-User](https://docs.mistral.ai/robots) | Mistral | User fetch |  | IP ranges |  |
| [Kimi-SearchBot](https://www.kimi.com/policies/kimi-crawlers) | Moonshot AI | AI search | yes | IP ranges |  |
| [Kimi-User](https://www.kimi.com/policies/kimi-crawlers) | Moonshot AI | User fetch | partly | IP ranges |  |
| [KimiBot](https://www.kimi.com/policies/kimi-crawlers) | Moonshot AI | AI training | yes | IP ranges |  |
| [Mozilla-Tabstack](https://docs.tabstack.ai/trust/controlling-access/) | Mozilla | User fetch |  |  |  |
| [ICC-Crawler](https://ucri.nict.go.jp/en/icccrawler.html) | NICT (Japan) | Other AI | yes |  |  |
| [ChatGPT Agent](https://help.openai.com/en/articles/11845367-chatgpt-agent-allowlisting) | OpenAI | User fetch |  |  |  |
| [ChatGPT-User](https://developers.openai.com/api/docs/bots) | OpenAI | User fetch | partly | IP ranges |  |
| [GPTBot](https://developers.openai.com/api/docs/bots) | OpenAI | AI training | yes | IP ranges |  |
| [OAI-AdsBot](https://developers.openai.com/api/docs/bots) | OpenAI | Other AI |  | IP ranges |  |
| [OAI-SearchBot](https://developers.openai.com/api/docs/bots) | OpenAI | AI search | yes | IP ranges |  |
| [Shap-User](https://parallel.ai/parallel-web-systems-bots) | Parallel Web Systems | User fetch | no |  |  |
| [ShapBot](https://docs.parallel.ai/features/crawler) | Parallel Web Systems | AI search | yes | IP ranges |  |
| [Perplexity-User](https://docs.perplexity.ai/guides/bots) | Perplexity | User fetch | no | IP ranges |  |
| [PerplexityBot](https://docs.perplexity.ai/guides/bots) | Perplexity | AI search | yes | IP ranges |  |
| PhindBot | Phind | AI search |  |  |  |
| [Reflectionbot](https://reflection.ai/bot) | Reflection AI | AI training | yes | IP ranges |  |
| [Cotoyogi](https://ds.rois.ac.jp/center8/crawler/) | ROIS (Japan) | Other AI | yes |  |  |
| [SBIntuitionsBot](https://www.sbintuitions.co.jp/en/bot/) | SB Intuitions (SoftBank) | AI training | yes |  |  |
| [SemrushBot-OCOB](https://www.semrush.com/bot/) | Semrush | Other AI |  |  |  |
| TavilyBot | Tavily | AI search |  |  |  |
| Hunyuan | Tencent | AI training |  |  |  |
| Timpibot | Timpi | AI training |  |  |  |
| [omgili](https://webz.io/blog/web-data/what-is-the-omgili-bot-and-why-is-it-crawling-your-website/) | Webz.io | Other AI | yes |  |  |
| [Webzio-Extended](https://webz.io/bot.html) | Webz.io | AI training | yes |  | robots.txt only |
| GrokBot | xAI | Other AI |  |  |  |
| xAI-Grok | xAI | AI training |  |  |  |
| [YandexAdditional](https://yandex.com/support/webmaster/en/robot-workings/check-yandex-robots.html) | Yandex | Other AI | partly | reverse DNS |  |
| [YouBot](https://you.com/docs/youbot) | You.com | AI search | yes | reverse DNS |  |
<!-- bots:end -->

## Contributing

Missing a bot, or found a mistake? [Open an issue](https://github.com/ckgiri/known-ai-bots/issues/new/choose) or a pull request. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT
