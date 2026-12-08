# How to take Agent Baskets live and submit it

**Deadline: Wednesday, December 9, 2026 at 1:30 p.m. IST (08:00 UTC).** Aim to submit on December 8. The fastest route is a real holder publishing a manual basket, a second holder copying it, and a signed-out reviewer opening it on the public site. Ayush can prepare hosting and provider credentials while Shikhar checks his Agent ID and deploys. Recruit existing holders in parallel. [Official rules](https://www.binance.com/en/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf)

Run the terminal commands from the standalone `Bnb-agentId` repository. The checked toolchain is Node 26, pnpm 10.17.1, Foundry 1.5.1 (`forge` and `cast`), and `jq`. Keep the same terminal open for the addresses and filenames used across steps. [CI toolchain](../.github/workflows/checks.yml)

## 1. Shikhar claims and verifies his Agent ID

1. Open the Binance mobile app and go to **Wallet → homepage Agent ID banner**. If you need to create your Agentic Wallet first, follow Binance's own setup flow. An existing Agentic Wallet appears under **Wallet → My Wallets** or **More → Tools → Agentic Wallet**. Use the latest app if the entry is missing. If the feature is unavailable for your account or region, ask an eligible teammate who already has an ID to perform the holder write. [Wallet setup](https://web3.binance.com/en/dev-docs/products/agentic-wallet/install) · [Wallet FAQ](https://www.binance.com/en/support/faq/detail/3ff00e2d488a41c4aaa4aabb6fc36763)
2. In the banner, select an available `.ai` name and confirm the claim for your Agentic Wallet. Copy that wallet’s **public BSC `0x…` address**. Review the fee in the app and, if required, fund that exact address with enough native BNB on **BNB Smart Chain mainnet, chain ID 56**, to cover the claim and first write. [Agent ID rules](https://www.binance.com/en/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf) · [BSC network settings](https://docs.bnbchain.org/bnb-smart-chain/developers/wallet-configuration/)
3. In a terminal at the root of the standalone `Bnb-agentId` Git repo, run the commands below after replacing the address. The result must say `chainId: 56` and `holderBalance` greater than zero. If the check reports no ID, compare the full address with the Agentic Wallet screen and confirm the claim has settled. Use the same verified address to sign `publish` or `copy`.

```sh
pnpm install --frozen-lockfile
export BSC_RPC_URL='https://bsc-dataseed.bnbchain.org'
HOLDER_ADDRESS='PASTE_PUBLIC_AGENTIC_WALLET_ADDRESS'
node contracts/script/preflight.mjs --holder "$HOLDER_ADDRESS"
```

The deployer and holder can be separate wallets. The deployer pays for contract creation and needs native BNB. The holder pays for the publish or copy network fee and must own the Agent ID. Each holder uses their own Binance app and private pairing session. Agent Baskets never needs a pairing code or login QR. [Contract](../contracts/src/AgentBaskets.sol) · [Campaign rules](https://www.binance.com/en/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf)

## 2. Shikhar deploys once and verifies the source

Sourcefolio's production contract is already deployed on chain 56 at `0xF0724E914A27F3D5dFEf71476F097Cb10fe4CB41`, block `137994709`. The creation receipt and deployed bytecode passed the release check. Shikhar confirmed verification on BscScan, and Sourcify publishes the exact Remix sources and compiler input. Use this deployment for the website and pilot. [Creation receipt](https://bscscan.com/tx/0x918023b4566de5917d2acb6663f00ad463f588f9e35b9a5251c2707505e09048) · [BscScan](https://bscscan.com/address/0xF0724E914A27F3D5dFEf71476F097Cb10fe4CB41#cards) · [Sourcify verification](https://repo.sourcify.dev/56/0xF0724E914A27F3D5dFEf71476F097Cb10fe4CB41)

The creation commands below are for a future deployment. For the existing deployment, start with the receipt check.

```sh
git rev-parse HEAD
forge build --root contracts
node contracts/script/export-abi.mjs --check
node contracts/script/deployment-plan.mjs > /tmp/agent-baskets-deployment.json
jq '{chainId, registry, catalog, verification}' /tmp/agent-baskets-deployment.json
CREATION_DATA=$(jq -er '.transaction.data' /tmp/agent-baskets-deployment.json)
DEPLOYER_ADDRESS='PASTE_PUBLIC_DEPLOYER_ADDRESS'
cast chain-id --rpc-url "$BSC_RPC_URL"
cast balance --rpc-url "$BSC_RPC_URL" "$DEPLOYER_ADDRESS" --ether
cast estimate --rpc-url "$BSC_RPC_URL" --from "$DEPLOYER_ADDRESS" --create "$CREATION_DATA"
cast gas-price --rpc-url "$BSC_RPC_URL"
```

Confirm the network is `56`, native value is zero, the constructor uses the official registry and four catalog assets, and that the estimated gas multiplied by gas price plus a fee buffer fits the deployer's balance. `cast gas-price` reports wei per gas unit. Use a direct contract creation transaction from a team-controlled deployment wallet. For a Ledger already set up with that address, this is the broadcast command. Run it only after reviewing the estimate and approving the deployment on your device. An existing encrypted Foundry keystore can use `--account YOUR_EXISTING_KEYSTORE_NAME` in place of `--ledger`. [Foundry Cast](https://www.getfoundry.sh/cast/index.html)

```sh
cast send --rpc-url "$BSC_RPC_URL" --from "$DEPLOYER_ADDRESS" --ledger \
  --create "$CREATION_DATA"
```

The Binance Agentic Wallet Developer Mode command for a holder takes an existing contract as its target. Use the separate deployment wallet for creation. After the creation receipt succeeds, record its transaction hash and run the receipt check. This checks exact constructor calldata and deployed runtime and records the official registry, catalog, address, block and actual fee. [Deployment tooling](../contracts/README.md#mainnet-preflight-and-activity-evidence)

```sh
DEPLOY_TX_HASH='0x918023b4566de5917d2acb6663f00ad463f588f9e35b9a5251c2707505e09048'
node contracts/script/deployment-plan.mjs --receipt "$DEPLOY_TX_HASH" \
  > /tmp/agent-baskets-handoff.json
BASKETS_ADDRESS=$(jq -er '.contractAddress' /tmp/agent-baskets-handoff.json)
node contracts/script/preflight.mjs "$BASKETS_ADDRESS" --holder "$HOLDER_ADDRESS"
curl -fsS "https://sourcify.dev/server/v2/contract/56/$BASKETS_ADDRESS?fields=stdJsonInput" \
  | jq -e '.stdJsonInput | select(.language == "Solidity")' \
  > /tmp/agent-baskets-standard-input.json
```

For a future deployment, use **Contract → Verify and Publish** on BscScan with **Solidity (Standard-Json-Input)**, the compiler version in the handoff, and the **MIT** license. If the form requests constructor arguments, use `.verification.constructorArguments` from that deployment's handoff. [BscScan verification](https://info.bscscan.com/how-to-verify-contracts/) · [Constructor arguments](https://info.bscscan.com/how-to-verify-contract-constructor-arguments/)

## 3. Ayush deploys the web app

Import the standalone GitHub repo in the team’s Vercel project with Next.js auto-detection. Use the approved release commit on the production branch. If the branch still targets `main`, merge the agreed release changes before deploying `main`. In **Settings → Environment Variables → Production**, set the following values before deploying or redeploying. [Vercel branch tracking](https://vercel.com/docs/git) · [Environment settings](https://vercel.com/academy/vercel-foundations/vercel-settings)

| Variable | Value |
|---|---|
| `SITE_URL` | The public production origin, such as `https://your-project.vercel.app` |
| `NEXT_PUBLIC_BASKETS_ADDRESS` | Leave unset to use the [mainnet deployment in constant.ts](../src/lib/constant.ts). Remove any rehearsal override from the production environment. |
| `NEXT_PUBLIC_BSC_RPC_URL` | A browser-safe BSC mainnet RPC. Values here are public. |
| `BSC_RPC_URL` | A server-only BSC mainnet endpoint with `eth_getLogs` support |
| `NEXT_PUBLIC_WRITES_PAUSED` | Leave unset to enable writes |
| `DEMO_MODE` | Leave unset for production |
| `X_BEARER_TOKEN`, `ANTHROPIC_API_KEY` | Add in Vercel as server-only values for live drafting |

Ayush sets up the project's X Developer app with Recent Search access. Put `X_BEARER_TOKEN` in the ignored local env file (for `.env`, run `node --env-file=.env scripts/check-x.mjs`), then set it as a server-only production variable in Vercel. If X returns HTTP 402, check API credit balance in the X Developer Console. Once funded, use **Retry** in either live feed tab. Run `node scripts/check-desk-draft.mjs "$SITE_URL" --live` against the hosted app once X and Claude are configured. If credentials are delayed, publish a manually reviewed basket with real public sources and describe the live demo as manual. [X Recent Search](https://docs.x.com/x-api/posts/search/introduction) · [Environment reference](../.env.example) · [Provider rehearsal](launch-checklist.md#preview-rehearsal)

## 4. Ayush leads the mainnet rehearsal

### Two-minute judge walkthrough

For a local production recording, set `NEXT_PUBLIC_PROJECT_WALLET_DEMO=1` before running `pnpm build`, then run `pnpm start`. The project compiles Tailwind utilities through its configured Turbopack loader. At desktop width, confirm the stock cards sit above a two-column feed and basket.

| Time | On screen | What to say |
| --- | --- | --- |
| 0:00–0:25 | Open the dashboard and choose **Saved X posts**. Open the AWS source, then return to the desk. | “AWS announced that NVIDIA Vera Rubin instances were available on EC2. Here is the original post and its publication date.” |
| 0:25–0:55 | Select just the AWS post. Choose **Build equal-weight draft**. Show the AMZN and NVDA reasons and source links. | “One announcement involves two companies. I can use a 50/50 starting allocation and inspect the source behind both positions.” |
| 0:55–1:25 | Choose **Use this draft**, give it the title **AWS and NVIDIA compute**, adjust the weights and expand a rationale. | “These are editable research weights. The prices above come from bStock markets on BNB Chain. Publishing records the allocation and evidence.” |
| 1:25–2:00 | Show the wallet review or a previously confirmed basket with its actual publisher, transaction and X links. | “An Agent ID holder approves the publication. Anyone with its public link can inspect the record.” Show the confirmation or copy count only if that transaction has settled. |

### Record locally with the project wallet

1. Set `NEXT_PUBLIC_PROJECT_WALLET_DEMO=1` in `.env.local` and restart the local app. Leave it unset for the hosted product. Connect your browser wallet if desired. If it lacks an Agent ID, the **Use cogenta.ai for the demo** panel opens in the Desk and on eligible basket pages.
2. Apply the sourced draft above or build a basket by hand, then review it. With the official `baw` CLI paired to `cogenta.ai` on your device and Developer Mode enabled in Binance, run the preview command from the panel. The browser displays unsigned calldata. Wallet pairing and the CLI session stay on your device. [Binance CLI setup](https://web3.binance.com/en/dev-docs/products/agentic-wallet/install)
3. Review the preview and check for `requireConfirmation: true` before running `baw contract-call execute --requestId "$REQUEST_ID" --json` locally. For the video, stop at preview if Binance would sign without an in-app prompt. When Binance returns `PENDING_CONFIRMATION`, approve the request in the app. Paste the mined transaction hash into Sourcefolio and select **Verify receipt** to open the onchain basket. [Developer Mode confirmations](https://web3.binance.com/en/dev-docs/products/agentic-wallet/use-cases/developer-mode#contract-calls)
4. Use a different eligible wallet to record the copy of a basket published by `cogenta.ai`. The contract rejects copies by the basket's author.

**Try the website first.** On the production site, open `/app` in the intended wallet's browser and select **Connect wallet**. Use Ayush's own eligible wallet or coordinate with another Agent ID holder. Set `HOLDER_ADDRESS` to the wallet that will sign and confirm the connected account is on BSC. In the Desk, start a manual basket, add one or two supported positions, and review the weights and actual research links. Select **Publish under my Agent ID**, check the review box, then **Sign and publish**. The holder confirms the zero-value call and network fee in their wallet. Keep the successful BscScan hash and the **Open published basket** link. Open the basket signed out, then have a different eligible holder select **Copy under my Agent ID → Sign and copy → Open in Desk**. Keep the second receipt and check that the reopened allocation retains its attribution. [Wallet path and acceptance](integrations-and-release.md#prove-the-wallet-path-first)

**Use official Developer Mode if the browser connects a different address or cannot expose your Agentic Wallet.** This is a separate wallet-side flow. Confirm with the organizers if it will be the only signing route you give to judges. Pair the holder's own trusted agent using Binance's official setup to get `baw`. In the app, open **Agentic Wallet → Settings → Developer Mode**, enable it, and confirm `devMode.enabled` in `baw wallet settings --json`. Leave the holder's session on their device. [Official setup](https://web3.binance.com/en/dev-docs/products/agentic-wallet/install) · [Developer Mode](https://web3.binance.com/en/dev-docs/products/agentic-wallet/use-cases/developer-mode#contract-calls)

Create a `publish.json` using the [holder action format](../contracts/README.md#rehearse-a-real-holder-action) and fill in your reviewed title, exact weights, and actual sources. For the copy, the second holder uses their own address and a JSON file with `kind` set to `copy` and `id` set to the original basket number as a string. Run these commands for the respective holder and action, keeping `publish.json` or `copy.json` outside the repo:

```sh
ACTION_FILE=/tmp/publish.json
node contracts/script/holder-proof.mjs "$BASKETS_ADDRESS" "$HOLDER_ADDRESS" "$ACTION_FILE" \
  > /tmp/agent-baskets-action.json
baw contract-call preview --binanceChainId 56 --from "$HOLDER_ADDRESS" \
  --to "$BASKETS_ADDRESS" --value 0 \
  --inputData "$(jq -er '.inputData' /tmp/agent-baskets-action.json)" --json
```

Review the successful preview's sender, target, action, zero native value, network fee and risk result. After you explicitly approve the displayed action, use its `requestId` to execute. If the result is `PENDING_CONFIRMATION`, confirm in the Binance app. If the preview is rejected, inspect the reason. If it expires, re-preview. The `requestId` stays private with the holder. [Binance preview and execute](https://web3.binance.com/en/dev-docs/products/agentic-wallet/use-cases/developer-mode#contract-calls)

```sh
baw contract-call execute --requestId "$REQUEST_ID" --json
node contracts/script/holder-proof.mjs "$BASKETS_ADDRESS" "$HOLDER_ADDRESS" "$ACTION_FILE" "$TX_HASH"
```

Set `REQUEST_ID` locally from your successful preview and `TX_HASH` from the mined BSC transaction. The proof command returns the exact `BasketPublished` or `BasketCopied` event, holder, block and basket ID. The public page is `$SITE_URL/basket/<contract>/<id>`. The public page can show the on-chain copy count after a CLI copy. The personalized **Open in Desk** experience still needs the same account connected in the browser. Record which flow you actually proved. For either route, Ayush verifies the public link with `node scripts/check-public-release.mjs "$PUBLIC_BASKET_URL"` and records the real publish/read/copy walkthrough.

## 5. Both reconcile activity and submit

1. Have real holders complete successful publish or copy transactions on the submitted contract. Reads and repeated activity by the same address do not increase the unique-holder count. The **Innovation Award** requires the product to be live with at least **30 qualifying Agent ID addresses** during the submission window. If you fall short, use the actual count and check general/Pioneer participation under the official terms. [Award rules](https://www.binance.com/en/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf)
2. Use a logs-capable provider for the team scan. Set `BSC_RPC_URL` to that endpoint privately and `LAST_BLOCK` to a confirmed decimal block number from the explorer. The tool bounds the scan by the exact UTC campaign window and only counts successful direct wallet writes to this contract. Binance determines the official count. [BSC RPC methods](https://docs.bnbchain.org/bnb-smart-chain/developers/json_rpc/json-rpc-endpoint/) · [Activity evidence](../contracts/README.md#mainnet-preflight-and-activity-evidence)

   ```sh
   FIRST_BLOCK=$(jq -er '.deploymentBlock' /tmp/agent-baskets-handoff.json)
   node contracts/script/activity.mjs "$BASKETS_ADDRESS" "$FIRST_BLOCK" "$LAST_BLOCK" \
     2026-11-18T08:00:00Z 2026-12-09T08:00:00Z > /tmp/agent-baskets-activity.json
   jq '{firstBlock,lastBlock,uniqueHolders,counts,excluded}' /tmp/agent-baskets-activity.json
   ```

3. One teammate submits **Sourcefolio**, the public site URL, verified contract address and Agent ID usage description. Use the [prepared wording](launch-checklist.md#submission-copy-and-release-evidence). Have the public basket, publish and copy hashes, dated tally and actual demo ready for any supporting fields. Save the completed form confirmation. The announcement links the form but its signed-in fields still need checking by the submitter. [Official project form](https://app.binance.com/uni-qr/user-survey/fb26d2bd25e04329b1ba77c7b3811d23)
4. If you enter the separate community campaign, use the live basket link in your X post with `#BinanceWalletHackathon` and `#AgenticWallet`, then submit the post URL through the campaign survey. [Promotion instructions](launch-checklist.md#outreach-drafts) · [Campaign survey](https://app.binance.com/uni-qr/user-survey/ff6832f8d2984af289068c9450a3c98c)
