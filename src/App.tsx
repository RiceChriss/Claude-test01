import { useState, useCallback } from 'react';
import ImpactGraph from './components/ImpactGraph/ImpactGraph';
import EntityDetails from './components/EntityDetails/EntityDetails';
import ChangeSimulator from './components/ChangeSimulator/ChangeSimulator';
import ImpactSummary from './components/ImpactSummary/ImpactSummary';
import Legend from './components/Legend/Legend';
import { entities, relationships } from './data/mockData';
import { analyzeImpact } from './utils/impactAnalysis';
import type { ChangeType, ImpactAnalysisResult } from './types';

type RightPanel = 'details' | 'simulator' | 'impact';

export default function App() {
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [changeType, setChangeType] = useState<ChangeType>('modify');
  const [impactResult, setImpactResult] = useState<ImpactAnalysisResult | null>(null);
  const [rightPanel, setRightPanel] = useState<RightPanel>('simulator');
  const [entityFilter, setEntityFilter] = useState('');

  const selectedEntity = selectedEntityId
    ? entities.find((e) => e.id === selectedEntityId) ?? null
    : null;

  const handleSelectEntity = useCallback((id: string) => {
    setSelectedEntityId(id);
    setImpactResult(null);
    setRightPanel('details');
  }, []);

  const handleRunAnalysis = useCallback(() => {
    if (!selectedEntityId) return;
    const result = analyzeImpact(selectedEntityId, changeType, entities, relationships);
    setImpactResult(result);
    setRightPanel('impact');
  }, [selectedEntityId, changeType]);

  const handleClear = useCallback(() => {
    setImpactResult(null);
    setRightPanel(selectedEntity ? 'details' : 'simulator');
  }, [selectedEntity]);

  const filteredEntities = entityFilter.trim()
    ? entities.filter(
        (e) =>
          e.name.toLowerCase().includes(entityFilter.toLowerCase()) ||
          e.type.toLowerCase().includes(entityFilter.toLowerCase()) ||
          e.description.toLowerCase().includes(entityFilter.toLowerCase())
      )
    : entities;

  return (
    <div className="flex flex-col h-screen bg-gray-50 font-sans">
      {/* Top bar */}
      <header className="flex items-center gap-4 px-5 py-3 bg-white border-b border-gray-200 shadow-sm z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center text-white font-bold text-lg">
            🔍
          </div>
          <div>
            <div className="font-bold text-gray-900 text-base leading-tight">
              Security Impact Visualizer
            </div>
            <div className="text-xs text-gray-400 leading-tight">
              Simulate changes &amp; assess blast radius
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="ml-4 flex-1 max-w-xs">
          <input
            type="text"
            placeholder="Filter entities..."
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
            className="w-full text-sm px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-400"
          />
        </div>

        {/* Stats */}
        <div className="ml-auto flex items-center gap-4 text-xs text-gray-500">
          <span>
            <strong className="text-gray-700">{entities.length}</strong> entities
          </span>
          <span>
            <strong className="text-gray-700">{relationships.length}</strong> relationships
          </span>
          {impactResult && (
            <span className="px-2 py-1 bg-orange-50 border border-orange-200 rounded text-orange-700 font-semibold">
              {impactResult.summary.totalAffected} impacted
            </span>
          )}
        </div>
      </header>

      {/* Legend bar */}
      <div className="px-5 py-2 bg-white border-b border-gray-100">
        <Legend />
      </div>

      {/* Main content */}
      <div className="flex flex-1 min-h-0">
        {/* Graph */}
        <div className="flex-1 min-w-0">
          <ImpactGraph
            entities={filteredEntities}
            relationships={relationships}
            selectedEntityId={selectedEntityId}
            impactResult={impactResult}
            onSelectEntity={handleSelectEntity}
          />
        </div>

        {/* Right sidebar */}
        <div className="w-80 flex flex-col border-l border-gray-200 bg-white min-h-0">
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            {(
              [
                { key: 'simulator', label: 'Simulate' },
                { key: 'details', label: 'Details' },
                { key: 'impact', label: 'Impact', badge: impactResult?.summary.totalAffected },
              ] as { key: RightPanel; label: string; badge?: number }[]
            ).map(({ key, label, badge }) => (
              <button
                key={key}
                onClick={() => setRightPanel(key)}
                className={`flex-1 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                  rightPanel === key
                    ? 'border-sky-500 text-sky-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {label}
                {badge !== undefined && badge > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-bold">
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Panel content */}
          <div className="flex-1 min-h-0 overflow-hidden">
            {rightPanel === 'simulator' && (
              <ChangeSimulator
                entity={selectedEntity}
                selectedChangeType={changeType}
                onChangeTypeSelect={setChangeType}
                onRunAnalysis={handleRunAnalysis}
                onClear={handleClear}
                hasResult={!!impactResult}
              />
            )}
            {rightPanel === 'details' && (
              <EntityDetails
                entity={selectedEntity}
                relationships={relationships}
                allEntities={entities}
                onClose={() => setRightPanel('simulator')}
              />
            )}
            {rightPanel === 'impact' && impactResult && (
              <ImpactSummary result={impactResult} />
            )}
            {rightPanel === 'impact' && !impactResult && (
              <div className="p-4 text-center text-gray-400 text-sm">
                <div className="text-3xl mb-2">📊</div>
                <p>Run an impact analysis first</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
