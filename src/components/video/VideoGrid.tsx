import VideoCard from "./VideoCard";

interface Video {
  _id?: string;
  title: string;
  slug: string;
  thumbnailUrl: string;
  duration?: number;
  views?: number;
  createdAt?: Date | string;
  channel?: string;
}

interface Props {
  videos: Video[];
}

export default function VideoGrid({ videos = [] }: Props) {
  if (videos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-muted-foreground">No videos found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {videos.map((video) => (
        <VideoCard key={video.slug} {...video} />
      ))}
    </div>
  );
}
