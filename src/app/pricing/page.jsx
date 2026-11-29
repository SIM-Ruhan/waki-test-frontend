"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
export default function Pricing() {
  const [msg, M] = useState(""),
    [busy, B] = useState(false);
  useEffect(() => {
    const payment = new URLSearchParams(window.location.search).get("payment");
    const notices = {
      verified:
        "Checkout finished. Open Billing to see your verified balance and expiry.",
      cancel: "Checkout was cancelled.",
      fail: "Payment failed. You can try again.",
    };
    if (Object.hasOwn(notices, payment)) M(notices[payment]);
  }, []);
  return (
    <main className="billingpage">
      <p className="kicker">WORKSPACE PLANS</p>
      <h1>Choose a message pack</h1>
      <p>
        Your first 20 customer messages handled by AI are free. After that, each
        costs ৳0.50. An AI reply or inbox draft counts once. Staff replies are
        free. Each pack expires 30 days after payment and renews manually.
      </p>
      <p role="status">{msg}</p>
      <Link href="/dashboard/automation?tab=Billing">
        Open workspace billing
      </Link>
      <div className="featuregrid">
        {[
          ["pack1000", 1000, 2000],
          ["pack3000", 3000, 6000],
        ].map(([plan, price, messages]) => (
          <form
            className="sheet"
            key={plan}
            onSubmit={async (e) => {
              e.preventDefault();
              B(true);
              try {
                const data = Object.fromEntries(new FormData(e.target));
                const r = await fetch("/api/desk/checkout", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ plan, ...data }),
                });
                const j = await r.json();
                if (r.status === 401) {
                  location.href = "/login";
                  return;
                }
                if (!r.ok) throw Error(j.error);
                location.href = j.url;
              } catch (err) {
                M(err.message);
              } finally {
                B(false);
              }
            }}
          >
            <h2>Prepaid messages</h2>
            <strong>৳{price.toLocaleString()}</strong>
            <p>{messages.toLocaleString()} messages · 30 days</p>
            <label>
              Billing phone
              <input name="phone" type="tel" required />
            </label>
            <label>
              Billing address
              <input name="address" required />
            </label>
            <button disabled={busy}>Pay with SSLCOMMERZ</button>
          </form>
        ))}
      </div>
    </main>
  );
}
