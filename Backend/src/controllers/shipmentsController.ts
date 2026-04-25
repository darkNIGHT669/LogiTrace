import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { getLiveShipments } from "../services/shipmentService";

const shipmentSchema = z
  .object({
    id: z.string(),
    trackingNumber: z.string(),
    status: z.string(),
    origin: z.string(),
    destination: z.string(),
    latencyMs: z.number(),
    documentScans: z.number(),
    timestamp: z.coerce.date()
  })
  .strict();

const liveShipmentsResponseSchema = z
  .object({
    mode: z.literal("polling"),
    websocketReady: z.boolean(),
    shipments: z.array(shipmentSchema)
  })
  .strict();

const batchRequestSchema = z
  .object({
    ids: z.array(z.string().min(1)).min(1).max(100)
  })
  .strict();

const batchResponseSchema = z
  .object({
    batchSize: z.number().int(),
    returned: z.number().int(),
    shipments: z.array(shipmentSchema)
  })
  .strict();

export const getLiveShipmentsHandler = async (
  _req: Request,
  res: Response
): Promise<void> => {
  const payload = await getLiveShipments();
  res.status(200).json(liveShipmentsResponseSchema.parse(payload));
};

/**
 * Request batching: single round-trip for up to N shipment ids (avoids N+1 client patterns).
 */
export const postShipmentsBatchHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const body = batchRequestSchema.parse(req.body);
    const shipments = await prisma.shipment.findMany({
      where: { id: { in: body.ids } }
    });

    const payload = {
      batchSize: body.ids.length,
      returned: shipments.length,
      shipments
    };

    res.status(200).json(batchResponseSchema.parse(payload));
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "invalid_body", details: error.flatten() });
      return;
    }
    throw error;
  }
};
