import AppShell from "@/components/layout/AppShell";
import UploadForm from "@/components/upload/UploadForm";

export default function UploadPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-2 text-2xl font-bold text-foreground">Upload Video</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Share a new video with your library.
        </p>
        <UploadForm />
      </div>
    </AppShell>
  );
}
