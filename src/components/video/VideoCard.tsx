import Link from "next/link";

interface Props {
  title: string;
  thumbnail: string;
  slug: string;
}

export default function VideoCard({
  title,
  thumbnail,
  slug,
}: Props) {
  return (
    <Link href={`/watch/${slug}`}>
      <div
        className="
          overflow-hidden
          rounded-xl
          bg-zinc-900
          transition
          hover:scale-105
        "
      >
        <img
          src={thumbnail}
          alt={title}
          className="aspect-video w-full object-cover"
        />

        <div className="p-3">
          <h3 className="font-medium">
            {title}
          </h3>
        </div>
      </div>
    </Link>
  );
}