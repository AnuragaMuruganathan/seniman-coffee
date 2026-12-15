import BarRoker from "@/components/BarRoker";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Motion from "@/components/Motion";
import Roast from "@/components/Roast";
import Studios from "@/components/Studios";
import { bakes, nav, shop, studios, wa, workshops } from "@/lib/content";

const Planks = ({ c }: { c: string[] }) => (
  <div className="planks" aria-hidden="true">
    {c.map((x, i) => <i key={i} style={{ background: x }} />)}
  </div>
);
const Pic = ({ src, alt, w, h, className = "" }: { src: string; alt: string; w: number; h: number; className?: string }) => (
  <div className={`pic ${className}`} data-blind="">
    <img src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" />
  </div>
);
const Out = ({ href, children, ghost = false }: { href: string; children: React.ReactNode; ghost?: boolean }) => (
  <a className={`btn${ghost ? " ghost" : ""}`} href={href} target="_blank" rel="noopener">{children}</a>
);

export default function Page() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Roast />

        <section id="roastery" className="panel">
          <div className="split">
            <Pic src="/img/cupping.webp" w={1200} h={675} alt="The Seniman team tasting side by side at a cupping table" />
            <div className="copy-col">
              <h2>We roast for other people’s counters too</h2>
              <p className="lede">Cafes, restaurants, hotels and supermarkets buy their coffee from us. We are looking for people who value serving the best coffee possible.</p>
              <dl className="facts">
                <div><dt>Coffee supply and white label</dt><dd>Roasted coffee for B2B, retail and online wholesale.</dd></div>
                <div><dt>Training and equipment advice</dt><dd>Help choosing the machines, then help using them well.</dd></div>
                <div><dt>Brand building</dt><dd>From first concept to finished project, made in house.</dd></div>
                <div><dt>Interior and product design</dt><dd>Whole cafe interiors, with furniture and coffee ware to suit.</dd></div>
              </dl>
              <div className="actions">
                <Out href={wa("6282165699343")}>WhatsApp the roastery</Out>
                <a className="btn ghost mail" href="mailto:sales@senimancoffee.com">sales@senimancoffee.com</a>
              </div>
            </div>
          </div>
        </section>

        <section id="origin" className="panel lined origin">
          <Planks c={["#a5ced6", "#c9a468", "#cf4a22", "#f1f3f2"]} />
          <div className="split flip">
            <div className="mosaic">
              <Pic src="/img/beds.webp" w={1600} h={1066} alt="Coffee cherries drying on raised beds in Bali" className="o-beds" />
              <Pic src="/img/family.webp" w={800} h={533} alt="The Karana team laughing together in the green bean warehouse" />
              <Pic src="/img/barrow.webp" w={800} h={533} alt="Workers wheeling a barrow of red cherry through the mill" />
              <Pic src="/img/pour.webp" w={800} h={533} alt="Two people tipping fermented coffee from a blue drum into a basin" />
              <Pic src="/img/sorting.webp" w={800} h={533} alt="Overhead view of a worker sorting green beans by hand" />
            </div>
            <div className="copy-col">
              <h2>Great coffee is a process</h2>
              <p className="lede">Karana farms, processes and trades Indonesian green beans from a village base in Bali. In 2021 it produced the highest-scoring Bali coffee at Indonesia’s first Cup of Excellence.</p>
              <blockquote>
                <p>“My goal at Karana is to make sweet coffees, no matter what the process.”</p>
                <footer>Bli Edi, processing specialist</footer>
              </blockquote>
              <div className="actions">
                <Out href={wa("6282236886663")}>Ask about green beans</Out>
                <a className="btn ghost mail" href="mailto:diah@karanaglobal.com">diah@karanaglobal.com</a>
              </div>
            </div>
          </div>
        </section>

        <Studios />
        <BarRoker />

        <section id="bakery" className="panel bakery">
          <div className="wrap stack">
            <div className="bakery-head">
              <h2>Chew on it!</h2>
              <div>
                <p className="lede">Joni Cheder is our bakery in Ubud. Authentic sourdough, pastries and cakes, delivered daily around town or baked to order.</p>
                <div className="actions">
                  <Out href={wa("6281237683251")}>Order on WhatsApp</Out>
                </div>
              </div>
            </div>
            <ul className="counter">
              {bakes.map((b) => (
                <li key={b.name}>
                  <img data-lean="" src={b.img} width={b.w} height={b.h} alt="" loading="lazy" decoding="async" />
                  <span>{b.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="cold-drip" className="panel cold">
          <div className="split">
            <Pic src="/img/latteBottle.webp" w={640} h={800} alt="A bottle of Seniman Latte next to a glass of iced milk coffee in the sun" />
            <div className="copy-col">
              <h2>Eight hours, one slow drip</h2>
              <p className="lede">Our certified cold drip facility makes black, kopi susu, latte, decaf, plant-milk coffee and cold brew tea in small to medium batches, under our label or yours.</p>
              <div className="actions">
                <Out href={wa("6281916181537")}>Ask about wholesale</Out>
              </div>
              <ul className="teas">
                {[["tea1", "Agung black tea"], ["tea2", "Herbal lemongrass tea"], ["tea3", "Herbal rosella tea"]].map(([i, n]) => (
                  <li key={i}><img src={`/img/${i}.webp`} width={480} height={480} alt="" loading="lazy" decoding="async" /><span>{n}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="workshops" className="panel lined workshops">
          <Planks c={["#f1f3f2", "#0f5a98", "#a5ced6", "#cf4a22"]} />
          <div className="wrap stack">
            <div className="work-head">
              <h2>Come and make a mess</h2>
              <p className="lede">Every Monday and Saturday at Seniman Ubud, in English and Indonesian. Each workshop is 2 hours and costs Rp 450,000 per person.</p>
            </div>
            <ul className="work-grid">
              {workshops.map((w) => (
                <li key={w.name}>
                  <div className="pic" data-blind=""><img src={w.img} alt={w.alt} width={800} height={900} style={{ objectPosition: w.pos }} loading="lazy" decoding="async" /></div>
                  <div className="work-text">
                    <h3>{w.name}</h3>
                    <ul>{w.points.map((p) => <li key={p}>{p}</li>)}</ul>
                  </div>
                </li>
              ))}
            </ul>
            <div className="actions">
              <Out href={wa("6281283386641")}>Book a workshop</Out>
              <a className="btn ghost mail" href="mailto:info@senimancoffee.com">info@senimancoffee.com</a>
            </div>
          </div>
        </section>

        <section id="book" className="panel book">
          <div className="split flip">
            <div className="book-pics">
              <img src="/img/books.webp" width={1200} height={675} alt="Front and back covers of the book Bali Coffee: Origin’s New Wave" loading="lazy" decoding="async" />
              <img src="/img/wheelbook.webp" width={1200} height={675} alt="The book open at the Roda Rasa Kopi Indonesia flavour wheel" loading="lazy" decoding="async" />
            </div>
            <div className="copy-col">
              <div>
                <h2>Bali Coffee: Origin’s New Wave</h2>
                <p className="lede">A 260-page coffee table book by Rodney Glick and Michelle Anindya. Farming, processing, home roasting, and the story of a Balinese coffee family.</p>
                <div className="actions">
                  <Out href={shop.world}>Buy the book, <span className="num gap">IDR 660,000</span></Out>
                </div>
              </div>
              <div>
                <h3>Roda Rasa Kopi Indonesia</h3>
                <p>Indonesia’s first coffee flavour wheel, with 82 tasting notes you would recognise from an Indonesian kitchen.</p>
                <div className="actions">
                  <Out ghost href="https://apps.apple.com/id/app/roda-rasa-kopi-indonesia/id1538393963">App Store</Out>
                  <Out ghost href="https://play.google.com/store/apps/details?id=com.coffee.seniman">Google Play</Out>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="art" className="panel art">
          <div className="wrap stack">
            <div className="art-item">
              <Pic src="/img/records.webp" w={1600} h={1067} alt="The Tektonik Records corner, with crates of vinyl under warm light and a striped timber wall" />
              <h2>Tektonik Records</h2>
              <p>Vinyl, cassettes, zines and shirts, chosen by Gilang Propagila and Rodney Glick. Electronic to traditional, hardcore punk to jazz.</p>
              <div className="actions">
                <Out href="https://www.tokopedia.com/tektonikrecords">Browse on Tokopedia</Out>
                <Out ghost href={wa("6289675594747")}>WhatsApp Gilang</Out>
              </div>
            </div>
            <div className="art-item">
              <Pic src="/img/gallery.webp" w={1200} h={668} alt="Illustration of the three Dalam Seniman gallery buildings" className="plain" />
              <h2>Dalam Seniman</h2>
              <p>Three contemporary art spaces in Bali. Come visit, bring a friend, get upset, have a laugh, or just walk out a better person.</p>
              <div className="actions">
                <Out href={wa("6282315012682")}>Propose a show</Out>
                <Out ghost href="https://www.instagram.com/dalam_seniman">Instagram</Out>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className="panel lined foot">
        <Planks c={["#a5ced6", "#c9a468", "#0f5a98", "#cf4a22"]} />
        <div className="split">
          <div className="foot-pic">
            <img src="/img/manyar.webp" width={1600} height={903} alt="Seniman Manyar at night, its whole facade painted with the words Imagine you know what you’re doing" loading="lazy" decoding="async" />
          </div>
          <div className="copy-col">
            <h2>Talk to us</h2>
            <p className="lede"><a href="mailto:info@senimancoffee.com">info@senimancoffee.com</a></p>
            <div className="actions">
              <Out href={shop.indonesia}>Shop in Indonesia</Out>
              <Out href={shop.world} ghost>Shop worldwide</Out>
            </div>
            <div className="foot-lists">
              <div>
                <h3>Studios</h3>
                <ul>{studios.map((s) => <li key={s.id}><a href={s.map} target="_blank" rel="noopener">{s.name}</a></li>)}</ul>
              </div>
              <div className="foot-nav">
                <h3>On this page</h3>
                <ul className="two">{nav.map((n) => <li key={n.href}><a href={n.href}>{n.label}</a></li>)}<li><a href="#cold-drip">Cold drip</a></li></ul>
              </div>
            </div>
            <p className="copy">© Seniman 2026</p>
          </div>
        </div>
      </footer>
      <Motion />
    </>
  );
}
