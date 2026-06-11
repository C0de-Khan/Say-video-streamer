import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import VideoGrid from "@/components/video/VideoGrid";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <Navbar />

      <div className="flex">
        <Sidebar />

        <main className="flex-1 p-6">
          <section className="mb-8">
            <div className="rounded-2xl bg-zinc-900 p-8">
              <h1 className="text-4xl font-bold">
                My Video Library
              </h1>

              <p className="mt-3 text-zinc-400">
                Stream your personal videos anywhere.
              </p>
            </div>
          </section>

          <VideoGrid />
        </main>
      </div>
    </div>
  );
}