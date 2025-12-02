import { ArrowRight } from 'lucide-react';

interface VSMConnectorProps {
    waitTime: number;
}

export function VSMConnector({ waitTime }: VSMConnectorProps) {
    return (
        <div className="flex flex-col items-center justify-center px-2 flex-shrink-0 w-[120px]">
            <div className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 px-3 py-1 rounded-full text-xs font-bold mb-2 border border-yellow-200 dark:border-yellow-800">
                Wait: {waitTime}m
            </div>
            <div className="h-[2px] w-full bg-muted-foreground/30 relative">
                <ArrowRight className="absolute -right-1 -top-2.5 w-5 h-5 text-muted-foreground/30" />
            </div>
        </div>
    );
}
