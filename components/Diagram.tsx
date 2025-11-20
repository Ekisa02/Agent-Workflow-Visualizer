import React from 'react';
import { FlowStep } from '../types';
import { User, Smartphone, Bot, BrainCircuit, Code2, Plug, MapPin, Database } from 'lucide-react';

interface DiagramProps {
  currentStep: FlowStep;
  activeBranch: 'function' | 'extension' | null;
}

const Diagram: React.FC<DiagramProps> = ({ currentStep, activeBranch }) => {
  
  // Helper to check if a node is active
  const isActive = (step: FlowStep, activeSteps: FlowStep[]) => activeSteps.includes(step);

  // Helper for branch-specific activity
  const isBranchActive = (targetBranch: 'function' | 'extension') => activeBranch === targetBranch;

  return (
    <div className="relative w-full h-[600px] bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-8 flex flex-col justify-between select-none">
      
      {/* SVG Connections Layer */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8" />
          </marker>
          <marker id="arrowhead-active" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#3b82f6" />
          </marker>
        </defs>

        {/* 1. User to UI */}
        <path 
          d="M 100 300 L 200 300" 
          className={`flow-line ${isActive(currentStep, [FlowStep.USER_INPUT, FlowStep.UI_PROCESSING]) ? 'active' : 'stroke-slate-300'}`}
          fill="none" strokeWidth="2" markerEnd={isActive(currentStep, [FlowStep.USER_INPUT]) ? "url(#arrowhead-active)" : "url(#arrowhead)"}
        />

        {/* 2. UI to Agent */}
        <path 
          d="M 350 300 L 450 300" 
          className={`flow-line ${isActive(currentStep, [FlowStep.UI_PROCESSING, FlowStep.AGENT_PROCESSING]) ? 'active' : 'stroke-slate-300'}`}
          fill="none" strokeWidth="2" markerEnd={isActive(currentStep, [FlowStep.UI_PROCESSING]) ? "url(#arrowhead-active)" : "url(#arrowhead)"}
        />

        {/* 3. Agent to Model (Two way) */}
        <path 
          d="M 650 300 L 750 300" 
          className={`flow-line ${isActive(currentStep, [FlowStep.AGENT_PROCESSING, FlowStep.MODEL_THINKING]) ? 'active' : 'stroke-slate-300'}`}
          fill="none" strokeWidth="2" markerEnd={isActive(currentStep, [FlowStep.AGENT_PROCESSING]) ? "url(#arrowhead-active)" : "url(#arrowhead)"}
        />
        
        {/* 4. Model Back to Agent (Decision) */}
         <path 
          d="M 750 320 L 650 320" 
          className={`flow-line ${isActive(currentStep, [FlowStep.MODEL_THINKING, FlowStep.TOOL_DECISION, FlowStep.FINAL_RESPONSE]) ? 'active' : 'stroke-slate-300'}`}
          fill="none" strokeWidth="2" 
        />

        {/* --- FUNCTION BRANCH --- */}

        {/* 5a. Agent to Function */}
        <path 
          d="M 550 380 L 550 450" 
          className={`flow-line ${isActive(currentStep, [FlowStep.TOOL_DECISION, FlowStep.FUNCTION_EXECUTION]) && isBranchActive('function') ? 'active' : 'stroke-slate-300'}`}
          fill="none" strokeWidth="2" markerEnd={isActive(currentStep, [FlowStep.TOOL_DECISION]) && isBranchActive('function') ? "url(#arrowhead-active)" : "url(#arrowhead)"}
        />

        {/* 6a. Function to API */}
        <path 
          d="M 550 520 L 550 560" 
          className={`flow-line ${isActive(currentStep, [FlowStep.FUNCTION_EXECUTION, FlowStep.API_CALL]) && isBranchActive('function') ? 'active' : 'stroke-slate-300'}`}
          fill="none" strokeWidth="2" markerEnd={isActive(currentStep, [FlowStep.FUNCTION_EXECUTION]) && isBranchActive('function') ? "url(#arrowhead-active)" : "url(#arrowhead)"}
        />

        {/* 7a. API Back to Agent Loop */}
        <path 
          d="M 620 580 L 780 580 L 780 380" 
          className={`flow-line ${isActive(currentStep, [FlowStep.RESULT_PROCESSING]) && isBranchActive('function') ? 'active' : 'stroke-slate-300'}`}
          fill="none" strokeWidth="2" strokeDasharray="5,5"
        />

        {/* --- EXTENSION BRANCH --- */}

        {/* 5b. Agent to Extension */}
        <path 
          d="M 600 380 L 715 380 L 715 450" 
          className={`flow-line ${isActive(currentStep, [FlowStep.TOOL_DECISION, FlowStep.FUNCTION_EXECUTION]) && isBranchActive('extension') ? 'active' : 'stroke-slate-300'}`}
          fill="none" strokeWidth="2" markerEnd={isActive(currentStep, [FlowStep.TOOL_DECISION]) && isBranchActive('extension') ? "url(#arrowhead-active)" : "url(#arrowhead)"}
        />

        {/* 6b. Extension to Vector API */}
        <path 
          d="M 715 520 L 715 560" 
          className={`flow-line ${isActive(currentStep, [FlowStep.FUNCTION_EXECUTION, FlowStep.API_CALL]) && isBranchActive('extension') ? 'active' : 'stroke-slate-300'}`}
          fill="none" strokeWidth="2" markerEnd={isActive(currentStep, [FlowStep.FUNCTION_EXECUTION]) && isBranchActive('extension') ? "url(#arrowhead-active)" : "url(#arrowhead)"}
        />

        {/* 7b. Vector API Back to Agent Loop */}
         <path 
          d="M 790 580 L 780 580 L 780 380" 
          className={`flow-line ${isActive(currentStep, [FlowStep.RESULT_PROCESSING]) && isBranchActive('extension') ? 'active' : 'stroke-slate-300'}`}
          fill="none" strokeWidth="2" strokeDasharray="5,5"
        />
        
        {/* 8. Final Return UI */}
        <path 
          d="M 450 340 L 350 340" 
          className={`flow-line ${isActive(currentStep, [FlowStep.FINAL_RESPONSE]) ? 'active' : 'stroke-slate-300'}`}
          fill="none" strokeWidth="2" markerEnd={isActive(currentStep, [FlowStep.FINAL_RESPONSE]) ? "url(#arrowhead-active)" : "url(#arrowhead)"}
        />

      </svg>

      {/* Row 1: Main Flow */}
      <div className="relative z-10 flex items-center w-full h-1/3">
        
        {/* User */}
        <div className={`absolute left-4 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2 transition-opacity duration-500 ${isActive(currentStep, [FlowStep.USER_INPUT]) ? 'opacity-100' : 'opacity-60'}`}>
          <div className={`w-16 h-16 rounded-full bg-yellow-100 border-2 border-yellow-400 flex items-center justify-center node-card ${isActive(currentStep, [FlowStep.USER_INPUT]) ? 'active bg-yellow-200' : ''}`}>
            <User className="w-8 h-8 text-yellow-600" />
          </div>
          <span className="text-sm font-medium text-slate-600">User</span>
          {isActive(currentStep, [FlowStep.USER_INPUT]) && (
             <div className="absolute -top-12 left-0 bg-white p-2 rounded shadow border text-xs w-32 text-center animate-bounce">
               Sending Request...
             </div>
          )}
        </div>

        {/* Custom UI */}
        <div className="absolute left-[200px] top-1/2 -translate-y-1/2">
          <div className={`w-36 h-48 bg-purple-50 border-2 border-purple-400 rounded-xl flex flex-col items-center justify-center p-4 node-card ${isActive(currentStep, [FlowStep.UI_PROCESSING, FlowStep.FINAL_RESPONSE]) ? 'active bg-purple-100 shadow-purple-200' : ''}`}>
            <Smartphone className="w-8 h-8 text-purple-600 mb-2" />
            <span className="font-bold text-purple-700">Custom UI</span>
            <p className="text-[10px] text-center text-purple-500 mt-2">Handles Input<br/>Renders Output</p>
          </div>
        </div>

        {/* Agent Container */}
        <div className="absolute left-[450px] top-1/2 -translate-y-1/2 w-[200px] h-[280px] border-2 border-blue-200 bg-blue-50/30 rounded-2xl p-4 flex flex-col gap-2">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-1 block">Agent</span>
            
            {/* Internal: Prompt */}
            <div className={`w-full p-2 bg-orange-100 border border-orange-300 rounded text-xs text-orange-700 ${isActive(currentStep, [FlowStep.AGENT_PROCESSING]) ? 'animate-pulse' : ''}`}>
               System Prompt
            </div>
            
            {/* Internal: Tools */}
            <div className={`w-full p-2 bg-yellow-100 border border-yellow-300 rounded text-xs text-yellow-700 ${isActive(currentStep, [FlowStep.TOOL_DECISION]) ? 'animate-pulse' : ''}`}>
               Tool Definitions
               <div className="text-[9px] mt-1 font-mono">searchPlaces()</div>
               <div className="text-[9px] font-mono">searchKnowledge()</div>
            </div>
        </div>

        {/* Model */}
        <div className="absolute right-10 top-1/2 -translate-y-1/2">
          <div className={`w-40 h-32 bg-green-50 border-2 border-green-400 rounded-xl flex flex-col items-center justify-center p-4 node-card ${isActive(currentStep, [FlowStep.MODEL_THINKING]) ? 'active bg-green-100' : ''}`}>
            <BrainCircuit className="w-10 h-10 text-green-600 mb-2" />
            <span className="font-bold text-green-700">Gemini 2.5</span>
            {isActive(currentStep, [FlowStep.MODEL_THINKING]) && <span className="text-xs text-green-600 animate-pulse">Thinking...</span>}
          </div>
        </div>

      </div>

      {/* Row 2 & 3: Functions & APIs */}
      <div className="relative z-10 flex w-full h-2/3 mt-8">
         
         {/* Function Block */}
         <div className="absolute left-[480px] top-10">
            <div className={`w-32 h-16 bg-orange-50 border-2 border-orange-400 rounded-lg flex items-center justify-center gap-2 node-card ${isActive(currentStep, [FlowStep.FUNCTION_EXECUTION]) && isBranchActive('function') ? 'active bg-orange-100' : isBranchActive('extension') ? 'opacity-40' : ''}`}>
               <Code2 className="w-5 h-5 text-orange-600" />
               <span className="text-sm font-bold text-orange-700">Function</span>
            </div>
         </div>

         {/* Extensions Block */}
         <div className="absolute left-[650px] top-10">
            <div className={`w-32 h-16 bg-yellow-50 border-2 border-yellow-400 rounded-lg flex items-center justify-center gap-2 node-card ${isActive(currentStep, [FlowStep.FUNCTION_EXECUTION]) && isBranchActive('extension') ? 'active bg-yellow-100' : isBranchActive('function') ? 'opacity-40' : ''}`}>
               <Plug className="w-5 h-5 text-yellow-600" />
               <span className="text-sm font-bold text-yellow-700">Extensions</span>
            </div>
         </div>

         {/* API: Places */}
         <div className="absolute left-[480px] bottom-10">
            <div className={`w-36 h-16 bg-slate-100 border-2 border-slate-400 rounded-lg flex items-center justify-center gap-2 node-card ${isActive(currentStep, [FlowStep.API_CALL]) && isBranchActive('function') ? 'active bg-slate-200' : isBranchActive('extension') ? 'opacity-40' : ''}`}>
               <MapPin className="w-5 h-5 text-slate-600" />
               <div className="flex flex-col">
                 <span className="text-xs font-bold text-slate-700">Google Places</span>
                 <span className="text-[10px] text-slate-500">API</span>
               </div>
            </div>
         </div>

         {/* API: Vector Search */}
         <div className="absolute left-[650px] bottom-10">
             <div className={`w-36 h-16 bg-slate-100 border-2 border-slate-400 rounded-lg flex items-center justify-center gap-2 node-card ${isActive(currentStep, [FlowStep.API_CALL]) && isBranchActive('extension') ? 'active bg-slate-200' : isBranchActive('function') ? 'opacity-40' : ''}`}>
               <Database className="w-5 h-5 text-slate-600" />
               <div className="flex flex-col">
                 <span className="text-xs font-bold text-slate-700">Vector Search</span>
                 <span className="text-[10px] text-slate-500">API</span>
               </div>
            </div>
         </div>

      </div>

      {/* Step Indicator */}
      <div className="absolute top-4 right-4 bg-slate-800 text-white px-3 py-1 rounded-full text-xs font-mono opacity-80">
        STATUS: {currentStep}
      </div>

    </div>
  );
};

export default Diagram;