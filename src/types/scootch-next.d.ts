/**
 * `scootch/next` ships no declarations. These match server/next.js, where each method is
 * the same `respond(request)` returning a JSON Response (404 outside the dev server).
 */
declare module "scootch/next" {
  type ScootchRouteHandler = (request: Request) => Promise<Response>;

  export const GET: ScootchRouteHandler;
  export const POST: ScootchRouteHandler;
  export const PATCH: ScootchRouteHandler;
  export const DELETE: ScootchRouteHandler;
}
