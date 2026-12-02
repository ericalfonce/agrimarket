# AgriMarket contracts

The escrow contract settles one stablecoin-denominated agricultural trade. The buyer funds and releases it; either party can dispute; a named independent arbiter resolves disputes; and the buyer can recover funds after an unmet delivery deadline.

```bash
npm install
npm run compile
```

This is a testnet candidate only. Before mainnet it needs property and fuzz tests, supported-token allowlisting, fee-on-transfer rejection, multisig governance, monitoring, legal arbitration terms, and an independent audit.
