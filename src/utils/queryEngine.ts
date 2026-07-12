import type { EmployeeRecord, QueryFilter } from '../types';
import { standardizeState } from './dataStandardizer';

export function executeQuery(records: EmployeeRecord[], filter: QueryFilter): EmployeeRecord[] {
  return records.filter(record => {
    // 1. Keyword search (Name, ID, Email, Address)
    if (filter.search && filter.search.trim() !== '') {
      const q = filter.search.toLowerCase().trim();
      const matchId = record.id.toLowerCase().includes(q);
      const matchName = record.fullName.toLowerCase().includes(q);
      const matchCorpEmail = record.emailCorporate.toLowerCase().includes(q);
      const matchPersEmail = record.emailPersonal.toLowerCase().includes(q);
      const matchAddress = record.address.toLowerCase().includes(q);
      const matchPhone = record.phones.some(p => p.toLowerCase().includes(q));
      
      if (!matchId && !matchName && !matchCorpEmail && !matchPersEmail && !matchAddress && !matchPhone) {
        return false;
      }
    }

    // 2. State of Origin filter
    if (filter.stateOfOrigin && filter.stateOfOrigin !== 'ALL') {
      const { standardized: targetState } = standardizeState(filter.stateOfOrigin);
      if (record.stateOfOrigin.toUpperCase() !== targetState.toUpperCase()) {
        return false;
      }
    }

    // 3. Shift Timing filter
    if (filter.shiftTiming && filter.shiftTiming !== 'ALL') {
      if (!record.shiftTiming.toLowerCase().includes(filter.shiftTiming.toLowerCase())) {
        return false;
      }
    }

    // 4. Work Schedule filter
    if (filter.workSchedule && filter.workSchedule !== 'ALL') {
      if (!record.workSchedule.toLowerCase().includes(filter.workSchedule.toLowerCase())) {
        return false;
      }
    }

    // 5. Min Hours filter
    if (filter.minHours && filter.minHours.trim() !== '') {
      const min = Number(filter.minHours);
      if (!isNaN(min)) {
        if (record.totalLoggedHours === null || record.totalLoggedHours < min) {
          return false;
        }
      }
    }

    // 6. Max Hours filter
    if (filter.maxHours && filter.maxHours.trim() !== '') {
      const max = Number(filter.maxHours);
      if (!isNaN(max)) {
        if (record.totalLoggedHours === null || record.totalLoggedHours > max) {
          return false;
        }
      }
    }

    return true;
  });
}

/**
 * Parses natural language query requests directly into structured filter parameters
 * or specific deterministic lookups.
 */
export function parseNaturalLanguageQuery(prompt: string): { filter: Partial<QueryFilter>; explanation: string } {
  const p = prompt.trim();
  const lower = p.toLowerCase();
  const filter: Partial<QueryFilter> = {};
  const explanations: string[] = [];

  // Check state names or codes
  const stateRegex = /\bfrom\s+([A-Za-z\s]+?)(?:\s+who|\s+that|\s+with|\s+working|\s+on|\s+$|\.|\,)/i;
  const stateMatch = p.match(stateRegex);
  if (stateMatch && stateMatch[1]) {
    const rawSt = stateMatch[1].trim();
    const { standardized } = standardizeState(rawSt);
    if (standardized && standardized.length === 2) {
      filter.stateOfOrigin = standardized;
      explanations.push(`State: "${standardized}"`);
    }
  } else {
    // Also check direct state abbreviations like "in CA" or "from NY"
    const directAbbr = /\b(?:in|from)\s+([A-Z]{2})\b/;
    const matchAbbr = p.match(directAbbr);
    if (matchAbbr && matchAbbr[1]) {
      filter.stateOfOrigin = matchAbbr[1];
      explanations.push(`State: "${matchAbbr[1]}"`);
    }
  }

  // Check shift timings
  if (lower.includes('morning')) {
    filter.shiftTiming = 'Morning';
    explanations.push('Shift: Morning');
  } else if (lower.includes('evening')) {
    filter.shiftTiming = 'Evening';
    explanations.push('Shift: Evening');
  } else if (lower.includes('night')) {
    filter.shiftTiming = 'Night';
    explanations.push('Shift: Night');
  } else if (lower.includes('flex')) {
    filter.shiftTiming = 'Flex';
    explanations.push('Shift: Flex Core');
  }

  // Check schedules
  if (lower.includes('monday-friday') || lower.includes('mon-fri') || lower.includes('weekdays')) {
    filter.workSchedule = 'Monday-Friday';
    explanations.push('Schedule: Monday-Friday');
  } else if (lower.includes('weekend') || lower.includes('thu-sun')) {
    filter.workSchedule = 'Weekend';
    explanations.push('Schedule: Weekend');
  } else if (lower.includes('rotational') || lower.includes('4x10')) {
    filter.workSchedule = 'Rotational';
    explanations.push('Schedule: Rotational 4x10');
  }

  // Check logged hours (<, >, over, under, more than, less than)
  const moreThanMatch = p.match(/(?:more than|over|>|at least|exceeding)\s+(\d+)\s*(?:hrs|hours)/i);
  if (moreThanMatch && moreThanMatch[1]) {
    filter.minHours = moreThanMatch[1];
    explanations.push(`Logged Hours >= ${moreThanMatch[1]}`);
  }
  const lessThanMatch = p.match(/(?:less than|under|<|at most|below)\s+(\d+)\s*(?:hrs|hours)/i);
  if (lessThanMatch && lessThanMatch[1]) {
    filter.maxHours = lessThanMatch[1];
    explanations.push(`Logged Hours <= ${lessThanMatch[1]}`);
  }

  // If no structured filters were detected, fallback to treating the query as exact search keyword
  if (Object.keys(filter).length === 0) {
    filter.search = p;
    explanations.push(`Keyword search: "${p}"`);
  }

  return {
    filter,
    explanation: explanations.join(' | ') || 'Showing all exact matching records'
  };
}
