import { useState } from 'react';
import { WelcomeInterface } from './components/WelcomeInterface';
import { OracleDashboard } from './components/OracleDashboard';
import type { EmployeeRecord, IngestionReport } from './types';

export function App() {
  const [records, setRecords] = useState<EmployeeRecord[]>([]);
  const [report, setReport] = useState<IngestionReport | null>(null);

  const handleDataIngested = (parsedRecords: EmployeeRecord[], ingestionReport: IngestionReport) => {
    setRecords(parsedRecords);
    setReport(ingestionReport);
  };

  const handleReset = () => {
    setRecords([]);
    setReport(null);
  };

  return (
    <div className="app-container" style={{ minHeight: '100vh', backgroundColor: '#F5F5F5' }}>
      {!report || records.length === 0 ? (
        <WelcomeInterface onDataIngested={handleDataIngested} />
      ) : (
        <OracleDashboard records={records} report={report} onReset={handleReset} />
      )}
    </div>
  );
}

export default App;
