import { tableData } from "@/data/statistics";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function GET() {
  await sleep(700);
  return Response.json(tableData);
}
