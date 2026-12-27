"use client";

import * as React from "react";
import { Dialog } from "@base-ui/react/dialog";
import { PanelLeft } from "lucide-react";
import { cn } from "cn";
import { useIsMobile } from "@/hooks/use-mobile";

type SidebarContextProps = {
  open: boolean;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
};

const SidebarContext = React.createContext<SidebarContextProps | null>(null);

export function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) throw new Error("useSidebar must be used within a SidebarProvider.");
  return context;
}

export function SidebarProvider({ className, children }: React.ComponentProps<"div">) {
  const isMobile = useIsMobile();
  const [open, setOpen] = React.useState(true);
  const [openMobile, setOpenMobile] = React.useState(false);

  const toggleSidebar = React.useCallback(() => {
    if (isMobile) setOpenMobile((value) => !value);
    else setOpen((value) => !value);
  }, [isMobile]);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "b" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleSidebar]);

  return (
    <SidebarContext.Provider value={{ open, openMobile, setOpenMobile, isMobile, toggleSidebar }}>
      <div className={cn("flex min-h-svh w-full", className)}>{children}</div>
    </SidebarContext.Provider>
  );
}

export function Sidebar({ children, label }: { children: React.ReactNode; label: string }) {
  const { isMobile, open, openMobile, setOpenMobile } = useSidebar();

  if (isMobile) {
    return (
      <Dialog.Root open={openMobile} onOpenChange={setOpenMobile}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <Dialog.Popup className="group fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-ink-deep text-ice outline-none transition-transform duration-200 data-ending-style:-translate-x-full data-starting-style:-translate-x-full">
            <Dialog.Title className="sr-only">{label}</Dialog.Title>
            {children}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }

  return (
    <aside
      aria-label={label}
      data-collapsed={open ? undefined : ""}
      className="group sticky top-0 hidden h-svh w-64 shrink-0 flex-col overflow-hidden bg-ink-deep text-ice transition-[width] duration-200 ease-out data-collapsed:w-16 md:flex"
    >
      {children}
    </aside>
  );
}

export function SidebarTrigger({ className }: { className?: string }) {
  const { toggleSidebar } = useSidebar();
  return (
    <button
      type="button"
      onClick={toggleSidebar}
      className={cn(
        "inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-line text-fg hover:bg-page-alt focus-visible:outline-2 focus-visible:outline-fg",
        className,
      )}
    >
      <PanelLeft className="size-4" aria-hidden />
      <span className="sr-only">Toggle sidebar</span>
    </button>
  );
}
