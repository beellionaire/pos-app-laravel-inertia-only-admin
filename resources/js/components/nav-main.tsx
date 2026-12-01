import { Link, usePage } from "@inertiajs/react";
import { motion } from "framer-motion";
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { NavItem } from "@/types";

function resolveHref(href: NavItem["href"]): string {
    return typeof href === "string" ? href : href.url;
}

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const page = usePage();
    const currentPath = page.url.split("?")[0];

    return (
        <SidebarGroup className="px-2 py-2">
            <SidebarGroupLabel className="mb-1 text-xs font-medium text-muted-foreground">
                Platform
            </SidebarGroupLabel>

            <SidebarMenu className="gap-1">
                {items.map((item) => {
                    const hrefUrl = resolveHref(item.href);
                    const targetPath = hrefUrl.split("?")[0];
                    const isActive =
                        currentPath === targetPath ||
                        (targetPath !== "/" &&
                            currentPath.startsWith(`${targetPath}/`));

                    return (
                        <SidebarMenuItem key={item.title} className="relative">
                            {isActive && (
                                <motion.div
                                    layoutId="sidebar-active-pill"
                                    transition={{
                                        duration: 0.18,
                                        ease: "easeOut",
                                    }}
                                    className="pointer-events-none absolute inset-0 rounded-[8px] border border-primary/35 bg-sidebar-accent"
                                >
                                    <span className="absolute top-1.5 bottom-1.5 left-0 w-1 rounded-r-[4px] bg-primary group-data-[collapsible=icon]:hidden" />
                                </motion.div>
                            )}

                            <SidebarMenuButton
                                asChild
                                isActive={isActive}
                                tooltip={{ children: item.title }}
                                className={`relative z-10 min-h-9 rounded-[8px] transition-colors duration-150 ${
                                    isActive
                                        ? "bg-transparent! font-semibold text-sidebar-accent-foreground hover:bg-transparent!"
                                        : "font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                                }`}
                            >
                                <Link href={hrefUrl}>
                                    <div className="flex w-full items-center gap-2.5">
                                        {item.icon && (
                                            <item.icon
                                                className={`size-4 shrink-0 ${
                                                    isActive
                                                        ? "text-primary dark:text-primary-strong"
                                                        : "text-muted-foreground"
                                                }`}
                                            />
                                        )}
                                        <span className="truncate">
                                            {item.title}
                                        </span>
                                    </div>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
