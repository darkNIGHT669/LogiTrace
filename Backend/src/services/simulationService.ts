import { prisma } from "../config/prisma";

const STATUSES = ["Created", "In Transit", "At Hub", "Out for Delivery", "Delivered"];
const CITIES = ["Riyadh", "Dubai", "Jeddah", "Abu Dhabi", "Doha", "Dammam"];

const randomFrom = (items: string[]): string => {
  const index = Math.floor(Math.random() * items.length);
  return items[index];
};

const randomInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const randomTrackingNumber = (): string =>
  `LT-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

const generateShipment = () => {
  const origin = randomFrom(CITIES);
  const destination = randomFrom(CITIES.filter((city) => city !== origin));

  return {
    trackingNumber: randomTrackingNumber(),
    status: randomFrom(STATUSES),
    origin,
    destination,
    latencyMs: randomInt(80, 300),
    documentScans: randomInt(2, 35),
    timestamp: new Date(Date.now() - randomInt(0, 7 * 24 * 60 * 60 * 1000))
  };
};

export const seedSimulationShipments = async (): Promise<void> => {
  const shipmentCount = await prisma.shipment.count();
  if (shipmentCount >= 50) {
    return;
  }

  const recordsToCreate = 50 - shipmentCount;
  const records = Array.from({ length: recordsToCreate }, generateShipment);

  await prisma.shipment.createMany({
    data: records
  });
};
