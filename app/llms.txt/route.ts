import { llmsText, textResponse } from "@/lib/llms";

export async function GET() {
  return textResponse(await llmsText({ full: false }));
}
