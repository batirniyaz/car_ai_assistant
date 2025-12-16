import React, { useState, useEffect, useRef, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, Bot, Wifi, WifiOff, Loader2, AlertTriangle } from 'lucide-react';
import { ChatMessage, WebSocketResponse } from '../types';
import { ResultsVisualization } from './ResultsVisualization';

const WS_URL = import.meta.env.VITE_WS_URL;

export const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(false);
  
  const ws = useRef<WebSocket | null>(null);
  // Use ReturnType<typeof setTimeout> to support both browser (number) and other environments
  const reconnectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pendingStatusTs = useRef<number | null>(null);
  const awaitingResponseRef = useRef<boolean>(false);

  const connect = () => {
    // If already connected or connecting, skip
    if (ws.current?.readyState === WebSocket.OPEN || ws.current?.readyState === WebSocket.CONNECTING) {
      return;
    }

    console.log(`Attempting connection to ${WS_URL}`);
    
    try {
      const socket = new WebSocket(WS_URL);
      ws.current = socket;

      socket.onopen = () => {
        console.log('WebSocket connection established');
        setIsConnected(true);
        setConnectionError(false);
        // Clear any pending reconnect
        if (reconnectTimeout.current) {
          clearTimeout(reconnectTimeout.current);
          reconnectTimeout.current = null;
        }
      };

      socket.onclose = (event) => {
        console.log('WebSocket connection closed', event.code, event.reason);
        setIsConnected(false);
        
        // Attempt to reconnect if not manually closed (component unmounting handles manual close)
        // We use a timeout to avoid spamming the server
        if (!reconnectTimeout.current) {
            console.log('Scheduling reconnect...');
            reconnectTimeout.current = setTimeout(() => {
                reconnectTimeout.current = null;
                connect();
            }, 3000);
        }
      };

      socket.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnectionError(true);
        // Standard WebSocket API doesn't provide error details in the event
      };

      socket.onmessage = (event) => {
        try {
          const data: WebSocketResponse = JSON.parse(event.data);
          const newMessage: ChatMessage = {
            ...data,
            timestamp: Date.now(),
          };
          setMessages((prev) => {
            // Terminal messages end the awaiting phase and clear status bubbles
            if (newMessage.type === 'system' || newMessage.type === 'response' || newMessage.type === 'error') {
              const filtered = prev.filter((m) => m.type !== 'status');
              pendingStatusTs.current = null;
              awaitingResponseRef.current = false;
              return [...filtered, newMessage];
            }
            // Only show server 'status' messages while awaiting the current response
            if (newMessage.type === 'status') {
              if (!awaitingResponseRef.current) {
                // Ignore late status updates from server if we're not awaiting
                return prev;
              }
              const filtered = prev.filter((m) => m.type !== 'status');
              return [...filtered, newMessage];
            }
            return [...prev, newMessage];
          });
        } catch (err) {
          console.error('Failed to parse message', err);
        }
      };
    } catch (err) {
      console.error('Failed to create WebSocket:', err);
      setConnectionError(true);
      // Try reconnecting even if instantiation fails
      if (!reconnectTimeout.current) {
          reconnectTimeout.current = setTimeout(() => {
              reconnectTimeout.current = null;
              connect();
          }, 3000);
      }
    }
  };

  useEffect(() => {
    connect();

    return () => {
      // Cleanup on unmount
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
      }
      if (ws.current) {
        // Remove onclose listener to prevent reconnect attempts after unmount
        ws.current.onclose = null;
        ws.current.close();
      }
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || !isConnected) return;

    const userMsg: ChatMessage = {
      type: 'user',
      content: inputValue,
      timestamp: Date.now(),
    };

    setMessages((prev) => {
      // Add user message
      const next = [...prev, userMsg];
      // Add a status message only if one isn't already pending
      if (!pendingStatusTs.current) {
        const ts = Date.now();
        pendingStatusTs.current = ts;
        next.push({
          type: 'status',
          content: 'Processing your request…',
          timestamp: ts,
        });
      }
      // Mark that we're awaiting a response for this turn
      awaitingResponseRef.current = true;
      return next;
    });
    
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
        ws.current.send(JSON.stringify({ message: inputValue }));
    } else {
        console.error('WebSocket is not open. State:', ws.current?.readyState);
    }
    
    setInputValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatPrice = (price: number | string | null | undefined) => {
    if (price === null || price === undefined) return '-';
    const n = typeof price === 'number' ? price : Number(price);
    return Number.isFinite(n) ? n.toLocaleString() : String(price);
  };

  const getMessageStyles = (type: string) => {
    switch (type) {
      case 'user':
        return 'bg-primary-600 text-white ml-auto max-w-[85%] rounded-2xl rounded-tr-none shadow-md';
      case 'system':
        return 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 mx-auto text-sm py-1 px-4 rounded-full';
      case 'status':
        return 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 mx-auto text-sm py-1 px-4 rounded-full border border-yellow-100 dark:border-yellow-800';
      case 'error':
        return 'bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-200 w-full p-3 rounded-lg border border-red-100 dark:border-red-800 flex items-center gap-2';
      case 'response':
        return 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 mr-auto max-w-[90%] rounded-2xl rounded-tl-none shadow-md border border-gray-100 dark:border-gray-600';
      default:
        return 'bg-gray-100 dark:bg-gray-700';
    }
  };

  const latestCars = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (m.type === 'response' && m.data && m.data.length > 0) return m.data;
    }
    return [] as NonNullable<WebSocketResponse['data']>;
  }, [messages]);

  return (
    <>
    <div className="flex flex-col h-[calc(100vh-220px)] max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Chat Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary-100 dark:bg-primary-900 rounded-full">
            <Bot className="w-5 h-5 text-primary-600 dark:text-primary-300" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white">AutoNexus AI Assistant</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Ask about our inventory naturally</p>
          </div>
        </div>
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium transition-colors duration-300 ${isConnected ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'}`}>
          {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          {isConnected ? 'Live' : connectionError ? 'Error' : 'Connecting...'}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50 dark:bg-gray-900/50">
        {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-4 opacity-50">
                <Bot className="w-16 h-16" />
                <p>No messages yet. Start a conversation!</p>
            </div>
        )}
        
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.type === 'system' || msg.type === 'status' ? 'justify-center' : ''}`}>
             <div className={`p-3 relative ${getMessageStyles(msg.type)}`}>
                
                {msg.type === 'error' && <AlertTriangle className="w-4 h-4 inline mr-2" />}

                {msg.type === 'status' && <Loader2 className="w-3 h-3 inline mr-2 animate-spin" />}

                {msg.type === 'response' ? (
                    <div className="prose dark:prose-invert prose-sm max-w-none">
                        {msg.summary && <ReactMarkdown>{msg.summary}</ReactMarkdown>}
                        
                        {msg.data && msg.data.length > 0 && (
                             <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                                <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Detailed Matches ({msg.data.length})</p>
                                <div className="grid gap-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                                    {msg.data.map((car) => (
                                        <div key={car.id} className="text-xs p-2 bg-gray-50 dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-600 flex justify-between items-center hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
                                            <span className="font-medium text-gray-700 dark:text-gray-300">{car.year} {car.name} {car.model}</span>
                                        <span className="font-bold text-primary-600 dark:text-primary-400">${formatPrice(car.price)}</span>
                                        </div>
                                    ))}
                                </div>
                             </div>
                        )}
                        
                        {msg.query && (
                           <details className="mt-2">
                                <summary className="cursor-pointer text-xs text-gray-400 hover:text-primary-500 transition-colors list-none flex items-center gap-1">
                                    <span>View Generated SQL</span>
                                </summary>
                                <pre className="mt-2 p-2 bg-gray-900 text-green-400 rounded text-[10px] overflow-x-auto">
                                    {msg.query}
                                </pre>
                           </details>
                        )}
                    </div>
                ) : (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                )}
             </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
            <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isConnected ? "Ask about BMWs, Toyotas, prices..." : "Connecting to assistant..."}
                disabled={!isConnected}
                className="flex-1 p-3 bg-gray-100 dark:bg-gray-700 border-transparent focus:border-primary-500 focus:bg-white dark:focus:bg-gray-900 rounded-xl focus:ring-2 focus:ring-primary-500/50 outline-none transition-all dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <button
                type="submit"
                disabled={!isConnected || !inputValue.trim()}
                className="p-3 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white rounded-xl shadow-lg hover:shadow-xl transition-all disabled:cursor-not-allowed transform hover:scale-105 active:scale-95 disabled:hover:scale-100"
            >
                <Send className="w-5 h-5" />
            </button>
        </form>
      </div>
    </div>
    {latestCars.length > 0 && (
      <ResultsVisualization cars={latestCars} />
    )}
    </>
  );
};