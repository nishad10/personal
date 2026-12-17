import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap notfound">
      <div className="code grad-text">404</div>
      <p>That page is not here.</p>
      <Link className="btn primary" href="/">Back home</Link>
    </div>
  );
}
