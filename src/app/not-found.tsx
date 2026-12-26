import Link from "next/link";
export default function NotFound() {
  return <div className="wrap page"><h1>This page isn&apos;t here</h1><p><Link href="/">Take me home</Link></p></div>;
}
