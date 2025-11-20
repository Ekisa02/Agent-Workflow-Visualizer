import React, { useState, useEffect, useRef } from 'react';
import Diagram from './components/Diagram';
import { FlowStep, LogEntry, Message, Place } from './types';
import { generateAgentResponse, generateFinalResponse, searchPlacesApi, searchKnowledgeBaseApi } from './services/geminiService';
import { Terminal, Play, RotateCcw, MessageSquare, Loader2, MapPin, BookOpen } from 'lucide-react';
import { FunctionCall } from "@google/genai";

export default function App() {
  const [currentStep, setCurrentStep] = useState<FlowStep>(FlowStep.IDLE);
  const [activeBranch, setActiveBranch] = useState<'function' | 'extension' | null>(null);
  const [query, setQuery] = useState('Find ski resorts in Aspen');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [chatHistory, setChatHistory] = useState<Message[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const addLog = (source: string, message: string, type: LogEntry['type'] = 'info', details?: any) => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      source,
      message,
      type,
      details
    };
    setLogs(prev => [...prev, newLog]);
  };

  // Auto-scroll logs
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const runSimulation = async () => {
    if (isSimulating) return;
    setIsSimulating(true);
    setLogs([]); // Clear logs for fresh run
    setChatHistory([]);
    setCurrentStep(FlowStep.USER_INPUT);
    setActiveBranch(null);

    try {
      // 1. User Input
      addLog('User', `Input: "${query}"`, 'info');
      await wait(1000);

      // 2. Custom UI Processing
      setCurrentStep(FlowStep.UI_PROCESSING);
      addLog('Custom UI', 'Packaging request for Agent...', 'info');
      await wait(1000);

      // 3. Agent Processing
      setCurrentStep(FlowStep.AGENT_PROCESSING);
      addLog('Agent', 'Injecting System Prompt & Tools...', 'info');
      await wait(800);

      // 4. Model Thinking
      setCurrentStep(FlowStep.MODEL_THINKING);
      addLog('Model', 'Gemini 2.5 Flash is reasoning...', 'request');
      
      // --- API CALL TO GEMINI ---
      const initialResponse = await generateAgentResponse(query, []);
      const candidates = initialResponse.candidates;
      
      if (!candidates || candidates.length === 0) {
        throw new Error("No response from Gemini");
      }
      
      const modelPart = candidates[0].content.parts[0];
      // --------------------------

      // 5. Check for Function Call
      const functionCall = candidates[0].content.parts.find(p => p.functionCall)?.functionCall;

      if (functionCall) {
        const toolName = functionCall.name;
        addLog('Model', `Decided to call tool: ${toolName}`, 'function', functionCall.args);
        setCurrentStep(FlowStep.TOOL_DECISION);
        
        // Determine visual branch
        if (toolName === 'searchPlaces') setActiveBranch('function');
        if (toolName === 'searchKnowledgeBase') setActiveBranch('extension');

        await wait(1000);

        // 6. Function Execution
        setCurrentStep(FlowStep.FUNCTION_EXECUTION);
        addLog(activeBranch === 'extension' ? 'Extension' : 'Function', `Executing ${toolName}`, 'info', functionCall.args);
        await wait(800);

        // 7. External API Call
        setCurrentStep(FlowStep.API_CALL);
        
        // --- EXECUTE TOOL ---
        let functionResult;
        if (toolName === 'searchPlaces') {
             const location = functionCall.args['location'] as string;
             addLog('API', `Querying Google Places Mock for "${location}"...`, 'request');
             functionResult = await searchPlacesApi(location);
             addLog('API', `Received ${functionResult.length} places`, 'response', functionResult);
        } else if (toolName === 'searchKnowledgeBase') {
             const q = functionCall.args['query'] as string;
             addLog('API', `Querying Vector Search (RAG) for "${q}"...`, 'request');
             functionResult = await searchKnowledgeBaseApi(q);
             addLog('API', `Received relevant document`, 'response', { content: functionResult.substring(0, 50) + "..." });
        }
        // --------------------

        setCurrentStep(FlowStep.RESULT_PROCESSING);
        await wait(1000);

        // 8. Return to Agent/Model with Data
        setCurrentStep(FlowStep.AGENT_PROCESSING); // Back to agent context
        addLog('Agent', 'Feeding API results back to Model...', 'info');
        await wait(800);

        setCurrentStep(FlowStep.MODEL_THINKING);
        
        // --- SECOND GEMINI CALL ---
        const history = [
            { role: 'user', parts: [{ text: query }] },
            { role: 'model', parts: candidates[0].content.parts } // The part containing the function call
        ];

        const functionResponseParts = [{
            role: 'function',
            parts: [{
                functionResponse: {
                    name: toolName,
                    response: { name: toolName, content: functionResult } 
                }
            }]
        }];

        const finalRes = await generateFinalResponse(history, functionResponseParts);
        const finalText = finalRes.text;
        // --------------------------

        // 9. Final Response
        setCurrentStep(FlowStep.FINAL_RESPONSE);
        addLog('Model', 'Generated final answer', 'response', { text: finalText });
        setChatHistory(prev => [...prev, { role: 'user', text: query }, { role: 'model', text: finalText || "No text generated" }]);

      } else {
        // No tool call, just text
        setCurrentStep(FlowStep.FINAL_RESPONSE);
        const text = initialResponse.text;
        addLog('Model', 'Direct response (no tool needed)', 'response', { text });
        setChatHistory(prev => [...prev, { role: 'user', text: query }, { role: 'model', text: text || "" }]);
      }

      await wait(1000);
      setCurrentStep(FlowStep.IDLE);
      setIsSimulating(false);

    } catch (error: any) {
      console.error(error);
      addLog('Error', error.message || "An error occurred", 'error');
      setIsSimulating(false);
      setCurrentStep(FlowStep.IDLE);
    }
  };

  const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 md:p-8">
      
      {/* Header */}
      <header className="max-w-6xl mx-auto mb-8 flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Agent Architecture Visualizer</h1>
            <p className="text-slate-500 mt-1">Interactive simulation of GenAI Function Calling, Tools & Extensions</p>
        </div>
        <div className="flex items-center gap-2">
            <a href="https://ai.google.dev" target="_blank" rel="noreferrer" className="text-xs font-medium text-blue-600 hover:underline bg-blue-50 px-3 py-1 rounded-full">Powered by Gemini 2.5</a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Visualizer (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Diagram Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-1 overflow-hidden">
             <Diagram currentStep={currentStep} activeBranch={activeBranch} />
          </div>

          {/* Controls */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col gap-4">
            
            <div className="flex gap-2">
                 <button 
                    onClick={() => setQuery("Find ski resorts in Aspen")}
                    className="text-xs flex items-center gap-1 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-full transition-colors text-slate-600 font-medium"
                 >
                    <MapPin className="w-3 h-3" /> Function: Places
                 </button>
                 <button 
                    onClick={() => setQuery("What is the cancellation policy?")}
                    className="text-xs flex items-center gap-1 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-full transition-colors text-slate-600 font-medium"
                 >
                    <BookOpen className="w-3 h-3" /> Extension: Vector Search
                 </button>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-4 w-full">
                <div className="flex-1 w-full">
                    <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">User Request</label>
                    <input 
                        type="text" 
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        disabled={isSimulating}
                        className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-medium"
                        placeholder="e.g., Plan a ski trip to Whistler..."
                    />
                </div>
                <button
                    onClick={runSimulation}
                    disabled={isSimulating}
                    className={`px-8 py-3 rounded-lg font-bold flex items-center gap-2 shadow-lg transition-all transform active:scale-95 ${isSimulating ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-200'}`}
                >
                    {isSimulating ? <Loader2 className="animate-spin w-5 h-5"/> : <Play className="w-5 h-5 fill-current"/>}
                    {isSimulating ? 'Running...' : 'Run Simulation'}
                </button>
            </div>
          </div>
        
        </div>

        {/* Right Column: Logs & Output (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6 h-[750px]">
          
          {/* System Logs Console */}
          <div className="flex-1 bg-slate-900 rounded-2xl shadow-lg overflow-hidden flex flex-col border border-slate-800">
            <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-mono text-slate-400 font-bold">SYSTEM LOGS</span>
            </div>
            <div className="flex-1 p-4 overflow-y-auto font-mono text-xs space-y-3 custom-scrollbar">
                {logs.length === 0 && (
                    <div className="text-slate-600 italic text-center mt-10">Ready to start simulation...</div>
                )}
                {logs.map((log) => (
                    <div key={log.id} className="flex gap-3 animate-fadeIn">
                        <span className="text-slate-600 shrink-0 select-none">{log.timestamp}</span>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                                    log.source === 'User' ? 'bg-yellow-900/30 text-yellow-500' :
                                    log.source === 'Agent' ? 'bg-blue-900/30 text-blue-400' :
                                    log.source === 'Model' ? 'bg-green-900/30 text-green-400' :
                                    log.source === 'API' ? 'bg-purple-900/30 text-purple-400' :
                                    log.source === 'Function' ? 'bg-orange-900/30 text-orange-400' :
                                    log.source === 'Extension' ? 'bg-yellow-600/30 text-yellow-400' :
                                    'bg-red-900/30 text-red-400'
                                }`}>
                                    {log.source}
                                </span>
                            </div>
                            <p className={`break-words ${log.type === 'error' ? 'text-red-400' : 'text-slate-300'}`}>
                                {log.message}
                            </p>
                            {log.details && (
                                <pre className="mt-2 p-2 bg-slate-950 rounded border border-slate-800 text-slate-400 overflow-x-auto">
                                    {JSON.stringify(log.details, null, 2)}
                                </pre>
                            )}
                        </div>
                    </div>
                ))}
                <div ref={logsEndRef} />
            </div>
          </div>

          {/* Final Output / Chat */}
          <div className="h-1/3 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
             <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-slate-500" />
                <span className="text-xs font-bold text-slate-500 uppercase">Chat Output</span>
            </div>
            <div className="flex-1 p-4 overflow-y-auto">
                {chatHistory.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
                        Output will appear here
                    </div>
                ) : (
                    <div className="space-y-4">
                        {chatHistory.map((msg, idx) => (
                             <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[90%] rounded-2xl px-4 py-2 text-sm ${
                                    msg.role === 'user' 
                                    ? 'bg-blue-600 text-white rounded-br-none' 
                                    : 'bg-slate-100 text-slate-800 rounded-bl-none'
                                }`}>
                                    {msg.text}
                                </div>
                             </div>
                        ))}
                    </div>
                )}
            </div>
          </div>

        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #0f172a;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 3px;
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(5px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
            animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
}