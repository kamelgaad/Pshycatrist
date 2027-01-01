import Link from "next/link";
import { getViewer } from "@/lib/auth";
import { BRAND } from "@/lib/brand";
import { crisisLine } from "@/lib/crisis";
import { getCountry } from "@/lib/geo";
import { EMAIL, GOOGLE, OPEN } from "@/lib/preview";
import { TOPICS } from "@/lib/topics";
import { Menu } from "./menu";
import { WORDMARK } from "./wordmark";

const half = "M34 13c-3-6-13-5-16 2C10 16 7 23 9 28c-6 4-5 14 0 17-1 8 9 13 16 9l3-3M22 20c2 6-1 11 9 16M10 29c3 6 9 6 14 11M12 45c1-4 4-5 6-8M23 42l6 6";
const Mark = () => (
  <svg className="mark" viewBox="0 0 68 72" aria-hidden="true"><path d="M34 11v56l-5-12" /><path d={half} /><path d={half} transform="matrix(-1 0 0 1 68 0)" /></svg>
);

const Word = ({ children }: { children: React.ReactNode }) => <svg className="word" viewBox="1 -33 237 33.5" role="img" aria-label={BRAND.name}>{children}</svg>;

export async function Crisis() {
  const line = crisisLine(await getCountry());
  return <p className="crisis"><strong>Need help right now?</strong>{" "}
    {line
      ? <>Call <a href={`tel:${line.emergency}`}>{line.emergency}</a>, or {line.name} on <a href={`tel:${line.number.replaceAll(" ", "")}`}>{line.number}</a>.</>
      : <>Call your emergency number, or <a href="https://findahelpline.com" rel="noopener">find a helpline</a>.</>}
  </p>;
}

export async function Header() {
  const viewer = await getViewer();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      {process.env.NODE_ENV !== "production" && <Link className="devbar" href="/dev/screens">Demo. See every screen</Link>}
      {!OPEN && <p className="devbar">Preview. {GOOGLE || EMAIL ? "Bookings" : "Accounts and bookings"} aren&apos;t open yet.</p>}
      <header className="top"><nav className="wrap" aria-label="Main">
        <Link className="logo" href="/"><Mark /><Word><path id="word" d={WORDMARK} /></Word></Link>
        <span className="links">
          <Link className="wide" href="/book">Book a session</Link><Link className="wide" href="/blogs">Blogs</Link>
          <Menu label={<><span className="wide">Resources</span><span className="slim">Menu</span></>}>
            <Link className="slim" href="/book">Book a session</Link><Link className="slim" href="/blogs">Blogs</Link>
            {TOPICS.length > 0 && <Link href="/#mind">What&apos;s on your mind?</Link>}
            <Link href="/#how">How it goes</Link>
            {viewer?.isAdmin && <Link className="slim" href="/admin">Team</Link>}
            <Link href="/practice">{viewer?.practice ? "My practice" : "For psychiatrists"}</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms and refunds</Link>
            <Crisis />
          </Menu>
        </span>
        <span className="links end">
          {viewer?.practice && <Link href="/practice">My practice</Link>}
          {viewer?.isAdmin && <Link href="/admin">Team</Link>}
          {viewer ? <Link className="login" href="/sessions"><span className="extra">My </span>sessions</Link> : <Link className="login" href="/sign-in">Sign in</Link>}
        </span>
      </nav></header>
    </>
  );
}

export function Footer() {
  return (
    <footer><div className="wrap cols">
      <Link className="logo" href="/"><Mark /><Word><use href="#word" /></Word></Link>
      <Crisis />
      <p className="row"><Link href="/blogs">Blogs</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><a href={`mailto:${BRAND.supportEmail}`}>Contact</a></p>
    </div></footer>
  );
}
