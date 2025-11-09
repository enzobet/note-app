/**
 * Log levels
 */
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

/**
 * Logger configuration
 */
interface LoggerConfig {
  level: LogLevel
  enableTimestamp: boolean
  enableColors: boolean
}

/**
 * Default logger configuration
 */
const defaultConfig: LoggerConfig = {
  level: import.meta.env.MODE === 'production' ? LogLevel.INFO : LogLevel.DEBUG,
  enableTimestamp: true,
  enableColors: true,
}

/**
 * Logger class for structured logging
 */
class Logger {
  private config: LoggerConfig

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = { ...defaultConfig, ...config }
  }

  /**
   * Update logger configuration
   */
  configure(config: Partial<LoggerConfig>): void {
    this.config = { ...this.config, ...config }
  }

  /**
   * Log debug message
   */
  debug(message: string, context?: Record<string, unknown>): void {
    this.log(LogLevel.DEBUG, message, context)
  }

  /**
   * Log info message
   */
  info(message: string, context?: Record<string, unknown>): void {
    this.log(LogLevel.INFO, message, context)
  }

  /**
   * Log warning message
   */
  warn(message: string, context?: Record<string, unknown>): void {
    this.log(LogLevel.WARN, message, context)
  }

  /**
   * Log error message
   */
  error(message: string, error?: Error, context?: Record<string, unknown>): void {
    const errorContext = error
      ? {
          ...context,
          error: {
            name: error.name,
            message: error.message,
            stack: error.stack,
          },
        }
      : context

    this.log(LogLevel.ERROR, message, errorContext)
  }

  /**
   * Internal log method
   */
  private log(level: LogLevel, message: string, context?: Record<string, unknown>): void {
    if (level < this.config.level) {
      return // Skip logs below configured level
    }

    const timestamp = this.config.enableTimestamp ? `[${new Date().toISOString()}]` : ''
    const levelStr = LogLevel[level]
    const contextStr = context ? `\n${JSON.stringify(context, null, 2)}` : ''

    const fullMessage = `${timestamp} ${levelStr}: ${message}${contextStr}`

    // Use appropriate console method
    switch (level) {
      case LogLevel.DEBUG:
        // eslint-disable-next-line no-console
        console.log(fullMessage)
        break
      case LogLevel.INFO:
        // eslint-disable-next-line no-console
        console.log(fullMessage)
        break
      case LogLevel.WARN:
        console.warn(fullMessage)
        break
      case LogLevel.ERROR:
        console.error(fullMessage)
        break
    }
  }
}

/**
 * Global logger instance
 */
export const logger = new Logger()

/**
 * Create a child logger with a specific context
 */
export function createLogger(namespace: string): Logger {
  const childLogger = new Logger()

  // Override methods to include namespace
  const originalDebug = childLogger.debug.bind(childLogger)
  const originalInfo = childLogger.info.bind(childLogger)
  const originalWarn = childLogger.warn.bind(childLogger)
  const originalError = childLogger.error.bind(childLogger)

  childLogger.debug = (message: string, context?: Record<string, unknown>) => {
    originalDebug(`[${namespace}] ${message}`, context)
  }

  childLogger.info = (message: string, context?: Record<string, unknown>) => {
    originalInfo(`[${namespace}] ${message}`, context)
  }

  childLogger.warn = (message: string, context?: Record<string, unknown>) => {
    originalWarn(`[${namespace}] ${message}`, context)
  }

  childLogger.error = (message: string, error?: Error, context?: Record<string, unknown>) => {
    originalError(`[${namespace}] ${message}`, error, context)
  }

  return childLogger
}
