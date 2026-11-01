import React, { useState } from 'react';
import {
  X,
  QrCode,
  Search,
  Scan,
  Shield,
  Clock,
  Building2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { api } from '../api.js';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFile: (fileId: string) => void;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  onSelectFile
}) => {
  const [fileIdInput, setFileIdInput] = useState('');
  const [scanning, setScanning] = useState(false);
  const [publicData, setPublicData] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const sampleIds = ['AMC-RD-2026-0042', 'AMC-WS-2026-0089', 'AMC-TP-2026-0015', 'AMC-HL-2026-0077'];

  const handleLookup = async (idToLook: string) => {
    const id = idToLook.trim();
    if (!id) return;

    setError(null);
    setScanning(true);
    setPublicData(null);

    // Simulate camera scan delay
    setTimeout(async () => {
      try {
        const res = await api.getPublicTracking(id);
        setPublicData(res);
      } catch (err: any) {
        setError(err.message || `File ${id} not found in municipal registry`);
      } finally {
        setScanning(false);
      }
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden my-6">
        {/* Header */}
        <div className="bg-[#0B2545] text-white px-6 py-4 flex items-center justify-between border-b border-[#134074]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-amber-300">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-base tracking-tight">QR Code Docket Scanner</h2>
              <div className="text-[11px] text-blue-200">
                Ahmedabad Municipal Corporation • File Tracking Service
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Virtual Scanner Viewfinder */}
          <div className="relative bg-slate-950 rounded-xl p-6 text-center text-white overflow-hidden border border-slate-800 flex flex-col items-center justify-center min-h-[160px]">
            {/* Viewfinder crosshairs */}
            <div className="absolute inset-4 border border-blue-400/40 rounded-lg pointer-events-none flex flex-col justify-between">
              <div className="flex justify-between p-1">
                <span className="w-4 h-4 border-t-2 border-l-2 border-amber-400" />
                <span className="w-4 h-4 border-t-2 border-r-2 border-amber-400" />
              </div>
              <div className="flex justify-between p-1">
                <span className="w-4 h-4 border-b-2 border-l-2 border-amber-400" />
                <span className="w-4 h-4 border-b-2 border-r-2 border-amber-400" />
              </div>
            </div>

            {scanning ? (
              <div className="space-y-2 relative z-10">
                <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto" />
                <div className="text-xs text-amber-300 font-mono tracking-wider">
                  DECODING MUNICIPAL QR PAYLOAD...
                </div>
              </div>
            ) : (
              <div className="space-y-2 relative z-10">
                <Scan className="w-8 h-8 text-blue-400 mx-auto animate-pulse" />
                <div className="text-xs text-slate-300">
                  Align camera with file docket QR sticker or enter Docket ID below
                </div>
              </div>
            )}
          </div>

          {/* Manual Entry or Sample Quick-Click */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLookup(fileIdInput);
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={fileIdInput}
                onChange={(e) => setFileIdInput(e.target.value)}
                placeholder="Enter Docket ID (e.g. AMC-RD-2026-0042)"
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              disabled={scanning}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              Scan / Lookup
            </button>
          </form>

          {/* Sample Dockets for SIH Demo Evaluation */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-slate-500">
              Quick Test Sample Dockets:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {sampleIds.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setFileIdInput(id);
                    handleLookup(id);
                  }}
                  className="font-mono text-[11px] bg-slate-100 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 text-slate-700 px-2 py-1 rounded border border-slate-200 transition-colors"
                >
                  {id}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Public Tracking Result Card */}
          {publicData && (
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <div>
                  <span className="font-mono font-bold text-sm text-blue-900">
                    {publicData.id}
                  </span>
                  <div className="text-[10px] text-slate-500">{publicData.departmentName} · {publicData.wardName}</div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                  {publicData.stageName}
                </span>
              </div>

              <div>
                <span className="font-semibold text-slate-800">{publicData.title}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-400">Inward Date:</span>
                  <div className="font-mono text-slate-700">
                    {new Date(publicData.submissionDate).toLocaleDateString()}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">Target SLA:</span>
                  <div className="font-mono text-slate-700">
                    {new Date(publicData.deadlineDate).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                <span className="text-[10px] text-slate-400">
                  Citizen Public Milestone View (Safeguarded)
                </span>
                <button
                  onClick={() => {
                    onClose();
                    onSelectFile(publicData.id);
                  }}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                >
                  <span>Open Full Docket</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
