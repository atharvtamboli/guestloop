"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Sprout,
  Gift,
  ShoppingBag,
  MessageCircle,
  ArrowRight,
  Plus,
  Star,
} from "lucide-react";
import { MotionConfig } from "motion/react";
import { Button, Input, Card, Chip, Bubble, Toast } from "./ui";
import { guestReminder } from "./reminders";
import { OrderModes, OrderDetails, PaymentPicker, defaultOptions, fulfillmentLabel, cashLabel, validateOptions, type OrderOptions } from "./order-options";
import { answerMenu, dishes as sampleDishes, money, type Dish } from "./menu";

const staticDemo = process.env.NEXT_PUBLIC_STATIC_DEMO === "true";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const day = 86400000;
const storageKey = "grove-table-demo-v1";
type Guest = {
  name: string;
  phone: string;
  email: string;
  birthday: string;
  sms: boolean;
  emailOffers: boolean;
};
type Reward = { code: string; issued: number; redeemed: boolean };
type Order = {
  id: string;
  table: string;
  lines: { name: string; quantity: number; price: number }[];
  total: number;
  served: boolean;
  options?: OrderOptions;
  paymentStatus?: "simulated" | "due";
};
type Data = {
  guest?: Guest;
  reward?: Reward;
  orders: Order[];
  feedback?: { rating: number; note: string };
};
type Screen =
  | "offer"
  | "signup"
  | "verify"
  | "reward"
  | "menu"
  | "cart"
  | "payment"
  | "order"
  | "review";
type Turn = { question: string; text: string; items: Dish[] };
const empty: Data = { orders: [] };
const demoOtp = "246810";
function rewardCode() {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  return Array.from(
    crypto.getRandomValues(new Uint8Array(6)),
    (n) => alphabet[n % alphabet.length],
  ).join("");
}

