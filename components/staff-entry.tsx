import Link from "next/link";
import "./staff-entry.css";

export default function StaffEntry() {
  return (
    <Link className="staff-entry" href="/admin">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="8" r="3.2" />
        <path d="M5 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2" />
      </svg>
      Staff sign in
    </Link>
  );
}
