interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-10 border-b">
        <span>Fifty Flowers</span>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="border-t">
        <span>Realizado por Pablo Chandi</span>
      </footer>
    </div>
  );
}
