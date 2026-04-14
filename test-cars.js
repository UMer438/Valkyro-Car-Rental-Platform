const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  const cars = await prisma.car.findMany()
  console.log('Cars count:', cars.length)
}
main().catch(console.error).finally(()=>prisma.$disconnect())
