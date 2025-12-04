import Link from 'next/link';
import { Activity } from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex flex-col">
            <header className="border-b backdrop-blur-sm bg-card/80 sticky top-0 z-40 shadow-sm">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center space-x-2.5 font-bold text-xl text-primary hover:text-primary/90 transition-colors group">
                        <div className="p-1.5 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                            <Activity className="w-5 h-5" />
                        </div>
                        <span className="bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                            VSM Tracker
                        </span>
                    </Link>
                    <nav>
                        <Link 
                            href="/" 
                            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-4 py-2 rounded-lg hover:bg-muted/50"
                        >
                            Dashboard
                        </Link>
                    </nav>
                </div>
            </header>
            <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                {children}
            </main>
            <footer className="border-t py-8 text-center bg-card/50 backdrop-blur-sm">
                <p className="text-sm text-muted-foreground">
                    &copy; {new Date().getFullYear()} Value Stream Mapping App · Built with care
                </p>
            </footer>
        </div>
    );
}

