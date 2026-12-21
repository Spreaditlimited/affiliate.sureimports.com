import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";
import { AffiliateGuides } from "./components/AffiliateGuides";
import { EarningExplorer } from "./components/EarningExplorer";
import "./landing.css";

const steps = [
  [
    "Make it yours",
    "Create a free account and copy your referral link. Share it with people who need gadgets, sourcing or shipping.",
  ],
  [
    "Let the purchase do the work",
    "When an attributed customer completes an eligible payment, your commission is recorded with its rate and qualifying amount.",
  ],
  [
    "Follow it through to payout",
    "Track pending and available earnings, then request a payout to your verified payment account.",
  ],
];
const faqs = [
  [
    "Who is the programme for?",
    "Creators, consultants, community owners, businesses and individuals who can introduce customers to Sure Imports. You do not need to buy stock to refer someone.",
  ],
  [
    "What happens after someone clicks my link?",
    "The initial referral window lasts 30 days. A valid referral can become permanently connected when the customer creates or signs into an account. An existing owner is not replaced by a newer link. LineScout uses its dedicated referral link; API-created shipping requests have their own ownership records.",
  ],
  [
    "Does every purchase qualify?",
    "No. The customer, payment and service must meet the programme rules. Retail phones, laptops, watches and tablets earn ₦10,000 per eligible gadget; accessories do not. Gadget commissions apply to Nigeria retail purchases in NGN. A completed Pay Small Small purchase can qualify, but a deposit alone does not.",
  ],
  [
    "Why might a commission stay pending after 14 days?",
    "A refund, disputed payment, self-referral, ownership mismatch or unverifiable payment can hold an entry for investigation. The review period alone does not override these checks. Routine eligible commissions become available automatically.",
  ],
  [
    "Can I receive a USD gadget commission?",
    "No. Retail gadget commissions are paid in NGN only. Other supported services can earn USD under their own currency rules. Naira and dollar balances remain separate.",
  ],
  [
    "Do I need a developer to start?",
    "No. You can start with your personal referral link. A developer is needed only if your business wants to connect its website or app to the Ship with Us API.",
  ],
];
function Arrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}
function Check() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="m4 10 4 4 8-9" />
    </svg>
  );
}

