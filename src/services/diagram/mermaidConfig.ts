import mermaid from 'mermaid'

/**
 * Mermaid diagram configuration
 * Supports: flowchart, sequence, class, ER, gantt diagrams
 */

export interface MermaidConfig {
  theme: 'default' | 'dark' | 'forest' | 'neutral'
  startOnLoad: boolean
  securityLevel: 'strict' | 'loose' | 'antiscript' | 'sandbox'
  fontFamily: string
}

/**
 * Initialize Mermaid with app-specific configuration
 */
export const initializeMermaid = (theme: 'light' | 'dark' = 'light') => {
  const config: MermaidConfig = {
    theme: theme === 'dark' ? 'dark' : 'default',
    startOnLoad: false, // We'll render manually for better control
    securityLevel: 'strict', // Prevent XSS attacks
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  }

  mermaid.initialize({
    ...config,
    // Flowchart configuration
    flowchart: {
      useMaxWidth: true,
      htmlLabels: true,
      curve: 'basis',
    },
    // Sequence diagram configuration
    sequence: {
      useMaxWidth: true,
      diagramMarginX: 50,
      diagramMarginY: 10,
      actorMargin: 50,
      width: 150,
      height: 65,
      boxMargin: 10,
      boxTextMargin: 5,
      noteMargin: 10,
      messageMargin: 35,
    },
    // Gantt configuration
    gantt: {
      useMaxWidth: true,
      titleTopMargin: 25,
      barHeight: 20,
      barGap: 4,
      topPadding: 50,
      leftPadding: 75,
      gridLineStartPadding: 35,
      fontSize: 11,
      numberSectionStyles: 4,
      axisFormat: '%Y-%m-%d',
    },
    // Class diagram configuration
    class: {
      useMaxWidth: true,
    },
    // ER diagram configuration
    er: {
      useMaxWidth: true,
      diagramPadding: 20,
      layoutDirection: 'TB',
      minEntityWidth: 100,
      minEntityHeight: 75,
      entityPadding: 15,
      stroke: 'gray',
      fill: 'honeydew',
      fontSize: 12,
    },
  })
}

/**
 * Supported diagram types
 */
export const SUPPORTED_DIAGRAM_TYPES = [
  'graph',
  'flowchart',
  'sequenceDiagram',
  'classDiagram',
  'erDiagram',
  'gantt',
  'gitGraph',
  'pie',
  'stateDiagram',
  'journey',
] as const

export type DiagramType = (typeof SUPPORTED_DIAGRAM_TYPES)[number]

/**
 * Detect diagram type from mermaid code
 */
export const detectDiagramType = (code: string): DiagramType | null => {
  const trimmedCode = code.trim()
  
  for (const type of SUPPORTED_DIAGRAM_TYPES) {
    if (trimmedCode.startsWith(type)) {
      return type
    }
  }
  
  // Check for graph variations (graph TD, graph LR, etc.)
  if (/^graph\s+(TD|TB|BT|RL|LR)/.test(trimmedCode)) {
    return 'graph'
  }
  
  return null
}

/**
 * Validate if code is likely valid Mermaid syntax
 * This is a basic check - Mermaid itself will do the real validation
 */
export const isValidMermaidCode = (code: string): boolean => {
  if (!code || code.trim().length === 0) {
    return false
  }
  
  const diagramType = detectDiagramType(code)
  return diagramType !== null
}

/**
 * Get theme-specific colors for Mermaid
 */
export const getMermaidThemeVariables = (theme: 'light' | 'dark') => {
  if (theme === 'dark') {
    return {
      primaryColor: '#4C6EF5',
      primaryTextColor: '#fff',
      primaryBorderColor: '#4C6EF5',
      lineColor: '#868E96',
      secondaryColor: '#1971C2',
      tertiaryColor: '#364FC7',
      background: '#25262B',
      mainBkg: '#25262B',
      secondBkg: '#2C2E33',
      tertiaryBkg: '#373A40',
      textColor: '#C1C2C5',
      border1: '#373A40',
      border2: '#4C6EF5',
      note: '#868E96',
      noteBorder: '#373A40',
      noteBkg: '#2C2E33',
    }
  }
  
  return {
    primaryColor: '#4C6EF5',
    primaryTextColor: '#fff',
    primaryBorderColor: '#4C6EF5',
    lineColor: '#495057',
    secondaryColor: '#339AF0',
    tertiaryColor: '#5C7CFA',
    background: '#FFFFFF',
    mainBkg: '#FFFFFF',
    secondBkg: '#F1F3F5',
    tertiaryBkg: '#E9ECEF',
    textColor: '#212529',
    border1: '#DEE2E6',
    border2: '#4C6EF5',
    note: '#868E96',
    noteBorder: '#DEE2E6',
    noteBkg: '#F8F9FA',
  }
}

export default {
  initializeMermaid,
  detectDiagramType,
  isValidMermaidCode,
  getMermaidThemeVariables,
  SUPPORTED_DIAGRAM_TYPES,
}
