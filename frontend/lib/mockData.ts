// Mock data for LogiTrace Dashboard

export interface APIResponseData {
  timestamp: string;
  latency: number;
  operation: string;
  throughput: number;
}

export interface ShipmentUpdate {
  id: string;
  shipmentId: string;
  status: 'in-transit' | 'delayed' | 'delivered';
  origin: string;
  destination: string;
  message: string;
  timestamp: string;
}

export interface PerformanceMetric {
  name: string;
  standard: number;
  optimized: number;
  unit: string;
}

// MongoDB operations for realistic data
const mongoOperations = ['$match', '$lookup', '$group', '$project', '$sort', '$limit', '$unwind'];

// Generate API response data with MongoDB operations
export const generateAPIResponseData = (): APIResponseData[] => {
  const now = new Date();
  const data: APIResponseData[] = [];

  for (let i = 30; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 60 * 1000); // 30 data points over 30 minutes
    const baseLatency = 75 + Math.sin(i / 10) * 40 + Math.random() * 20;
    const operation = mongoOperations[Math.floor(Math.random() * mongoOperations.length)];
    const throughput = 5000 + Math.random() * 3000;

    data.push({
      timestamp: timestamp.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
      latency: Math.round(baseLatency),
      operation,
      throughput: Math.round(throughput),
    });
  }

  return data;
};

// Shipment feed data
export const shipmentUpdates: ShipmentUpdate[] = [
  {
    id: '1',
    shipmentId: 'SHP-2024-001847',
    status: 'delivered',
    origin: 'Shanghai Port',
    destination: 'Los Angeles, CA',
    message: 'Package delivered to recipient',
    timestamp: '2 minutes ago',
  },
  {
    id: '2',
    shipmentId: 'SHP-2024-001846',
    status: 'in-transit',
    origin: 'Singapore Hub',
    destination: 'Rotterdam, EU',
    message: 'In transit via Air Cargo - Flight SQ458',
    timestamp: '15 minutes ago',
  },
  {
    id: '3',
    shipmentId: 'SHP-2024-001845',
    status: 'delayed',
    origin: 'Dubai Customs',
    destination: 'London, UK',
    message: 'Customs clearance pending - reviewing documents',
    timestamp: '1 hour ago',
  },
  {
    id: '4',
    shipmentId: 'SHP-2024-001844',
    status: 'in-transit',
    origin: 'Hong Kong Port',
    destination: 'Sydney, AU',
    message: 'Vessel departure confirmed - ETA 12 days',
    timestamp: '3 hours ago',
  },
  {
    id: '5',
    shipmentId: 'SHP-2024-001843',
    status: 'delivered',
    origin: 'Toronto Hub',
    destination: 'Mexico City, MX',
    message: 'Successfully handed over to carrier',
    timestamp: '5 hours ago',
  },
  {
    id: '6',
    shipmentId: 'SHP-2024-001842',
    status: 'in-transit',
    origin: 'Amsterdam Port',
    destination: 'Istanbul, TU',
    message: 'Port of origin processing complete',
    timestamp: '8 hours ago',
  },
  {
    id: '7',
    shipmentId: 'SHP-2024-001841',
    status: 'delivered',
    origin: 'Jakarta Hub',
    destination: 'Bangkok, TH',
    message: 'Delivery confirmed at destination',
    timestamp: '12 hours ago',
  },
];

// Performance Lab metrics
export const performanceMetrics: PerformanceMetric[] = [
  {
    name: 'Query Latency',
    standard: 245,
    optimized: 142,
    unit: 'ms',
  },
  {
    name: 'Document Scans',
    standard: 125000,
    optimized: 8500,
    unit: 'docs',
  },
  {
    name: 'Throughput',
    standard: 3400,
    optimized: 8920,
    unit: 'ops/sec',
  },
  {
    name: 'Memory Usage',
    standard: 512,
    optimized: 128,
    unit: 'MB',
  },
];

// KPI Stats
export const stats = {
  activeShipments: {
    value: 2847,
    label: 'Active Shipments',
    trend: '+12%',
    trendUp: true,
  },
  systemLatency: {
    value: 142,
    label: 'System Latency',
    unit: 'ms',
    trend: '-24%',
    trendUp: false,
  },
  optimizationGain: {
    value: 42,
    label: 'Optimization Gain',
    unit: '%',
    trend: '+8%',
    trendUp: true,
  },
};
