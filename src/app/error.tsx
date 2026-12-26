"use client";
import { Button } from "@astryxdesign/core/Button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="wrap page"><h1>Something went wrong on our side</h1><p>It&apos;s not something you did. Give it a moment, then try again.</p><div><Button variant="primary" label="Try again" onClick={reset} /></div></div>;
}
