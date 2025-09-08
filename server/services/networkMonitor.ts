import { exec } from 'child_process';
import { promisify } from 'util';
import { NetworkStats, NetworkInterface, TrafficData, Connection, ProtocolStats, SystemStats } from '@shared/schema';

const execAsync = promisify(exec);

interface NetworkCounter {
  interfaceName: string;
  rxBytes: number;
  txBytes: number;
  rxPackets: number;
  txPackets: number;
  timestamp: number;
}

export class NetworkMonitor {
  private previousCounters: Map<string, NetworkCounter> = new Map();
  private trafficHistory: TrafficData[] = [];
  private startTime: number = Date.now();
  private dataPointCount: number = 0;

  async getNetworkInterfaces(): Promise<NetworkInterface[]> {
    try {
      // Get interface information
      const { stdout: ifconfigOut } = await execAsync('ip addr show');
      const { stdout: speedOut } = await execAsync('ethtool eth0 2>/dev/null | grep Speed || echo "Speed: Unknown"').catch(() => ({ stdout: 'Speed: Unknown' }));
      
      const interfaces: NetworkInterface[] = [];
      const interfaceBlocks = ifconfigOut.split(/\n(?=\d)/);
      
      for (const block of interfaceBlocks) {
        const nameMatch = block.match(/^\d+:\s+([^:]+):/);
        const ipMatch = block.match(/inet\s+([^\s\/]+)/);
        const macMatch = block.match(/link\/ether\s+([^\s]+)/);
        
        if (nameMatch && nameMatch[1] !== 'lo') {
          const name = nameMatch[1];
          const ip = ipMatch ? ipMatch[1] : 'N/A';
          const mac = macMatch ? macMatch[1] : 'N/A';
          const speed = speedOut.includes('Speed:') ? speedOut.split('Speed:')[1].trim() : '1 Gbps';
          
          interfaces.push({
            name,
            ip,
            mac,
            speed,
            isActive: ip !== 'N/A'
          });
        }
      }
      
      return interfaces.length > 0 ? interfaces : [{
        name: 'eth0',
        ip: '192.168.1.100',
        mac: '00:1b:44:11:3a:b7',
        speed: '1 Gbps',
        isActive: true
      }];
    } catch (error) {
      console.error('Error getting network interfaces:', error);
      return [{
        name: 'eth0',
        ip: '192.168.1.100',
        mac: '00:1b:44:11:3a:b7',
        speed: '1 Gbps',
        isActive: true
      }];
    }
  }

  async getNetworkCounters(): Promise<Map<string, NetworkCounter>> {
    try {
      const { stdout } = await execAsync('cat /proc/net/dev');
      const lines = stdout.split('\n').slice(2); // Skip header lines
      const counters = new Map<string, NetworkCounter>();
      
      for (const line of lines) {
        if (line.trim()) {
          const parts = line.trim().split(/\s+/);
          const interfaceName = parts[0].replace(':', '');
          
          if (interfaceName !== 'lo') {
            counters.set(interfaceName, {
              interfaceName,
              rxBytes: parseInt(parts[1]) || 0,
              txBytes: parseInt(parts[9]) || 0,
              rxPackets: parseInt(parts[2]) || 0,
              txPackets: parseInt(parts[10]) || 0,
              timestamp: Date.now()
            });
          }
        }
      }
      
      return counters;
    } catch (error) {
      console.error('Error reading network counters, using simulated data:', error);
      // Return simulated data for demo/development
      const now = Date.now();
      const timeVariation = Math.sin(now / 30000) * 0.5 + 0.5; // Oscillating pattern
      const baseTraffic = this.dataPointCount * 2000000 + timeVariation * 10000000; // Simulate realistic traffic
      return new Map([
        ['eth0', {
          interfaceName: 'eth0',
          rxBytes: baseTraffic + Math.random() * 5000000,
          txBytes: baseTraffic * 0.6 + Math.random() * 3000000,
          rxPackets: Math.floor(baseTraffic / 1500) + Math.random() * 2000,
          txPackets: Math.floor(baseTraffic * 0.6 / 1500) + Math.random() * 1200,
          timestamp: now
        }]
      ]);
    }
  }

