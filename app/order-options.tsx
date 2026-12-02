"use client";

import { CalendarClock, Bike, ShoppingBag, Utensils, CreditCard, QrCode, Banknote, Check, Clock } from "lucide-react";
import { Button, Input } from "./ui";
import { money } from "./menu";

export type Fulfillment = "dine-in" | "advance" | "takeout" | "delivery";
export type Payment = "upi" | "card" | "cash";
export type OrderOptions = {
  fulfillment: Fulfillment;
  scheduledFor: string;
  address: string;
  payment: Payment;
};

export const defaultOptions: OrderOptions = {
  fulfillment: "dine-in", scheduledFor: "", address: "", payment: "cash",
};

export const fulfillmentOptions = [
  { value: "dine-in", label: "Dine in", detail: "At your table", icon: Utensils },
  { value: "advance", label: "Order ahead", detail: "Ready when you arrive", icon: CalendarClock },
  { value: "takeout", label: "Takeout", detail: "Pick up at Grove", icon: ShoppingBag },
  { value: "delivery", label: "Delivery", detail: "To your doorstep", icon: Bike },
] as const;

export function fulfillmentLabel(value: Fulfillment) {
  return fulfillmentOptions.find((option) => option.value === value)?.label ?? "Dine in";
}

export function cashLabel(value: Fulfillment) {
  if (value === "delivery") return "Cash on delivery";
  if (value === "takeout") return "Pay at pickup";
  return value === "advance" ? "Pay on arrival" : "Cash / call waiter";
}

export function validateOptions(options: OrderOptions) {
  if (options.fulfillment === "advance" && !options.scheduledFor)
    return "Choose your arrival date and time.";
  if (options.scheduledFor && options.fulfillment !== "dine-in" &&
      (!Number.isFinite(new Date(options.scheduledFor).getTime()) || new Date(options.scheduledFor).getTime() <= Date.now()))
    return "Choose a future date and time.";
  if (options.fulfillment === "delivery" && !options.address.trim())
    return "Enter a sample delivery address.";
  return "";
}

export function OrderModes({ options, change }: { options: OrderOptions; change: (options: OrderOptions) => void }) {
  return <section className="order-modes" aria-label="Order type">
    <div className="order-mode-heading"><h2>How would you like your meal?</h2><span>Choose one</span></div>
    <div className="order-mode-grid">
      {fulfillmentOptions.map(({value, label, detail, icon: Icon}) =>
        <button key={value} type="button" className="order-mode" aria-pressed={options.fulfillment === value}
          onClick={() => { if (options.fulfillment !== value) change({...options, fulfillment: value, scheduledFor: "", address: ""}); }}>
          <Icon size={23} aria-hidden="true" />
          <strong>{label}</strong><small>{detail}</small>
          {options.fulfillment === value && <Check className="mode-check" size={16} aria-hidden="true" />}
        </button>
      )}
    </div>
  </section>;
}

export function OrderDetails({ options, change }: { options: OrderOptions; change: (options: OrderOptions) => void }) {
  const scheduled = options.fulfillment !== "dine-in";
  return <>
    {scheduled && <label className="checkout-field">
      <span><Clock size={16} /> {options.fulfillment === "advance" ? "Arrival date & time" : options.fulfillment === "takeout" ? "Pickup time (optional)" : "Delivery time (optional)"}</span>
      <Input type="datetime-local" value={options.scheduledFor}
        onChange={(event) => change({...options, scheduledFor: event.target.value})} />
      {options.fulfillment !== "advance" && <small>Leave blank for as soon as possible.</small>}
    </label>}
    {options.fulfillment === "delivery" && <label className="checkout-field">
      <span>Delivery address</span>
      <textarea value={options.address} placeholder="e.g. 12 Sample Street, Apt 3" maxLength={250}
        onChange={(event) => change({...options, address: event.target.value})} />
      <small>Use a sample address for this demo.</small>
    </label>}
  </>;
}

export function PaymentPicker({ options, change, total, basePath, busy, confirm, back }: {
  options: OrderOptions; change: (options: OrderOptions) => void; total: number; basePath: string;
  busy: boolean; confirm: () => void; back: () => void;
}) {
  const methods = [
    { value: "upi", title: "UPI / QR", detail: "Google Pay, Paytm, PhonePe", icon: QrCode },
    { value: "card", title: "Card", detail: "Credit or debit card", icon: CreditCard },
    { value: "cash", title: cashLabel(options.fulfillment), detail: "Settle in person", icon: Banknote },
  ] as const;
  return <section className="payment-panel flow">
    <div className="payment-total"><span>Total to pay</span><strong>{money(total)}</strong></div>
    <h2>Choose payment</h2>
    <div className="payment-methods">
      {methods.map(({value, title, detail, icon: Icon}) => <button key={value} type="button"
        aria-pressed={options.payment === value} onClick={() => change({...options, payment: value})}>
        <Icon size={23} aria-hidden="true" /><span><strong>{title}</strong><small>{detail}</small></span>
        {options.payment === value && <Check size={19} aria-hidden="true" />}
      </button>)}
    </div>
    {options.payment === "upi" && <div className="payment-demo-box">
      <img src={basePath + "/payment-demo.svg"} alt="Sample QR code that does not initiate payment" width={170} height={170} />
      <strong>Scan-to-pay preview</strong><small>Sample QR only. No money is transferred.</small>
    </div>}
    {options.payment === "card" && <div className="payment-demo-box">
      <div className="sample-card"><CreditCard size={26} /><strong>•••• •••• •••• 4242</strong><small>DEMO CARD</small></div>
      <small>Use the sample card. No card details are collected.</small>
    </div>}
    {options.payment === "cash" && <p className="payment-helper">{options.fulfillment === "dine-in" ? "Request a waiter to settle your bill at your table." : "Payment will be due when you receive your order."}</p>}
    <p className="payment-disclaimer">Payment is simulated for this preview.</p>
    <Button disabled={busy} onClick={confirm}>{busy ? "Confirming…" : options.payment === "cash" ? "Confirm order" : "Simulate payment & confirm"}</Button>
    <Button kind="quiet" onClick={back}>Back to order</Button>
  </section>;
}
