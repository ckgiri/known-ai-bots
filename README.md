# Known AI Bots

**An open list of known AI bots:** crawlers, AI search bots and agents, with who runs each one, what it's for, and how to verify it.

Use it to block AI training and scraping, to keep the AI search bots that send you visitors, or to look up a bot you saw in your logs.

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
- **Checked every week** against the operators' IP-range files and the community [ai.robots.txt](https://github.com/ai-robots-txt/ai.robots.txt) list. New names open an issue for review.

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
**87 bots**, updated 2026-12-01.

| Bot | Operator | Purpose | Verify by | Notes |
|---|---|---|---|---|
| YiBot | 01.AI | AI training |  |  |
| QwenBot | Alibaba | AI training |  |  |
| TongyiBot | Alibaba | User fetch |  |  |
| AI2Bot | Allen Institute for AI | AI training |  |  |
| Ai2Bot-Dolma | Allen Institute for AI | AI training |  |  |
| Amazonbot | Amazon | AI search | reverse DNS |  |
| Amzn-SearchBot | Amazon | AI search |  |  |
| Amzn-User | Amazon | User fetch |  |  |
| bedrockbot | Amazon | Other AI |  |  |
| NovaAct | Amazon | User fetch |  |  |
| anthropic-ai | Anthropic | AI training |  |  |
| Claude-Agent | Anthropic | User fetch |  |  |
| Claude-Code | Anthropic | User fetch |  |  |
| Claude-SearchBot | Anthropic | AI search |  |  |
| Claude-User | Anthropic | User fetch |  |  |
| Claude-Web | Anthropic | Other AI |  |  |
| ClaudeBot | Anthropic | AI training |  |  |
| Applebot | Apple | AI search | reverse DNS |  |
| Applebot-Extended | Apple | AI training |  | robots.txt only |
| ERNIEBot | Baidu | AI training |  |  |
| YiyanBot | Baidu | User fetch |  |  |
| Bravebot | Brave | AI search |  |  |
| Brightbot | Bright Data | Other AI |  |  |
| Bytespider | ByteDance | AI training |  |  |
| DoubaoBot | ByteDance | Other AI |  |  |
| TikTokSpider | ByteDance | AI training |  |  |
| Cloudflare-AutoRAG | Cloudflare | AI search |  |  |
| cohere-ai | Cohere | Other AI |  |  |
| cohere-training-data-crawler | Cohere | AI training |  |  |
| CCBot | Common Crawl | AI training |  |  |
| Crawl4AI | Crawl4AI (open source) | Other AI |  |  |
| DeepSeekBot | DeepSeek | AI training |  |  |
| Diffbot | Diffbot | AI training |  |  |
| DuckAssistBot | DuckDuckGo | AI search |  |  |
| ExaBot | Exa | AI search |  |  |
| FirecrawlAgent | Firecrawl | Other AI |  |  |
| Gemini-Deep-Research | Google | User fetch |  |  |
| Google-Agent | Google | User fetch |  |  |
| Google-CloudVertexBot | Google | Other AI | reverse DNS |  |
| Google-Extended | Google | AI training |  | robots.txt only |
| Google-NotebookLM | Google | User fetch |  |  |
| GoogleAgent-Mariner | Google | User fetch |  |  |
| GoogleOther | Google | Other AI | reverse DNS |  |
| GoogleOther-Image | Google | Other AI | reverse DNS |  |
| GoogleOther-Video | Google | Other AI | reverse DNS |  |
| ImagesiftBot | Hive | AI training |  |  |
| PanguBot | Huawei | AI training |  |  |
| PetalBot | Huawei | AI search |  |  |
| iaskspider | iAsk.ai | AI search |  |  |
| img2dataset | img2dataset | AI training |  |  |
| kagi-fetcher | Kagi | User fetch |  |  |
| Kangaroo Bot | Kangaroo LLM | AI training |  |  |
| LAIONDownloader | LAION | AI training |  |  |
| LinerBot | Liner | Other AI |  |  |
| Manus-User | Manus | User fetch |  |  |
| FacebookBot | Meta | AI training |  |  |
| Meta-ExternalAgent | Meta | AI training |  |  |
| Meta-ExternalFetcher | Meta | User fetch |  |  |
| meta-webindexer | Meta | AI search |  |  |
| AzureAI-SearchBot | Microsoft | AI search |  |  |
| MistralAI-Index | Mistral | AI search |  |  |
| MistralAI-Training | Mistral | AI training |  |  |
| MistralAI-User | Mistral | User fetch |  |  |
| Kimi-SearchBot | Moonshot AI | AI search |  |  |
| Kimi-User | Moonshot AI | User fetch |  |  |
| KimiBot | Moonshot AI | AI training |  |  |
| MoonshotBot | Moonshot AI | AI training |  |  |
| ICC-Crawler | NICT (Japan) | AI training |  |  |
| ChatGPT Agent | OpenAI | User fetch |  |  |
| ChatGPT-User | OpenAI | User fetch | IP ranges |  |
| GPTBot | OpenAI | AI training | IP ranges |  |
| OAI-AdsBot | OpenAI | Other AI |  |  |
| OAI-SearchBot | OpenAI | AI search | IP ranges |  |
| Perplexity-User | Perplexity | User fetch | IP ranges |  |
| PerplexityBot | Perplexity | AI search | IP ranges |  |
| PhindBot | Phind | AI search |  |  |
| Cotoyogi | ROIS (Japan) | AI training |  |  |
| SemrushBot-OCOB | Semrush | Other AI |  |  |
| TavilyBot | Tavily | AI search |  |  |
| Hunyuan | Tencent | AI training |  |  |
| Timpibot | Timpi | AI training |  |  |
| omgili | Webz.io | AI training |  |  |
| Webzio-Extended | Webz.io | AI training |  | robots.txt only |
| GrokBot | xAI | Other AI |  |  |
| xAI-Grok | xAI | AI training |  |  |
| YandexAdditional | Yandex | Other AI |  |  |
| YouBot | You.com | AI search |  |  |
<!-- bots:end -->

## Contributing

Missing a bot, or found a mistake? [Open an issue](https://github.com/known-ai-bots/known-ai-bots/issues/new/choose) or a pull request. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Thanks

[ai.robots.txt](https://github.com/ai-robots-txt/ai.robots.txt) is the community list this one is checked against every week.

## License

MIT
