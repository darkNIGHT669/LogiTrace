import { prisma } from "../config/prisma";

export const getLiveShipments = async () => {
  const shipments = await prisma.shipment.findMany({
    orderBy: {
      timestamp: "desc"
    },
    take: 20
  });

  return {
    mode: "polling",
    websocketReady: true,
    shipments
  };
};
