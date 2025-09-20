import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home, Search } from "lucide-react";
import { GoBackButton } from "@/components/client/GoBackButton";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        {/* 404 Animation */}
        <div className="mb-8">
          <div className="text-8xl font-bold text-blue-500 mb-4">404</div>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto rounded-full"></div>
        </div>

        {/* Error Message */}
        <h1 className="text-3xl font-bold text-white mb-4">Page Not Found</h1>
        <p className="text-gray-400 mb-8">
          Sorry, we couldn't find the page you're looking for. It might have
          been moved, deleted, or you entered the wrong URL.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild className="bg-blue-600 hover:bg-blue-700">
            <Link href="/">
              <Home className="w-4 h-4 mr-2" />
              Go Home
            </Link>
          </Button>
          <GoBackButton />
          <Button variant="outline" asChild>
            <Link href="/help">
              <Search className="w-4 h-4 mr-2" />
              Get Help
            </Link>
          </Button>
        </div>

        {/* Helpful Links */}
        <div className="mt-12 pt-8 border-t border-gray-700">
          <p className="text-gray-500 text-sm mb-4">Popular pages:</p>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <Link href="/editor" className="text-blue-400 hover:text-blue-300">
              Editor
            </Link>
            <Link
              href="/projects"
              className="text-blue-400 hover:text-blue-300"
            >
              Projects
            </Link>
            <Link href="/profile" className="text-blue-400 hover:text-blue-300">
              Profile
            </Link>
            <Link href="/help" className="text-blue-400 hover:text-blue-300">
              Help
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
