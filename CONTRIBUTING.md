# Contributing

Thank you for helping keep the list accurate.

## Adding a bot

A bot belongs on the list when:

- an AI company or AI product runs it (training, AI search, assistants or agents), and
- it identifies itself with its own token, not a generic word that ordinary tools also use (`Spider`, `Code`, `Scrapy`…).

Edit `bots.json` and add an entry:

```json
{
  "name": "ExampleBot",
  "operator": "Example AI",
  "purpose": "training",
  "docs": "https://example.ai/bot"
}
```

| Field | Required | |
|---|---|---|
| `name` | yes | The exact token the bot uses in its User-Agent and robots.txt |
| `operator` | yes | Who runs it |
| `purpose` | yes | `training`, `search`, `user` or `other`, from the operator's documentation. Use `other` when it isn't documented. |
| `docs` | please | A link to the operator's documentation. Entries with a source are much easier to trust. |
| `ipRanges` | if published | The operator's official JSON list of IP ranges |
| `reverseDns` | if documented | Hostname suffixes that real requests resolve to |
| `userAgentTokens` | if needed | Extra lowercase strings that identify the bot |
| `robotsTxtOnly` | if needed | `true` for tokens used only in robots.txt |

Then:

```bash
node scripts/validate.mjs   # checks the entry
node scripts/build.mjs      # rebuilds robots.txt, .htaccess, nginx, Caddy, Cloudflare and the README table
```

Update `updated` to today's date and `count` to the new total.

## Reporting a mistake

Open an issue with a link that shows the correct information, such as the operator's documentation.
