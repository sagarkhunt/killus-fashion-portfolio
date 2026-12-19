import React, { useState, useRef } from 'react';
import { useShop } from '../context/ShopContext';
import {
  X,
  FileSpreadsheet,
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Info,
  ShieldCheck,
  Eye,
  Check,
} from 'lucide-react';
import {
  parseAndValidateExcel,
  mergeImportedProducts,
  ExcelImportResult,
  ExcelMergeReport,
} from '../services/excelService';
import { handleImgError, resolveProductImage } from '../utils/imageResolver';

export const ExcelManagerModal: React.FC = () => {
  const {
    products,
    excelMetadata,
    isExcelManagerOpen,
    setIsExcelManagerOpen,
    importExcelProducts,
    resetToDefaultExcel,
    downloadCurrentExcel,
    downloadBlankTemplate,
  } = useShop();

  const [activeTab, setActiveTab] = useState<'upload' | 'preview' | 'help'>('upload');
  const [isProcessing, setIsProcessing] = useState(false);
  const [importResult, setImportResult] = useState<ExcelImportResult | null>(null);
  const [syncMode, setSyncMode] = useState<'merge' | 'replace'>('merge');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewDiff: ExcelMergeReport | null =
    importResult && importResult.products.length > 0
      ? mergeImportedProducts(products, importResult.products, syncMode)
      : null;

  if (!isExcelManagerOpen) return null;

  const handleClose = () => {
    setIsExcelManagerOpen(false);
    setImportResult(null);
    setSelectedFile(null);
    setSuccessToast(null);
  };

  const handleFileSelect = async (file: File) => {
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      alert('Please upload a valid Excel spreadsheet (.xlsx or .xls)');
      return;
    }

    setSelectedFile(file);
    setIsProcessing(true);
    setSuccessToast(null);

    try {
      const result = await parseAndValidateExcel(file, file.name);
      setImportResult(result);
      if (result.success || result.validCount > 0) {
        setActiveTab('preview');
      }
    } catch (err: any) {
      alert(`Error reading Excel file: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleApplyImport = () => {
    if (!importResult || importResult.products.length === 0) return;

    const report = importExcelProducts(
      importResult.products,
      selectedFile?.name || 'killus_fashion_products.xlsx',
      syncMode,
      importResult.categories
    );
    setSuccessToast(
      `Synced ${report.mergedProducts.length} catalog products (${report.insertedCount} added, ${report.updatedCount} updated, ${report.deactivatedCount} deactivated, ${report.deletedCount} removed)!`
    );

    setTimeout(() => {
      handleClose();
    }, 1800);
  };

  const handleDownload = async (exportType: 'all' | 'catalog' | 'variants' = 'all') => {
    try {
      await downloadCurrentExcel(undefined, exportType);
    } catch (err: any) {
      alert(`Download failed: ${err.message}`);
    }
  };

  const handleDownloadBlank = async () => {
    try {
      await downloadBlankTemplate('killus_fashion_blank_template.xlsx');
    } catch (err: any) {
      alert(`Download failed: ${err.message}`);
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to restore the default Killus Fashion Excel catalog? Any custom uploaded edits will be reset.')) {
      resetToDefaultExcel();
      setSuccessToast('Catalog restored to default Excel dataset!');
      setImportResult(null);
      setSelectedFile(null);
      setTimeout(() => {
        setSuccessToast(null);
      }, 2500);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm animate-fade-in overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-[#120E24] via-[#21143D] to-[#120E24] text-white p-5 sm:p-6 border-b border-amber-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-[#E11D48] to-amber-500 flex items-center justify-center text-white shadow-lg shadow-rose-900/30">
              <FileSpreadsheet className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-display font-black uppercase tracking-wider text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/30">
                  Data Management
                </span>
                <span className="text-[10px] font-display font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Excel Source of Truth
                </span>
              </div>
              <h2 className="text-lg sm:text-2xl font-display font-black text-white mt-0.5">
                Killus Fashion Excel Manager
              </h2>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors"
            title="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Current Status Strip */}
        <div className="bg-amber-50/70 border-b border-amber-200/60 px-5 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs font-sans">
          <div className="flex items-center gap-2 text-amber-900">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>
              Active Catalog: <strong className="font-semibold text-killus-black">{products.length} Products</strong> mapped via stable IDs
            </span>
            <span className="text-gray-400">|</span>
            <span className="text-gray-600 truncate max-w-[200px] sm:max-w-xs">
              File: <code className="bg-white px-1.5 py-0.5 rounded border border-amber-200">{excelMetadata.filename || 'killus_fashion_products.xlsx'}</code>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadBlank}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-display font-bold transition-all shadow-xs hover:scale-105 cursor-pointer"
              title="Download Blank Format Sheet (.xlsx) with pre-configured headers and sample rows"
            >
              <Download size={13} className="text-white" />
              <span>Blank Format (.xlsx)</span>
            </button>

            <button
              onClick={() => handleDownload('all')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-100/60 border border-amber-300 text-amber-900 text-xs font-display font-bold transition-colors shadow-xs"
              title="Download Master Catalog with Style Code & SKU ID + Color & Size Matrix"
            >
              <Download size={13} className="text-[#E11D48]" />
              <span>Download Excel (.xlsx)</span>
            </button>

            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 text-xs font-display font-bold transition-colors shadow-xs"
              title="Reset back to default catalog"
            >
              <RefreshCw size={12} className="text-gray-500" />
              <span>Reset Default</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-200 px-6 pt-3 gap-6 text-sm font-display font-bold bg-gray-50/50">
          <button
            onClick={() => setActiveTab('upload')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'upload'
                ? 'border-[#E11D48] text-[#E11D48]'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <Upload size={15} />
            <span>Upload & Validate</span>
          </button>

          <button
            onClick={() => setActiveTab('preview')}
            disabled={!importResult}
            className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'preview'
                ? 'border-[#E11D48] text-[#E11D48]'
                : importResult
                ? 'border-transparent text-gray-500 hover:text-gray-800'
                : 'border-transparent text-gray-300 cursor-not-allowed'
            }`}
          >
            <Eye size={15} />
            <span>Validation & Preview</span>
            {importResult && (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  importResult.errorCount === 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                }`}
              >
                {importResult.validCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('help')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'help'
                ? 'border-[#E11D48] text-[#E11D48]'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <Info size={15} />
            <span>Format Guidelines</span>
          </button>
        </div>

        {/* Success Toast */}
        {successToast && (
          <div className="mx-6 mt-4 p-3.5 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-center gap-2.5 text-emerald-800 text-xs font-sans animate-fade-in">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <span className="font-semibold">{successToast}</span>
          </div>
        )}

        {/* Modal Body Content */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: UPLOAD */}
          {activeTab === 'upload' && (
            <div className="space-y-6">
              {/* Drag & Drop Zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-[#E11D48] bg-rose-50/50 scale-[0.99]'
                    : 'border-gray-300 hover:border-gray-400 bg-gray-50/50 hover:bg-gray-50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx, .xls"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      handleFileSelect(e.target.files[0]);
                    }
                  }}
                />

                <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-4 shadow-inner">
                  {isProcessing ? (
                    <RefreshCw size={28} className="animate-spin text-[#E11D48]" />
                  ) : (
                    <FileSpreadsheet size={28} />
                  )}
                </div>

                <h3 className="text-base sm:text-lg font-display font-black text-gray-900 mb-1">
                  {isProcessing ? 'Validating Excel File...' : 'Drop your updated Excel file here'}
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 font-sans max-w-md mx-auto mb-4">
                  Drag and drop a <strong>.xlsx</strong> file, or click to browse from your computer. Changes will instantly synchronize both the listing and individual product details.
                </p>

                <div className="inline-flex items-center gap-2 bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-display font-bold py-2.5 px-6 rounded-full shadow-md transition-transform hover:scale-105">
                  <Upload size={14} />
                  <span>Select Excel Spreadsheet (.xlsx)</span>
                </div>
              </div>

              {/* Quick Actions Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Card 1: Blank Format Sheet */}
                <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200 shadow-xs flex flex-col justify-between">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="p-2.5 rounded-xl bg-emerald-600 text-white shrink-0 shadow-sm">
                      <FileSpreadsheet size={18} />
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-sm text-emerald-950 mb-0.5">
                        Blank Format Sheet
                      </h4>
                      <p className="text-xs text-emerald-900/80 leading-relaxed">
                        Download pre-formatted empty template with <strong>Style Code</strong>, <strong>SKU ID</strong>, Color &amp; Size columns and sample guide rows.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleDownloadBlank}
                    className="w-full text-xs font-display font-bold text-white bg-emerald-600 hover:bg-emerald-700 py-2 px-3 rounded-xl shadow-xs inline-flex items-center justify-center gap-1.5 transition-all hover:scale-[1.02] cursor-pointer"
                  >
                    <Download size={13} />
                    <span>Download Blank Format (.xlsx)</span>
                  </button>
                </div>

                {/* Card 2: Current Catalog Data */}
                <div className="p-4 bg-white rounded-2xl border border-gray-200 shadow-xs flex flex-col justify-between">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="p-2.5 rounded-xl bg-rose-50 text-[#E11D48] shrink-0">
                      <Download size={18} />
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-sm text-gray-900 mb-0.5">
                        Current Store Data
                      </h4>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        Export all {products.length} live products with Style Code, SKU ID, and active prices to view or edit.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <button
                      onClick={() => handleDownload('all')}
                      className="w-full text-xs font-display font-bold text-[#E11D48] bg-rose-50 hover:bg-rose-100/80 border border-rose-200 py-1.5 px-3 rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      title="Download Complete Catalog & Variant Matrix"
                    >
                      <Download size={12} />
                      <span>Export All Products (.xlsx)</span>
                    </button>
                  </div>
                </div>

                {/* Card 3: Automated Validation */}
                <div className="p-4 bg-white rounded-2xl border border-gray-200 shadow-xs flex flex-col justify-between">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
                      <ShieldCheck size={18} />
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-sm text-gray-900 mb-0.5">
                        Format Guidelines
                      </h4>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        Learn which columns are required, how sizes and multiple image poses are formatted, and column aliases.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('help')}
                    className="w-full text-xs font-display font-bold text-blue-700 bg-blue-50 hover:bg-blue-100/80 border border-blue-200 py-1.5 px-3 rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>View Supported Columns</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VALIDATION & PREVIEW */}
          {activeTab === 'preview' && importResult && (
            <div className="space-y-6">
              {/* Status Banner */}
              <div
                className={`p-4 rounded-2xl border flex items-start gap-3 ${
                  importResult.errorCount === 0
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-red-50 border-red-300 text-red-900'
                }`}
              >
                {importResult.errorCount === 0 ? (
                  <CheckCircle2 size={20} className="text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle size={20} className="text-red-600 shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <h4 className="font-display font-bold text-sm">
                    {importResult.errorCount === 0
                      ? 'Excel File Validated Successfully!'
                      : 'Validation Issues Found in Excel File'}
                  </h4>
                  <p className="text-xs mt-0.5 font-sans opacity-90">
                    {importResult.errorCount === 0
                      ? `Found ${importResult.validCount} valid products ready to import. Both listing cards and product details will be updated immediately upon confirmation.`
                      : `Found ${importResult.errorCount} blocking errors. Please resolve the errors below before applying to store.`}
                  </p>
                </div>
              </div>

              {/* Metric Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-200 text-center">
                  <span className="block text-xl font-display font-black text-gray-900">
                    {importResult.totalRows}
                  </span>
                  <span className="text-[11px] font-sans text-gray-500 uppercase tracking-wider font-semibold">
                    Rows Scanned
                  </span>
                </div>

                <div className="bg-emerald-50 p-3.5 rounded-2xl border border-emerald-200 text-center">
                  <span className="block text-xl font-display font-black text-emerald-700">
                    {importResult.validCount}
                  </span>
                  <span className="text-[11px] font-sans text-emerald-600 uppercase tracking-wider font-semibold">
                    Valid Products
                  </span>
                </div>

                <div className="bg-amber-50 p-3.5 rounded-2xl border border-amber-200 text-center">
                  <span className="block text-xl font-display font-black text-amber-700">
                    {importResult.duplicateCount}
                  </span>
                  <span className="text-[11px] font-sans text-amber-600 uppercase tracking-wider font-semibold">
                    Merged Duplicates
                  </span>
                </div>

                <div className={`p-3.5 rounded-2xl border text-center ${importResult.errorCount > 0 ? 'bg-red-50 border-red-200 text-red-700' : 'bg-gray-50 border-gray-200 text-gray-500'}`}>
                  <span className="block text-xl font-display font-black">
                    {importResult.errorCount}
                  </span>
                  <span className="text-[11px] font-sans uppercase tracking-wider font-semibold">
                    Errors
                  </span>
                </div>
              </div>

              {/* Issues List (if any) */}
              {importResult.issues.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
                  <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-200 flex items-center justify-between text-xs font-display font-bold text-gray-700">
                    <span>Validation Log ({importResult.issues.length})</span>
                    <span className="text-gray-400 font-sans font-normal">
                      {importResult.warningCount} Warnings • {importResult.errorCount} Errors
                    </span>
                  </div>
                  <div className="max-h-48 overflow-y-auto divide-y divide-gray-100 text-xs font-sans">
                    {importResult.issues.map((issue, idx) => (
                      <div key={idx} className="p-3 flex items-start gap-2.5 hover:bg-gray-50">
                        {issue.type === 'error' ? (
                          <AlertCircle size={15} className="text-red-500 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle size={15} className="text-amber-500 shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <span className="font-semibold text-gray-900">
                            Row {issue.row} {issue.productId && `(${issue.productId})`}:
                          </span>{' '}
                          <span className="text-gray-600">{issue.message}</span>
                        </div>
                        <span
                          className={`text-[10px] font-display font-bold uppercase px-2 py-0.5 rounded-full ${
                            issue.type === 'error'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {issue.field}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sync Mode & Diff Preview */}
              {previewDiff && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-display font-bold text-gray-800">
                      Catalog Synchronization Mode (Matches by Product ID or SKU)
                    </span>
                    <div className="inline-flex rounded-xl border border-gray-200 bg-white p-0.5 text-[11px] font-display font-bold">
                      <button
                        type="button"
                        onClick={() => setSyncMode('merge')}
                        className={`px-3 py-1 rounded-lg transition-colors ${
                          syncMode === 'merge' ? 'bg-emerald-600 text-white' : 'text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        Merge & Update (Keep Unlisted)
                      </button>
                      <button
                        type="button"
                        onClick={() => setSyncMode('replace')}
                        className={`px-3 py-1 rounded-lg transition-colors ${
                          syncMode === 'replace' ? 'bg-rose-600 text-white' : 'text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        Full Replace (Remove Unlisted)
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[11px] font-sans">
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2 text-emerald-800 font-bold">
                      +{previewDiff.insertedCount} New Added
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-2 text-blue-800 font-bold">
                      ~{previewDiff.updatedCount} Updated
                    </div>
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-2 text-amber-800 font-bold">
                      {previewDiff.deactivatedCount} Deactivated
                    </div>
                    <div className="bg-rose-50 border border-rose-200 rounded-xl p-2 text-rose-800 font-bold">
                      -{previewDiff.deletedCount} Removed
                    </div>
                  </div>
                </div>
              )}

              {/* Products Preview Table */}
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-200 flex items-center justify-between text-xs font-display font-bold text-gray-700">
                  <span>Product Data Preview (Showing top {Math.min(5, importResult.products.length)} of {importResult.products.length})</span>
                  <span className="text-emerald-600 flex items-center gap-1 font-semibold">
                    <Check size={12} /> Ready
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-sans">
                    <thead className="bg-gray-50/70 text-gray-500 font-display font-bold text-[10px] uppercase border-b border-gray-200">
                      <tr>
                        <th className="px-3 py-2">Style Code</th>
                        <th className="px-3 py-2">SKU ID</th>
                        <th className="px-3 py-2">Color</th>
                        <th className="px-3 py-2">Image</th>
                        <th className="px-3 py-2">Name</th>
                        <th className="px-3 py-2">Price</th>
                        <th className="px-3 py-2">Sizes</th>
                        <th className="px-3 py-2">Stock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {importResult.products.slice(0, 8).map((p) => (
                        <tr key={p.id} className="hover:bg-gray-50/50">
                          <td className="px-3 py-2 font-mono text-[11px] font-bold text-rose-600 whitespace-nowrap">
                            {p.styleCode || 'AUTO'}
                          </td>
                          <td className="px-3 py-2 font-mono text-[11px] font-bold text-indigo-600 whitespace-nowrap">
                            {p.skuId || 'AUTO'}
                          </td>
                          <td className="px-3 py-2 font-medium text-gray-700 text-[11px] whitespace-nowrap">
                            {p.color}
                          </td>
                          <td className="px-3 py-2">
                            <img
                              src={resolveProductImage(p.image, p)}
                              alt={p.name}
                              onError={(e) => handleImgError(e, p)}
                              className="w-8 h-8 rounded-lg object-cover border border-gray-200"
                            />
                          </td>
                          <td className="px-3 py-2 font-medium text-gray-900 max-w-[180px] truncate" title={p.name}>
                            {p.name}
                          </td>
                          <td className="px-3 py-2 font-display font-bold text-gray-900">
                            ₹{p.price}
                          </td>
                          <td className="px-3 py-2 text-gray-600 text-[11px] max-w-[140px] truncate" title={(p.sizes || []).join(', ')}>
                            {(p.sizes || []).join(', ')}
                          </td>
                          <td className="px-3 py-2">
                            <span
                              className={`text-[9px] font-display font-bold px-2 py-0.5 rounded-full ${
                                p.availabilityStatus === 'Deleted' || p.availabilityStatus === 'Inactive'
                                  ? 'bg-amber-100 text-amber-800'
                                  : p.inStock
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {p.availabilityStatus || (p.inStock ? 'Active' : 'Out of Stock')}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => {
                    setImportResult(null);
                    setSelectedFile(null);
                    setActiveTab('upload');
                  }}
                  className="px-5 py-2.5 rounded-full border border-gray-300 text-gray-700 text-xs font-display font-bold hover:bg-gray-100 transition-colors"
                >
                  Choose Another File
                </button>

                <button
                  onClick={handleApplyImport}
                  disabled={importResult.validCount === 0}
                  className="px-6 py-2.5 rounded-full bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-display font-bold shadow-lg shadow-rose-900/20 transition-all hover:scale-105 inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Check size={14} />
                  <span>
                    Apply Changes ({previewDiff ? previewDiff.mergedProducts.length : importResult.validCount} Total in Catalog)
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: GUIDELINES & SCHEMA */}
          {activeTab === 'help' && (
            <div className="space-y-6 text-sm font-sans">
              {/* Blank Format Download Banner */}
              <div className="p-4 bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-300 rounded-2xl flex items-center justify-between gap-4 flex-wrap shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <FileSpreadsheet size={20} />
                  </div>
                  <div>
                    <h4 className="font-display font-black text-sm text-gray-900">
                      Download Official Blank Format Sheet (.xlsx)
                    </h4>
                    <p className="text-xs text-gray-600 mt-0.5 font-sans">
                      Pre-formatted Excel sheet with Style Code, SKU ID, Category, Sizes, Images, and example rows ready for data entry.
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleDownloadBlank}
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-display font-bold py-2.5 px-5 rounded-xl shadow-md transition-all hover:scale-105 cursor-pointer"
                >
                  <Download size={14} />
                  <span>Download Blank Sheet (.xlsx)</span>
                </button>
              </div>

              <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-2xl flex items-start gap-3">
                <Info size={18} className="text-blue-600 shrink-0 mt-0.5" />
                <div className="text-xs text-blue-900">
                  <h4 className="font-display font-bold text-sm mb-1">
                    How Excel Data Management Works:
                  </h4>
                  <p className="leading-relaxed">
                    1. When you edit product fields in your Excel file (e.g. Title, Price, Description, Fabric, Sizes, Images), the changes automatically propagate to <strong>both the brand listing page and individual product details modal</strong>.
                    <br />
                    2. Use the stable <strong>Product ID</strong> (e.g., <code>lotus-3618382</code>) to map each product safely without creating duplicates.
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-200 font-display font-bold text-xs text-gray-700">
                  Supported Excel Columns & Aliases
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-sans">
                    <thead className="bg-gray-50/50 text-[10px] font-display uppercase font-bold text-gray-500 border-b border-gray-200">
                      <tr>
                        <th className="px-3 py-2">Column Name</th>
                        <th className="px-3 py-2">Required?</th>
                        <th className="px-3 py-2">Example Value</th>
                        <th className="px-3 py-2">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      <tr>
                        <td className="px-3 py-2 font-mono font-bold text-rose-600">Style Code</td>
                        <td className="px-3 py-2 text-emerald-600 font-bold">Supported</td>
                        <td className="px-3 py-2 font-mono text-gray-500">KF-STYLE-3618382</td>
                        <td className="px-3 py-2 text-gray-600">Style / design family identifier. Auto-generated if omitted.</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-mono font-bold text-indigo-600">SKU ID</td>
                        <td className="px-3 py-2 text-emerald-600 font-bold">Supported</td>
                        <td className="px-3 py-2 font-mono text-gray-500">KF-3618382-BLA-BEI</td>
                        <td className="px-3 py-2 text-gray-600">Unique Stock Keeping Unit (Color &amp; Size-wise). Auto-generated if omitted.</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-mono font-bold text-gray-900">Product ID</td>
                        <td className="px-3 py-2 text-rose-600 font-bold">Yes</td>
                        <td className="px-3 py-2 font-mono text-gray-500">lotus-3618382</td>
                        <td className="px-3 py-2 text-gray-600">Stable unique identifier used for product deep-links</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-mono font-bold text-gray-900">Product Name</td>
                        <td className="px-3 py-2 text-rose-600 font-bold">Yes</td>
                        <td className="px-3 py-2 text-gray-500">Boys Ribbed Mandarin Collar Shirt...</td>
                        <td className="px-3 py-2 text-gray-600">Displays on listing cards and details header</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-mono font-bold text-gray-900">Current Price (INR)</td>
                        <td className="px-3 py-2 text-rose-600 font-bold">Yes</td>
                        <td className="px-3 py-2 text-gray-500">280</td>
                        <td className="px-3 py-2 text-gray-600">Active selling price in Rupees</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-mono font-bold text-gray-900">Primary Image URL</td>
                        <td className="px-3 py-2 text-rose-600 font-bold">Yes</td>
                        <td className="px-3 py-2 text-gray-500">/assets/products/kf-3618382-bla-bei/main.jpg</td>
                        <td className="px-3 py-2 text-gray-600">Local asset path or valid image URL for main card photo</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-mono font-bold text-gray-900">Category</td>
                        <td className="px-3 py-2 text-gray-400">Optional</td>
                        <td className="px-3 py-2 text-gray-500">boys-clothing / girls-coord</td>
                        <td className="px-3 py-2 text-gray-600">Used for filter tabs</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-mono font-bold text-gray-900">Gallery Image URLs</td>
                        <td className="px-3 py-2 text-gray-400">Optional</td>
                        <td className="px-3 py-2 text-gray-500">url1 ; url2 ; url3</td>
                        <td className="px-3 py-2 text-gray-600">Semicolon-separated photoshoot poses for the detail gallery</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-mono font-bold text-gray-900">Sizes</td>
                        <td className="px-3 py-2 text-gray-400">Optional</td>
                        <td className="px-3 py-2 text-gray-500">2-3Y, 3-4Y, 4-5Y, 5-6Y</td>
                        <td className="px-3 py-2 text-gray-600">Comma-separated available sizes</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-mono font-bold text-gray-900">Availability Status</td>
                        <td className="px-3 py-2 text-gray-400">Optional</td>
                        <td className="px-3 py-2 text-gray-500">Active / Out of Stock / Inactive / Deleted</td>
                        <td className="px-3 py-2 text-gray-600">Inactive hides from shoppers; Deleted removes on import</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-mono font-bold text-gray-900">Display Order / Subcategory</td>
                        <td className="px-3 py-2 text-gray-400">Optional</td>
                        <td className="px-3 py-2 text-gray-500">1 / Boys&apos; Co-Ord Sets</td>
                        <td className="px-3 py-2 text-gray-600">Controls catalog sort rank and subcategory display</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-mono font-bold text-gray-900">Key Features</td>
                        <td className="px-3 py-2 text-gray-400">Optional</td>
                        <td className="px-3 py-2 text-gray-500">Feature 1 ; Feature 2</td>
                        <td className="px-3 py-2 text-gray-600">Semicolon-separated bullet points in product detail tab</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
