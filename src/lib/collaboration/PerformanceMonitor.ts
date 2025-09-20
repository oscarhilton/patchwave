export interface PerformanceMetrics {
  syncLatency: number;
  messageCount: number;
  connectionCount: number;
  roomCount: number;
  memoryUsage: number;
  cpuUsage: number;
  errorCount: number;
  lastUpdate: number;
}

export interface PerformanceConfig {
  updateInterval: number;
  maxHistorySize: number;
  enableCompression: boolean;
  enableBatching: boolean;
  batchSize: number;
  batchTimeout: number;
}

export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: PerformanceMetrics;
  private history: PerformanceMetrics[] = [];
  private config: PerformanceConfig;
  private updateInterval: NodeJS.Timeout | null = null;
  private messageQueue: any[] = [];
  private batchTimeout: NodeJS.Timeout | null = null;

  private constructor() {
    this.config = {
      updateInterval: 1000, // 1 second
      maxHistorySize: 100,
      enableCompression: true,
      enableBatching: true,
      batchSize: 10,
      batchTimeout: 100, // 100ms
    };

    this.metrics = {
      syncLatency: 0,
      messageCount: 0,
      connectionCount: 0,
      roomCount: 0,
      memoryUsage: 0,
      cpuUsage: 0,
      errorCount: 0,
      lastUpdate: Date.now(),
    };
  }

  public static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  public start(): void {
    this.updateInterval = setInterval(() => {
      this.updateMetrics();
    }, this.config.updateInterval);

    console.log("Performance monitor started");
  }

  public stop(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }

    if (this.batchTimeout) {
      clearTimeout(this.batchTimeout);
      this.batchTimeout = null;
    }

    console.log("Performance monitor stopped");
  }

  public updateConfig(newConfig: Partial<PerformanceConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  public recordSyncLatency(latency: number): void {
    this.metrics.syncLatency = latency;
  }

  public recordMessage(): void {
    this.metrics.messageCount++;
  }

  public recordConnection(connected: boolean): void {
    if (connected) {
      this.metrics.connectionCount++;
    } else {
      this.metrics.connectionCount = Math.max(
        0,
        this.metrics.connectionCount - 1
      );
    }
  }

  public recordRoom(added: boolean): void {
    if (added) {
      this.metrics.roomCount++;
    } else {
      this.metrics.roomCount = Math.max(0, this.metrics.roomCount - 1);
    }
  }

  public recordError(): void {
    this.metrics.errorCount++;
  }

  public queueMessage(message: any): void {
    if (this.config.enableBatching) {
      this.messageQueue.push(message);

      if (this.messageQueue.length >= this.config.batchSize) {
        this.flushBatch();
      } else if (!this.batchTimeout) {
        this.batchTimeout = setTimeout(() => {
          this.flushBatch();
        }, this.config.batchTimeout);
      }
    } else {
      this.processMessage(message);
    }
  }

  private flushBatch(): void {
    if (this.messageQueue.length === 0) return;

    const batch = [...this.messageQueue];
    this.messageQueue = [];

    if (this.batchTimeout) {
      clearTimeout(this.batchTimeout);
      this.batchTimeout = null;
    }

    // Process batch
    this.processBatch(batch);
  }

  private processBatch(messages: any[]): void {
    // Compress batch if enabled
    if (this.config.enableCompression) {
      const compressed = this.compressBatch(messages);
      this.processMessage(compressed);
    } else {
      messages.forEach(message => this.processMessage(message));
    }
  }

  private compressBatch(messages: any[]): any {
    // Simple compression by removing duplicate data
    const compressed = {
      type: "batch",
      count: messages.length,
      data: messages.map(msg => ({
        type: msg.type,
        roomId: msg.roomId,
        data: msg.data,
      })),
      timestamp: Date.now(),
    };

    return compressed;
  }

  private processMessage(message: any): void {
    // Process individual message
    this.recordMessage();
  }

  private updateMetrics(): void {
    // Update memory usage
    if (typeof process !== "undefined" && process.memoryUsage) {
      const memUsage = process.memoryUsage();
      this.metrics.memoryUsage = memUsage.heapUsed / 1024 / 1024; // MB
    }

    // Update CPU usage (simplified)
    this.metrics.cpuUsage = this.calculateCpuUsage();

    // Update timestamp
    this.metrics.lastUpdate = Date.now();

    // Add to history
    this.history.push({ ...this.metrics });

    // Trim history
    if (this.history.length > this.config.maxHistorySize) {
      this.history = this.history.slice(-this.config.maxHistorySize);
    }

    // Log metrics if needed
    if (this.metrics.errorCount > 0) {
      console.warn("Performance metrics:", this.metrics);
    }
  }

  private calculateCpuUsage(): number {
    // Simplified CPU usage calculation
    // In a real implementation, you'd use process.cpuUsage()
    return Math.random() * 100; // Placeholder
  }

  public getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  public getHistory(): PerformanceMetrics[] {
    return [...this.history];
  }

  public getAverageLatency(): number {
    if (this.history.length === 0) return 0;

    const totalLatency = this.history.reduce(
      (sum, metric) => sum + metric.syncLatency,
      0
    );
    return totalLatency / this.history.length;
  }

  public getPeakConnections(): number {
    if (this.history.length === 0) return 0;

    return Math.max(...this.history.map(metric => metric.connectionCount));
  }

  public getErrorRate(): number {
    if (this.history.length === 0) return 0;

    const totalErrors = this.history.reduce(
      (sum, metric) => sum + metric.errorCount,
      0
    );
    const totalMessages = this.history.reduce(
      (sum, metric) => sum + metric.messageCount,
      0
    );

    return totalMessages > 0 ? (totalErrors / totalMessages) * 100 : 0;
  }

  public getThroughput(): number {
    if (this.history.length < 2) return 0;

    const latest = this.history[this.history.length - 1];
    const previous = this.history[this.history.length - 2];

    const timeDiff = (latest.lastUpdate - previous.lastUpdate) / 1000; // seconds
    const messageDiff = latest.messageCount - previous.messageCount;

    return timeDiff > 0 ? messageDiff / timeDiff : 0;
  }

  public reset(): void {
    this.metrics = {
      syncLatency: 0,
      messageCount: 0,
      connectionCount: 0,
      roomCount: 0,
      memoryUsage: 0,
      cpuUsage: 0,
      errorCount: 0,
      lastUpdate: Date.now(),
    };
    this.history = [];
  }

  public exportMetrics(): string {
    return JSON.stringify(
      {
        current: this.metrics,
        history: this.history,
        averages: {
          latency: this.getAverageLatency(),
          peakConnections: this.getPeakConnections(),
          errorRate: this.getErrorRate(),
          throughput: this.getThroughput(),
        },
      },
      null,
      2
    );
  }
}
