const UPSTREAM_BASE_URL =
  "https://mesto.nomoreparties.co/v1/apf-cohort-203";
const ALLOWED_ORIGIN = "https://fizik-lizik.github.io";

const allowedRoutes = [
  ["GET", /^\/users\/me$/],
  ["GET", /^\/cards$/],
  ["PATCH", /^\/users\/me$/],
  ["PATCH", /^\/users\/me\/avatar$/],
  ["POST", /^\/cards$/],
  ["DELETE", /^\/cards\/[a-zA-Z0-9_-]+$/],
  ["PUT", /^\/cards\/likes\/[a-zA-Z0-9_-]+$/],
  ["DELETE", /^\/cards\/likes\/[a-zA-Z0-9_-]+$/],
];

const corsHeaders = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Methods": "GET, POST, PATCH, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
  Vary: "Origin",
};

const jsonResponse = (data, status, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
      ...headers,
    },
  });

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (origin && origin !== ALLOWED_ORIGIN) {
      return new Response("Origin not allowed", { status: 403 });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    const url = new URL(request.url);
    const routeIsAllowed = allowedRoutes.some(
      ([method, pattern]) =>
        method === request.method && pattern.test(url.pathname),
    );

    if (!routeIsAllowed) {
      return jsonResponse({ message: "Not found" }, 404);
    }

    if (!env.MESTO_API_TOKEN) {
      return jsonResponse({ message: "Mesto API is not configured" }, 503);
    }

    const headers = new Headers({
      authorization: env.MESTO_API_TOKEN,
    });
    const contentType = request.headers.get("Content-Type");
    if (contentType) {
      headers.set("Content-Type", contentType);
    }

    const body =
      request.method === "GET" ? undefined : await request.text();
    const upstreamResponse = await fetch(
      `${UPSTREAM_BASE_URL}${url.pathname}${url.search}`,
      {
        method: request.method,
        headers,
        body,
      },
    );

    const responseHeaders = new Headers(upstreamResponse.headers);
    Object.entries(corsHeaders).forEach(([name, value]) => {
      responseHeaders.set(name, value);
    });

    return new Response(upstreamResponse.body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers: responseHeaders,
    });
  },
};
