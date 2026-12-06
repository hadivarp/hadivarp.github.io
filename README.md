# hadivarp.github.io

The service page: what I build, what it costs, and three working tools you can open and test
before any money moves.

**Live: https://hadivarp.github.io/**

![The service page: a working wallet reader above the name, the offer, and the fixed price](assets/shots/dashboard.png)

Static — no build step, no framework, no tracking, no analytics, no cookies.

## The tools it links to

| | Live | Source |
|---|---|---|
| Ledger Window — read any wallet from public RPCs | [open](https://hadivarp.github.io/onchain-portfolio-dashboard/) | [repo](https://github.com/hadivarp/onchain-portfolio-dashboard) |
| Price Alert Bot — Telegram price alerts | [open](https://hadivarp.github.io/crypto-price-alert-bot/) | [repo](https://github.com/hadivarp/crypto-price-alert-bot) |
| Scrape to Sheets — config-driven scraper | [open](https://hadivarp.github.io/scrape-to-sheets/) | [repo](https://github.com/hadivarp/scrape-to-sheets) |

## The games it hosts

Served from this repository, not linked out — each is static files that run entirely in the
browser with no network call after load.

| | Play | Placed |
|---|---|---|
| Neon Breach — twin-stick arcade, ten waves and a three-phase boss | [play](https://hadivarp.github.io/neon-breach/) | 82nd of 1,121 ranked |
| Tilth — gardening strategy where every bed remembers its last crop | [play](https://hadivarp.github.io/tilth/) | 183rd of 961 ranked |
| Meridian — survey the Hollow Reach and bring the chart home | [play](https://hadivarp.github.io/meridian/) | — |

The wallet reader in the first screen is not a picture of a tool. It makes a real request to a
public Ethereum or Solana RPC when the page loads, which is the whole argument of the page: the
work runs and can be checked before anyone pays anything.

## Run it locally

```bash
python3 -m http.server 8000
open http://localhost:8000
```

## Before this goes out

- `t.me/hadivarp` in `index.html` is a placeholder — set your real handle.
- The working-hours line says UTC+3:30; change it in `index.html` if that is wrong.
