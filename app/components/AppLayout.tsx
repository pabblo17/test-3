interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-10 border-b bg-background">
        <div className="container mx-auto px-4 h-16 flex items-center">
          <span className="text-xl font-bold tracking-tight">Fifty Flowers</span>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="border-t bg-muted/40">
        <div className="container mx-auto px-4 h-14 flex items-center justify-center">
          <span className="text-sm text-muted-foreground">Realizado por Pablo Chandi</span>
        </div>
      </footer>
    </div>
  );
}
