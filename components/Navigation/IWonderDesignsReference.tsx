import Image from 'next/image';
import Link from 'next/link';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/util';

const PROJECTS_URL = 'https://iwonderdesigns.com/#projects';
const PROJECTS_LABEL = 'iWonder Designs Projects';

export function IWonderDesignsReference({
    showLabel = false,
}: {
    showLabel?: boolean;
}) {
    const link = (
        <Link
            href={PROJECTS_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={PROJECTS_LABEL}
            className={cn(
                'flex items-center rounded-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                showLabel
                    ? 'gap-2 px-2 py-1'
                    : 'h-8 w-8 shrink-0 justify-center',
            )}
        >
            <Image
                src="/iwonderdesigns-light.png"
                alt=""
                width={32}
                height={32}
                className="h-6 w-6 rounded-[3px] dark:hidden"
            />
            <Image
                src="/iwonderdesigns-dark.png"
                alt=""
                width={32}
                height={32}
                className="hidden h-6 w-6 rounded-[3px] dark:block"
            />
            {showLabel && (
                <span className="text-sm font-medium text-foreground">
                    {PROJECTS_LABEL}
                </span>
            )}
        </Link>
    );

    if (showLabel) return link;

    return (
        <Tooltip>
            <TooltipTrigger asChild>{link}</TooltipTrigger>
            <TooltipContent>{PROJECTS_LABEL}</TooltipContent>
        </Tooltip>
    );
}
