import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <Compass className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-semibold text-foreground">Page Not Found</h1>
      <p className="mt-2 max-w-sm text-base text-muted-foreground">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Button className="mt-6" size="touch" render={<Link href="/" />}>
        Go to Home
      </Button>
    </div>
  );
}
