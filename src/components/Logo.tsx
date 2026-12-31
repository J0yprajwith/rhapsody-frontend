import { Link } from "react-router";

const Logo = () => (
  <Link to="/" className="logo">
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--red)" />
      <path
        d="M11 24V8.5h6.2a4.6 4.6 0 0 1 0 9.2H11M17 17.7l5 6.3"
        fill="none"
        stroke="#fff"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    Rhapsody
  </Link>
);

export default Logo;
