"use client";

import { useState } from "react";
import {
  FRUITS,
  PAYMENTS,
  NAME_ERROR,
  NUMBER_ERROR,
  isValidName,
  isValidQuantity,
  calculateTotalCost,
  buildReceipt,
  receiptLineCost,
  type FruitId,
  type Receipt,
} from "@/lib/fruitshop";

type Qty = Record<FruitId, string>;
type Flags = Record<FruitId | "name", boolean>;
type Errors = Partial<Record<FruitId | "name", string>>;

const NO_QTY: Qty = { apples: "", oranges: "", bananas: "" };
const NO_FLAGS: Flags = { name: false, apples: false, oranges: false, bananas: false };

export default function FruitShopPlayground() {
  const [name, setName] = useState("");
  const [qty, setQty] = useState<Qty>(NO_QTY);
  const [payment, setPayment] = useState("visa");
  const [flags, setFlags] = useState<Flags>(NO_FLAGS);
  const [errors, setErrors] = useState<Errors>({});
  const [total, setTotal] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  // validateName: an invalid name flags the form and keeps Submit off.
  function onName(value: string) {
    setName(value);
    if (isValidName(value)) {
      setFlags((f) => ({ ...f, name: true }));
      setErrors((e) => ({ ...e, name: undefined }));
    } else {
      setFlags((f) => ({ ...f, name: false }));
      setErrors((e) => ({ ...e, name: NAME_ERROR }));
    }
  }

  // validateNumber + CalculateTotalCost: a non-number puts NaN in the
  // total; a good number recalculates the total from all three fields.
  function onQty(id: FruitId, value: string) {
    const next = { ...qty, [id]: value };
    setQty(next);
    if (!isValidQuantity(value)) {
      setFlags((f) => ({ ...f, [id]: false }));
      setErrors((e) => ({ ...e, [id]: NUMBER_ERROR }));
      setTotal("NaN");
    } else {
      setFlags((f) => ({ ...f, [id]: true }));
      setErrors((e) => ({ ...e, [id]: undefined }));
      setTotal(calculateTotalCost(next.apples, next.oranges, next.bananas));
    }
  }

  // CheckForm: Submit stays disabled until everything is valid.
  const canSubmit = flags.name && flags.apples && flags.oranges && flags.bananas;

  function onSubmit() {
    if (!canSubmit) return;
    setReceipt(buildReceipt(name, qty, payment));
  }

  function onReset() {
    setName("");
    setQty(NO_QTY);
    setPayment("visa");
    setFlags(NO_FLAGS);
    setErrors({});
    setTotal("");
  }

  function onNewOrder() {
    onReset();
    setReceipt(null);
  }

  if (receipt) {
    return (
      <div className="pg">
        <div className="fruit-receipt" aria-live="polite">
          <h3>Receipt</h3>
          <p className="fruit-line">Customer Name : {receipt.name}</p>
          <table className="st-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Quantity</th>
                <th>Rate</th>
                <th>Cost</th>
              </tr>
            </thead>
            <tbody>
              {FRUITS.map((fr) => (
                <tr key={fr.id}>
                  <td>{fr.name}</td>
                  <td>{receipt.quantities[fr.id]}</td>
                  <td>{fr.rate}</td>
                  <td>{receiptLineCost(receipt.quantities[fr.id], fr.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="fruit-line">Payment method : {receipt.payment}</p>
          <p className="fruit-total-line">Total Cost : {receipt.total}</p>
        </div>
        <div className="pg-chat-btns">
          <button className="btn primary" type="button" onClick={onNewOrder}>
            Place another order
          </button>
        </div>
        <p className="pg-credit">
          The receipt receipt.php produced, word for word. In the original the order reached this page through
          formAction.php; here the same values are carried by the page itself.
        </p>
      </div>
    );
  }

  return (
    <div className="pg">
      <div>
        <label>
          <span>Name</span>
          <input
            value={name}
            onChange={(e) => onName(e.target.value)}
            placeholder="Enter name here"
            autoComplete="off"
          />
        </label>
        {errors.name ? (
          <p className="pg-error" role="alert">
            {errors.name}
          </p>
        ) : null}
      </div>

      <div className="fruit-grid">
        {FRUITS.map((fr) => (
          <div key={fr.id}>
            <label>
              <span>
                {fr.name}-{Math.round(fr.price * 100)}¢
              </span>
              <input
                value={qty[fr.id]}
                onChange={(e) => onQty(fr.id, e.target.value)}
                placeholder={fr.placeholder}
                autoComplete="off"
                inputMode="decimal"
              />
            </label>
            {errors[fr.id] ? (
              <p className="pg-error" role="alert">
                {errors[fr.id]}
              </p>
            ) : null}
          </div>
        ))}
      </div>

      <div>
        <span className="field-label">Payment Method</span>
        <div className="fruit-radios">
          {PAYMENTS.map((p) => (
            <label key={p.value}>
              <input
                type="radio"
                name="fruit-payment"
                value={p.value}
                checked={payment === p.value}
                onChange={() => setPayment(p.value)}
              />
              {p.label}
            </label>
          ))}
        </div>
      </div>

      <div className="fruit-actions">
        <label className="fruit-total">
          <span>Total Order Cost ($):</span>
          <input value={total} readOnly placeholder="0.00" />
        </label>
        <button className="btn primary" type="button" disabled={!canSubmit} onClick={onSubmit}>
          Submit
        </button>
        <button className="btn" type="button" onClick={onReset}>
          Reset
        </button>
      </div>

      <p className="pg-hint">
        Submit stays disabled until the name and all three quantities check out, exactly as validate.js ran it.
        The original showed its messages in alert boxes; here they appear under the field instead.
      </p>
      <p className="pg-credit">
        Fruits, prices and checks: index.html and validate.js from the project repo. In the original a PHP script
        also kept a running tally of fruit sold in a text file on the server; that one part stays server-side, and
        nothing here is stored or sent anywhere.
      </p>
    </div>
  );
}
