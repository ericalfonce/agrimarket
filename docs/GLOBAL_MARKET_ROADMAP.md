# Global agricultural marketplace roadmap

## Product position

AgriMarket should begin as a verified regional spot marketplace and expand by
trade corridor. “Worldwide” is an operating model, not merely translation and
multi-currency display. Every corridor needs supported commodities, grades,
inspectors, logistics partners, payment rails, dispute rules, and applicable
trade controls.

## Global data model

- Identify parties, locations, lots, shipments, and trade documents with GS1
  identifiers where participants support them.
- Represent traceability events using GS1 EPCIS concepts and preserve the five
  traceability dimensions in ISO 22005.
- Use ISO 3166-1 country codes, ISO 4217 currencies, and UN/CEFACT unit codes.
- Store Incoterms rules and edition explicitly on every cross-border order.
- Model commodity-specific grades, moisture, defects, certifications, harvest
  date, origin, and laboratory results as versioned evidence—not free text.
- Store all business timestamps in UTC and retain the reported local timezone.

## Required marketplace capabilities

1. Verified organizations, beneficial-owner/KYB review, farmer-cooperative
   membership, role-based access, and sanctions screening where legally needed.
2. Lot-based listings with standardized grades, photos, inspection evidence,
   certificates, expiry dates, and recall status.
3. Quote, negotiation, contract, escrow, fulfilment, inspection, acceptance,
   dispute, refund, and settlement states with an immutable audit trail.
4. Inventory reservation in a database transaction to prevent overselling.
5. Multi-currency pricing with timestamped FX sources; never use binary floats
   for money or quantity.
6. Logistics milestones, cold-chain readings where relevant, bills of lading,
   customs documents, proof of delivery, and insurance references.
7. Localized language, units, tax display, phone formats, accessibility, and
   low-bandwidth/offline-first mobile workflows.
8. Search, moderation, fraud controls, recalls, customer support, dispute SLAs,
   observability, backups, disaster recovery, and documented retention rules.

## Responsible AI

Useful first models:

- Quality grading from calibrated crop images with human confirmation.
- Demand, harvest, and spoilage forecasting with confidence intervals.
- Buyer/seller matching based on verified constraints and delivery feasibility.
- Translation and document extraction with field-level review.
- Fraud and anomaly signals that assist reviewers rather than automatically
  blocking livelihoods.
- Agronomy and market guidance grounded in cited regional sources.

Every prediction must record model/version, input provenance, output,
confidence, consent basis, reviewer action, and timestamp. Separate advice from
guarantees and provide appeal paths. Do not train on participant data without a
documented legal basis and opt-out policy.

## Appropriate blockchain boundary

Use blockchain only for multi-party facts that benefit from shared verification:

- Stablecoin escrow and settlement receipts.
- Hash anchoring for signed contracts, inspection certificates, and trace events.
- Cooperative or certification attestations issued by approved identities.

Do not put personal data, AI prompts, images, prices under negotiation, or full
documents on-chain. Keep those in encrypted application storage. Begin on a
low-fee EVM-compatible network only after legal review. Contracts require
SafeERC20 handling, reentrancy protection, pause controls, deadlines, partial
delivery, dispute arbitration, event indexing, invariant/fuzz tests, multisig
administration, monitoring, and an independent audit.

## Delivery sequence

### Phase 1 — reliable marketplace

Fix schema migrations, authorization, CSRF, validation, order transactions,
inventory locking, audit logs, tests, CI, backups, and observability. Launch one
commodity and one corridor with real operators.

### Phase 2 — verified trade

Add organizations, inspections, standardized lots, contracts, logistics,
payments, disputes, multilingual UX, and traceability exports.

### Phase 3 — assisted intelligence

Connect licensed price/weather/logistics data. Add grounded market assistance,
document extraction, matching, and forecasting with evaluation dashboards.

### Phase 4 — optional decentralized settlement

Deploy an audited escrow contract to a testnet, reconcile chain events into the
order ledger, run failure exercises, complete legal review, then enable a small
production pilot behind feature flags.

## Non-negotiable launch gates

- Threat model and independent application penetration test.
- Smart-contract audit before holding value.
- Privacy, retention, acceptable-use, dispute, refund, and incident policies.
- Reconciled financial ledger; idempotent payment and chain event processing.
- Tested backups and recovery objectives.
- WCAG 2.2 AA accessibility review.
- Named owners for security, compliance, support, and marketplace integrity.
