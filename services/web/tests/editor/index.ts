import type { RouteObject } from "react-router";
import Desk, { loader } from "../../src/pages/editor/desk";

export const route: RouteObject = { path: "/admin/:section?", Component: Desk, loader };
export const signed = { headers: { Cookie: "atlas_admin_session=test-fixture" } };

export const identity = { admin: { username: "revisora" } };
