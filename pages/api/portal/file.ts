import type { NextApiRequest, NextApiResponse } from "next";
import { portalOrigin, readOwnResume, readPublicFile } from "@/server/portal-proxy";

export const config = { api: { responseLimit: false, externalResolver: true } };

/**
 * A resume of the portal, served under the address of this site: a public one with
 * `?name=<file name>`, or without a name the signed-in candidate's own.
 */
const handler = async (request: NextApiRequest, response: NextApiResponse) => {
  const origin = portalOrigin();
  const name = request.query.name;
  const file =
    !origin || request.method !== "GET"
      ? null
      : typeof name === "string"
        ? await readPublicFile(origin, request, name)
        : name === undefined
          ? await readOwnResume(origin, request)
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
