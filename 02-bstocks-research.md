# bStocks: do stocks exist on BNB Chain? (research)

December 3 follow-up with four issuer-listed addresses, on-chain symbol and decimal checks, and quote availability is in the [integration plan](docs/integrations-and-release.md#asset-catalog-and-prices).

Short answer: **yes.** Binance has its own tokenized-stock product on BNB Chain called **bStocks**. These are the tokenized stocks our app will use.

Checked 2026-12-01 through web search. I did **not** verify contract addresses or run any on-chain call, so everything marked "verify" is still open.

## What the sources say

- bStocks are **BEP-20 tokens on BNB Chain** and can be withdrawn to compatible self-custody wallets. A prospectus dated 8 Sep 2026 says BNB Chain only.
- Issuer: **BTech Holdings**, a Binance group company. Each token is backed 1:1 by a share held at **Alpaca Securities LLC**. Binance's own FAQ qualifies the 1:1 claim: backing and redemption depend on legal documents, custody arrangements and other conditions.
- Launch: June 2026 (sources disagree between June 11 and June 12).
- Scale: reported as the largest tokenized-stock product, around **$1.5B** in assets under management (Token Terminal), about 31% of a roughly $4.8B tokenized-stock market (TheStreet). Bitquery lists **106 bStocks tokens** on BNB Chain.
- Trading and DeFi: trade 24/7 with zero fees on Binance, and the BNB Chain blog says they can be deployed across DeFi protocols with self-custody.
- **Caveat from the sources:** wallet withdrawals and DeFi use remain subject to **transfer restrictions and smart-contract controls**.
- Fresh news on the hackathon page (2026-12-01): 3 more bStocks added as collateral, and new Tencent, Minimax and Z.AI bStocks pairs.

## Things to verify before building (these can kill the idea)

1. **Token contract addresses** for bStocks on BNB Chain (BscScan, plus Binance's bStocks docs). Confirm against official pages, not a news site.
2. **Can a normal wallet swap them on a DEX?** The "transfer restrictions" line may mean a whitelist: only eligible, KYC'd wallets can hold or move them. If a PancakeSwap or aggregator swap reverts, the "buy from a feed" flow does not work onchain, and the app would have to hand off to Binance (Convert or Spot) instead.
3. **Is there a liquid on-chain pool or aggregator route** on BNB Chain for the big names (NVDA, TSLA, AAPL)? Velora (ParaSwap) supports BNB Chain (network 56), but that doesn't mean these tokens have routes.
4. **Who is eligible?** Likely region-limited. Does a user need a Binance account and verification to hold them?
5. **Price source:** is there a Chainlink or other oracle feed for bStocks on BNB Chain, or do we use DEX prices again?

## Sources

- [Introducing bStocks on BNB Chain (BNB Chain blog)](https://www.bnbchain.org/en/blog/introducing-bstocks-on-bnb-chain-trade-24-7-with-zero-fees-deploy-across-defi-protocols-with-full-self-custody)
- [Binance Exchange Launches bStocks Tokenized Securities: 1:1 Backing and 24/7 Trading (AAP release)](https://www.aap.com.au/aapreleases/cision20260612ae82369/)
- [What Are bStocks? A Guide to Tokenized Stocks on Binance (Binance Square)](https://www.binance.com/en/square/post/332993778331905)
- [bStocks Explained (Binance Square)](https://www.binance.com/en/square/post/333291714638113)
- [bStocks Explained: How Binance Tokenized Stocks Work (Crypto Briefing)](https://cryptobriefing.com/markets/bstocks/)
- [Binance's bStocks leads $4.8B tokenized stock market with 31% share (TheStreet)](https://www.thestreet.com/crypto/markets/binances-bstocks-leads-4-8b-tokenized-stock-market-with-31-share)
- [Binance bStocks leads tokenized stocks with $1.4B in value (crypto.news)](https://crypto.news/binance-bstocks-tokenized-stocks-1-4-billion/)
- [Tokenized Stocks API: Build a Price Feed for 1,723 Stock Tokens (Bitquery)](https://bitquery.io/blog/tokenized-stocks-api-price-feed)
- [Binance launches bStocks tokenized securities with 24/7 access (Blockchain.News)](https://blockchain.news/news/binance-bstocks-tokenized-securities-24-7-access)
