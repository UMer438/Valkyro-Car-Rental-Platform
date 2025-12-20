"use client";

import { HowItWorks } from "./HowItWorks";
import { CompressedValues } from "./CompressedValues";

export const ProcessAndValues = () => {
    return (
        <section className="py-24 bg-slate-950 border-t border-slate-900">
            <div className="container px-4 mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-stretch">

                    {/* Left Column: How It Works */}
                    <div className="w-full flex flex-col justify-center">
                        <HowItWorks />
                    </div>

                    {/* Right Column: Compressed Values */}
                    <div className="w-full h-full min-h-[500px]">
                        <CompressedValues />
                    </div>

                </div>
            </div>
        </section>
    );
};
