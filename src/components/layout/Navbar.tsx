export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950">
      <div className="flex h-16 items-center justify-between px-6">
        <h1 className="text-xl font-bold">
          Say Stream
        </h1>

        <input
          placeholder="Search videos..."
          className="
            w-[400px]
            rounded-lg
            border
            border-zinc-700
            bg-zinc-900
            px-4
            py-2
          "
        />

        <button
          className="
            rounded-lg
            bg-blue-600
            px-4
            py-2
          "
        >
          Upload
        </button>
      </div>
    </header>
  );
}