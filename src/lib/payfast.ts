/**
 * PayFast integration helper.
 * Uses PayFast Sandbox credentials by default for zero-risk testing.
 */

export interface PayfastCheckoutData {
  amount: number;
  itemName: string;
  orderId: string;
  email?: string;
  firstName?: string;
  lastName?: string;
}

// PayFast Sandbox test credentials
const SANDBOX_MERCHANT_ID = "10000100";
const SANDBOX_MERCHANT_KEY = "46f0cd694581a";
const PAYFAST_SANDBOX_URL = "https://sandbox.payfast.co.za/eng/process";

export function initiatePayfastCheckout(data: PayfastCheckoutData) {
  if (typeof window === "undefined") return;

  const returnUrl = `${window.location.origin}/cart?status=success&orderId=${data.orderId}`;
  const cancelUrl = `${window.location.origin}/cart?status=cancelled`;

  // PayFast requires a form POST submission
  const form = document.createElement("form");
  form.method = "POST";
  form.action = PAYFAST_SANDBOX_URL;
  form.style.display = "none";

  const fields: Record<string, string> = {
    merchant_id: SANDBOX_MERCHANT_ID,
    merchant_key: SANDBOX_MERCHANT_KEY,
    return_url: returnUrl,
    cancel_url: cancelUrl,
    m_payment_id: data.orderId,
    amount: data.amount.toFixed(2),
    item_name: data.itemName.slice(0, 100),
    email_address: data.email || "client@blackmonarchy.com",
    name_first: data.firstName || "Customer",
    name_last: data.lastName || "Guest",
  };

  Object.entries(fields).forEach(([key, value]) => {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = key;
    input.value = value;
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
}
