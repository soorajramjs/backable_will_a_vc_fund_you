import { SHELL } from "./shell";

// The page is static markup; public/backable.js runs the memo against the /api routes.
export default function Home() {
  // suppressHydrationWarning: backable.js fills in live values (memo number, date, portraits) as soon as it loads.
  return <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: SHELL }} />;
}
