"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    const user1 = await prisma.user.upsert({
        where: { email: 'user1@example.com' },
        update: {},
        create: {
            username: 'user1',
            email: 'user1@example.com',
            password: 'hashedpassword123',
        },
    });
    const user2 = await prisma.user.upsert({
        where: { email: 'user2@example.com' },
        update: {},
        create: {
            username: 'user2',
            email: 'user2@example.com',
            password: 'hashedpassword123',
        },
    });
    const car1 = await prisma.car.upsert({
        where: { id: 'car1' },
        update: {},
        create: {
            id: 'car1',
            make: 'Toyota',
            model: 'Camry',
            year: 2022,
            description: 'Excellent condition Toyota Camry',
            imageUrl: 'https://example.com/camry.jpg',
        },
    });
    const car2 = await prisma.car.upsert({
        where: { id: 'car2' },
        update: {},
        create: {
            id: 'car2',
            make: 'Honda',
            model: 'Civic',
            year: 2021,
            description: 'Well-maintained Honda Civic',
            imageUrl: 'https://example.com/civic.jpg',
        },
    });
    const auction1 = await prisma.auction.upsert({
        where: { id: 'auction1' },
        update: {
            status: 'ACTIVE',
            endTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
        create: {
            id: 'auction1',
            carId: car1.id,
            startTime: new Date(),
            endTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
            startingBid: 15000,
            status: 'ACTIVE',
        },
    });
    const auction2 = await prisma.auction.upsert({
        where: { id: 'auction2' },
        update: {
            status: 'ACTIVE',
            endTime: new Date(Date.now() + 48 * 60 * 60 * 1000),
        },
        create: {
            id: 'auction2',
            carId: car2.id,
            startTime: new Date(),
            endTime: new Date(Date.now() + 48 * 60 * 60 * 1000),
            startingBid: 12000,
            status: 'ACTIVE',
        },
    });
    const auction3 = await prisma.auction.upsert({
        where: { id: 'auction3' },
        update: {},
        create: {
            id: 'auction3',
            carId: car1.id,
            startTime: new Date(),
            endTime: new Date(Date.now() + 72 * 60 * 60 * 1000),
            startingBid: 20000,
            status: 'ACTIVE',
        },
    });
    await prisma.bid.upsert({
        where: { id: 'bid1' },
        update: {},
        create: {
            id: 'bid1',
            userId: user1.id,
            auctionId: auction1.id,
            amount: 16000,
        },
    });
    await prisma.bid.upsert({
        where: { id: 'bid2' },
        update: {},
        create: {
            id: 'bid2',
            userId: user2.id,
            auctionId: auction1.id,
            amount: 16500,
        },
    });
    console.log('Test data created successfully!');
    console.log('Users:', { user1: user1.username, user2: user2.username });
    console.log('Cars:', { car1: `${car1.make} ${car1.model}`, car2: `${car2.make} ${car2.model}` });
    console.log('Auctions:', { auction1: auction1.id, auction2: auction2.id });
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map