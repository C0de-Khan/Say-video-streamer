import VideoCard from "@/components/video/VideoCard";
    
const videos = [
  {
    title: "React Tutorial",
    slug: "react-tutorial",
    thumbnail:
      "https://picsum.photos/400/250"
  },
  {
    title: "MongoDB Course",
    slug: "mongodb-course",
    thumbnail:
      "https://picsum.photos/400/251"
  }
];

export default function VideoGrid() {
  return (
    <div
      className="
        grid
        gap-6
        md:grid-cols-2
        lg:grid-cols-4
      "
    >
      {videos.map((video) => (
        <VideoCard
          key={video.slug}
          {...video}
        />
      ))}
    </div>
  );
}