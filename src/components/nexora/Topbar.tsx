import { useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "@tanstack/react-router";
import {
  Search,
  Command,
  Sparkles,
  BookOpen,
  ListChecks,
  LineChart,
  BarChart3,
  Calendar,
  X,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

const navigationItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard, category: "Workspace" },
  { title: "AI Assistant", url: "/assistant", icon: Sparkles, category: "Workspace" },
  { title: "Notes Engine", url: "/notes", icon: BookOpen, category: "Workspace" },
  { title: "Question Bank", url: "/questions", icon: ListChecks, category: "Workspace" },
  { title: "Performance", url: "/predict", icon: LineChart, category: "Growth" },
  { title: "Analytics", url: "/analytics", icon: BarChart3, category: "Growth" },
  { title: "Study Planner", url: "/planner", icon: Calendar, category: "Growth" },
];

export function Topbar() {
  const navigate = useNavigate();
  const [email, setEmail] = useState<string>("");
  const [name, setName] = useState<string>("Student");
  const [openCmd, setOpenCmd] = useState(false);
  const [cmdSearch, setCmdSearch] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        const e = data.user.email ?? "";
        setEmail(e);
        const meta = (data.user.user_metadata as { full_name?: string } | undefined)?.full_name;
        setName(meta || e.split("@")[0] || "Student");
      }
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpenCmd((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSelectNav = (url: string) => {
    setOpenCmd(false);
    setCmdSearch("");
    navigate({ to: url });
  };

  const filteredNav = navigationItems.filter(
    (item) =>
      item.title.toLowerCase().includes(cmdSearch.toLowerCase()) ||
      item.category.toLowerCase().includes(cmdSearch.toLowerCase()),
  );

  const initials = name
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <div className="flex flex-1 items-center gap-3">
        <div className="max-w-sm flex-1">
          <button
            type="button"
            onClick={() => setOpenCmd(true)}
            className="flex w-full items-center gap-2 rounded-md border border-border bg-secondary/50 px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:bg-secondary"
          >
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="flex-1 truncate text-left text-xs">Quick jump to module…</span>
            <span className="hidden items-center gap-0.5 rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:flex">
              <Command className="h-2.5 w-2.5" />K
            </span>
          </button>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-2.5 rounded-md p-1 transition-colors hover:bg-secondary"
                aria-label="Account menu"
              >
                <div className="hidden text-right md:block">
                  <div className="text-xs font-medium leading-tight text-foreground">{name}</div>
                  {email && (
                    <div className="text-[11px] leading-tight text-muted-foreground">{email}</div>
                  )}
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
                  {initials || "CA"}
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 border-border bg-card p-1.5">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-xs font-medium leading-none text-foreground">{name}</p>
                  {email && (
                    <p className="text-[11px] leading-none text-muted-foreground">{email}</p>
                  )}
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => navigate({ to: "/dashboard" })}
                className="cursor-pointer text-xs"
              >
                <LayoutDashboard className="mr-2 h-3.5 w-3.5" /> Dashboard
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => navigate({ to: "/assistant" })}
                className="cursor-pointer text-xs"
              >
                <Sparkles className="mr-2 h-3.5 w-3.5" /> AI Assistant
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={async () => {
                  try {
                    await supabase.auth.signOut();
                  } catch {
                    // ignore
                  }
                  toast.success("Signed out");
                  navigate({ to: "/auth", replace: true });
                }}
                className="cursor-pointer text-xs text-destructive focus:text-destructive"
              >
                <LogOut className="mr-2 h-3.5 w-3.5" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Dialog open={openCmd} onOpenChange={setOpenCmd}>
        <DialogContent className="max-w-lg border-border bg-card p-0 shadow-lg">
          <DialogTitle className="sr-only">Quick Navigation</DialogTitle>
          <div className="flex items-center border-b border-border px-3 py-2.5">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              ref={inputRef}
              value={cmdSearch}
              onChange={(e) => setCmdSearch(e.target.value)}
              placeholder="Search modules…"
              className="flex-1 bg-transparent px-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              autoFocus
            />
            {cmdSearch && (
              <button
                type="button"
                onClick={() => setCmdSearch("")}
                className="mr-2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              ESC
            </kbd>
          </div>

          <div className="max-h-80 overflow-y-auto p-2">
            {filteredNav.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                No matching module found for &quot;{cmdSearch}&quot;.
              </div>
            ) : (
              <div className="space-y-0.5">
                {filteredNav.map((item) => (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() => handleSelectNav(item.url)}
                    className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-secondary"
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="h-4 w-4 text-primary" />
                      <span>{item.title}</span>
                    </div>
                    <span className="text-[11px] text-muted-foreground">{item.category}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
