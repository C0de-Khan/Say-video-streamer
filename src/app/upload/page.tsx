import UploadForm from "@/components/upload/UploadForm";

export default function UploadPage() {
  return (
    <div className="p-8">
      <h1 className="mb-6 text-3xl font-bold">
        Upload Video
      </h1>

      <UploadForm />
    </div>
  );
}