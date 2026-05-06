import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("products", "routes/products.tsx"),
  route("api/upload-images", "routes/api/upload-images.ts"),
] satisfies RouteConfig;