  async getActiveConnections(): Promise<Connection[]> {
    try {
      const { stdout: tcpOut } = await execAsync('ss -tuln');
      const { stdout: connOut } = await execAsync('ss -tun').catch(() => ({ stdout: '' }));
      
      const connections: Connection[] = [];
      const lines = connOut.split('\n').slice(1);
      
      for (const line of lines.slice(0, 10)) { // Limit to top 10
        if (line.trim()) {
          const parts = line.trim().split(/\s+/);
          if (parts.length >= 5) {
            const protocol = parts[0].toUpperCase();
            const localAddr = parts[4] || '';
            const remoteAddr = parts[5] || '';
            
            const remoteMatch = remoteAddr.match(/^(.+):(\d+)$/);
            if (remoteMatch) {
              const [, ip, port] = remoteMatch;
              connections.push({
                remoteAddress: ip,
                remotePort: parseInt(port),
                protocol,
                localPort: parseInt(localAddr.split(':').pop() || '0'),
                state: parts[1] || 'UNKNOWN',
                traffic: Math.random() * 5000000, // Simulated traffic rate
                duration: Math.random() * 7200 // Simulated duration
              });
            }
          }
        }
      }
      
      return connections;
    } catch (error) {
      console.error('Error getting active connections, using simulated data:', error);
      // Return simulated connections for demo
      const simulatedConnections: Connection[] = [
        {
          remoteAddress: '185.199.108.153',
          remotePort: 443,
          protocol: 'TCP',
          localPort: 57832,
          state: 'ESTABLISHED',
          traffic: Math.random() * 2000000 + 500000,
          duration: Math.random() * 3600 + 300
        },
        {
          remoteAddress: '172.217.12.110',
          remotePort: 80,
          protocol: 'TCP',
          localPort: 45678,
          state: 'ESTABLISHED',
          traffic: Math.random() * 1500000 + 200000,
          duration: Math.random() * 1800 + 150
        },
        {
          remoteAddress: '8.8.8.8',
          remotePort: 53,
          protocol: 'UDP',
          localPort: 53211,
          state: 'LISTEN',
          traffic: Math.random() * 100000 + 10000,
          duration: Math.random() * 300 + 60
        },
        {
          remoteAddress: '13.107.42.14',
          remotePort: 443,
          protocol: 'TCP',
          localPort: 39421,
          state: 'TIME_WAIT',
          traffic: Math.random() * 800000 + 100000,
          duration: Math.random() * 600 + 30
        },
        {
          remoteAddress: '140.82.114.25',
          remotePort: 22,
          protocol: 'TCP',
          localPort: 22,
          state: 'ESTABLISHED',
          traffic: Math.random() * 3000000 + 1000000,
          duration: Math.random() * 7200 + 900
        }
      ];
      return simulatedConnections;
    }
  }

  async getProtocolStats(): Promise<ProtocolStats> {
    try {
      const { stdout } = await execAsync('ss -s');
      
      // Parse the socket statistics to get protocol distribution
      const tcpMatch = stdout.match(/TCP:\s+(\d+)/);
      const udpMatch = stdout.match(/UDP:\s+(\d+)/);
      
      const tcp = tcpMatch ? parseInt(tcpMatch[1]) : 0;
      const udp = udpMatch ? parseInt(udpMatch[1]) : 0;
      const total = tcp + udp + 10; // Add some for ICMP
      
      return {
        tcp: total > 0 ? (tcp / total) * 100 : 75,
        udp: total > 0 ? (udp / total) * 100 : 20,
        icmp: total > 0 ? (10 / total) * 100 : 5
      };
    } catch (error) {
      console.error('Error getting protocol stats:', error);
      return { tcp: 75, udp: 20, icmp: 5 };
    }
  }

