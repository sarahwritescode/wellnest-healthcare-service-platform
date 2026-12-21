"use client";

import { useEffect, useState } from "react";

// false while the page is still loading its JavaScript, true once the page is ready.
// Forms use it to keep the submit button disabled until then. Otherwise a quick click on a slow
// connection would send the form the old-fashioned way, with the typed values (even a password) in the address.
export function useHydrated() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}
