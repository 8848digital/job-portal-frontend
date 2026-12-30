import type { NextApiRequest, NextApiResponse } from "next";
import { portalOrigin, readPublicFile } from "@/server/portal-proxy";

export const config = { api: { responseLimit: false, externalResolver: true } };

/** A public resume of the portal, `?name=<file name>`, served under the address of this site. */
const handler = async (request: NextApiRequest, response: NextApiResponse) => {
  const origin = portalOrigin();
  const name = request.query.name;
  const file =
    origin && request.method === "GET" && typeof name === "string"
      ? await readPublicFile(origin, request, name)
      : null;
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Content-Type-Options", "nosniff");
  if (!file) {
    return response.status(404).setHeader("Content-Type", "text/plain; charset=utf-8").end("This file is not available.");
  }
  response.setHeader("Content-Type", file.type);
  response.setHeader("Content-Disposition", "inline");
  response.setHeader("X-Robots-Tag", "noindex");
  return response.status(200).end(file.bytes);
};

export default handler;
