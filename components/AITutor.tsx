import React, { useState, useRef, useEffect } from 'react';
import { SimulationState, ChatMessage } from '../types';
import { getGeminiResponse } from '../services/geminiService';

interface AITutorProps {
  simulationState: SimulationState;
}

export const AITutor: React.FC<AITutorProps> = ({ simulationState }) => {
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem('GEMINI_API_KEY') || '');
  const [showConfigModal, setShowConfigModal] = useState<boolean>(!apiKey);
  const [tempKey, setTempKey] = useState<string>(apiKey);
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: '你好！我是你的 FOC AI 导师。你可以问我关于模拟状态的问题，或者“什么是弱磁控制？”等概念。', timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const saveApiKey = () => {
    if (tempKey.trim()) {
      localStorage.setItem('GEMINI_API_KEY', tempKey.trim());
      setApiKey(tempKey.trim());
      setShowConfigModal(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    if (!apiKey) {
      setShowConfigModal(true);
      return;
    }

    const userMsg: ChatMessage = { role: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
    }));

    try {
      const responseText = await getGeminiResponse(userMsg.text, simulationState, history, apiKey);
      setMessages(prev => [...prev, { role: 'model', text: responseText, timestamp: Date.now() }]);
    } catch (error: any) {
      if (error.message === "API_KEY_INVALID" || error.message === "API_KEY_MISSING") {
        setShowConfigModal(true);
        setMessages(prev => [...prev, { 
            role: 'model', 
            text: 'API Key 无效或未设置，请在设置中重新输入。', 
            timestamp: Date.now() 
        }]);
      } else {
        setMessages(prev => [...prev, { 
            role: 'model', 
            text: '调用 AI 服务时遇到困难，请稍后再试。', 
            timestamp: Date.now() 
        }]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[500px] bg-slate-800 rounded-xl shadow-lg border border-slate-700 overflow-hidden relative">
      {/* Configuration Modal Overlay */}
      {showConfigModal && (
        <div className="absolute inset-0 z-50 bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl p-8 w-full max-w-md">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
              设置 Gemini API Key
            </h3>
            <p className="text-slate-400 text-sm mb-6">
              请输入您的 Google Gemini API Key 以启用 AI 导师功能。Key 将保存在浏览器本地。
            </p>
            <input 
              type="password"
              value={tempKey}
              onChange={(e) => setTempKey(e.target.value)}
              placeholder="粘贴您的 API Key..."
              className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white mb-6 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <div className="flex gap-3">
              <button 
                onClick={saveApiKey}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3 font-bold transition-all shadow-lg active:scale-95"
              >
                保存并开始
              </button>
              {apiKey && (
                 <button 
                 onClick={() => setShowConfigModal(false)}
                 className="px-4 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-xl py-3 font-bold transition-all"
               >
                 取消
               </button>
              )}
            </div>
            <p className="mt-6 text-[10px] text-slate-500 text-center">
              没有 Key？在 <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-indigo-400 hover:underline">Google AI Studio</a> 获取。
            </p>
          </div>
        </div>
      )}

      {/* Chat Interface */}
      <div className="p-4 bg-slate-700 border-b border-slate-600 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${apiKey ? 'bg-green-400' : 'bg-red-400'} animate-pulse`}></div>
          <h3 className="font-bold text-white">AI 导师</h3>
        </div>
        <button 
          onClick={() => { setTempKey(apiKey); setShowConfigModal(true); }}
          className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 bg-slate-800/50 px-2 py-1 rounded border border-slate-600 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          </svg>
          修改 API 设置
        </button>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900/20">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-3 text-sm shadow-sm ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-slate-700 text-slate-100 rounded-tl-none border border-slate-600'
            }`}>
              <div dangerouslySetInnerHTML={{ __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br/>') }} />
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-slate-700 rounded-2xl rounded-tl-none p-3 text-sm flex gap-1 border border-slate-600">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-100"></span>
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-200"></span>
             </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-slate-800 border-t border-slate-700">
        <div className="flex gap-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={apiKey ? "询问 FOC 相关问题..." : "请先点击右上角配置 API Key"}
            disabled={!apiKey}
            className="flex-1 bg-slate-900 border border-slate-600 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors disabled:opacity-50"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim() || !apiKey}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-5 py-2 text-sm font-bold disabled:opacity-50 transition-all flex items-center gap-2"
          >
            发送
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l7-7-7-7m-7 14l7-7-7-7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};