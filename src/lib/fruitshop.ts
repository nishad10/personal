/**
 * The fruitSell shop logic, ported from the project's own files:
 * validate.js (validation rules and the live total) and receipt.php
 * (the per-line costs). formAction.php only carried the values from
 * the form to the receipt and updated a tally file, so there is
 * nothing else to port.
 *
 * Quantities stay as the raw strings the user typed, the way the
 * original form posted them; the arithmetic coerces them the same
 * way JavaScript did in validate.js.
 */

export type FruitId = "apples" | "oranges" | "bananas";

export const FRUITS: { id: FruitId; name: string; price: number; rate: string; placeholder: string }[] = [
  { id: "apples", name: "Apples", price: 0.69, rate: "$0.69", placeholder: "Enter number of apples" },
  { id: "oranges", name: "Oranges", price: 0.59, rate: "$0.59", placeholder: "Enter number of oranges" },
  { id: "bananas", name: "Bananas", price: 0.39, rate: "$0.39", placeholder: "Enter number of bananas" },
];

export const PAYMENTS: { value: string; label: string }[] = [
  { value: "visa", label: "Visa" },
  { value: "mastercard", label: "Master Card" },
  { value: "discover", label: "Discover" },
];

export const NAME_ERROR = "You did not enter a valid name.";
export const NUMBER_ERROR = "This is not a number. Please enter a number!";

/** validateName: non-empty, letters, numbers and spaces only. */
export function isValidName(value: string): boolean {
  return !(value === "" || !/^[a-zA-Z0-9 ]*$/.test(value));
}

/** validateNumber: the original used isNaN(value), which coerces the
 *  string to a number first — so "" counts as 0 and passes. */
export function isValidQuantity(value: string): boolean {
  return !Number.isNaN(Number(value));
}

/** CalculateTotalCost: ((apples * 0.69) + (oranges * 0.59) + (bananas * 0.39)).toFixed(2) */
export function calculateTotalCost(apples: string, oranges: string, bananas: string): string {
  return (Number(apples) * 0.69 + Number(oranges) * 0.59 + Number(bananas) * 0.39).toFixed(2);
}

/** PHP's number_format(x, 2): two decimals, half away from zero,
 *  thousands grouped with commas. receipt.php formats each line cost
 *  this way (the rate column is a literal string, and the total is
 *  the string the form calculated, shown as-is). */
export function phpNumberFormat(x: number): string {
  const rounded = Math.round(Math.abs(x) * 100) / 100;
  const [int, dec] = rounded.toFixed(2).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (x < 0 && rounded !== 0 ? "-" : "") + grouped + "." + dec;
}

export type Receipt = {
  name: string;
  quantities: Record<FruitId, string>;
  payment: string;
  total: string;
};

export function buildReceipt(
  name: string,
  quantities: Record<FruitId, string>,
  payment: string,
): Receipt {
  return {
    name,
    quantities: { ...quantities },
    payment,
    total: calculateTotalCost(quantities.apples, quantities.oranges, quantities.bananas),
  };
}

export function receiptLineCost(quantity: string, price: number): string {
  return phpNumberFormat(Number(quantity) * price);
}
