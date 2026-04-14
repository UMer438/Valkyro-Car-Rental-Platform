
import { PrismaClient, UserRole, CarCategory, CarStatus, VerificationStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    const hashedPassword = await bcrypt.hash('admin123', 10)

    // 1. Create Admin User (Keep only Admin)
    const admin = await prisma.user.upsert({
        where: { email: 'admin@valkyro.com' },
        update: {},
        create: {
            email: 'admin@valkyro.com',
            name: 'Super Admin',
            password: hashedPassword,
            role: UserRole.ADMIN,
            verificationStatus: VerificationStatus.VERIFIED,
        },
    })
    console.log("Admin user created:", admin.email)

    // 2. Create Pakistani Fleet (Updated Models and Plates)
    const carsData = [
        {
            make: 'Honda', model: 'Civic RS', year: 2024, transmission: 'Automatic',
            category: CarCategory.SEDAN, plateNumber: 'LEC-24-101', status: CarStatus.AVAILABLE,
            imageUrl: 'https://placehold.co/600x400?text=Honda+Civic+RS',
            rateSelfDrive: 12000, rateWithDriver: 15000
        },
        {
            make: 'Toyota', model: 'Corolla Altis Grande', year: 2024, transmission: 'Automatic',
            category: CarCategory.SEDAN, plateNumber: 'LEK-24-505', status: CarStatus.AVAILABLE,
            imageUrl: 'https://placehold.co/600x400?text=Toyota+Corolla+Altis+Grande',
            rateSelfDrive: 10000, rateWithDriver: 13000
        },
        {
            make: 'Suzuki', model: 'Alto VXL', year: 2023, transmission: 'Automatic',
            category: CarCategory.ECONOMY, plateNumber: 'LED-23-999', status: CarStatus.AVAILABLE,
            imageUrl: 'https://placehold.co/600x400?text=Suzuki+Alto+VXL',
            rateSelfDrive: 5000, rateWithDriver: 7500
        },
        {
            make: 'Kia', model: 'Sportage AWD', year: 2023, transmission: 'Automatic',
            category: CarCategory.SUV, plateNumber: 'ICT-23-202', status: CarStatus.AVAILABLE,
            imageUrl: 'https://placehold.co/600x400?text=Kia+Sportage+AWD',
            rateSelfDrive: 14000, rateWithDriver: 17000
        },
        {
            make: 'Toyota', model: 'Fortuner Legender', year: 2024, transmission: 'Automatic',
            category: CarCategory.SUV, plateNumber: 'LEG-24-303', status: CarStatus.AVAILABLE,
            imageUrl: 'https://placehold.co/600x400?text=Toyota+Fortuner+Legender',
            rateSelfDrive: 25000, rateWithDriver: 30000
        },
        {
            make: 'Hyundai', model: 'Tucson', year: 2022, transmission: 'Automatic',
            category: CarCategory.SUV, plateNumber: 'BLE-22-444', status: CarStatus.AVAILABLE,
            imageUrl: 'https://placehold.co/600x400?text=Hyundai+Tucson',
            rateSelfDrive: 13000, rateWithDriver: 16000
        },
        {
            make: 'MG', model: 'HS', year: 2024, transmission: 'Automatic',
            category: CarCategory.SUV, plateNumber: 'LMG-24-707', status: CarStatus.AVAILABLE,
            imageUrl: 'https://placehold.co/600x400?text=MG+HS',
            rateSelfDrive: 13000, rateWithDriver: 16000
        },
        {
            make: 'Toyota', model: 'Yaris', year: 2023, transmission: 'Automatic',
            category: CarCategory.SEDAN, plateNumber: 'LEY-23-808', status: CarStatus.AVAILABLE,
            imageUrl: 'https://placehold.co/600x400?text=Toyota+Yaris',
            rateSelfDrive: 7000, rateWithDriver: 9500
        }
    ]

    for (const data of carsData) {
        await prisma.car.upsert({
            where: { plateNumber: data.plateNumber },
            update: {},
            create: data
        })
    }

    console.log("Seeding complete! New fleet added with placeholder images.")
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
