import { PrismaClient } from "@prisma/client"
import { generateEmbedding } from "../lib/embeddings"

const prisma = new PrismaClient()

const articles = [
    {
        title: "Rental Requirements",
        content: "To rent a luxury car from Valkyro, you must be at least 25 years old and hold a valid driver's license for at least 2 years. A security deposit is required for all bookings. International drivers must provide a valid passport and international driving permit."
    },
    {
        title: "Fuel Policy",
        content: "All vehicles are provided with a full tank of premium fuel. Customers are expected to return the vehicle with a full tank. If the car is returned with less than a full tank, a refueling charge will apply at current market rates plus a service fee."
    },
    {
        title: "Cancellation Policy",
        content: "Free cancellation is available up to 48 hours before the scheduled pickup time. Cancellations made within 48 hours of the booking will incur a 50% cancellation fee. No-shows are charged 100% of the booking amounts."
    },
    {
        title: "Insurance Coverage",
        content: "Comprehensive insurance is included in the daily rental rate. This covers accidents, theft, and third-party liability. However, a deductible applies to all claims. The deductable amount varies by vehicle category (Economy: $500, Luxury: $2000)."
    },
    {
        title: "Mileage Limits",
        content: "Daily rentals include a mileage allowance of 200km per day. Additional mileage is charged at $0.50 per km for economy cars and $2.00 per km for luxury vehicles."
    },
    {
        title: "Payment Methods",
        content: "We accept all major credit cards (Visa, Mastercard, Amex), JazzCash, and EasyPaisa. Cash payments are accepted for the security deposit only at the counter."
    },
    {
        title: "About Valkyro",
        content: "Valkyro is a premier luxury car rental service based in Lahore, Pakistan. We offer a fleet of high-end vehicles including SUVs, sedans, and sports cars. Our mission is to provide an exceptional driving experience with premium customer service, flexible booking options, and well-maintained vehicles for self-drive or chauffeur-driven needs."
    },
    {
        title: "How to Rent a Car",
        content: "Renting a car with Valkyro is simple: 1. Browse our fleet on the 'Cars' page. 2. Select your desired vehicle and click 'Book Now'. 3. Choose your dates and booking type (Self-Drive or With Driver). 4. Complete the checkout process. 5. If it's your first time, you will need to upload your verification documents (CNIC/License) in your profile. Once verified and paid, your booking is confirmed!"
    }
]

async function main() {
    console.log("Seeding knowledge base...")

    for (const article of articles) {
        const existing = await prisma.knowledgeBaseArticle.findFirst({
            where: { title: article.title }
        })

        if (!existing) {
            try {
                console.log(`Embedding article: ${article.title}`)
                const embedding = await generateEmbedding(article.content)

                // Raw SQL to insert with vector
                // We cast the array to string and then to vector type
                const embeddingString = `[${embedding.join(',')}]`

                await prisma.$executeRaw`
                INSERT INTO "KnowledgeBaseArticle" (id, title, content, embedding, "createdAt", "updatedAt")
                VALUES (gen_random_uuid(), ${article.title}, ${article.content}, ${embeddingString}::vector, NOW(), NOW());
            `
            } catch (e) {
                console.error(`Failed to seed ${article.title}:`, e)
            }
        } else {
            console.log(`Skipping existing: ${article.title}`)
        }
    }

    console.log("Seeding complete.")
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
