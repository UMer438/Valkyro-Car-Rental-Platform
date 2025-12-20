import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
    const cars = await prisma.car.findMany({
        select: {
            id: true,
            make: true,
            model: true,
            plateNumber: true,
            imageUrl: true
        }
    })

    console.log("Total Cars:", cars.length)
    cars.forEach(c => {
        console.log(`- ${c.make} ${c.model} (${c.plateNumber})`)
        console.log(`  URL: ${c.imageUrl}`)
    })
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect())
