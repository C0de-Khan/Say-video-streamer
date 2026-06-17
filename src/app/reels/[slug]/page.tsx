import { redirect } from "next/navigation";

/**
 * Old per-slug reels route — redirect to the main reels player.
 * The player will start at a random short; deep-linking by slug
 * can be added later if needed.
 */
export default async function ReelsSlugPage() {
  redirect("/reels");
}
