import Link from "next/link";
export default function Logo() {
  return (
    <Link href="/" className="logo" aria-label="Nyota home">
      <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 1c1.6 8.700 6.300 13.400 15 15-8.700 1.600-13.400 6.300-15 15C14.400 22.300 9.700 17.600 1 16 9.700 14.400 14.400 9.700 16 1Z" fill="currentColor" /></svg>
      <span>nyota</span>
    </Link>
  );
}
