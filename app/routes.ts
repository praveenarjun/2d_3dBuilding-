import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("projects", "routes/projects.tsx"),
    route("visualizer/:projectId", "routes/visualizer.$projectId.tsx"),
    route("settings", "routes/settings.tsx"),
] satisfies RouteConfig;
