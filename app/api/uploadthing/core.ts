import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@/auth";

const f = createUploadthing();

// FileRouter for your app, can contain multiple FileRoutes
export const ourFileRouter = {
    // Define as many FileRoutes as you like, each with a unique routeSlug
    imageUploader: f({ image: { maxFileSize: "4MB" } })
        // Set permissions and file types for this FileRoute
        .middleware(async ({ req: _req }) => {
            // This code runs on your server before upload
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const user = await auth(_req as any); // Use _req as the request object
            // If you throw, the user will receive the error message on the client.
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            if (!(user as any)?.user) throw new UploadThingError("Unauthorized");

            // whatever is returned here is accessible in onUploadComplete as `metadata`
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            return { userId: (user as any).user.id };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            // This code RUNS ON YOUR SERVER after upload
            console.log("Upload complete for userId:", metadata.userId);
            console.log("file url", file.url);
        }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
