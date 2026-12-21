"use client";

import { useRef, useState, type KeyboardEvent } from "react";

const categories = [
  {
    id: "gadgets",
    title: "Gadgets",
    detail: "Everyday recommendations",
    symbol: "01",
  },
  {
    id: "sourcing",
    title: "Sourcing & services",
    detail: "Help a business move forward",
    symbol: "02",
  },
  {
    id: "shipping",
    title: "Shipping",
    detail: "Connect people moving goods",
    symbol: "03",
  },
] as const;
type Category = (typeof categories)[number]["id"];
const blog = "https://www.sureimports.com/blog/";
const sourcing = [
  {
    title: "Buy from Chinese websites",
    rate: "2%",
    basis: "of eligible product cost",
    text: "Help someone buy from China. Shipping and handling are excluded.",
    slug: "sure-imports-affiliate-commission-rates-how-earnings-are-calculated",
  },
  {
    title: "LineScout sourcing",
    rate: "10% / 2%",
    basis: "commitment fee / project payment",
    text: "Refer machine, bulk-product or white-label sourcing. Shipping earns separately.",
    slug: "linescout-affiliate-program-machine-bulk-white-label-sourcing",
  },
  {
    title: "Supplier verification",
    rate: "₦10,000",
    basis: "per eligible verification",
    text: "For a customer who needs a supplier checked. Factory-visit transport is excluded.",
    slug: "sure-imports-affiliate-commission-rates-how-earnings-are-calculated",
  },
  {
    title: "Supplier reports",
    rate: "₦5,000",
    basis: "per eligible report purchase",
    text: "A fixed reward when your referral buys a supplier report.",
    slug: "sure-imports-affiliate-commission-rates-how-earnings-are-calculated",
  },
  {
    title: "Supplier Intelligence",
    rate: "10%",
    basis: "subscription and renewals",
    text: "Recurring commission on eligible referred subscription payments.",
    slug: "sure-imports-affiliate-commission-rates-how-earnings-are-calculated",
  },
];
export function EarningExplorer() {
  const [selected, setSelected] = useState<Category>("gadgets");
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % categories.length;
    else if (event.key === "ArrowLeft")
      next = (index + categories.length - 1) % categories.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = categories.length - 1;
    else return;
    event.preventDefault();
    setSelected(categories[next].id);
    buttons.current[next]?.focus();
  }
  return (
    <div className="ah-explorer">
      <div
        className="ah-earning-tabs"
        role="tablist"
        aria-label="Explore commission categories"
      >
        {categories.map((category, index) => (
          <button
            key={category.id}
            id={`earn-tab-${category.id}`}
            type="button"
            role="tab"
            aria-selected={selected === category.id}
            aria-controls={`earn-panel-${category.id}`}
            tabIndex={selected === category.id ? 0 : -1}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            onClick={() => setSelected(category.id)}
            onKeyDown={(event) => move(event, index)}
          >
            <span className="ah-tab-number" aria-hidden="true">
              {category.symbol}
            </span>
            <span>
              <strong>{category.title}</strong>
              <small>{category.detail}</small>
            </span>
          </button>
        ))}
      </div>
      <div
        className="ah-earning-panel"
        id="earn-panel-gadgets"
        role="tabpanel"
        aria-labelledby="earn-tab-gadgets"
        hidden={selected !== "gadgets"}
        tabIndex={0}
      >
        <div className="ah-gadget-offer">
          <div className="ah-offer-copy">
            <p className="ah-kicker">The retail shop · Nigeria</p>
            <h3>
              A great device.
              <br /> A rewarding introduction.
            </h3>
            <p>
              Know someone looking for their next phone or laptop? Refer them to
              Sure Imports and earn for every eligible gadget in their paid
              order.
            </p>
            <ul
              className="ah-device-types"
              aria-label="Eligible gadget categories"
            >
              <li>Phones</li>
              <li>Laptops</li>
              <li>Watches</li>
              <li>Tablets</li>
            </ul>
            <a
              className="ah-text-link"
              href={`${blog}sure-imports-affiliate-commission-rates-how-earnings-are-calculated`}
            >
              Read the gadget commission rules{" "}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="ah-offer-value">
            <span>Per eligible gadget</span>
            <strong>₦10,000</strong>
            <p>
              One paid order with three eligible gadgets earns <b>₦30,000.</b>
            </p>
            <div className="ah-example-sum">
              <span>3 devices</span>
              <span aria-hidden="true">×</span>
              <span>₦10,000</span>
              <strong>₦30,000 commission</strong>
            </div>
            <small>Example only. Payment and referral checks apply.</small>
          </div>
        </div>
        <div className="ah-offer-footnote">
          <span>NGN commission · Nigeria retail purchases</span>
          <p>
            Accessories are excluded. Completed Pay Small Small purchases
            qualify; deposits alone do not.
          </p>
        </div>
      </div>
      <div
        className="ah-earning-panel"
        id="earn-panel-sourcing"
        role="tabpanel"
        aria-labelledby="earn-tab-sourcing"
        hidden={selected !== "sourcing"}
        tabIndex={0}
      >
        <div className="ah-sourcing-intro">
          <p className="ah-kicker">For the next business decision</p>
          <h3>Make the right introduction.</h3>
          <p>
            From a first supplier check to a larger sourcing project, match your
            customer with the help they need.
          </p>
        </div>
        <div className="ah-sourcing-options">
          {sourcing.map((service) => (
            <article key={service.title}>
              <div>
                <h4>
                  <a href={blog + service.slug}>
                    {service.title}
                    <span aria-hidden="true"> ↗</span>
                  </a>
                </h4>
                <p>{service.text}</p>
              </div>
              <div className="ah-sourcing-rate">
                <strong>{service.rate}</strong>
                <span>{service.basis}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
      <div
        className="ah-earning-panel"
        id="earn-panel-shipping"
        role="tabpanel"
        aria-labelledby="earn-tab-shipping"
        hidden={selected !== "shipping"}
        tabIndex={0}
      >
        <div className="ah-shipping-offer">
          <div className="ah-offer-copy">
            <p className="ah-kicker">Ship with Us</p>
            <h3>
              They have goods to move.
              <br /> You know who can help.
            </h3>
            <p>
              Refer a customer who needs shipping from China. Your commission
              uses the final verified billable quantity on their fully paid
              shipping invoice.
            </p>
            <a
              className="ah-text-link"
              href={`${blog}shipping-affiliate-program-nigeria-earn-with-ship-with-us`}
            >
              Understand shipping commissions <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="ah-shipping-rates">
            <article>
              <span>KG-based shipping</span>
              <strong>
                ₦750<small>/ KG</small>
              </strong>
              <p>
                Eligible NGN invoices
                <br /> USD rate: $0.50 per KG
              </p>
            </article>
            <article>
              <span>CBM-based shipping</span>
              <strong>
                ₦10,000<small>/ CBM</small>
              </strong>
              <p>
                Eligible sea freight to Nigeria
                <br /> Based on final billable volume
              </p>
            </article>
          </div>
        </div>
        <div className="ah-offer-footnote">
          <span>Based on the paid invoice</span>
          <p>
            Estimated weight and an unpaid shipping request do not create a
            commission. Destination, currency and shipping-plan rules apply.
          </p>
        </div>
      </div>
      <p className="ah-rate-note">
        Current programme defaults. The active rule is saved when a qualifying
        transaction is recorded. Existing commission amounts are preserved.
      </p>
    </div>
  );
}
