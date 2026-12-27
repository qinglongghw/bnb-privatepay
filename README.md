# PrivatePay Link — Privacy Payments on BNB Chain

**BNB Chain Privacy Hackathon entry** (track fit: AnomaPay "Onchain Privacy Made Easy" / Privacy Pools "Private Payments").
Deadline: **2027-01-15 23:59 UTC** on HackQuest.

## Problem
On BNB Chain every payment publicly links sender, recipient and exact amount forever.
Salary, donations, OTC and personal transfers shouldn't be public by default.

## Solution
A payment-link flow anyone can use in 10 seconds:
1. Sender enters amount + recipient → app rounds to a **fixed bucket (0.01 / 0.1 / 1 BNB)**, hiding the exact amount.
2. App generates a random secret; only its **SHA-256 commitment** goes on-chain (`PrivatePayPool.deposit`).
3. Sender shares a link privately. The secret sits in the URL **fragment (`#...`)**, which browsers never send to servers.
4. Recipient opens link, verifies commitment, claims. A **nullifier** prevents double-claim; recipient is bound inside the commitment so funds can't be redirected.

What stays private: sender↔recipient link, exact amount (bucket only).
What is public: bucket size, commitment hash, claim timing.

## Run it
```bash
cd bnb-privacy
python3 -m http.server 8000   # open http://localhost:8000
node test/note.test.mjs       # ALL TESTS PASSED
```
No dependencies. Contract: `contracts/PrivatePayPool.sol` (Solidity ^0.8.24, deploy to BSC testnet chainId 97).

## Honest limitations (demo-grade)
- Claim reveals the secret; production version should replace preimage reveal with a ZK proof (e.g. Noir) so secret never hits calldata.
- Timing/bucket correlation is possible with low pool usage; more users = bigger anonymity set.
- Not audited. Testnet only.

## Roadmap
ZK claim proof → ERC-20 buckets (USDT) → relayer for gasless claim → AnomaPay routing integration.
