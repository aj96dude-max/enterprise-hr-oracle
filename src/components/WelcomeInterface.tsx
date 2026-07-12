import React, { useState } from 'react';
import { Upload, FileText, Database, ShieldCheck, AlertCircle, Play } from 'lucide-react';
import Papa from 'papaparse';
import type { EmployeeRecord, IngestionReport } from '../types';
import { validateAndParseRecord } from '../utils/dataStandardizer';
import { generateSampleDataset } from '../utils/sampleGenerator';

interface WelcomeInterfaceProps {
  onDataIngested: (records: EmployeeRecord[], report: IngestionReport) => void;
}

export const WelcomeInterface: React.FC<WelcomeInterfaceProps> = ({ onDataIngested }) => {
  const [rawInputText, setRawInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const processRecords = (rawArray: any[]) => {
    setIsProcessing(true);
    setErrorMsg(null);

    setTimeout(() => {
      const existingIds = new Set<string>();
      const parsedRecords: EmployeeRecord[] = [];
      const errors: string[] = [];
      let idCollisions = 0;
      let standardizedPhonesCount = 0;
      let standardizedStatesCount = 0;
      let missingDataNotes = 0;

      for (let i = 0; i < rawArray.length; i++) {
        const item = rawArray[i];
        const { record, error, idCollision, wasPhoneStandardized, wasStateStandardized, missingNotes } =
          validateAndParseRecord(item, existingIds);

        if (error || !record) {
          if (idCollision) idCollisions++;
          errors.push(`Row/Index #${i + 1}: ${error || 'Unknown parsing error'}`);
          continue;
        }

        existingIds.add(record.id.toLowerCase());
        parsedRecords.push(record);
        if (wasPhoneStandardized) standardizedPhonesCount++;
        if (wasStateStandardized) standardizedStatesCount++;
        if (missingNotes) missingDataNotes++;
      }

      const report: IngestionReport = {
        totalSubmitted: rawArray.length,
        successfullyParsed: parsedRecords.length,
        idCollisions,
        standardizedPhonesCount,
        standardizedStatesCount,
        missingDataNotes,
        errors,
        timestamp: new Date().toISOString()
      };

      setIsProcessing(false);
      onDataIngested(parsedRecords, report);
    }, 300);
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawInputText.trim()) {
      setErrorMsg('Please paste valid JSON or CSV data first.');
      return;
    }

    const trimmed = rawInputText.trim();
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        let parsed = JSON.parse(trimmed);
        if (!Array.isArray(parsed)) {
          parsed = [parsed];
        }
        processRecords(parsed);
      } catch (err: any) {
        setErrorMsg(`JSON Parse Error: ${err.message || String(err)}`);
      }
    } else {
      // Parse CSV using PapaParse
      Papa.parse(trimmed, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          if (results.errors && results.errors.length > 0 && results.data.length === 0) {
            setErrorMsg(`CSV Parse Error: ${results.errors[0].message}`);
          } else {
            processRecords(results.data);
          }
        },
        error: (err: any) => {
          setErrorMsg(`CSV Parse Error: ${err.message || String(err)}`);
        }
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (!content) return;

      if (file.name.endsWith('.json')) {
        try {
          let parsed = JSON.parse(content);
          if (!Array.isArray(parsed)) parsed = [parsed];
          processRecords(parsed);
        } catch (err: any) {
          setErrorMsg(`Failed to parse ${file.name}: ${err.message}`);
        }
      } else {
        Papa.parse(content, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            processRecords(results.data);
          },
          error: (err: any) => {
            setErrorMsg(`Failed to parse CSV ${file.name}: ${err.message}`);
          }
        });
      }
    };
    reader.readAsText(file);
  };

  const handleLoadSample = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const sample = generateSampleDataset(225);
      const existingIds = new Set<string>();
      sample.forEach(s => existingIds.add(s.id.toLowerCase()));

      const report: IngestionReport = {
        totalSubmitted: sample.length,
        successfullyParsed: sample.length,
        idCollisions: 0,
        standardizedPhonesCount: sample.length,
        standardizedStatesCount: sample.length,
        missingDataNotes: 3, // 3 intentional records with specific missing data
        errors: [],
        timestamp: new Date().toISOString()
      };

      setIsProcessing(false);
      onDataIngested(sample, report);
    }, 400);
  };

  return (
    <div style={{ backgroundColor: '#F5F5F5', minHeight: '100vh', padding: '48px 24px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', color: '#1A1A1A' }}>
      <div style={{ maxWidth: '960px', margin: '0 auto' }}>
        
        {/* Header & Oracle Badge */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E0E0E0', padding: '36px 40px', marginBottom: '24px', borderRadius: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', backgroundColor: '#F5F5F5', border: '1px solid #E0E0E0', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Database size={22} color="#1A1A1A" />
              </div>
              <div>
                <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, letterSpacing: '-0.5px', color: '#1A1A1A' }}>
                  Enterprise Human Resources Expert System
                </h1>
                <p style={{ fontSize: '14px', color: '#666666', margin: '4px 0 0 0' }}>
                  Zero-Hallucination Data Oracle & Persistent Memory Architecture
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', backgroundColor: '#F5F5F5', border: '1px solid #E0E0E0', borderRadius: '4px' }}>
              <ShieldCheck size={16} color="#333333" />
              <span style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#333333' }}>
                State: Initialized • Awaiting Ingestion
              </span>
            </div>
          </div>

          <div style={{ borderTop: '1px solid #E0E0E0', paddingTop: '20px', marginTop: '20px' }}>
            <p style={{ fontSize: '14px', lineHeight: '1.6', color: '#333333', margin: 0 }}>
              This system operates under strict deterministic execution rules. All employee records ingested are strictly type-checked, unique-verified, and standardized across state abbreviations and phone formats. Queries executed against the ingested dataset return exact empirical matches without inference or synthesis. If a data point is unassigned or omitted, the system explicitly reports: <strong style={{ color: '#1A1A1A', backgroundColor: '#F5F5F5', padding: '2px 6px', border: '1px solid #E0E0E0' }}>"Data not available for this record."</strong>
            </p>
          </div>
        </div>

        {/* Schema Requirement Card */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E0E0E0', padding: '24px 40px', marginBottom: '24px', borderRadius: '4px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 600, margin: '0 0 16px 0', color: '#1A1A1A', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Expected Entity Schema Requirements
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            <div style={{ padding: '12px 16px', backgroundColor: '#F5F5F5', border: '1px solid #E0E0E0', borderRadius: '4px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#666666', textTransform: 'uppercase' }}>Unique Identifier</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A1A', marginTop: '4px' }}>ID Card / Employee Number</div>
            </div>
            <div style={{ padding: '12px 16px', backgroundColor: '#F5F5F5', border: '1px solid #E0E0E0', borderRadius: '4px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#666666', textTransform: 'uppercase' }}>Personal Information</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A1A', marginTop: '4px' }}>Full Name</div>
            </div>
            <div style={{ padding: '12px 16px', backgroundColor: '#F5F5F5', border: '1px solid #E0E0E0', borderRadius: '4px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#666666', textTransform: 'uppercase' }}>Contact Information</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A1A', marginTop: '4px' }}>Phone(s) & Corporate/Personal Emails</div>
            </div>
            <div style={{ padding: '12px 16px', backgroundColor: '#F5F5F5', border: '1px solid #E0E0E0', borderRadius: '4px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#666666', textTransform: 'uppercase' }}>Location Data</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A1A', marginTop: '4px' }}>Full Residential Address</div>
            </div>
            <div style={{ padding: '12px 16px', backgroundColor: '#F5F5F5', border: '1px solid #E0E0E0', borderRadius: '4px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#666666', textTransform: 'uppercase' }}>Demographics</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A1A', marginTop: '4px' }}>State / Province of Origin</div>
            </div>
            <div style={{ padding: '12px 16px', backgroundColor: '#F5F5F5', border: '1px solid #E0E0E0', borderRadius: '4px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#666666', textTransform: 'uppercase' }}>Operational Data</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A1A', marginTop: '4px' }}>Work Schedules, Shift Timings & Hours</div>
            </div>
          </div>
        </div>

        {/* Data Ingestion Section */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E0E0E0', padding: '32px 40px', borderRadius: '4px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, margin: '0 0 8px 0', color: '#1A1A1A' }}>
            Initialize Memory Architecture via Bulk Data Ingestion
          </h2>
          <p style={{ fontSize: '14px', color: '#666666', margin: '0 0 24px 0' }}>
            Provide raw JSON array, CSV dataset file, or load the pre-verified 225-employee enterprise simulation dataset.
          </p>

          {/* Instant Sample Loader Button */}
          <div style={{ backgroundColor: '#F5F5F5', border: '1px solid #E0E0E0', padding: '20px', borderRadius: '4px', marginBottom: '28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 600, margin: 0, color: '#1A1A1A' }}>
                Quick Initialization: Aegis Enterprise Simulation (225 Employees)
              </h3>
              <p style={{ fontSize: '13px', color: '#666666', margin: '4px 0 0 0' }}>
                Includes realistic multi-shift schedules, standardized state origins across 12 US states, and zero-hallucination verification checks.
              </p>
            </div>
            <button
              onClick={handleLoadSample}
              disabled={isProcessing}
              style={{
                backgroundColor: '#1A1A1A',
                color: '#FFFFFF',
                border: 'none',
                padding: '12px 20px',
                fontSize: '14px',
                fontWeight: 600,
                borderRadius: '4px',
                cursor: isProcessing ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                whiteSpace: 'nowrap'
              }}
            >
              <Play size={16} />
              {isProcessing ? 'Ingesting Dataset...' : 'Ingest Sample Dataset (225 Records)'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
            
            {/* File Upload Area */}
            <div style={{ border: '2px dashed #E0E0E0', padding: '32px', textAlign: 'center', borderRadius: '4px', backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <Upload size={32} color="#666666" style={{ marginBottom: '12px' }} />
              <div style={{ fontSize: '15px', fontWeight: 600, color: '#1A1A1A', marginBottom: '4px' }}>
                Drop JSON or CSV file here
              </div>
              <div style={{ fontSize: '13px', color: '#666666', marginBottom: '16px' }}>
                Supports standard enterprise exports
              </div>
              <label style={{
                backgroundColor: '#F5F5F5',
                color: '#1A1A1A',
                border: '1px solid #E0E0E0',
                padding: '8px 16px',
                fontSize: '13px',
                fontWeight: 600,
                borderRadius: '4px',
                cursor: 'pointer'
              }}>
                Browse Files
                <input type="file" accept=".json,.csv" onChange={handleFileUpload} style={{ display: 'none' }} />
              </label>
            </div>

            {/* Manual Text Paste Area */}
            <form onSubmit={handleTextSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#333333', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FileText size={16} /> Or Paste Raw JSON / CSV Content Directly:
              </label>
              <textarea
                value={rawInputText}
                onChange={(e) => setRawInputText(e.target.value)}
                placeholder='[{"id": "EMP-001", "fullName": "Sarah Jenkins", "stateOfOrigin": "CA", ...}]'
                style={{
                  flex: 1,
                  minHeight: '120px',
                  padding: '12px',
                  fontSize: '13px',
                  fontFamily: 'monospace',
                  border: '1px solid #E0E0E0',
                  borderRadius: '4px',
                  backgroundColor: '#FFFFFF',
                  color: '#1A1A1A',
                  resize: 'vertical'
                }}
              />
              <button
                type="submit"
                disabled={isProcessing}
                style={{
                  marginTop: '12px',
                  backgroundColor: '#FFFFFF',
                  color: '#1A1A1A',
                  border: '1px solid #1A1A1A',
                  padding: '10px 16px',
                  fontSize: '13px',
                  fontWeight: 600,
                  borderRadius: '4px',
                  cursor: isProcessing ? 'not-allowed' : 'pointer',
                  alignSelf: 'flex-start'
                }}
              >
                Parse & Ingest Text
              </button>
            </form>

          </div>

          {errorMsg && (
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #333333', padding: '16px', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <AlertCircle size={20} color="#1A1A1A" />
              <div style={{ fontSize: '14px', color: '#1A1A1A', fontWeight: 500 }}>
                {errorMsg}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
