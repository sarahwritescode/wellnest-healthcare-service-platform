// Used by pages that are built on the server. They can call Express directly.
const API_URL = process.env.API_URL ?? "http://localhost:4000";

// "cookie" is the visitor's login cookie, for pages that need a logged-in user (the server has no browser to send it for us).
export async function serverApi(path: string, cookie?: string) {
  // no-store: always show the latest doctors and free times, never a saved copy.
  const response = await fetch(`${API_URL}/api/v1${path}`, { cache: "no-store", headers: cookie ? { Cookie: cookie } : {} });
  const json = await response.json();
  return { status: response.status, data: json.data, errors: json.errors as { message: string }[] | undefined };
}
