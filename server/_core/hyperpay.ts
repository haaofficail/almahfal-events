/**
 * HyperPay Payment Gateway Integration
 * 
 * Documentation: https://wordpresshyperpay.docs.oppwa.com/
 */

// HyperPay configuration from environment variables

interface HyperPayConfig {
  entityId: string;
  accessToken: string;
  testMode: boolean;
  baseUrl: string;
}

// Get HyperPay configuration from environment
function getConfig(): HyperPayConfig {
  const entityId = process.env.HYPERPAY_ENTITY_ID || "";
  const accessToken = process.env.HYPERPAY_ACCESS_TOKEN || "";
  const testMode = process.env.HYPERPAY_TEST_MODE !== "false";
  
  return {
    entityId,
    accessToken,
    testMode,
    baseUrl: testMode 
      ? "https://eu-test.oppwa.com" 
      : "https://eu-prod.oppwa.com",
  };
}

/**
 * Create a checkout session with HyperPay
 */
export async function createCheckout(params: {
  amount: number;
  currency?: string;
  customerId: string;
  customerEmail: string;
  customerName: string;
  bookingId: number;
  description?: string;
}) {
  const config = getConfig();
  
  if (!config.entityId || !config.accessToken) {
    throw new Error("HyperPay credentials not configured. Please add HYPERPAY_ENTITY_ID and HYPERPAY_ACCESS_TOKEN to environment variables.");
  }

  const formData = new URLSearchParams({
    entityId: config.entityId,
    amount: params.amount.toFixed(2),
    currency: params.currency || "SAR",
    paymentType: "DB", // Debit (immediate charge)
    "customer.email": params.customerEmail,
    "customer.givenName": params.customerName,
    "merchantTransactionId": `booking_${params.bookingId}`,
    "customer.merchantCustomerId": params.customerId,
    ...(params.description && { "merchant.description": params.description }),
  });

  const response = await fetch(`${config.baseUrl}/v1/checkouts`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${config.accessToken}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData.toString(),
  });

  const data = await response.json();

  if (!response.ok || data.result?.code !== "000.200.100") {
    console.error("[HyperPay] Checkout creation failed:", data);
    throw new Error(data.result?.description || "Failed to create checkout");
  }

  return {
    checkoutId: data.id,
    testMode: config.testMode,
  };
}

/**
 * Get payment status from HyperPay
 */
export async function getPaymentStatus(checkoutId: string) {
  const config = getConfig();

  if (!config.entityId || !config.accessToken) {
    throw new Error("HyperPay credentials not configured");
  }

  const url = `${config.baseUrl}/v1/checkouts/${checkoutId}/payment?entityId=${config.entityId}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${config.accessToken}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("[HyperPay] Payment status check failed:", data);
    throw new Error("Failed to get payment status");
  }

  // Success codes: 000.000.000, 000.000.100, 000.100.110, 000.100.111, 000.100.112
  const successPattern = /^(000\.000\.|000\.100\.1)/;
  const isSuccess = successPattern.test(data.result?.code || "");

  return {
    success: isSuccess,
    code: data.result?.code,
    description: data.result?.description,
    paymentId: data.id,
    paymentBrand: data.paymentBrand,
    amount: data.amount,
    currency: data.currency,
    descriptor: data.descriptor,
    merchantTransactionId: data.merchantTransactionId,
    raw: data,
  };
}

/**
 * Process refund through HyperPay
 */
export async function processRefund(params: {
  paymentId: string;
  amount: number;
  currency?: string;
}) {
  const config = getConfig();

  if (!config.entityId || !config.accessToken) {
    throw new Error("HyperPay credentials not configured");
  }

  const formData = new URLSearchParams({
    entityId: config.entityId,
    amount: params.amount.toFixed(2),
    currency: params.currency || "SAR",
    paymentType: "RF", // Refund
  });

  const response = await fetch(`${config.baseUrl}/v1/payments/${params.paymentId}`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${config.accessToken}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData.toString(),
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("[HyperPay] Refund failed:", data);
    throw new Error(data.result?.description || "Failed to process refund");
  }

  const successPattern = /^(000\.000\.|000\.100\.1)/;
  const isSuccess = successPattern.test(data.result?.code || "");

  return {
    success: isSuccess,
    code: data.result?.code,
    description: data.result?.description,
    refundId: data.id,
  };
}