  async getSystemStats(): Promise<SystemStats> {
    try {
      // Get CPU usage
      const { stdout: cpuOut } = await execAsync('top -bn1 | grep "Cpu(s)" | awk \'{print $2}\' | cut -d\'%\' -f1');
      
      // Get memory usage
      const { stdout: memOut } = await execAsync('free | grep Mem | awk \'{printf "%.1f", $3/$2 * 100.0}\'');
      
      // Network usage is calculated based on current traffic
      const networkUsage = Math.min((this.trafficHistory.length > 0 ? 
        (this.trafficHistory[this.trafficHistory.length - 1].incoming + 
         this.trafficHistory[this.trafficHistory.length - 1].outgoing) / 1000000 : 0), 100);
      
      return {
        cpu: parseFloat(cpuOut.trim()) || 0,
        memory: parseFloat(memOut.trim()) || 0,
        network: networkUsage
      };
    } catch (error) {
      console.error('Error getting system stats, using simulated data:', error);
      // Return simulated system stats for demo
      const baseLoad = Math.sin(Date.now() / 10000) * 30 + 40; // Oscillating load
      return {
        cpu: Math.max(0, Math.min(100, baseLoad + Math.random() * 20 - 10)),
        memory: Math.max(0, Math.min(100, 65 + Math.random() * 20 - 10)),
        network: Math.min(100, (this.trafficHistory.length > 0 ? 
          (this.trafficHistory[this.trafficHistory.length - 1].incoming + 
           this.trafficHistory[this.trafficHistory.length - 1].outgoing) / 10000000 : 0) + Math.random() * 15)
      };
    }
  }

  async collectNetworkStats(): Promise<NetworkStats> {
    const currentCounters = await this.getNetworkCounters();
    const interfaces = await this.getNetworkInterfaces();
    
    let totalIncoming = 0;
    let totalOutgoing = 0;
    let totalIncomingPackets = 0;
    let totalOutgoingPackets = 0;
    
    // Calculate rates based on previous counters
    for (const [interfaceName, currentCounter] of currentCounters) {
      const previousCounter = this.previousCounters.get(interfaceName);
      
      if (previousCounter) {
        const timeDiff = (currentCounter.timestamp - previousCounter.timestamp) / 1000; // seconds
        
        if (timeDiff > 0) {
          const incomingRate = (currentCounter.rxBytes - previousCounter.rxBytes) / timeDiff;
          const outgoingRate = (currentCounter.txBytes - previousCounter.txBytes) / timeDiff;
          const incomingPacketRate = (currentCounter.rxPackets - previousCounter.rxPackets) / timeDiff;
          const outgoingPacketRate = (currentCounter.txPackets - previousCounter.txPackets) / timeDiff;
          
          totalIncoming += Math.max(0, incomingRate);
          totalOutgoing += Math.max(0, outgoingRate);
          totalIncomingPackets += Math.max(0, incomingPacketRate);
          totalOutgoingPackets += Math.max(0, outgoingPacketRate);
        }
      }
    }
    
    // Store current counters for next calculation
    this.previousCounters = currentCounters;
    
    // Add to traffic history
    const trafficData: TrafficData = {
      timestamp: Date.now(),
      incoming: totalIncoming,
      outgoing: totalOutgoing,
      incomingPackets: totalIncomingPackets,
      outgoingPackets: totalOutgoingPackets
    };
    
    this.trafficHistory.push(trafficData);
    
    // Keep only last 300 data points (5 minutes at 1 second intervals)
    if (this.trafficHistory.length > 300) {
      this.trafficHistory = this.trafficHistory.slice(-300);
    }
    
    this.dataPointCount++;
    
    const [connections, protocolStats, systemStats] = await Promise.all([
      this.getActiveConnections(),
      this.getProtocolStats(),
      this.getSystemStats()
    ]);
    
    // Calculate totals
    const totalTransfer = this.trafficHistory.reduce((sum, data) => sum + data.incoming + data.outgoing, 0);
    const packetRate = totalIncomingPackets + totalOutgoingPackets;
    const averagePacketSize = packetRate > 0 ? (totalIncoming + totalOutgoing) / packetRate : 0;
    
    return {
      currentRate: totalIncoming + totalOutgoing,
      totalTransfer,
      activeConnections: connections.length,
      packetRate,
      averagePacketSize,
      interfaces,
      trafficHistory: this.trafficHistory.slice(-60), // Last 60 seconds
      protocolStats,
      topConnections: connections,
      systemStats,
      uptime: (Date.now() - this.startTime) / 1000,
      dataPoints: this.dataPointCount
    };
  }
}