export default function Grove() {
  const [data, setData] = useState<Data>(empty),
    [screen, setScreen] = useState<Screen>("offer");
  const [table, setTable] = useState("01"),
    [guest, setGuest] = useState<Guest>();
  const [verifiedPhone, setVerifiedPhone] = useState(""),
    [mode, setMode] = useState<"classic" | "chat">("chat");
  const [turns, setTurns] = useState<Turn[]>([]),
    [cart, setCart] = useState<Record<string, number>>({});
  const [toast, setToast] = useState(""),
    [error, setError] = useState(""),
    [rating, setRating] = useState(0);
  const [now, setNow] = useState(0);
  const [options, setOptions] = useState<OrderOptions>(defaultOptions);
  const [waiterRequested, setWaiterRequested] = useState(false);
  useEffect(() => {
    const restore = window.setTimeout(() => {
      const number = new URLSearchParams(location.search).get("table");
      if (number && /^0[1-4]$/.test(number)) setTable(number);
      setNow(Date.now());
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          setData(JSON.parse(saved));
        }
      } catch {}
    }, 0);
    const clock = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => {
      window.clearTimeout(restore);
      window.clearInterval(clock);
    };
  }, []);
  useEffect(() => {
    if (toast) {
      const timeout = setTimeout(() => setToast(""), 3000);
      return () => clearTimeout(timeout);
    }
  }, [toast]);
  function save(next: Data) {
    setData(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      setToast("Browser storage is unavailable.");
    }
  }
  function go(next: Screen) {
    setError("");
    setScreen(next);
    window.scrollTo(0, 0);
  }
  function menu() {
    go("menu");
  }
  function add(id: string) {
    setCart((previous) => ({ ...previous, [id]: (previous[id] || 0) + 1 }));
    setToast("Added to your order");
  }
  function signup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    const phone = String(f.get("phone")).replace(/[^\d+]/g, "");
    if (!/^\+?\d{7,15}$/.test(phone)) {
      setError("Enter a valid phone number.");
      return;
    }
    const name = String(f.get("name")).trim();
    if (!name) {
      setError("Enter your name.");
      return;
    }
    setGuest({
      name,
      phone,
      email: String(f.get("email")),
      birthday: String(f.get("birthday")),
      sms: f.has("sms"),
      emailOffers: f.has("emailOffers"),
    });
    go("verify");
  }
  function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (new FormData(event.currentTarget).get("otp") !== demoOtp) {
      setError("Enter the demo code shown above.");
      return;
    }
    if (!guest) return;
    const existing =
      data.guest?.phone === guest.phone ? data.reward : undefined;
    save({
      ...data,
      guest,
      reward: existing ?? {
        code: rewardCode(),
        issued: Date.now(),
        redeemed: false,
      },
    });
    setVerifiedPhone(guest.phone);
    go("reward");
  }
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [catalogStatus, setCatalogStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");
  const [busy, setBusy] = useState(false);
  const requestInFlight = useRef(false);
  const checkoutAttempt = useRef<{ key: string; id: string } | null>(null);
  useEffect(() => {
    if (staticDemo) {
      const timer = window.setTimeout(() => {
        setDishes(sampleDishes);
        setCatalogStatus("ready");
      }, 0);
      return () => window.clearTimeout(timer);
    }
    const controller = new AbortController();
    fetch("/api/menu", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw Error();
        return response.json();
      })
      .then((items) => {
        setDishes(items);
        setCatalogStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setCatalogStatus("error");
      });
    return () => controller.abort();
  }, []);
  async function ask(question: string) {
    if (!question.trim() || requestInFlight.current || turns.length >= 20)
      return;
    requestInFlight.current = true;
    setBusy(true);
    const previous = turns.at(-1)?.items.map((item) => item.id) ?? [];
    const turn: Turn = { question: question.trim(), text: "", items: [] };
    setTurns([...turns, turn]);
    setMode("chat");
    try {
      if (staticDemo) {
        const answer = answerMenu(turn.question, previous, dishes);
        setTurns([...turns, { ...turn, ...answer }]);
        return;
      }
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: turn.question, previous }),
      });
      if (!response.ok || !response.body)
        throw Error(
          response.status === 429
            ? "Please wait a minute before asking again."
            : "Could not load an answer. Try again.",
        );
      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += value;
        const records = buffer.split("\n");
        buffer = records.pop() ?? "";
        for (const record of records) {
          const event = JSON.parse(record);
          if (event.text) turn.text += event.text;
          if (event.items) turn.items = event.items;
        }
        setTurns([...turns, { ...turn }]);
      }
    } catch (error) {
      setTurns([
        ...turns,
        {
          ...turn,
          text: error instanceof Error ? error.message : "Try again.",
        },
      ]);
    } finally {
      requestInFlight.current = false;
      setBusy(false);
    }
  }
  const lines = dishes
    .filter((d) => cart[d.id])
    .map((d) => ({ ...d, quantity: cart[d.id] }));
  const total = lines.reduce(
    (sum, line) => sum + line.price * line.quantity,
    0,
  );
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const daysLeft = data.reward
    ? Math.max(
        0,
        Math.ceil(
          (data.reward.issued + 14 * day - Math.max(now, data.reward.issued)) /
            day,
        ),
      )
    : 0;
  const canShowReward = Boolean(
    data.reward && data.guest?.phone === verifiedPhone,
  );
  const currentOrder = data.orders
    .filter((order) => order.table === table)
    .at(-1);
  const reminder = guestReminder(now, data.reward, data.guest?.birthday);
  function checkout() {
    const problem = validateOptions(options);
    if (problem) { setError(problem); return; }
    go("payment");
  }
  async function placeOrder() {
    if (!count || requestInFlight.current) return;
    const problem = validateOptions(options);
    if (problem) { setToast(problem); go("cart"); return; }
    requestInFlight.current = true;
    setBusy(true);
    const orderCart = Object.fromEntries(
      lines.map((line) => [line.id, line.quantity]),
    );
    const key = JSON.stringify([table, orderCart, options]);
    if (checkoutAttempt.current?.key !== key)
      checkoutAttempt.current = { key, id: crypto.randomUUID() };
    try {
      const paymentStatus = options.payment === "cash" ? "due" : "simulated";
      if (staticDemo || options.fulfillment !== "dine-in") {
        const order: Order = {
          id: checkoutAttempt.current.id,
          table,
          lines: lines.map(({ name, price, quantity }) => ({ name, price, quantity })),
          total,
          served: false,
          options: { ...options },
          paymentStatus,
        };
        save({ ...data, orders: [...data.orders, order] });
        checkoutAttempt.current = null;
        setCart({});
        setWaiterRequested(false);
        go("order");
        setToast("Demo order recorded");
        return;
      }
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: checkoutAttempt.current.id,
          table,
          cart: orderCart,
        }),
      });
      const order = await response.json();
      if (!response.ok) throw Error(order.error || "Could not place order.");
      save({ ...data, orders: [...data.orders, { ...order, options: { ...options }, paymentStatus }] });
      setWaiterRequested(false);
      checkoutAttempt.current = null;
      setCart({});
      go("order");
      setToast("Order placed");
    } catch (error) {
      setToast(
        error instanceof Error ? error.message : "Could not place order.",
      );
    } finally {
      requestInFlight.current = false;
      setBusy(false);
    }
  }
  function menuItem(dish: Dish) {
    return (
      <Card key={dish.id} className="dish">
        <div>
          <h3>{dish.name}</h3>
          <p>{dish.description}</p>
          {dish.tags.map((tag) => (
            <Chip key={tag}>{tag}</Chip>
          ))}
        </div>
        <div className="dish-action">
          <strong>{money(dish.price)}</strong>
          <button
            className="circle"
            aria-label={"Add " + dish.name}
            onClick={() => add(dish.id)}
          >
            <Plus size={18} />
          </button>
        </div>
      </Card>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <main
        className={screen === "offer" ? "guest-app offer-screen" : "guest-app"}
      >
        <header>
          <b className="logo">
            <Sprout /> Grove
          </b>
          <Chip>Table {table}</Chip>
        </header>
        {screen === "offer" && (
          <section className="welcome" aria-labelledby="welcome-title">
            <img
              className="welcome-photo"
              src={`${basePath}/garden.jpg`}
              alt="A bowl of seasonal greens from the Grove kitchen"
            />
            <div className="welcome-copy flow">
              <span className="gift-icon">
                <Gift aria-hidden="true" />
              </span>
              <h1 id="welcome-title">
                Would you like a free appetizer on your next visit?
              </h1>
              <Button onClick={() => go("signup")}>
                Yes, please <ArrowRight size={18} />
              </Button>
              <Button kind="quiet" onClick={menu}>
                {staticDemo ? "Skip, show the menu" : "Maybe later"}
              </Button>
            </div>
          </section>
        )}
        {screen === "signup" && (
          <Card className="panel flow">
            <h1>Claim your reward</h1>
            <p>
              Use sample details in this demo. They’re saved in this browser.
            </p>
            <form onSubmit={signup} className="flow">
              <label>
                Name
                <Input name="name" autoComplete="off" required maxLength={70} />
              </label>
              <label>
                Mobile number
                <Input
                  type="tel"
                  name="phone"
                  autoComplete="off"
                  required
                  maxLength={25}
                />
              </label>
              <label>
                Email
                <Input
                  type="email"
                  name="email"
                  autoComplete="off"
                  required
                  maxLength={100}
                />
              </label>
              <label>
                Birthday (optional)
                <Input type="date" name="birthday" />
              </label>
              <label className="check">
                <input type="checkbox" name="sms" /> Send me SMS offers
              </label>
              <label className="check">
                <input type="checkbox" name="emailOffers" /> Send me email
                offers
              </label>
              {error && <p role="alert">{error}</p>}
              <Button>Continue</Button>
            </form>
            <Button kind="quiet" onClick={menu}>
              Back to menu
            </Button>
          </Card>
        )}
        {screen === "verify" && (
          <Card className="panel flow">
            <h1>Verify your phone</h1>
            <p>
              Use <strong>{demoOtp}</strong> to try verification in this demo.
            </p>
            <form onSubmit={verify}>
              <label>
                Verification code
                <Input
                  name="otp"
                  required
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  autoComplete="off"
                />
              </label>
              {error && <p role="alert">{error}</p>}
              <Button>Verify and claim</Button>
            </form>
            <Button kind="quiet" onClick={() => go("signup")}>
              Change phone number
            </Button>
          </Card>
        )}
        {screen === "reward" && (
          <Card className="panel flow reward">
            <Gift />
            <h1>Your appetizer reward</h1>
            {canShowReward && data.reward && (
              <>
                <p>Show this code to your server on your next visit.</p>
                <strong className="reward-code">{data.reward.code}</strong>
                <Chip>
                  {data.reward.redeemed
                    ? "Redeemed"
                    : daysLeft
                      ? daysLeft + " days left"
                      : "Expired"}
                </Chip>
              </>
            )}
            <Button onClick={menu}>
              Explore the menu <ArrowRight size={17} />
            </Button>
          </Card>
        )}
        {screen === "menu" && (
          <>
            <div className="section-head">
              <h1>{mode === "chat" ? "AI menu" : "Our menu"}</h1>
              <Button onClick={() => go("cart")}>
                <ShoppingBag size={17} /> Order ({count})
              </Button>
            </div>
            <OrderModes options={options} change={setOptions} />
            <nav aria-label="Menu mode">
              <button
                aria-pressed={mode === "classic"}
                onClick={() => setMode("classic")}
              >
                Classic menu
              </button>
              <button
                aria-pressed={mode === "chat"}
                onClick={() => setMode("chat")}
              >
                <MessageCircle size={16} /> AI menu
              </button>
            </nav>
            {catalogStatus === "loading" && <p>Loading the menu…</p>}
            {catalogStatus === "error" && (
              <p role="alert">Could not load the menu. Refresh to try again.</p>
            )}
            {reminder && (
              <aside className="guest-reminder">
                <Gift size={20} aria-hidden="true" />
                <p>{reminder}</p>
              </aside>
            )}
            {mode === "chat" && !turns.length && (
              <div className="prompts">
                {[
                  "Do you have chicken dishes?",
                  "Which dishes have no gluten ingredients?",
                ].map((prompt) => (
                  <button
                    key={prompt}
                    disabled={busy || turns.length >= 20}
                    onClick={() => ask(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
            {(mode === "classic" || !turns.length) &&
              ["Starters", "Mains"].map((category) => (
                <section className="menu-section" key={category}>
                  <h2>{category}</h2>
                  {dishes.filter((d) => d.category === category).map(menuItem)}
                </section>
              ))}
            {mode === "chat" && (
              <section
                className="chat-history flow"
                aria-label="Menu conversation"
              >
                <div className="chat-turns" aria-live="polite">
                  {turns.map((turn, i) => (
                    <div className="turn flow" key={i}>
                      <p className="question">{turn.question}</p>
                      <Bubble>{turn.text}</Bubble>
                      {turn.items.map(menuItem)}
                    </div>
                  ))}
                </div>
                <form
                  className="ask"
                  onSubmit={(event) => {
                    event.preventDefault();
                    ask(
                      String(new FormData(event.currentTarget).get("question")),
                    );
                    event.currentTarget.reset();
                  }}
                >
                  <Input
                    aria-label="Ask about the menu"
                    name="question"
                    placeholder="Ask about the menu…"
                    maxLength={200}
                    required
                  />
                  <Button disabled={busy || turns.length >= 20}>Ask</Button>
                </form>
              </section>
            )}
            <div className="actions">
              <Button
                kind="quiet"
                onClick={() => go(canShowReward ? "reward" : "signup")}
              >
                {canShowReward ? "My reward" : "Claim a welcome reward"}
              </Button>
              {currentOrder && (
                <Button kind="quiet" onClick={() => go("order")}>
                  Order status
                </Button>
              )}
              <Button kind="quiet" onClick={() => go("review")}>
                Leave feedback
              </Button>
            </div>
          </>
        )}
        {screen === "cart" && (
          <Card className="panel flow">
            <h1>Your order</h1>
            {!count && <p>Your order is empty.</p>}
            {lines.map((line) => (
              <div className="cart-line" key={line.id}>
                <div>
                  <strong>{line.name}</strong>
                  <p>{money(line.price * line.quantity)}</p>
                </div>
                <div>
                  <button
                    aria-label={"Remove one " + line.name}
                    onClick={() =>
                      setCart({ ...cart, [line.id]: line.quantity - 1 })
                    }
                  >
                    −
                  </button>
                  {line.quantity}
                  <button
                    aria-label={"Add one " + line.name}
                    onClick={() =>
                      setCart({ ...cart, [line.id]: line.quantity + 1 })
                    }
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
            {count > 0 && (
              <>
                <OrderModes options={options} change={setOptions} />
                <OrderDetails options={options} change={setOptions} />
                {error && <p role="alert">{error}</p>}
                <strong>Total · {money(total)}</strong>
                <Button disabled={busy} onClick={checkout}>Continue to payment <ArrowRight size={18} /></Button>
              </>
            )}
            <Button kind="quiet" onClick={menu}>
              Back to menu
            </Button>
          </Card>
        )}
        {screen === "payment" && (
          <Card className="panel flow"><h1>Checkout</h1><Chip>{fulfillmentLabel(options.fulfillment)}</Chip>
            <PaymentPicker options={options} change={setOptions} total={total} basePath={basePath} busy={busy} confirm={placeOrder} back={() => go("cart")} />
          </Card>
        )}
        {screen === "order" && currentOrder && (
          <Card className="panel flow">
            <h1>{currentOrder.served ? "Order served" : "Order received"}</h1>
            <Chip>{currentOrder.options && currentOrder.options.fulfillment !== "dine-in" ? fulfillmentLabel(currentOrder.options.fulfillment) : `Table ${table}`}</Chip>
            {currentOrder.options?.scheduledFor && <p>Scheduled for {new Date(currentOrder.options.scheduledFor).toLocaleString()}</p>}
            {currentOrder.options?.address && <p>Delivery to {currentOrder.options.address}</p>}
            {currentOrder.options && <p className="order-confirmation-note">{currentOrder.options.fulfillment === "advance" ? "Your advance order is scheduled in this demo." : currentOrder.options.fulfillment === "takeout" ? "Your pickup order is recorded." : currentOrder.options.fulfillment === "delivery" ? "Your delivery request is recorded." : "Your table order is recorded."}</p>}
            {currentOrder.lines.map((line) => (
              <p key={line.name}>
                {line.quantity} × {line.name}
              </p>
            ))}
            <strong>Total · {money(currentOrder.total)}</strong>
            {currentOrder.paymentStatus && <Chip>{currentOrder.paymentStatus === "simulated" ? "Demo payment confirmed" : cashLabel(currentOrder.options?.fulfillment ?? "dine-in")}</Chip>}
            {currentOrder.options?.fulfillment === "dine-in" && currentOrder.paymentStatus === "due" && <Button disabled={waiterRequested} onClick={() => { setWaiterRequested(true); setToast("Demo waiter request recorded"); }}>{waiterRequested ? "Waiter requested" : "Call waiter"}</Button>}
            <Button onClick={() => go("review")}>Review your visit</Button>
            <Button kind="quiet" onClick={menu}>
              Back to menu
            </Button>
          </Card>
        )}
        {screen === "review" && (
          <Card className="panel flow">
            <h1>How was your visit?</h1>
            <form
              className="flow"
              onSubmit={(event) => {
                event.preventDefault();
                if (!rating) {
                  setError("Choose a rating.");
                  return;
                }
                save({
                  ...data,
                  feedback: {
                    rating,
                    note: String(
                      new FormData(event.currentTarget).get("note"),
                    ).trim(),
                  },
                });
                setError("");
                setToast("Thanks for your feedback");
              }}
            >
              <div className="stars" role="group" aria-label="Rate your visit">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    aria-pressed={rating === n}
                    aria-label={n + (n === 1 ? " star" : " stars")}
                    onClick={() => setRating(n)}
                  >
                    <Star
                      fill={rating >= n ? "currentColor" : "none"}
                      size={23}
                    />
                  </button>
                ))}
              </div>
              <label>
                Private note (optional)
                <textarea name="note" maxLength={400} />
              </label>
              {error && <p role="alert">{error}</p>}
              <Button>Send private feedback</Button>
            </form>
            <a
              className="review-link"
              href={
                process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL ||
                "https://www.google.com/maps/search/?api=1&query=Grove+restaurant"
              }
              target="_blank"
              rel="noreferrer"
            >
              {process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL
                ? "Leave a Google review"
                : "Find Grove on Google Maps"}{" "}
              ↗
            </a>
            <Button kind="quiet" onClick={menu}>
              Back to menu
            </Button>
          </Card>
        )}
        <Toast text={toast} />
      </main>
    </MotionConfig>
  );
}
