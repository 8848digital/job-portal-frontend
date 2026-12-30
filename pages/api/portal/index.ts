import type { NextApiRequest, NextApiResponse } from "next";
import { allowedCall } from "@/server/portal-calls";
import { MAX_BODY_BYTES, callPortal, portalOrigin, refusedAnswer } from "@/server/portal-proxy";

// The one address the browser uses for the portal when PORTAL_URL is set.
// The body is read here, because a file must be passed on as it came.
export const config = { api: { bodyParser: false, externalResolver: true } };

const readBody = async (request: NextApiRequest): Promise<Buffer | null> => {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
};

/** The text values and the file of a form, a multipart form or a JSON object. */
const parseBody = async (body: Buffer, type: string) => {
  const values: Record<string, string> = {};
  let file: File | null = null;
  if (/^application\/json/i.test(type)) {
    Object.entries(JSON.parse(body.toString("utf8")) ?? {}).forEach(([key, value]) => {
      if (typeof value === "string") values[key] = value;
    });
  } else if (body.length > 0) {
    const form = await new Response(body, { headers: { "Content-Type": type } }).formData();
    form.forEach((value, key) => {
      if (typeof value === "string") values[key] = value;
      else if (key === "file") file = value;
    });
  }
  return { values, file: file as File | null };
};

const handler = async (request: NextApiRequest, response: NextApiResponse) => {
  response.setHeader("Cache-Control", "no-store");
  const answer = (status: number) => response.status(status).json(refusedAnswer(status).body);
  const origin = portalOrigin();
  const verb = request.method || "";
  if (!origin || ["GET", "POST", "PUT"].indexOf(verb) === -1) return answer(404);

  const values: Record<string, string> = {};
  Object.entries(request.query).forEach(([key, value]) => {
    if (typeof value === "string") values[key] = value;
  });
  let file: File | null = null;
  if (verb !== "GET") {
    const body = await readBody(request);
    if (!body) {
      // The rest of the upload is not read.
      response.setHeader("Connection", "close");
      return answer(413);
    }
    try {
      const parsed = await parseBody(body, String(request.headers["content-type"] || ""));
      Object.assign(values, parsed.values);
      file = parsed.file;
    } catch {
      return answer(400);
    }
  }

  const call = allowedCall(verb, values);
  if (!call) return answer(404);
  const result = await callPortal(origin, request, verb, call.route, call.fields, call.withFile ? file : null);
  return response.status(result.status).json(result.body);
};

export default handler;
