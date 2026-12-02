import Image from "next/image";
import Link from "next/link";
import { MarketWorkspace } from "../components/market-workspace";
import { WalletButton } from "../components/wallet-button";

const proof = [
  ["01", "List a verified lot", "Grade, harvest, location and evidence travel together."],
  ["02", "Match the right buyer", "AI narrows demand by quality, route and delivery window."],
  ["03", "Settle with confidence", "Escrow releases after inspection and delivery approval."],
];

export default function Home() {
  return (
    <main>
      <header className="nav" aria-label="Primary navigation">
        <Link className="brand" href="/">AGRI<span>MARKET</span></Link>
        <nav>
          <a href="#market">Market</a>
          <a href="#trace">Traceability</a>
          <a href="#settlement">Settlement</a>
        </nav>
        <WalletButton />
      </header>

      <section className="hero">
        <Image
          src="/harvest.jpg"
          alt="Farmer harvesting vegetables in a green field"
          fill
          priority
          sizes="100vw"
          className="heroImage"
        />
        <div className="heroShade" />
        <div className="heroContent">
          <p className="eyebrow">Trade infrastructure for African agriculture</p>
          <h1>Every harvest deserves a fair market.</h1>
          <p className="heroCopy">Verified lots, intelligent guidance and protected settlement—from farm gate to global buyer.</p>
          <div className="heroActions">
            <a className="primaryAction" href="#market">Explore verified lots</a>
            <a className="textAction" href="#trace">How trust is built <span>↗</span></a>
          </div>
        </div>
        <div className="heroSignal" aria-label="Platform coverage">
          <span>Built for low bandwidth</span><span>Mobile money + stablecoin</span><span>Traceable by lot</span>
        </div>
      </section>

      <section className="marketSection" id="market">
        <div className="sectionIntro">
          <p className="eyebrow dark">Live marketplace preview</p>
          <h2>Supply you can verify.<br />Demand you can act on.</h2>
          <p>Compare origin, grade, volume and delivery readiness without losing the human context behind the crop.</p>
        </div>
        <MarketWorkspace />
      </section>

      <section className="traceSection" id="trace">
        <div className="traceVisual">
          <p className="traceLabel">Lot TZ-MBE-2408</p>
          <div className="routeLine"><i /><i /><i /><i /></div>
          <div className="routeLabels"><span>Farm</span><span>Inspection</span><span>Warehouse</span><span>Buyer</span></div>
          <p className="traceHash">Proof anchored · 0x7a3…91bf</p>
        </div>
        <div className="traceCopy">
          <p className="eyebrow">Traceability without surveillance</p>
          <h2>Proof where trust changes hands.</h2>
          <p>Documents stay private. Their fingerprints, inspection events and settlement receipts become independently verifiable.</p>
          <ul>
            <li>Harvest and quality evidence</li>
            <li>Cooperative and inspector attestations</li>
            <li>Delivery and settlement confirmation</li>
          </ul>
        </div>
      </section>

      <section className="flowSection" id="settlement">
        <div className="sectionIntro compact">
          <p className="eyebrow dark">One accountable trade flow</p>
          <h2>Simple for farmers.<br />Defensible for buyers.</h2>
        </div>
        <div className="flowList">
          {proof.map(([number, title, copy]) => (
            <article key={number}>
              <span>{number}</span><h3>{title}</h3><p>{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="finalCta">
        <p className="eyebrow">Start with one verified corridor</p>
        <h2>Move food. Move trust.<br />Move value fairly.</h2>
        <a href="mailto:trade@agrimarket.africa" className="primaryAction light">Join the pilot</a>
      </section>

      <footer><span>AgriMarket Africa</span><span>Human-reviewed AI · Audited settlement before mainnet</span><span>© 2026</span></footer>
    </main>
  );
}
