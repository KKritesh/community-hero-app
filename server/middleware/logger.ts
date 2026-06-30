/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response, NextFunction } from "express";

/**
 * Custom architectural logging middleware to track API traffic and latencies.
 * Does not use unrequested telemetry systems; simple, clean terminal logger.
 */
export function loggerMiddleware(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();
  const { method, url, ip } = req;

  res.on("finish", () => {
    const duration = Date.now() - start;
    const { statusCode } = res;
    console.log(`[HTTP] ${method} ${url} ${statusCode} - ${duration}ms - IP: ${ip}`);
  });

  next();
}
