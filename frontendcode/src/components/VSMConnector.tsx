import { ArrowRight } from 'lucide-react';

interface VSMConnectorProps {
    waitTime: number;
}

export function VSMConnector({ waitTime }: VSMConnectorProps) {
    return (
        <div className="flex flex-col items-center justify-center px-2 flex-shrink-0 w-[120px]">
            <div className="bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-900/40 dark:to-yellow-900/40 text-amber-800 dark:text-amber-200 px-3 py-1.5 rounded-full text-xs font-bold mb-2 border border-amber-200 dark:border-amber-800 shadow-sm">
                Wait: {waitTime}m
            </div>
            <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-muted-foreground/40 to-transparent relative rounded-full">
                <ArrowRight className="absolute -right-1.5 -top-3 w-6 h-6 text-muted-foreground/50" />
            </div>
        </div>
    );
}

