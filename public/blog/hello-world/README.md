---
title: Hello world
date: 2026-11-30
tag: Notes
summary: Why this folio has a blog, and what will end up here.
---

# Hello world

This is the first post on the new folio. I wanted a place for the things that don't fit in a project row: why a contract ended up the way it did, what a protocol actually does under the hood, the bug that took a whole night.

## Why a blog

Most of what I build lives onchain or in public repos. The code is out there, but the reasoning usually isn't. Writing it down is also the best way I know to check that I really understood it.

Posts will stay short and practical. **No threads, no hot takes**, just the notes I would have liked to read before starting.

## What goes here

- Write-ups from hackathons, like the builds from [ETHGlobal](https://ethglobal.com) weekends
- DeFi mechanics I had to learn the hard way
- Small tools and scripts worth sharing

### How a post is made

Each post is a plain `README.md` in its own folder under `public/blog/`. A short header at the top feeds the list on the home page:

```yaml
---
title: Hello world
date: 2026-11-30
tag: Notes
---
```

Everything after it is regular Markdown, so a post reads the same here and on GitHub.

## A bit of code

The kind of thing that will show up here: a guard I run before accepting a swap quote.

```ts title="guard.ts"
// Reject a fill that lands below the quote minus the allowed slippage.
export function assertSlippage(quoted: bigint, received: bigint, bps = 50n) {
  const floor = quoted - (quoted * bps) / 10_000n;
  if (received < floor) {
    throw new Error(`Received ${received}, expected at least ${floor}`);
  }
}
```

And the same idea on the contract side:

```solidity
require(amountOut >= minAmountOut, "Slippage too high");
```

## Images

A full-width screenshot, with a caption taken from the image title:

![PolySwap order screen](./polyswap.webp "PolySwap, placing a conditional swap")

<img src="./sail.webp" align="right" width="300" alt="SAIL strategy builder">

Images can also sit beside the text, the way GitHub READMEs do it with `align="right"`. This one is SAIL, a no-code strategy builder on Sui. On a large screen the text wraps around it; on a phone it goes back to full width.

A centred image with a fixed width works too:

<p align="center">
  <img src="./chainflow.webp" width="440" alt="ChainFlow subscription dashboard">
</p>

## Quick reference

| Element | Markdown |
| --- | --- |
| Bold | `**text**` |
| Link | `[label](https://…)` |
| Image with caption | `![alt](./file.webp "Caption")` |
| Image on the right | `<img src="./file.webp" align="right" width="300">` |

> Write it down while it is still fresh.

That's it for now. More soon.
