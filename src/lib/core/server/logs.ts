'use server';

import path from 'node:path';
import { promises as fsPromises } from 'node:fs';

export interface LogEntry {
  timestamp: string;
  level: string;
  message: string;
  source: string;
}

// Function to parse a log line
function parseLogLine(line: string): LogEntry | null {
  // Match the log format: date time [colorcode]level[colorcode]: message
  // biome-ignore lint/suspicious/noControlCharactersInRegex: \x1B is a control character
  const regex = /^(\d+\/\d+\s\d+:\d+:\d+)\s\x1B\[\d+m(\w+)\x1B\[\d+m:\s(.+)$/;
  const match = line.match(regex);

  if (!match) {
    // Try alternative format without color codes
    const simpleRegex = /^(\d+\/\d+ \d+:\d+:\d+) (\w+): (.+)$/;
    const simpleMatch = line.match(simpleRegex);

    if (simpleMatch) {
      return {
        timestamp: simpleMatch[1],
        level: simpleMatch[2],
        message: simpleMatch[3],
        source: 'server',
      };
    }

    return null; // Skip lines that don't match the expected format
  }

  // Extract SQL and params if present
  const message = match[3];
  let source = 'server';

  if (message.startsWith('sql:') || message.startsWith('params:')) {
    source = 'database';
  } else if (message.includes('migration')) {
    source = 'migration';
  } else if (message.includes('config')) {
    source = 'config';
  }

  return {
    timestamp: match[1],
    level: match[2], // The level without color codes
    message: message,
    source: source,
  };
}

export async function fetchLogs(): Promise<LogEntry[]> {
  try {
    // Path to logs directory
    const logsDir = path.join(process.cwd(), 'logs');

    // Get list of log files
    const files = await fsPromises.readdir(logsDir);

    // Filter for log files (you might want to adjust this based on your naming convention)
    const logFiles = files.filter((file) => file.endsWith('.log'));

    // If no log files found, return empty array
    if (logFiles.length === 0) {
      console.warn('No log files found in logs directory');
      return [];
    }

    // Sort files by modification time (newest first)
    const fileStats = await Promise.all(
      logFiles.map(async (file) => {
        const filePath = path.join(logsDir, file);
        const stats = await fsPromises.stat(filePath);
        return { file, stats };
      }),
    );

    fileStats.sort((a, b) => b.stats.mtime.getTime() - a.stats.mtime.getTime());

    // Read the most recent log file
    const mostRecentFile = fileStats[0].file;
    const filePath = path.join(logsDir, mostRecentFile);

    // Read file content
    const fileContent = await fsPromises.readFile(filePath, 'utf8');

    // Split into lines and parse each line
    const pattern = /\r?\n/;
    const lines = fileContent.split(pattern);
    const logs: LogEntry[] = [];

    // console.log(lines);

    for (const line of lines) {
      if (line.trim()) {
        const parsedLog = parseLogLine(line);
        if (parsedLog) {
          logs.push(parsedLog);
        }
      }
    }

    // Sort logs by timestamp (newest first)
    return logs.sort((a, b) => {
      const dateA = new Date(`2023/${a.timestamp}`).getTime();
      const dateB = new Date(`2023/${b.timestamp}`).getTime();
      return dateB - dateA;
    });
  } catch (error) {
    console.error('Error reading log files:', error);

    // If there's an error (e.g., directory doesn't exist), return mock data
    return [];
  }
}
