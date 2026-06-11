import Link from "next/link";

export default function Sidebar() {
  return (
    <aside
      className="
        w-60
        border-r
        border-zinc-800
        p-4
      "
    >
      <nav className="space-y-2">
        <Link href="/" className="block">
          Home
        </Link>

        <Link href="/upload" className="block">
          Upload
        </Link>

        <Link href="/search" className="block">
          Search
        </Link>

        <Link href="/admin" className="block">
          Admin
        </Link>
      </nav>
    </aside>
  );
}