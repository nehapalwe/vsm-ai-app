import Link from 'next/link';
import { Activity } from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-background flex flex-col">
            <header className="border-b">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center space-x-2 font-bold text-xl text-primary">
                        <Activity className="w-6 h-6" />
                        <span>VSM Tracker</span>
                    </Link>
                    <nav>
                        <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">
                            Dashboard
                        </Link>
                    </nav>
                </div>
            </header>
            <main className="flex-1 container mx-auto px-4 py-8">
                {children}
            </main>
            <footer className="border-t py-6 text-center text-sm text-muted-foreground">
                <p>&copy; {new Date().getFullYear()} Value Stream Mapping App</p>
            </footer>
        </div>
    );
}
