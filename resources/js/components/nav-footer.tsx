import type { ComponentPropsWithoutRef } from "react";
import { ArrowUpRight } from "lucide-react";
import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { NavItem } from "@/types";

export function NavFooter({
    items,
    className,
    ...props
}: ComponentPropsWithoutRef<typeof SidebarGroup> & {
    items: NavItem[];
}) {
    return (
        <SidebarGroup
            {...props}
            className={`group-data-[collapsible=icon]:p-0 ${className || ""}`}
        >
            <SidebarGroupContent>
                <SidebarMenu className="gap-1">
                    {items.map((item) => {
                        const hrefUrl =
                            typeof item.href === "string"
                                ? item.href
                                : item.href.url;

                        return (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton
                                    asChild
                                    tooltip={{ children: item.title }}
                                    className="group/footer min-h-9 rounded-[8px] text-muted-foreground transition-colors duration-150 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                                >
                                    <a
                                        href={hrefUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <div className="flex w-full items-center justify-between gap-2">
                                            <div className="flex items-center gap-2.5 truncate">
                                                {item.icon && (
                                                    <item.icon className="size-4 shrink-0 text-muted-foreground group-hover/footer:text-primary" />
                                                )}
                                                <span className="truncate text-xs font-medium">
                                                    {item.title}
                                                </span>
                                            </div>
                                            <ArrowUpRight className="size-3.5 shrink-0 opacity-0 transition-opacity duration-150 group-hover/footer:opacity-100 group-data-[collapsible=icon]:hidden" />
                                        </div>
                                    </a>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        );
                    })}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    );
}
