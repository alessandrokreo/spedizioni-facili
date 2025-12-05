import React, { useState, useEffect } from 'react';
import { Upload, Package, ArrowRight, AlertCircle, FileText, CheckCircle2, Zap, Settings2 } from 'lucide-react';
import { parseOrderData } from './services/geminiService';
import { ShippingAddress, ParseStatus, CourierMapping } from './types';
import FocusView from './components/FocusView';
import CourierSettings from './components/CourierSettings';

const DEFAULT_MAPPING: CourierMapping = {
  courierName: "",
  fullNameSelector: "",
  companySelector: "",
  addressLine1Selector: "",
  addressLine2Selector: "",
  citySelector: "",
  provinceSelector: "",
  postalCodeSelector: "",
  countrySelector: "",
  phoneNumberSelector: "",
  emailSelector: ""
};

const App: React.FC = () => {
  const [rawData, setRawData] = useState<string>('');
  const [mimeType, setMimeType] = useState<string>('text/plain');
  const [fileName, setFileName] = useState<string>('');
  const [parsedData, setParsedData] = useState<ShippingAddress[]>([]);
  const [status, setStatus] = useState<ParseStatus>(ParseStatus.IDLE);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeOrderIndex, setActiveOrderIndex] = useState<number | null>(null);
  
  // Automation State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [courierMapping, setCourierMapping] = useState<CourierMapping>(() => {
    const saved = localStorage.getItem('courier_mapping');
    return saved ? JSON.parse(saved) : DEFAULT_MAPPING;
  });

  const handleSaveMapping = (mapping: CourierMapping) => {
    setCourierMapping(mapping);
    localStorage.setItem('courier_mapping', JSON.stringify(mapping));
    setIsSettingsOpen(false);
  };

  const processFile = (file: File) => {
    setFileName(file.name);
    setParsedData([]);
    setStatus(ParseStatus.IDLE);

    const reader = new FileReader();
    
    if (file.type === 'application/pdf') {
      setMimeType('application/pdf');
      reader.onload = (event) => {
        if (event.target?.result) {
          // readAsDataURL returns "data:application/pdf;base64,..."
          // We need to strip the prefix for the API or keep it for preview, 
          // but for now let's store the raw base64 part for the service.
          const result = event.target.result as string;
          const base64Data = result.split(',')[1];
          setRawData(base64Data);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setMimeType('text/plain');
      reader.onload = (event) => {
        if (event.target?.result) {
          setRawData(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
  };

  const processData = async () => {
    if (!rawData) return;
    setStatus(ParseStatus.PARSING);
    setErrorMsg(null);
    try {
      const results = await parseOrderData(rawData, mimeType);
      setParsedData(results);
      setStatus(ParseStatus.SUCCESS);
    } catch (error) {
      console.error(error);
      setStatus(ParseStatus.ERROR);
      setErrorMsg("Errore nell'elaborazione dei dati. Verifica la chiave API o il formato del file.");
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800">
      
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-lg">
              <Package size={24} />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-600">
              SpedizioniFacili AI
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 bg-gray-50 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Settings2 size={16} />
              <span className="hidden sm:inline">Configura Corriere</span>
            </button>
            <div className="text-xs text-gray-400 hidden md:block border-l pl-4">
              Gemini AI Powered
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Intro Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Automazione Lettere di Vettura</h1>
          <p className="text-lg text-gray-600 max-w-3xl">
            Carica i file degli ordini (PDF, CSV, Excel), lascia che l'AI normalizzi i dati e utilizza i nostri 
            <span className="text-indigo-600 font-medium"> Script di Automazione</span> per compilare i moduli dei corrieri in un colpo solo.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input */}
          <div className="lg:col-span-4 space-y-6">
            <div 
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
                rawData ? 'border-blue-300 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
              }`}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <input 
                type="file" 
                onChange={handleFileChange} 
                className="hidden" 
                id="file-upload" 
                accept=".csv,.txt,.json,.pdf"
              />
              
              <div className="flex flex-col items-center justify-center gap-3">
                <div className={`p-4 rounded-full ${rawData ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
                   {rawData ? <FileText size={32} /> : <Upload size={32} />}
                </div>
                {rawData ? (
                  <div>
                    <p className="font-semibold text-gray-800">File caricato</p>
                    <p className="text-xs text-gray-500 mt-1 max-w-[200px] truncate mx-auto">{fileName}</p>
                    <label htmlFor="file-upload" className="text-sm text-blue-600 hover:underline cursor-pointer mt-2 block">
                      Cambia file
                    </label>
                  </div>
                ) : (
                  <div>
                    <label htmlFor="file-upload" className="text-lg font-medium text-blue-600 cursor-pointer hover:underline">
                      Clicca per caricare
                    </label>
                    <p className="text-gray-500 mt-1">PDF, CSV, TXT supportati</p>
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={processData}
              disabled={!rawData || status === ParseStatus.PARSING}
              className={`w-full py-4 px-6 rounded-xl flex items-center justify-center gap-2 font-bold text-white shadow-lg transition-all ${
                !rawData 
                  ? 'bg-gray-300 cursor-not-allowed' 
                  : status === ParseStatus.PARSING
                    ? 'bg-indigo-400 cursor-wait'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:scale-[1.02]'
              }`}
            >
              {status === ParseStatus.PARSING ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analisi AI in corso...
                </>
              ) : (
                <>
                  <Zap size={20} />
                  Elabora Ordini
                </>
              )}
            </button>

            {status === ParseStatus.ERROR && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-start gap-3">
                <AlertCircle size={20} className="mt-0.5 shrink-0" />
                <p className="text-sm">{errorMsg}</p>
              </div>
            )}
            
            {/* Quick Tips */}
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                Come funziona l'Auto-Fill
              </h3>
              <ul className="space-y-3 text-sm text-gray-600">
                <li className="flex gap-2">
                  <span className="font-bold text-gray-400">1.</span>
                  <p>Clicca <span className="font-bold text-gray-600">Configura Corriere</span> e inserisci gli ID dei campi del sito web.</p>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-gray-400">2.</span>
                  <p>Carica il file PDF o CSV degli ordini.</p>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-gray-400">3.</span>
                  <p>Apri un ordine, clicca <span className="font-bold text-indigo-600">Copia Script Console</span>.</p>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-gray-400">4.</span>
                  <div>
                    <p>Vai sul corriere, premi <span className="bg-gray-100 px-1 border rounded">F12</span>, vai su <strong>Console</strong>.</p>
                    <p className="text-xs text-amber-600 mt-1 font-medium bg-amber-50 p-1 rounded">
                      ⚠️ Se appare un errore rosso, scrivi "allow pasting" e invia. Poi incolla.
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-8">
            {parsedData.length > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <CheckCircle2 size={24} className="text-green-500" />
                    {parsedData.length} Ordini Trovati
                  </h2>
                  <span className="text-sm text-gray-500">Clicca su un ordine per iniziare</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {parsedData.map((order, idx) => (
                    <div 
                      key={order.id}
                      onClick={() => setActiveOrderIndex(idx)}
                      className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-blue-300 cursor-pointer transition-all group"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-bold text-gray-800 group-hover:text-blue-600 transition-colors">
                            {order.fullName}
                          </h3>
                          <p className="text-sm text-gray-500">{order.city} ({order.province})</p>
                        </div>
                        <div className="bg-gray-100 p-2 rounded-lg group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                          <ArrowRight size={18} />
                        </div>
                      </div>
                      <div className="text-xs text-gray-500 border-t pt-3 flex gap-4">
                        <span className="truncate max-w-[150px]">{order.addressLine1}</span>
                        <span className="font-mono text-gray-400 ml-auto">{order.postalCode}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              // Empty State
              <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-gray-200 rounded-xl bg-slate-50 opacity-75">
                <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mb-4">
                  <Package size={32} className="text-gray-300" />
                </div>
                <h3 className="text-lg font-medium text-gray-400">Nessun ordine caricato</h3>
                <p className="text-gray-400 max-w-sm mt-2 text-sm">
                  Carica un PDF (fatture/ddt) o un CSV per iniziare. I dati estratti appariranno qui.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modals */}
      <CourierSettings 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveMapping}
        initialMapping={courierMapping}
      />

      {activeOrderIndex !== null && parsedData[activeOrderIndex] && (
        <FocusView 
          data={parsedData[activeOrderIndex]}
          mapping={courierMapping}
          total={parsedData.length}
          currentIndex={activeOrderIndex}
          onClose={() => setActiveOrderIndex(null)}
          onNext={() => setActiveOrderIndex(prev => (prev !== null && prev < parsedData.length - 1 ? prev + 1 : prev))}
          onPrev={() => setActiveOrderIndex(prev => (prev !== null && prev > 0 ? prev - 1 : prev))}
          onOpenSettings={() => {
            setActiveOrderIndex(null);
            setIsSettingsOpen(true);
          }}
        />
      )}
    </div>
  );
};

export default App;