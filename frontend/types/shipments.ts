import { z } from "zod";

export const shipmentSchema = z.object({
  id: z.string(),
  trackingNumber: z.string(),
  status: z.string(),
  origin: z.string(),
  destination: z.string(),
  latencyMs: z.number(),
  documentScans: z.number(),
  timestamp: z.coerce.date()
});

export const liveShipmentsResponseSchema = z.object({
  mode: z.literal("polling"),
  websocketReady: z.boolean(),
  shipments: z.array(shipmentSchema)
});

export type Shipment = z.infer<typeof shipmentSchema>;
export type LiveShipmentsResponse = z.infer<typeof liveShipmentsResponseSchema>;
