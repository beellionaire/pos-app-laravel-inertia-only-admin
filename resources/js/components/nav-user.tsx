import { usePage } from "@inertiajs/react";
import { ChevronsUpDown } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";
import { UserInfo } from "@/components/user-info";
import { UserMenuContent } from "@/components/user-menu-content";
import { useIsMobile } from "@/hooks/use-mobile";
import type { User } from "@/types";

export function NavUser() {
    const { auth } = usePage<{ auth: { user: User } }>().props;
    const { state } = useSidebar();
    const isMobile = useIsMobile();

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            className="rounded-[8px] border border-sidebar-border bg-card/70 transition-colors duration-150 hover:bg-sidebar-accent data-[state=open]:border-primary data-[state=open]:bg-sidebar-accent"
                        >
                            <div className="flex w-full items-center gap-2">
                                <div className="relative flex items-center">
                                    <UserInfo user={auth.user} />
                                    <span className="absolute -bottom-0.5 left-6 size-2 rounded-full bg-success ring-2 ring-sidebar group-data-[collapsible=icon]:left-5" />
                                </div>
                                <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
                            </div>
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-[12px] border-border"
                        align="end"
                        side={
                            isMobile
                                ? "bottom"
                                : state === "collapsed"
                                  ? "left"
                                  : "bottom"
                        }
                    >
                        <UserMenuContent user={auth.user} />
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
