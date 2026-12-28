import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="view not-found">
      <div className="container not-found-inner">
        <p className="eyebrow"><span className="eyebrow-dot" aria-hidden="true" />Error 404</p>
        <h1 className="display not-found-title">
          This page is <em className="accent-italic gold">off the map.</em>
        </h1>
        <p className="not-found-text">
          The address does not exist or has moved. The work is still where you left it.
        </p>
        <Link href="/" className="btn btn-gold">
          Back to GNZK
        </Link>
      </div>
    </main>
  );
}
