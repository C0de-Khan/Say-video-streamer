"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

export default function UploadForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      // Auto-fill title with filename (without extension) if title is empty
      if (!title) {
        const fileName = e.target.files[0].name.replace(/\.[^/.]+$/, "");
        setTitle(fileName);
      }
    }
  };

  const handleSelectFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    if (!file) {
      setError("Please select a video file");
      return;
    }

    try {
      setIsUploading(true);

      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }

      // Upload success, redirect to home page to see the new video
      router.push("/");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-xl border border-border bg-surface p-6"
    >
      <div className="space-y-2">
        <label htmlFor="title" className="text-sm font-medium text-foreground">
          Title
        </label>
        <input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a title that describes your video"
          className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground/40"
          required
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="desc" className="text-sm font-medium text-foreground">
          Description
        </label>
        <textarea
          id="desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="Tell viewers about your video"
          className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground/40"
        />
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium text-foreground">Video file</span>
        
        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="video/mp4,video/webm,video/ogg"
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-input px-6 py-10 text-center">
          {file ? (
            <div className="flex flex-col items-center gap-2">
              <p className="text-sm font-semibold text-primary">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {(file.size / (1024 * 1024)).toFixed(2)} MB
              </p>
              <button
                type="button"
                onClick={handleSelectFileClick}
                className="mt-2 text-xs font-medium text-primary hover:underline"
              >
                Change file
              </button>
            </div>
          ) : (
            <>
              <p className="text-sm font-medium text-foreground">
                Drag and drop a video file
              </p>
              <p className="text-xs text-muted-foreground">
                Your video will stay private until you publish it.
              </p>
              <button
                type="button"
                onClick={handleSelectFileClick}
                className="mt-2 rounded-full bg-chip-active px-4 py-2 text-sm font-medium text-chip-active-foreground transition hover:opacity-90"
              >
                Select file
              </button>
            </>
          )}
        </div>
      </div>

      {error && <p className="text-sm font-medium text-red-500">{error}</p>}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isUploading || !file || !title}
          className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? "Uploading..." : "Publish"}
        </button>
      </div>
    </form>
  );
}
