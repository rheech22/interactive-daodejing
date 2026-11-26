import { generateText, Output } from "ai";
import { z } from "zod";
import { exercise, rows } from "../../../lib/practice";

export async function POST(request: Request) {
  const input = z.object({ id: z.string().regex(/^[1-6]-[1-9]\d?$/), round: z.number().int().min(0).max(100000) })
    .safeParse(await request.json().catch(() => null));
  if (!input.success) return new Response(null, { status: 400 });
  const { id, round } = input.data;
  const [row, column] = id.split("-").map(Number);
  if (!rows[row - 1]?.[column - 1]) return new Response(null, { status: 400 });
  if (!process.env.AI_GATEWAY_API_KEY || !process.env.PRACTICE_MODEL) return new Response(null, { status: 204 });
  const card = exercise(id, round);
  try {
    const result = await generateText({
      model: process.env.PRACTICE_MODEL,
      output: Output.object({ schema: z.object({ prompt: z.string().min(5).max(300) }) }),
      abortSignal: AbortSignal.timeout(6000), maxRetries: 0,
      prompt: `다음 도덕경 인출 문제의 질문 방식을 바꾸세요. 한국어 한 문장으로 쓰고, 지정된 원문 위치와 정답 범위를 유지하세요. 단순 훈음 암기나 답 노출은 피하세요. ${JSON.stringify(card)}`,
    });
    return Response.json(result.output);
  } catch { return new Response(null, { status: 204 }); }
}
