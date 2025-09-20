// Navigation Components
export { MainNavigation } from "./main-navigation";
export { SidebarNavigation } from "./sidebar-navigation";
export {
  Breadcrumbs,
  createBreadcrumbItem,
  breadcrumbConfigs,
} from "./breadcrumbs";
export { UserMenu } from "./user-menu";
export { SearchBar } from "./search-bar";
export {
  QuickActions,
  ProjectQuickActions,
  EditorQuickActions,
} from "./quick-actions";
export { MobileNavigation } from "./mobile-navigation";
export { FooterNavigation } from "./footer-navigation";

// Re-export types
export type { BreadcrumbItem } from "./breadcrumbs";
export type { QuickAction } from "./quick-actions";
export type { SearchResult } from "./search-bar";
