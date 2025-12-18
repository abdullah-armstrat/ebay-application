const { EASYPOST_API_KEY, EASYPOST_API_BASE } = require("../config/env");

function basicAuthHeader(apiKey) {
  // EasyPost uses HTTP Basic Auth: API key as the username and a blank password.
  return "Basic " + Buffer.from(`${apiKey}:`).toString("base64");
}

function normCarrier(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (!s) return "";

  if (s.includes("usps")) return "USPS";
  if (s.includes("ups")) return "UPS";
  if (s.includes("fedex") || s.includes("fed ex")) return "FedEx";
  if (s.includes("dhl")) return "DHLExpress";

  return String(raw || "").trim();
}

async function createTracker({ tracking_code, carrier }) {
  if (!EASYPOST_API_KEY) {
    return {
      status: "not_configured",
      message: "EasyPost integration not enabled yet.",
      tracking_id: tracking_code,
      courier: carrier || "",
      events: [],
    };
  }

  const base = (EASYPOST_API_BASE || "https://api.easypost.com/v2").replace(/\/$/, "");
  const url = `${base}/trackers`;

  const body = { tracker: { tracking_code } };
  if (carrier) body.tracker.carrier = carrier;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: basicAuthHeader(EASYPOST_API_KEY),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg =
      data?.error?.message ||
      data?.error ||
      data?.message ||
      `EasyPost error: ${res.status} ${res.statusText}`;

    return {
      status: "error",
      message: msg,
      tracking_id: tracking_code,
      courier: carrier || "",
      events: [],
    };
  }

  // EasyPost sometimes wraps the resource as { tracker: {...} }
  const tracker = data.tracker || data;

  const details = Array.isArray(tracker.tracking_details) ? tracker.tracking_details : [];
  const events = details.map((d) => ({
    status: d.status || "",
    message: d.message || "",
    datetime: d.datetime || "",
    location: d.tracking_location || null,
    carrier_detail: d.carrier_detail || null,
  }));

  return {
    status: tracker.status || "",
    message: "",
    tracking_id: tracker.tracking_code || tracking_code,
    courier: tracker.carrier || carrier || "",
    easypost_tracker_id: tracker.id || "",
    public_url: tracker.public_url || "",
    events,
  };
}

async function getTrackingFromEasyPost({ tracking_id, courier }) {
  const tracking_code = String(tracking_id || "").trim();
  if (!tracking_code) {
    return {
      status: "missing_tracking_id",
      message: "No tracking ID.",
      tracking_id: "",
      courier: courier || "",
      events: [],
    };
  }

  const carrier = normCarrier(courier);

  // If we can't confidently map carrier, omit it and let EasyPost auto-detect
  const carrierForApi = carrier && carrier.length <= 20 ? carrier : "";

  return createTracker({ tracking_code, carrier: carrierForApi });
}

module.exports = { getTrackingFromEasyPost };
