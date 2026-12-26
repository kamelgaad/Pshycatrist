"use client";
import { Button } from "@astryxdesign/core/Button";
import { authClient } from "@/lib/auth-client";
import { setWords } from "@/lib/words";
/** A full page load, so nothing private stays in the browser's page cache. */
async function signOut() {
  setWords("");
  await authClient.signOut();
  location.replace(location.origin);
}
export const SignOut = () => <Button label="Sign out" clickAction={signOut} />;
