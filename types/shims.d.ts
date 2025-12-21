// src/types/shims.d.ts
declare module "*.jss";
declare module "*.css.jss";
declare module "*routes.js";
declare module "./routes.js";
declare module "*/routes.js";
declare module "*.route.js";

declare global {
    type LayoutProps = { children?: React.ReactNode };
}

export { };
