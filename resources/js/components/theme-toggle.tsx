import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppearance } from "@/hooks/use-appearance";

export function ThemeToggle() {
    const { appearance, updateAppearance } = useAppearance();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const isDark =
        mounted &&
        (appearance === "dark" ||
            (appearance === "system" &&
                window.matchMedia("(prefers-color-scheme: dark)").matches));

    function toggleTheme() {
        updateAppearance(isDark ? "light" : "dark");
    }

    return (
        <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={
                mounted
                    ? isDark
                        ? "Switch to Light Mode"
                        : "Switch to Dark Mode"
                    : "Toggle theme"
            }
            className="size-9 rounded-[8px] border-border bg-card text-foreground transition-colors duration-150 hover:bg-secondary"
        >
            {mounted ? (
                isDark ? (
                    <Sun className="size-4 text-primary" />
                ) : (
                    <Moon className="size-4 text-foreground" />
                )
            ) : (
                <span className="size-4" aria-hidden="true" />
            )}
        </Button>
    );
}
