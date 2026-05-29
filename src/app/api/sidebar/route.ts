import { sidebarData } from "@/data/sidebar";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function GET() {
  await sleep(100);
  return Response.json(sidebarData);
}
