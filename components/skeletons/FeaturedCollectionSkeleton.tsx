
import { Skeleton } from "@/components/ui/skeleton";

export const FeaturedCollectionSkeleton = () => {
    return (
        <section className="py-24 bg-slate-950">
            <div className="container px-4 mx-auto">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
                    <div>
                        <Skeleton className="h-10 w-64 mb-4 bg-slate-900" />
                        <Skeleton className="h-4 w-48 bg-slate-900" />
                    </div>
                    <div className="flex gap-2">
                        {[1, 2, 3, 4].map((i) => (
                            <Skeleton key={i} className="h-10 w-24 rounded-full bg-slate-900" />
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden h-[450px]">
                            <Skeleton className="h-64 w-full bg-slate-800" />
                            <div className="p-6">
                                <Skeleton className="h-6 w-3/4 mb-2 bg-slate-800" />
                                <Skeleton className="h-4 w-1/2 mb-6 bg-slate-800" />
                                <div className="flex gap-4 mb-6">
                                    <Skeleton className="h-4 w-12 bg-slate-800" />
                                    <Skeleton className="h-4 w-12 bg-slate-800" />
                                    <Skeleton className="h-4 w-12 bg-slate-800" />
                                </div>
                                <Skeleton className="h-12 w-full rounded-xl bg-slate-800" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