export default function AffiliateLandingPage() {
  return (
    <div className="affiliate-home">
      <SiteHeader />
      <main id="main-content">
        <section className="ah-hero" aria-labelledby="affiliate-title">
          <div className="site-container ah-hero-layout">
            <div className="ah-hero-copy">
              <p className="ah-kicker">
                <i /> The Sure Imports affiliate programme
              </p>
              <h1 id="affiliate-title">
                Good connections.
                <br />
                <span>Real earnings.</span>
              </h1>
              <p>
                Introduce someone to their next gadget, a reliable sourcing
                service or shipping from China. When their eligible purchase is
                paid, you earn.
              </p>
              <div className="ah-actions">
                <Link className="button button-primary" href="/sign-up">
                  Become an affiliate <Arrow />
                </Link>
                <a className="ah-text-link" href="#ways-to-earn">
                  Explore the commissions <span aria-hidden="true">↓</span>
                </a>
              </div>
              <ul className="ah-hero-assurance">
                <li>
                  <Check />
                  Free to join
                </li>
                <li>
                  <Check />
                  No stock to buy
                </li>
                <li>
                  <Check />
                  Track every earning
                </li>
              </ul>
            </div>
            <figure className="ah-connections">
              <Image
                src="/images/affiliate-connections-v1.webp"
                width={960}
                height={960}
                alt=""
                unoptimized
                className="ah-connections-art"
              />
              <figcaption>
                <span>Your connections.</span>
                <i aria-hidden="true">+</i>
                <span>Our expertise.</span>
              </figcaption>
            </figure>
          </div>
        </section>
        <section className="ah-proof" aria-label="About Sure Imports">
          <div className="site-container">
            <p>
              Your introductions.
              <br />
              <strong>Our sourcing and shipping experience.</strong>
            </p>
            <div>
              <strong>35,000+</strong>
              <span>Registered users</span>
            </div>
            <div>
              <strong>Since 2018</strong>
              <span>Helping customers import</span>
            </div>
            <div>
              <strong>Nigeria · UK · China</strong>
              <span>A connected team</span>
            </div>
          </div>
        </section>

        <section
          className="ah-section ah-services-section"
          id="ways-to-earn"
          aria-labelledby="earning-title"
        >
          <div className="site-container">
            <div className="ah-heading ah-heading-split">
              <div>
                <p className="ah-kicker">Ways to earn</p>
                <h2 id="earning-title">
                  Start with the people
                  <br />
                  you already know.
                </h2>
              </div>
              <p>
                A friend upgrading their phone. A business finding a supplier.
                An importer moving goods. Choose an opportunity and see what it
                earns.
              </p>
            </div>
            <EarningExplorer />
          </div>
        </section>

        <section
          className="ah-section ah-start-section"
          id="how-it-works"
          aria-labelledby="start-title"
        >
          <div className="site-container">
            <div className="ah-heading ah-heading-split">
              <div>
                <p className="ah-kicker">Simple to start</p>
                <h2 id="start-title">
                  Share a useful link.
                  <br />
                  Build from there.
                </h2>
              </div>
              <p>
                You make the introduction. Sure Imports handles the customer's
                order or service. Your dashboard keeps the referral and earnings
                record.
              </p>
            </div>
            <ol className="ah-start-steps">
              {steps.map(([title, description], index) => (
                <li key={title}>
                  <span className="ah-step-number">0{index + 1}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          className="ah-section ah-payout-section"
          id="payouts"
          aria-labelledby="payout-title"
        >
          <div className="site-container">
            <div className="ah-heading ah-heading-split">
              <div>
                <p className="ah-kicker">From earning to getting paid</p>
                <h2 id="payout-title">
                  Know where your
                  <br />
                  commission stands.
                </h2>
              </div>
              <p>
                Pending, available, reserved and paid are separate stages. See
                what you have earned and what you can request for payout.
              </p>
            </div>
            <div className="ah-release-band">
              <div className="ah-release-days">
                <strong>14</strong>
                <span>complete days</span>
              </div>
              <div>
                <h3>Automatic availability. Clear checks.</h3>
                <p>
                  Eligible commissions become available after the review period
                  and successful payment, referral and refund checks. Failed
                  checks keep an entry pending for investigation.
                </p>
              </div>
              <a
                className="ah-text-link"
                href="https://www.sureimports.com/blog/sure-imports-affiliate-payouts-review-periods-balances-withdrawals"
              >
                How it works <Arrow />
              </a>
            </div>
            <div className="ah-payout-grid">
              <article>
                <span className="ah-currency">₦</span>
                <div>
                  <h3>Naira earnings</h3>
                  <p>
                    Request a payout to your verified Nigerian bank account
                    through Paystack.
                  </p>
                  <small>
                    All eligible retail gadget commissions are in NGN.
                  </small>
                </div>
              </article>
              <article>
                <span className="ah-currency">$</span>
                <div>
                  <h3>Dollar earnings</h3>
                  <p>
                    Request eligible USD earnings to your verified PayPal email.
                  </p>
                  <small>
                    For supported services. Separate from your NGN balance.
                  </small>
                </div>
              </article>
            </div>
            <p className="ah-payout-note">
              Becoming available does not send a transfer automatically. Request
              your payout from the dashboard; applicable refund adjustments
              still apply.
            </p>
          </div>
        </section>

        <section
          className="ah-partner"
          id="partner-api"
          aria-labelledby="partner-title"
        >
          <div className="site-container ah-partner-layout">
            <div>
              <p className="ah-kicker">For businesses and platforms</p>
              <h2 id="partner-title">
                Make shipping part
                <br />
                of your own service.
              </h2>
              <p>
                Already helping customers buy or move goods? Connect your
                website or app to Ship with Us. Your business creates the
                shipping request and retains its ownership.
              </p>
              <div className="ah-actions">
                <Link className="button button-primary" href="/sign-up">
                  Join as a business <Arrow />
                </Link>
                <a
                  className="ah-text-link"
                  href="https://www.sureimports.com/blog/sure-imports-shipping-affiliate-api-integration-guide-businesses"
                >
                  Read the API guide <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
            <div className="ah-business-flow">
              <div>
                <span>01</span>
                <p>
                  <strong>Your platform</strong>Send your customer's shipping
                  request securely.
                </p>
              </div>
              <div>
                <span>02</span>
                <p>
                  <strong>Sure Imports</strong>Manage the shipment and confirm
                  the paid invoice.
                </p>
              </div>
              <div>
                <span>03</span>
                <p>
                  <strong>Your affiliate account</strong>Track the request and
                  its eligible shipping commission.
                </p>
              </div>
              <p>
                Air and sea shipping · Unique request references · Recorded
                ownership
              </p>
            </div>
          </div>
        </section>

        <AffiliateGuides />

        <section
          className="ah-section ah-faq"
          id="questions"
          aria-labelledby="questions-title"
        >
          <div className="site-container ah-faq-layout">
            <div>
              <p className="ah-kicker">Before you join</p>
              <h2 id="questions-title">
                A few things
                <br />
                worth knowing.
              </h2>
              <p>Need help with a specific referral or payment?</p>
              <a
                className="ah-text-link"
                href="https://www.sureimports.com/contact-us#contact-options"
              >
                Talk to our team <Arrow />
              </a>
            </div>
            <div className="ah-faq-list">
              {faqs.map(([question, answer]) => (
                <details key={question}>
                  <summary>
                    {question}
                    <span aria-hidden="true">+</span>
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="ah-final">
          <div className="site-container">
            <p className="ah-kicker">
              Your next introduction could be the start
            </p>
            <h2>
              Know someone who
              <br />
              needs Sure Imports?
            </h2>
            <p>
              Give them a useful recommendation.
              <br />
              Give yourself a new way to earn.
            </p>
            <Link className="button button-primary" href="/sign-up">
              Create your free affiliate account <Arrow />
            </Link>
            <a className="ah-final-terms" href="/affiliate-terms">
              Read the affiliate terms
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
