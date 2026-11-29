"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Papa from "papaparse";
import { authClient } from "@/lib/auth-client";
const tabs = [
  "Overview",
  "Inbox",
  "Catalogue",
  "Leads",
  "Orders",
  "Services",
  "Bookings",
  "Knowledge",
  "Reminders",
  "Channels",
  "Assistant",
  "Team",
  "Billing",
];
const kinds = {
  Catalogue: "product",
  Leads: "lead",
  Orders: "orders",
  Services: "service",
  Bookings: "bookings",
  Knowledge: "knowledge",
  Reminders: "reminder",
};
const dates = (v) =>
  v ? new Date(v).toLocaleString("en-BD", { timeZone: "Asia/Dhaka" }) : "—";
async function api(path, body, method) {
  const r = await fetch("/api/desk/" + path, {
    method: method || (body ? "POST" : "GET"),
    headers: { "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const j = await r.json();
  if (!r.ok) throw Error(j.error || "Request failed");
  return j;
}
const values = (f) => Object.fromEntries(new FormData(f));
function Field({ name, title, type = "text", initial = "", required = false }) {
  return (
    <label>
      {title || name}
      <input
        type={type}
        name={name}
        defaultValue={initial}
        required={required}
      />
    </label>
  );
}
function RecordForm({ kind, save, initial = {}, threads = [] }) {
  const k = kind;
  return (
    <form
      key={initial._id || k}
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.target,
          v = values(form);
        const ok = await save(
          {
            ...v,
            kind,
            price: Number(v.price || 0),
            stock: Number(v.stock || 0),
            slots: (v.slots || "")
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
            consent: v.consent === "on",
            ...(v.due ? { due: new Date(v.due).toISOString() } : {}),
          },
          initial._id,
        );
        if (ok) form.reset();
      }}
    >
      <Field
        name="name"
        title={k === "knowledge" ? "Question or topic" : "Name"}
        initial={initial.name}
        required
      />
      {["product", "service"].includes(k) && (
        <Field
          name="price"
          title="Price in BDT"
          type="number"
          initial={initial.price}
          required
        />
      )}
      {k === "product" && (
        <>
          <Field name="sku" title="Variant code / SKU" initial={initial.sku} />
          <Field
            name="stock"
            title="Units available"
            type="number"
            initial={initial.stock}
          />
          <Field
            name="photo"
            title="Public product photo URL"
            initial={initial.photo}
          />
        </>
      )}
      {k === "service" && (
        <Field
          name="slots"
          title="Available slots, separated by commas (include time zone)"
          initial={initial.slots?.join(", ")}
        />
      )}
      {k === "lead" && <Field name="phone" initial={initial.phone} />}
      <label>
        {k === "knowledge" ? "Answer or policy" : "Details"}
        <textarea name="detail" defaultValue={initial.detail} />
      </label>
      {k === "reminder" && (
        <>
          <label>
            Conversation
            <select name="thread" required>
              {threads.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.channel} · {t.customer.slice(-10)}
                </option>
              ))}
            </select>
          </label>
          <Field
            name="due"
            title="Send at (your local time)"
            type="datetime-local"
            required
          />
          <label>
            <input type="checkbox" name="consent" required />
            Customer consent recorded
          </label>
        </>
      )}
      <button>Save {k}</button>
    </form>
  );
}
export default function Desk() {
  const [data, D] = useState(),
    [tab, T] = useState("Overview"),
    [note, N] = useState(""),
    [busy, B] = useState(false),
    [thread, H] = useState(""),
    [messages, M] = useState([]),
    [edit, E] = useState(null),
    [filter, F] = useState(""),
    [preview, P] = useState([]),
    [attachment, A] = useState(null),
    [accounts, U] = useState([]);
  useEffect(() => {
    const tab = new URLSearchParams(location.search).get("tab");
    if (tabs.includes(tab)) T(tab);
  }, []);
  const refresh = useCallback(async () => {
    D(await api("state"));
    if (thread) M(await api("thread/" + thread));
  }, [thread]);
  useEffect(() => {
    refresh().catch((e) => N(e.message));
    const i = setInterval(() => {
      if (!document.hidden) refresh().catch((e) => N(e.message));
    }, 9000);
    return () => clearInterval(i);
  }, [refresh]);
  async function act(fn, message = "Saved") {
    B(true);
    try {
      await fn();
      await refresh();
      N(message);
      return true;
    } catch (e) {
      N(e.message);
      return false;
    } finally {
      B(false);
    }
  }
  const manage = data && ["admin", "owner"].includes(data.role),
    kind = kinds[tab],
    records = data?.records.filter((r) => r.kind === kind) || [],
    current = data?.threads.find((t) => t._id === thread);
  function select(t) {
    T(t);
    N("");
    E(null);
    P([]);
  }
  async function save(v, id) {
    return act(async () => {
      await api(
        "records" + (id ? "/" + encodeURIComponent(id) : ""),
        v,
        id ? "PATCH" : "POST",
      );
      E(null);
    });
  }
  async function readCsv(file) {
    if (!file) return;
    const rows = Papa.parse(await file.text(), {
      header: true,
      skipEmptyLines: true,
    })
      .data.slice(0, 100)
      .map((r, i) => ({
        ...r,
        line: i + 2,
        kind: "product",
        price: Number(r.price),
        stock: Number(r.stock),
        error:
          !r.name ||
          !r.price ||
          !r.stock ||
          Number(r.price) < 0 ||
          !Number.isFinite(Number(r.price)) ||
          !Number.isInteger(Number(r.stock)) ||
          Number(r.stock) < 0,
      }));
    P(rows);
  }
  return (
    <main className="desk">
      <p className="kicker">WAKI / WORKSPACE</p>
      <h1>Sales desk</h1>
      <nav className="tabs">
        {(data?.platformAdmin ? [...tabs, "Accounts"] : tabs).map((x) => (
          <button key={x} onClick={() => select(x)} aria-pressed={x === tab}>
            {x}
          </button>
        ))}
      </nav>
      {note && (
        <div className="notice" role="status">
          {note}
        </div>
      )}
      {!data ? (
        <p>
          Connecting to workspace…{" "}
          <button onClick={() => act(refresh, "Refreshed")}>Retry</button>
        </p>
      ) : (
        <section className="panel">
          <h2 className="text-xl font-bold">{tab}</h2>
          {tab === "Overview" && (
            <>
              <p>
                {data.account.active ? "Access active" : "Automation paused"} ·{" "}
                {data.account.plan} · {data.ai} AI
              </p>
              <p>{data.account.available} messages available</p>
              <div className="featuregrid">
                {data.metrics.map((m) => (
                  <div key={m._id}>
                    <strong>{m.n}</strong> {m._id}
                  </div>
                ))}
              </div>
              <p>
                {data.usage.requests || 0} metered AI requests ·{" "}
                {data.usage.tokens || 0} tokens
              </p>
              <div className="actions">
                <Link href="/dashboard/user">Marketing overview ↗</Link>
                <Link href="/dashboard/brands">Brands & funnels ↗</Link>
                <Link href="/dashboard/analyze">Website analyzer ↗</Link>
                {manage && (
                  <button
                    disabled={busy}
                    onClick={() =>
                      act(
                        () => api("seed", {}),
                        "sample catalogue added",
                      )
                    }
                  >
                    Load sample records
                  </button>
                )}
              </div>
            </>
          )}
          {kind && (
            <>
              {manage && !["orders", "bookings"].includes(kind) && (
                <details open={!!edit || undefined} key={edit?._id || kind}>
                  <summary>{edit ? "Edit record" : "Add record"}</summary>
                  <RecordForm
                    initial={edit || {}}
                    kind={kind}
                    save={save}
                    threads={data.threads}
                  />
                </details>
              )}
              {kind === "product" && manage && (
                <details>
                  <summary>Import catalogue CSV or WooCommerce</summary>
                  <p>
                    CSV columns: name, sku, price, stock, detail, photo. Preview
                    up to 100 rows.
                  </p>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={(e) => readCsv(e.target.files[0])}
                  />
                  {preview.map((r) => (
                    <p key={r.line}>
                      {r.line} · {r.name} ·{" "}
                      {r.error ? "Invalid name, price or stock" : "৳" + r.price}
                    </p>
                  ))}
                  {preview.length > 0 && (
                    <button
                      disabled={busy || preview.some((r) => r.error)}
                      onClick={() =>
                        act(async () => {
                          for (const r of preview) await api("records", r);
                          P([]);
                        })
                      }
                    >
                      Import shown rows
                    </button>
                  )}{" "}
                  <button
                    onClick={() =>
                      act(() => api("store-sync", {}), "Store synced")
                    }
                  >
                    Sync WooCommerce
                  </button>
                </details>
              )}
              {kind === "knowledge" && manage && (
                <label>
                  Import a text or Markdown document (up to 9,000 characters)
                  <input
                    type="file"
                    accept=".txt,.md"
                    onChange={(e) => {
                      const f = e.target.files[0];
                      if (f)
                        act(async () => {
                          const detail = await f.text();
                          if (detail.length > 9000)
                            throw Error(
                              "Split the document into smaller topics",
                            );
                          await api("records", { kind, name: f.name, detail });
                        });
                    }}
                  />
                </label>
              )}
              {records.length === 0 && <p>No records yet.</p>}
              {records.map((r) => (
                <div key={r._id} className="row">
                  <div>
                    <b>{r.name}</b>
                    <p>
                      {[r.sku, r.phone, r.address, r.slot, r.tracking, r.detail]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <small>
                      {r.status}{" "}
                      {r.total != null
                        ? " · ৳" + r.total
                        : r.price != null
                          ? " · ৳" + r.price
                          : ""}{" "}
                      {kind === "product" ? " · Stock " + r.stock : ""}
                    </small>
                  </div>
                  {manage && (
                    <div className="actions">
                      {(["orders", "bookings"].includes(kind)
                        ? {
                            pending: ["approved", "cancelled"],
                            approved: [
                              kind === "orders" ? "shipped" : "completed",
                              "cancelled",
                            ],
                            shipped: ["delivered"],
                          }[r.status] || []
                        : kind === "lead"
                          ? ["contacted", "won", "lost"]
                          : kind === "reminder" && r.status === "scheduled"
                            ? ["cancelled"]
                            : []
                      ).map((s) => (
                        <button
                          key={s}
                          disabled={busy}
                          onClick={() =>
                            act(() =>
                              api(
                                "records/" + encodeURIComponent(r._id),
                                { status: s },
                                "PATCH",
                              ),
                            )
                          }
                        >
                          {s}
                        </button>
                      ))}
                      {kind === "orders" && r.status === "approved" && (
                        <button
                          onClick={() =>
                            act(() =>
                              api("ship/" + encodeURIComponent(r._id), {}),
                            )
                          }
                        >
                          Book courier
                        </button>
                      )}
                      {!["orders", "bookings", "reminder"].includes(kind) && (
                        <>
                          <button onClick={() => E(r)}>Edit</button>
                          <button
                            onClick={() =>
                              confirm("Delete this record?") &&
                              act(() =>
                                api(
                                  "records/" + encodeURIComponent(r._id),
                                  null,
                                  "DELETE",
                                ),
                              )
                            }
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </>
          )}
          {tab === "Inbox" && (
            <>
              <label>
                Filter conversations
                <input
                  value={filter}
                  placeholder="Channel, customer or owner"
                  onChange={(e) => F(e.target.value)}
                />
              </label>
              <div className="actions">
                {data.threads
                  .filter((t) =>
                    (t.channel + t.customer + t.owner)
                      .toLowerCase()
                      .includes(filter.toLowerCase()),
                  )
                  .map((t) => (
                    <button
                      key={t._id}
                      onClick={() => {
                        H(t._id);
                        M([]);
                        A(null);
                      }}
                    >
                      {t.channel} · {t.customer.slice(-6)} · {t.owner}
                    </button>
                  ))}
              </div>
              {!current ? (
                <p>
                  Select a conversation, or send a message from the website
                  chat.
                </p>
              ) : (
                <>
                  <h3>
                    {current.channel} · {current.owner}
                  </h3>
                  {messages.map((m) => (
                    <div className="chatline" key={m._id}>
                      <small>
                        {m.kind} · {dates(m.created)}
                      </small>
                      <p>{m.text || "(attachment)"}</p>
                      {m.transcript && <p>{m.transcript}</p>}
                      {m.media && (
                        <button
                          onClick={() =>
                            act(
                              async () => A(await api("media/" + m.media)),
                              "Attachment loaded",
                            )
                          }
                        >
                          View attachment
                        </button>
                      )}
                    </div>
                  ))}
                  {attachment &&
                    (attachment.type.startsWith("image/") ? (
                      <img
                        alt="Customer attachment"
                        width="240"
                        src={
                          "data:" +
                          attachment.type +
                          ";base64," +
                          attachment.data
                        }
                      />
                    ) : (
                      <audio
                        controls
                        src={
                          "data:" +
                          attachment.type +
                          ";base64," +
                          attachment.data
                        }
                      />
                    ))}
                  <button
                    onClick={() =>
                      act(() =>
                        api("thread/" + thread, {
                          owner: current.owner === "Human" ? "AI" : "Human",
                        }),
                      )
                    }
                  >
                    {current.owner === "Human" ? "Resume AI" : "Take over"}
                  </button>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const f = e.target;
                      act(async () => {
                        await api("thread/" + thread, values(f));
                        f.reset();
                      });
                    }}
                  >
                    <label>
                      Staff reply
                      <textarea name="text" required />
                    </label>
                    <button disabled={busy || current.owner !== "Human"}>
                      Send reply
                    </button>
                  </form>
                  {manage && (
                    <button
                      onClick={() =>
                        confirm(
                          "Erase conversation, media and linked records?",
                        ) &&
                        act(async () => {
                          await api("thread/" + thread, null, "DELETE");
                          H("");
                        })
                      }
                    >
                      Erase conversation
                    </button>
                  )}
                </>
              )}
            </>
          )}
          {tab === "Channels" && (
            <>
              {manage && (
                <div className="actions">
                  <button
                    onClick={() =>
                      act(async () => {
                        location.href = (await api("meta-start", {})).url;
                      })
                    }
                  >
                    Connect Facebook / Instagram
                  </button>
                  {data.candidates?.map((c) => (
                    <button
                      key={c._id}
                      onClick={() =>
                        act(() => api("meta-attach", { id: c._id }))
                      }
                    >
                      Connect {c.name}
                    </button>
                  ))}
                </div>
              )}
              <h3>Website chat</h3>
              {data.widget ? (
                <>
                  <a target="_blank" rel="noreferrer" href={data.chatUrl}>
                    Open shop chat ↗
                  </a>
                  <pre>
                    {'<iframe title="Shop chat" src="' +
                      data.chatUrl +
                      '" width="100%" height="560"></iframe>'}
                  </pre>
                </>
              ) : (
                <p>Save Assistant settings to create your chat link.</p>
              )}
              {data.channels.map((c) => (
                <div className="row" key={c._id}>
                  {c.channel} · {c.asset}
                  {manage && (
                    <button
                      onClick={() =>
                        act(() =>
                          api(
                            "channel/" + encodeURIComponent(c._id),
                            null,
                            "DELETE",
                          ),
                        )
                      }
                    >
                      Disconnect
                    </button>
                  )}
                </div>
              ))}
              {manage && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = e.target;
                    act(async () => {
                      await api("channel", values(f));
                      f.reset();
                    });
                  }}
                >
                  <label>
                    Meta channel
                    <select name="channel">
                      <option>messenger</option>
                      <option>instagram</option>
                      <option>whatsapp</option>
                    </select>
                  </label>
                  <Field
                    name="asset"
                    title="Page, professional account or phone number ID"
                    required
                  />
                  <Field
                    name="token"
                    title="Authorized asset access token"
                    type="password"
                    required
                  />
                  <button>Verify and connect</button>
                </form>
              )}
            </>
          )}
          {tab === "Assistant" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const v = values(e.target);
                act(
                  () =>
                    api("settings", {
                      ...v,
                      shipping: Number(v.shipping),
                      dailyLimit: Number(v.dailyLimit),
                      orderUpdates: v.orderUpdates === "on",
                    }),
                  "Settings published",
                );
              }}
            >
              <label>
                Operating mode
                <select name="mode" defaultValue={data.cfg.mode}>
                  {["draft", "auto", "manual"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label>
                Reply language
                <select name="language" defaultValue={data.cfg.language}>
                  {["match", "Bangla", "Banglish", "English"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <Field name="tone" initial={data.cfg.tone || "friendly"} />
              <Field
                name="shipping"
                title="Delivery charge (BDT)"
                type="number"
                initial={data.cfg.shipping || 0}
              />
              <Field
                name="dailyLimit"
                title="Maximum AI turns per day"
                type="number"
                initial={data.cfg.dailyLimit || 150}
              />
              <label>
                Business policy
                <textarea name="policy" defaultValue={data.cfg.policy} />
              </label>
              <label>
                <input
                  type="checkbox"
                  name="orderUpdates"
                  defaultChecked={data.cfg.orderUpdates}
                />
                Send transactional updates for confirmed requests with customer
                consent
              </label>
              <label>
                Test a question
                <input
                  name="sample"
                  placeholder="Is the gold bracelet in stock?"
                />
              </label>
              <button
                type="button"
                disabled={!manage || busy}
                onClick={async (e) => {
                  try {
                    const v = values(e.currentTarget.form);
                    const r = await api("preview", { ...v, text: v.sample });
                    N(r.reply);
                  } catch (err) {
                    N(err.message);
                  }
                }}
              >
                Preview reply
              </button>{" "}
              <button disabled={!manage || busy}>Publish settings</button>
            </form>
          )}
          {tab === "Team" && (
            <>
              <p>Your workspace role is {data.role}.</p>
              {manage && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const v = values(e.target);
                    act(async () => {
                      const r = await authClient.organization.inviteMember(v);
                      if (r.error) throw Error(r.error.message);
                    }, "Invitation sent");
                  }}
                >
                  <Field name="email" type="email" required />
                  <label>
                    Role
                    <select name="role">
                      <option>member</option>
                      <option>admin</option>
                    </select>
                  </label>
                  <button>Invite teammate</button>
                </form>
              )}
            </>
          )}
          {tab === "Accounts" && data.platformAdmin && (
            <>
              <button
                onClick={() =>
                  act(async () => U(await api("accounts")), "Accounts loaded")
                }
              >
                Load accounts
              </button>
              {accounts.map((u) => (
                <div className="row" key={u._id}>
                  {u.email} · {u.plan}
                  <button
                    onClick={() =>
                      act(async () => {
                        await api("accounts/" + u._id, {
                          blocked: !u.isBlocked,
                        });
                        U(await api("accounts"));
                      })
                    }
                  >
                    {u.isBlocked ? "Unblock" : "Block"}
                  </button>
                </div>
              ))}
            </>
          )}
          {tab === "Billing" && (
            <>
              <p>Plan · {data.account.plan}</p>
              <p>
                Free messages remaining: {data.account.freeMessagesLeft} ·
                Prepaid balance: ৳{(data.account.balancePaisa / 100).toFixed(2)}{" "}
                · ৳0.50 per AI reply or draft
              </p>{" "}
              {data.account.lots.map((l, i) => (
                <p key={i}>
                  ৳{(l.balancePaisa / 100).toFixed(2)} expires{" "}
                  {dates(l.expiresAt)}
                </p>
              ))}
              <Link href="/pricing">Buy prepaid messages ↗</Link>
              <h3>Recent handled messages</h3>
              {data.charges.map((c) => (
                <div className="row" key={c._id}>
                  {dates(c.updated)} ·{" "}
                  {c.paisa === 0 ? "Free allowance" : "৳0.50"} ·{" "}
                  {c._id.slice(-8)}
                </div>
              ))}
              <h3>Pack purchases</h3>
              {data.payments.map((p) => (
                <div className="row" key={p._id}>
                  {p.plan} · ৳{p.amount} · {p.state} · {dates(p.created)}
                </div>
              ))}
            </>
          )}
        </section>
      )}
    </main>
  );
}
