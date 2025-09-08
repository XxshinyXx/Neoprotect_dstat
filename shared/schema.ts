import { z } from "zod";

export const NetworkInterface = z.object({
  name: z.string(),
  ip: z.string(),
  mac: z.string(),
  speed: z.string(),
  isActive: z.boolean(),
});

export const TrafficData = z.object({
  timestamp: z.number(),
  incoming: z.number(), // bytes/second
  outgoing: z.number(), // bytes/second
  incomingPackets: z.number(), // packets/second
  outgoingPackets: z.number(), // packets/second
});

export const ProtocolStats = z.object({
  tcp: z.number(), // percentage
  udp: z.number(), // percentage
  icmp: z.number(), // percentage
});

export const Connection = z.object({
  remoteAddress: z.string(),
  remotePort: z.number(),
  protocol: z.string(),
  localPort: z.number(),
  state: z.string(),
  traffic: z.number(), // bytes/second
  duration: z.number(), // seconds
});

export const SystemStats = z.object({
  cpu: z.number(), // percentage
  memory: z.number(), // percentage
  network: z.number(), // percentage
});

export const NetworkStats = z.object({
  currentRate: z.number(), // bytes/second
  totalTransfer: z.number(), // total bytes
  activeConnections: z.number(),
  packetRate: z.number(), // packets/second
  averagePacketSize: z.number(), // bytes
  interfaces: z.array(NetworkInterface),
  trafficHistory: z.array(TrafficData),
  protocolStats: ProtocolStats,
  topConnections: z.array(Connection),
  systemStats: SystemStats,
  uptime: z.number(), // seconds
  dataPoints: z.number(),
});

export type NetworkInterface = z.infer<typeof NetworkInterface>;
export type TrafficData = z.infer<typeof TrafficData>;
export type ProtocolStats = z.infer<typeof ProtocolStats>;
export type Connection = z.infer<typeof Connection>;
export type SystemStats = z.infer<typeof SystemStats>;
export type NetworkStats = z.infer<typeof NetworkStats>;
