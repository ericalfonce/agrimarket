import Image from "next/image";
import Link from "next/link";
import { MarketWorkspace } from "../components/market-workspace";
import { WalletButton } from "../components/wallet-button";

const outcomes = [
  ["01.", "Find verified markets", "Match each lot with buyers by crop, grade, quantity and route—not guesswork."],
  ["02.", "Protect every settlement", "Combine mobile money, bank rails and audited stablecoin escrow around one order."],
  ["03.", "Plan supply with confidence", "Use grounded AI to understand demand, storage risk and delivery readiness."],
];

export default function Home() {
  return (
    <main>
      <header className="nav">
        <Link className="brand" href="/"><i />AGRI<span>MARKET</span></Link>
        <nav><a href="#platform">Platform</a><a href="#market">Marketplace</a><a href="#technology">Technology</a></nav>
        <WalletButton />
      </header>

      <section className="hero" id="platform">
        <div className="heroCopy">
          <p className="kicker">AI-powered agricultural trade platform</p>
          <h1>Stronger markets.<br />Fairer harvests.</h1>
          <p>Verified African supply, intelligent market guidance and protected settlement in one connected trade flow.</p>
          <a className="lightAction" href="#market">Explore the market <b>↗</b></a>
        </div>
        <div className="heroImageWrap">
          <Image src="/harvest.jpg" alt="African farmer using digital tools in a field" fill priority sizes="94vw" className="heroImage" />
          <div className="imageMetric lime"><strong>24</strong><span>verified lots<br />ready this week</span></div>
          <div className="imageMetric white"><strong>4</strong><span>active trade<br />corridors</span></div>
        </div>
      </section>

      <section className="outcomes">
        <div className="sectionLabel"><span>What AgriMarket enables</span><p>Practical infrastructure for cooperatives, farmers and buyers operating across fragmented markets.</p></div>
        <div className="outcomeList">
          {outcomes.map(([number,title,copy]) => <article key={number}><span>{number}</span><h2>{title}</h2><p>{copy}</p><b>↓</b></article>)}
        </div>
      </section>

      <section className="intelligence" id="technology">
        <div className="intelligenceImage">
          <Image src="/harvest.jpg" alt="Connected African agricultural supply" fill sizes="80vw" className="panorama" />
          <div className="intelligenceShade" />
          <div className="intelligenceCopy"><p>Connected intelligence turns scattered trade data into decisions farmers can use.</p><h2>From field evidence.<br />To fair settlement.</h2><a href="#market">See verified supply</a></div>
          <div className="fieldSignal"><span>AI market signal</span><strong>High buyer fit</strong><small>Arabica AA · Mbeya → Mombasa</small></div>
        </div>
      </section>

      <section className="marketSection" id="market">
        <div className="marketHeading"><div><p className="kicker">Verified marketplace</p><h2>Trade what is real.</h2></div><p>Each listing carries origin, grade, volume, readiness and evidence—before a buyer commits.</p></div>
        <MarketWorkspace />
      </section>

      <section className="systemSection">
        <div className="systemHeading"><p className="kicker">One accountable system</p><h2>Technology that stays<br />behind the trade.</h2></div>
        <div className="systemGrid">
          <article><span>AI</span><h3>Market guidance</h3><p>Demand matching, quality signals and logistics risks with human review and visible uncertainty.</p></article>
          <article><span>01</span><h3>Private trade records</h3><p>Personal data and commercial documents remain encrypted in the marketplace database.</p></article>
          <article><span>0x</span><h3>Verifiable settlement</h3><p>Escrow and document fingerprints create proof without putting farmer data on-chain.</p></article>
        </div>
      </section>

      <footer>
        <div className="footerLead"><Link className="brand inverted" href="/"><i />AGRIMARKET</Link><h2>Better access.<br />Stronger trade.<br />Healthier food systems.</h2><a className="footerAction" href="mailto:trade@agrimarket.africa">Join the pilot <b>↗</b></a></div>
        <div className="footerLinks"><div><span>Platform</span><a href="#market">Verified lots</a><a href="#technology">AI guidance</a><a href="#technology">Traceability</a></div><div><span>Trade</span><a href="#market">For farmers</a><a href="#market">For buyers</a><a href="#market">For cooperatives</a></div><div><span>Regions</span><a href="#market">East Africa</a><a href="#market">SADC</a><a href="#market">West Africa</a></div></div>
        <div className="footerBottom"><span>© 2026 AgriMarket Africa</span><span>Human-reviewed AI · Testnet settlement</span></div>
      </footer>
    </main>
  );
}
