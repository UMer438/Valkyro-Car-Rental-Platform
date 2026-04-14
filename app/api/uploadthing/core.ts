import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@/auth";

const f = createUploadthing();
const isDev = process.env.NODE_ENV !== "production";

const UNSUPPORTED_IMAGE_MIMES = new Set([
    "image/heic",
    "image/heic-sequence",
    "image/heif",
    "image/heif-sequence",
]);

const hasUnsupportedImageType = (files: ReadonlyArray<{ name: string; type: string }>) => {
    return files.some((file) => {
        if (UNSUPPORTED_IMAGE_MIMES.has(file.type)) return true;
        const name = String(file.name || "").toLowerCase();
        return name.endsWith(".heic") || name.endsWith(".heif") || name.endsWith(".heics") || name.endsWith(".heifs");
    });
};

// FileRouter for your app, can contain multiple FileRoutes
export const ourFileRouter = {
    // Define as many FileRoutes as you like, each with a unique routeSlug
    imageUploader: f({ image: { maxFileSize: "32MB" } })
        // Set permissions and file types for this FileRoute
        .middleware(async ({ files }) => {
            // This code runs on your server before upload
            const session = await auth();
            
            // If you throw, the user will receive the error message on the client.
            if (!session?.user) throw new UploadThingError("Unauthorized");
            if (hasUnsupportedImageType(files)) {
                throw new UploadThingError("Unsupported image type (HEIC/HEIF). Please upload JPG/PNG/WebP instead.");
            }

            // whatever is returned here is accessible in onUploadComplete as `metadata`
            return { userId: session.user.id };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            // This code RUNS ON YOUR SERVER after upload
            if (isDev) {
                console.log("Upload complete for userId:", metadata.userId);
                console.log("file url", file.url);
            }
        }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
