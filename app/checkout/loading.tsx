import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
    return (
        <div className="max-w-3xl mx-auto space-y-8 pt-24 pb-20 px-4 md:px-8 min-h-screen bg-slate-50 dark:bg-slate-950">
            {/* Header Skeleton */}
            <div className="space-y-2">
                <Skeleton className="h-10 w-48 rounded-lg" />
                <Skeleton className="h-5 w-64 rounded-lg" />
            </div>

            {/* Details Skeleton */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
                <Skeleton className="h-6 w-32 rounded-lg" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-6 w-40" />
                    </div>
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-6 w-32" />
                    </div>
                </div>
            </div>

            {/* Summary Skeleton */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
                <Skeleton className="h-6 w-40 mb-4" />
                <div className="flex gap-4">
                    <Skeleton className="h-24 w-32 rounded-xl" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </div>
                </div>
            </div>
        </div>
    );
}
