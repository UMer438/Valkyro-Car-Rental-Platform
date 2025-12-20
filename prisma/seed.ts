
import { PrismaClient, UserRole, CarCategory, CarStatus, BookingType, BookingStatus, VerificationStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    const hashedPassword = await bcrypt.hash('admin123', 10)

    // 1. Create Admin User
    const admin = await prisma.user.upsert({
        where: { email: 'admin@valkyro.com' },
        update: {},
        create: {
            email: 'admin@valkyro.com',
            name: 'Super Admin',
            password: hashedPassword,
            role: UserRole.ADMIN,
            verificationStatus: 'VERIFIED',
        },
    })
    console.log({ admin })

    // 2. Create Customers
    const customer1 = await prisma.user.upsert({
        where: { email: 'customer1@example.com' },
        update: {},
        create: {
            email: 'customer1@example.com',
            name: 'Bilal Ahmed',
            password: hashedPassword,
            role: UserRole.CUSTOMER,
            phone: '0300-1234567',
            verificationStatus: VerificationStatus.VERIFIED,
            cnicFront: 'https://placehold.co/600x400/png?text=CNIC+Front',
            cnicBack: 'https://placehold.co/600x400/png?text=CNIC+Back',
            licenseFront: 'https://placehold.co/600x400/png?text=License+Front',
        },
    })

    const customer2 = await prisma.user.upsert({
        where: { email: 'customer2@example.com' },
        update: {},
        create: {
            email: 'customer2@example.com',
            name: 'Sarah Khan',
            password: hashedPassword,
            role: UserRole.CUSTOMER,
            phone: '0321-9876543',
            verificationStatus: VerificationStatus.PENDING,
            // Intentionally missing some docs or just has them unverified
            cnicFront: 'https://placehold.co/600x400/png?text=CNIC+Front',
        },
    })

    // 3. Create Cars (Expanded Fleet)
    const carsData = [
        {
            make: 'Honda', model: 'Civic RS', year: 2024, transmission: 'Automatic',
            category: CarCategory.SEDAN, plateNumber: 'LEC-24-101', status: CarStatus.AVAILABLE,
            imageUrl: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80',
            rateSelfDrive: 12000, rateWithDriver: 15000
        },
        {
            make: 'Kia', model: 'Sportage AWD', year: 2023, transmission: 'Automatic',
            category: CarCategory.SUV, plateNumber: 'LEK-23-202', status: CarStatus.AVAILABLE,
            imageUrl: 'https://images.unsplash.com/photo-1623190866504-20a233b37803?auto=format&fit=crop&q=80',
            rateSelfDrive: 15000, rateWithDriver: 18000
        },
        {
            make: 'Toyota', model: 'Fortuner Legender', year: 2024, transmission: 'Automatic',
            category: CarCategory.SUV, plateNumber: 'LEG-24-303', status: CarStatus.AVAILABLE,
            imageUrl: 'https://images.unsplash.com/photo-1594502184342-d68409527ecf?auto=format&fit=crop&q=80',
            rateSelfDrive: 25000, rateWithDriver: 30000
        },
        {
            make: 'Audi', model: 'e-tron GT', year: 2024, transmission: 'Automatic',
            category: CarCategory.LUXURY, plateNumber: 'LEA-24-404', status: CarStatus.AVAILABLE,
            imageUrl: 'https://images.unsplash.com/photo-1629897048514-3dd728c94655?auto=format&fit=crop&q=80',
            rateSelfDrive: 50000, rateWithDriver: 60000
        },
        {
            make: 'Mercedes', model: 'C-Class', year: 2023, transmission: 'Automatic',
            category: CarCategory.LUXURY, plateNumber: 'LEM-23-505', status: CarStatus.AVAILABLE,
            imageUrl: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&q=80',
            rateSelfDrive: 35000, rateWithDriver: 40000
        },
        {
            make: 'Hyundai', model: 'Sonata', year: 2023, transmission: 'Automatic',
            category: CarCategory.SEDAN, plateNumber: 'LEH-23-606', status: CarStatus.AVAILABLE,
            imageUrl: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80',
            rateSelfDrive: 14000, rateWithDriver: 17000
        },
        {
            make: 'MG', model: 'HS', year: 2024, transmission: 'Automatic',
            category: CarCategory.SUV, plateNumber: 'LMG-24-707', status: CarStatus.AVAILABLE,
            imageUrl: 'https://images.unsplash.com/photo-1632245889029-e406faaa34cd?auto=format&fit=crop&q=80',
            rateSelfDrive: 13000, rateWithDriver: 16000
        },
        {
            make: 'Toyota', model: 'Yaris', year: 2023, transmission: 'Automatic',
            category: CarCategory.SEDAN, plateNumber: 'LEY-23-808', status: CarStatus.BOOKED,
            imageUrl: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&q=80',
            rateSelfDrive: 8000, rateWithDriver: 11000
        },
        {
            make: 'Land Rover', model: 'Defender', year: 2024, transmission: 'Automatic',
            category: CarCategory.LUXURY, plateNumber: 'LLR-24-909', status: CarStatus.MAINTENANCE,
            imageUrl: 'https://images.unsplash.com/photo-1616422285623-13ff0162193c?auto=format&fit=crop&q=80',
            rateSelfDrive: 45000, rateWithDriver: 55000
        }
    ]

    const createdCars = []
    for (const data of carsData) {
        const car = await prisma.car.upsert({
            where: { plateNumber: data.plateNumber },
            update: {},
            create: data
        })
        createdCars.push(car)
    }

    const [car1, car2] = createdCars; // Keep ref for bookings below

    // 4. Create Bookings
    // Booking 1: Self Drive, Verified User (Should show Verified on docs)
    await prisma.booking.create({
        data: {
            userId: customer1.id,
            carId: car1.id,
            startDate: new Date(Date.now() + 86400000), // tomorrow
            endDate: new Date(Date.now() + 86400000 * 3), // 3 days
            totalDays: 3,
            type: BookingType.SELF_DRIVE,
            baseRate: 12000,
            totalAmount: 36000,
            status: BookingStatus.PENDING,
        }
    })

    // Booking 2: Self Drive, Pending User (Docs needed)
    await prisma.booking.create({
        data: {
            userId: customer2.id,
            carId: car2.id,
            startDate: new Date(Date.now() + 86400000 * 5),
            endDate: new Date(Date.now() + 86400000 * 7),
            totalDays: 2,
            type: BookingType.SELF_DRIVE,
            baseRate: 15000,
            totalAmount: 30000,
            status: BookingStatus.PENDING,
        }
    })

    // Booking 3: With Driver (No docs needed)
    await prisma.booking.create({
        data: {
            userId: customer1.id,
            carId: car2.id,
            startDate: new Date(Date.now() + 86400000 * 10),
            endDate: new Date(Date.now() + 86400000 * 11),
            totalDays: 1,
            type: BookingType.WITH_DRIVER,
            baseRate: 18000,
            totalAmount: 18000,
            status: BookingStatus.CONFIRMED,
            driverFee: 3000,
        }
    })

    console.log("Seeding complete!")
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
