"use client";

import { HowItWorks } from "./HowItWorks";
import { Testimonials } from "./Testimonials";

export const ProcessAndReviews = () => {
    return (
        <section className="py-24 bg-slate-950 border-t border-slate-900">
            <div className="container px-4 mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-start">

                    {/* Left Column: How It Works */}
                    <div className="w-full">
                        <HowItWorks />
                    </div>

                    {/* Right Column: Testimonials */}
                    <div className="w-full lg:sticky lg:top-24">
                        <Testimonials />
                    </div>

                </div>
            </div>
        </section>
    );
};
