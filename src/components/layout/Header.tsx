import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold">Patchwave</h1>
          </div>
          <nav className="flex items-center space-x-4">
            <Button variant="ghost">Projects</Button>
            <Button variant="ghost">Collaborate</Button>
            <Button>Sign In</Button>
          </nav>
        </div>
      </div>
    </header>
  );
}
