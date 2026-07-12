import React, { useState, useMemo } from 'react';
import { Search, Filter, RefreshCw, Database, CheckCircle2, User, Phone, Mail, MapPin, Calendar, Clock, AlertTriangle, X, ChevronRight } from 'lucide-react';
import type { EmployeeRecord, IngestionReport, QueryFilter } from '../types';
import { executeQuery, parseNaturalLanguageQuery } from '../utils/queryEngine';
import { getStateFullName } from '../utils/dataStandardizer';

interface OracleDashboardProps {
  records: EmployeeRecord[];
  report: IngestionReport;
  onReset: () => void;
}

export const OracleDashboard: React.FC<OracleDashboardProps> = ({ records, report, onReset }) => {
  const [nlQuery, setNlQuery] = useState('');
  const [nlExplanation, setNlExplanation] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<EmployeeRecord | null>(null);

  const [filter, setFilter] = useState<QueryFilter>({
    search: '',
    stateOfOrigin: 'ALL',
    shiftTiming: 'ALL',
    workSchedule: 'ALL',
    minHours: '',
    maxHours: ''
  });

  // Unique lists for dropdowns
  const availableStates = useMemo(() => {
    const s = new Set<string>();
    records.forEach(r => {
      if (r.stateOfOrigin && r.stateOfOrigin !== 'Data not available for this record.') {
        s.add(r.stateOfOrigin.toUpperCase());
      }
    });
    return Array.from(s).sort();
  }, [records]);

  const availableShifts = useMemo(() => {
    const s = new Set<string>();
    records.forEach(r => {
      if (r.shiftTiming && r.shiftTiming !== 'Data not available for this record.') {
        s.add(r.shiftTiming);
      }
    });
    return Array.from(s).sort();
  }, [records]);

  const availableSchedules = useMemo(() => {
    const s = new Set<string>();
    records.forEach(r => {
      if (r.workSchedule && r.workSchedule !== 'Data not available for this record.') {
        s.add(r.workSchedule);
      }
    });
    return Array.from(s).sort();
  }, [records]);

  // Filtered records
  const filteredRecords = useMemo(() => {
    return executeQuery(records, filter);
  }, [records, filter]);

  const handleNlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nlQuery.trim()) {
      setFilter({
        search: '',
        stateOfOrigin: 'ALL',
        shiftTiming: 'ALL',
        workSchedule: 'ALL',
        minHours: '',
        maxHours: ''
      });
      setNlExplanation(null);
      return;
    }

    const { filter: parsedFilter, explanation } = parseNaturalLanguageQuery(nlQuery);
    setFilter(prev => ({
      ...prev,
      search: parsedFilter.search || '',
      stateOfOrigin: parsedFilter.stateOfOrigin || 'ALL',
      shiftTiming: parsedFilter.shiftTiming || 'ALL',
      workSchedule: parsedFilter.workSchedule || 'ALL',
      minHours: parsedFilter.minHours || '',
      maxHours: parsedFilter.maxHours || ''
    }));
    setNlExplanation(explanation);
  };

  const handleResetFilters = () => {
    setFilter({
      search: '',
      stateOfOrigin: 'ALL',
      shiftTiming: 'ALL',
      workSchedule: 'ALL',
      minHours: '',
      maxHours: ''
    });
    setNlQuery('');
    setNlExplanation(null);
  };

  return (
    <div style={{ backgroundColor: '#F5F5F5', minHeight: '100vh', padding: '36px 24px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', color: '#1A1A1A' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Top Header & Ingestion Confirmation Bar */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E0E0E0', padding: '24px 32px', marginBottom: '24px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CheckCircle2 size={22} color="#1A1A1A" />
              <h1 style={{ fontSize: '20px', fontWeight: 700, margin: 0, color: '#1A1A1A' }}>
                Zero-Hallucination Data Oracle Dashboard
              </h1>
            </div>
            <p style={{ fontSize: '13px', color: '#666666', margin: '4px 0 0 32px' }}>
              Successfully parsed and verified <strong style={{ color: '#1A1A1A' }}>{report.successfullyParsed}</strong> employee records into memory schema.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: '#333333' }}>
              <span style={{ backgroundColor: '#F5F5F5', padding: '6px 12px', border: '1px solid #E0E0E0', borderRadius: '4px' }}>
                <strong>ID Collisions Prevented:</strong> {report.idCollisions}
              </span>
              <span style={{ backgroundColor: '#F5F5F5', padding: '6px 12px', border: '1px solid #E0E0E0', borderRadius: '4px' }}>
                <strong>Phones Standardized:</strong> {report.standardizedPhonesCount}
              </span>
              <span style={{ backgroundColor: '#F5F5F5', padding: '6px 12px', border: '1px solid #E0E0E0', borderRadius: '4px' }}>
                <strong>State Abbreviations:</strong> {report.standardizedStatesCount}
              </span>
            </div>
            <button
              onClick={onReset}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1A1A1A',
                border: '1px solid #1A1A1A',
                padding: '8px 14px',
                fontSize: '12px',
                fontWeight: 600,
                borderRadius: '4px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <RefreshCw size={14} /> Re-Ingest Data
            </button>
          </div>
        </div>

        {/* Natural Language Oracle Query Engine */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E0E0E0', padding: '24px 32px', marginBottom: '24px', borderRadius: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, margin: 0, color: '#1A1A1A', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Database size={18} /> Natural Language Query & Deterministic Retrieval
            </h2>
            <span style={{ fontSize: '12px', color: '#666666' }}>
              Try: <i>"List all employees from California who work the Morning shift"</i> or <i>"Find employees with over 160 hours"</i>
            </span>
          </div>

          <form onSubmit={handleNlSubmit} style={{ display: 'flex', gap: '12px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={18} color="#666666" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                value={nlQuery}
                onChange={(e) => setNlQuery(e.target.value)}
                placeholder="Ask Oracle across multi-variable parameters (e.g. state, shift, schedule, minimum hours, exact name)..."
                style={{
                  width: '100%',
                  padding: '12px 14px 12px 42px',
                  fontSize: '14px',
                  border: '1px solid #E0E0E0',
                  borderRadius: '4px',
                  backgroundColor: '#FFFFFF',
                  color: '#1A1A1A',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <button
              type="submit"
              style={{
                backgroundColor: '#1A1A1A',
                color: '#FFFFFF',
                border: 'none',
                padding: '0 24px',
                fontSize: '14px',
                fontWeight: 600,
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Execute Oracle Query
            </button>
          </form>

          {nlExplanation && (
            <div style={{ marginTop: '12px', padding: '8px 14px', backgroundColor: '#F5F5F5', border: '1px solid #E0E0E0', borderRadius: '4px', fontSize: '13px', color: '#333333', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Filter size={14} color="#1A1A1A" />
              <strong>Empirical Query Parsed Parameters:</strong> {nlExplanation}
            </div>
          )}
        </div>

        {/* Multi-Variable Filter Bar */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E0E0E0', padding: '20px 32px', marginBottom: '24px', borderRadius: '4px' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#333333', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            <Filter size={15} /> Exact Multi-Variable Parameter Filtering
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', alignItems: 'flex-end' }}>
            
            {/* Search Keyword */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#666666', marginBottom: '6px' }}>
                Keyword / ID / Email
              </label>
              <input
                type="text"
                value={filter.search}
                onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                placeholder="Filter exact string..."
                style={{ width: '100%', padding: '8px 10px', fontSize: '13px', border: '1px solid #E0E0E0', borderRadius: '4px', boxSizing: 'border-box' }}
              />
            </div>

            {/* State of Origin */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#666666', marginBottom: '6px' }}>
                State of Origin
              </label>
              <select
                value={filter.stateOfOrigin}
                onChange={(e) => setFilter({ ...filter, stateOfOrigin: e.target.value })}
                style={{ width: '100%', padding: '8px 10px', fontSize: '13px', border: '1px solid #E0E0E0', borderRadius: '4px', backgroundColor: '#FFFFFF' }}
              >
                <option value="ALL">All States ({availableStates.length})</option>
                {availableStates.map(s => (
                  <option key={s} value={s}>{s} ({getStateFullName(s)})</option>
                ))}
              </select>
            </div>

            {/* Shift Timing */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#666666', marginBottom: '6px' }}>
                Shift Timing
              </label>
              <select
                value={filter.shiftTiming}
                onChange={(e) => setFilter({ ...filter, shiftTiming: e.target.value })}
                style={{ width: '100%', padding: '8px 10px', fontSize: '13px', border: '1px solid #E0E0E0', borderRadius: '4px', backgroundColor: '#FFFFFF' }}
              >
                <option value="ALL">All Shifts</option>
                {availableShifts.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Work Schedule */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#666666', marginBottom: '6px' }}>
                Work Schedule
              </label>
              <select
                value={filter.workSchedule}
                onChange={(e) => setFilter({ ...filter, workSchedule: e.target.value })}
                style={{ width: '100%', padding: '8px 10px', fontSize: '13px', border: '1px solid #E0E0E0', borderRadius: '4px', backgroundColor: '#FFFFFF' }}
              >
                <option value="ALL">All Schedules</option>
                {availableSchedules.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Min & Max Hours */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#666666', marginBottom: '6px' }}>
                  Min Hrs
                </label>
                <input
                  type="number"
                  value={filter.minHours}
                  onChange={(e) => setFilter({ ...filter, minHours: e.target.value })}
                  placeholder="0"
                  style={{ width: '100%', padding: '8px 10px', fontSize: '13px', border: '1px solid #E0E0E0', borderRadius: '4px', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#666666', marginBottom: '6px' }}>
                  Max Hrs
                </label>
                <input
                  type="number"
                  value={filter.maxHours}
                  onChange={(e) => setFilter({ ...filter, maxHours: e.target.value })}
                  placeholder="300"
                  style={{ width: '100%', padding: '8px 10px', fontSize: '13px', border: '1px solid #E0E0E0', borderRadius: '4px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            {/* Reset Button */}
            <div>
              <button
                onClick={handleResetFilters}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  fontSize: '13px',
                  fontWeight: 600,
                  backgroundColor: '#F5F5F5',
                  color: '#1A1A1A',
                  border: '1px solid #E0E0E0',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Reset Parameters
              </button>
            </div>

          </div>
        </div>

        {/* Data Table Container */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E0E0E0', borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid #E0E0E0', backgroundColor: '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A1A' }}>
              Matching Employee Records: <strong style={{ color: '#1A1A1A' }}>{filteredRecords.length}</strong> of {records.length}
            </div>
            <div style={{ fontSize: '12px', color: '#666666' }}>
              Zero-Hallucination Guarantee: All displayed fields reflect strict empirical ingestion values
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#FFFFFF', borderBottom: '2px solid #E0E0E0', color: '#666666', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.5px' }}>
                  <th style={{ padding: '14px 20px' }}>ID Number</th>
                  <th style={{ padding: '14px 20px' }}>Employee Full Name</th>
                  <th style={{ padding: '14px 20px' }}>State of Origin</th>
                  <th style={{ padding: '14px 20px' }}>Work Schedule</th>
                  <th style={{ padding: '14px 20px' }}>Shift Timing</th>
                  <th style={{ padding: '14px 20px' }}>Total Hours</th>
                  <th style={{ padding: '14px 20px', textAlign: 'right' }}>Oracle Inspection</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '40px 20px', textAlign: 'center', color: '#666666' }}>
                      No employee records match the specified multi-variable criteria.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((record) => {
                    const hasMissing = record.missingFields && record.missingFields.length > 0;
                    return (
                      <tr key={record.id} style={{ borderBottom: '1px solid #E0E0E0', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '14px 20px', fontWeight: 600, color: '#1A1A1A' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            {record.id}
                            {hasMissing && (
                              <span title={`Missing fields: ${record.missingFields?.join(', ')}`} style={{ color: '#666666' }}>
                                <AlertTriangle size={14} />
                              </span>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: '14px 20px', fontWeight: 500, color: '#1A1A1A' }}>
                          {record.fullName}
                        </td>
                        <td style={{ padding: '14px 20px' }}>
                          <span style={{ backgroundColor: '#F5F5F5', padding: '3px 8px', border: '1px solid #E0E0E0', borderRadius: '3px', fontWeight: 600 }}>
                            {record.stateOfOrigin}
                          </span>
                        </td>
                        <td style={{ padding: '14px 20px', color: '#333333' }}>
                          {record.workSchedule}
                        </td>
                        <td style={{ padding: '14px 20px', color: '#333333' }}>
                          {record.shiftTiming}
                        </td>
                        <td style={{ padding: '14px 20px', fontWeight: 600, color: record.totalLoggedHours === null ? '#666666' : '#1A1A1A' }}>
                          {record.totalLoggedHours === null ? (
                            <span style={{ fontStyle: 'italic', fontSize: '12px' }}>Data not available</span>
                          ) : (
                            `${record.totalLoggedHours} hrs`
                          )}
                        </td>
                        <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                          <button
                            onClick={() => setSelectedRecord(record)}
                            style={{
                              backgroundColor: '#F5F5F5',
                              color: '#1A1A1A',
                              border: '1px solid #E0E0E0',
                              padding: '6px 12px',
                              fontSize: '12px',
                              fontWeight: 600,
                              borderRadius: '4px',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}
                          >
                            Inspect <ChevronRight size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Employee Record Inspection Drawer / Modal */}
        {selectedRecord && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(26, 26, 26, 0.4)',
            display: 'flex',
            justifyContent: 'flex-end',
            zIndex: 1000
          }}>
            <div style={{
              width: '100%',
              maxWidth: '560px',
              backgroundColor: '#FFFFFF',
              borderLeft: '1px solid #E0E0E0',
              height: '100%',
              overflowY: 'auto',
              padding: '36px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column'
            }}>
              
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '20px', borderBottom: '1px solid #E0E0E0' }}>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#666666', textTransform: 'uppercase' }}>
                    Record Inspection • Zero-Hallucination Readout
                  </div>
                  <h2 style={{ fontSize: '22px', fontWeight: 700, margin: '4px 0 0 0', color: '#1A1A1A' }}>
                    {selectedRecord.fullName}
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedRecord(null)}
                  style={{
                    backgroundColor: '#F5F5F5',
                    border: '1px solid #E0E0E0',
                    padding: '8px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    color: '#1A1A1A'
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              {selectedRecord.missingFields && selectedRecord.missingFields.length > 0 && (
                <div style={{ backgroundColor: '#F5F5F5', border: '1px solid #E0E0E0', padding: '16px', marginTop: '20px', borderRadius: '4px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#1A1A1A', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertTriangle size={16} /> Strict Oracle Data Omission Notice:
                  </div>
                  <div style={{ fontSize: '13px', color: '#333333', marginTop: '6px' }}>
                    The following attributes were omitted or null in the ingested source dataset: <strong>{selectedRecord.missingFields.join(', ')}</strong>. Under Expert System core directives, no inference is made.
                  </div>
                </div>
              )}

              <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* Unique Identifier */}
                <div style={{ border: '1px solid #E0E0E0', padding: '16px', borderRadius: '4px', backgroundColor: '#FFFFFF' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#666666', textTransform: 'uppercase', marginBottom: '4px' }}>
                    Unique Identifier / Employee Number
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#1A1A1A' }}>
                    {selectedRecord.id}
                  </div>
                </div>

                {/* Personal Information */}
                <div style={{ border: '1px solid #E0E0E0', padding: '16px', borderRadius: '4px', backgroundColor: '#FFFFFF' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#666666', textTransform: 'uppercase', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <User size={14} /> Personal Information
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: 600, color: '#1A1A1A' }}>
                    {selectedRecord.fullName}
                  </div>
                </div>

                {/* Contact Information */}
                <div style={{ border: '1px solid #E0E0E0', padding: '16px', borderRadius: '4px', backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#666666', textTransform: 'uppercase' }}>
                    Contact Information
                  </div>
                  
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#666666', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Phone size={13} /> Registered Phone Number(s):
                    </div>
                    {selectedRecord.phones.length > 0 ? (
                      selectedRecord.phones.map((p, idx) => (
                        <div key={idx} style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A1A', marginTop: '2px' }}>{p}</div>
                      ))
                    ) : (
                      <div style={{ fontSize: '14px', fontStyle: 'italic', color: '#666666', backgroundColor: '#F5F5F5', padding: '4px 8px', border: '1px solid #E0E0E0', marginTop: '4px', display: 'inline-block' }}>
                        Data not available for this record.
                      </div>
                    )}
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#666666', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Mail size={13} /> Corporate Email Address:
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 500, color: selectedRecord.emailCorporate === 'Data not available for this record.' ? '#666666' : '#1A1A1A', marginTop: '2px' }}>
                      {selectedRecord.emailCorporate}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#666666', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Mail size={13} /> Personal Email Address:
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 500, color: selectedRecord.emailPersonal === 'Data not available for this record.' ? '#666666' : '#1A1A1A', marginTop: '2px' }}>
                      {selectedRecord.emailPersonal === 'Data not available for this record.' ? (
                        <span style={{ fontStyle: 'italic', backgroundColor: '#F5F5F5', padding: '4px 8px', border: '1px solid #E0E0E0', display: 'inline-block' }}>
                          Data not available for this record.
                        </span>
                      ) : (
                        selectedRecord.emailPersonal
                      )}
                    </div>
                  </div>
                </div>

                {/* Location & Demographics */}
                <div style={{ border: '1px solid #E0E0E0', padding: '16px', borderRadius: '4px', backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#666666', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={14} /> Location Data & Demographics
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#666666' }}>
                      Full Residential Address:
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 500, color: '#1A1A1A', marginTop: '2px' }}>
                      {selectedRecord.address}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#666666' }}>
                      Demographics • State of Origin:
                    </div>
                    <div style={{ marginTop: '4px' }}>
                      <span style={{ backgroundColor: '#F5F5F5', padding: '4px 10px', border: '1px solid #E0E0E0', borderRadius: '4px', fontSize: '14px', fontWeight: 600, color: '#1A1A1A' }}>
                        {selectedRecord.stateOfOrigin} ({getStateFullName(selectedRecord.stateOfOrigin)})
                      </span>
                    </div>
                  </div>
                </div>

                {/* Operational Data */}
                <div style={{ border: '1px solid #E0E0E0', padding: '16px', borderRadius: '4px', backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#666666', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Clock size={14} /> Operational Data
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#666666', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={13} /> Assigned Work Schedule:
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A1A', marginTop: '2px' }}>
                      {selectedRecord.workSchedule}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#666666', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={13} /> Shift Timings:
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A1A', marginTop: '2px' }}>
                      {selectedRecord.shiftTiming}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#666666' }}>
                      Total Logged Hours:
                    </div>
                    <div style={{ marginTop: '4px' }}>
                      {selectedRecord.totalLoggedHours === null ? (
                        <span style={{ fontStyle: 'italic', backgroundColor: '#F5F5F5', padding: '4px 8px', border: '1px solid #E0E0E0', fontSize: '13px', color: '#666666', display: 'inline-block' }}>
                          Data not available for this record.
                        </span>
                      ) : (
                        <span style={{ fontSize: '18px', fontWeight: 700, color: '#1A1A1A' }}>
                          {selectedRecord.totalLoggedHours} <span style={{ fontSize: '13px', fontWeight: 500 }}>hours logged</span>
                        </span>
                      )}
                    </div>
                  </div>

                </div>

              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};
