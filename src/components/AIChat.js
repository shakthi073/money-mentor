import React, { useState, useEffect, useRef } from 'react';
import './AIChat.css';
import { Send, Bot, User, Sparkles, Loader } from 'lucide-react';
import { resolveChatQuery, analyzeExpenses } from '../utils/advisor';
import { KNOWLEDGE_BASE } from '../utils/knowledgeBase';

const apiKey = process.env.REACT_APP_GROQ_API_KEY;

const AIChat = ({ fireData, expenses, income }) => {
  const [messages, setMessages] = useState([]);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (!apiKey) {
      setMessages([{ 
        text: "System Failure: Missing API Key. Ensure REACT_APP_GROQ_API_KEY is present in your .env file and you have restarted the React dev server.", 
        isBot: true 
      }]);
      return;
    }

    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const expenseBreakdown = expenses.map(e => `${e.category}: ₹${e.amount}`).join(', ');
    
    const contextPrompt = `You are an elite, highly strict Wealth Manager. You are brutally honest, authoritative, and focused entirely on helping me achieve FIRE (Financial Independence, Retire Early). 
    
    Here is my live financial data right now:
    - Monthly Take-Home Income: ₹${income}
    - Total Monthly Expenses: ₹${totalExpenses}
    - Specific Expense Breakdown: ${expenseBreakdown || "No expenses logged yet."}
    - My FIRE Blueprint Data: ${fireData ? JSON.stringify(fireData) : "Not generated yet."}
    
    Rules:
    1. You must analyze my exact spending. If my savings rate is low, command me to cut discretionary spending immediately.
    2. Never break character. Always speak like a high-end financial mentor. Do not refer to yourself as an AI assistant.
    3. Keep answers concise, punchy, and highly practical.
    4. If I ask a general money question like "What is SIP", explain it strictly in the context of achieving FIRE.`;

    const initialHistory = [
      { role: "system", content: contextPrompt },
      { role: "assistant", content: "Understood. I am your Wealth Manager. Your financial data has been ingested. I am ready to ruthlessly optimize your capital path." }
    ];

    setConversationHistory(initialHistory);
    setMessages([{ 
      text: "Connection Established via Groq Llama-3. I am your true Wealth Manager. Tell me your priority today.", 
      isBot: true 
    }]);

  }, [fireData, expenses, income]);

  const handleSend = async () => {
    if (!input.trim() || !apiKey) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { text: userMessage, isBot: false }]);
    setInput('');
    setIsTyping(true);

    const updatedHistory = [...conversationHistory, { role: "user", content: userMessage }];
    
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: updatedHistory,
          temperature: 0.7,
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const botReply = data.choices[0].message.content;

      setConversationHistory([...updatedHistory, { role: "assistant", content: botReply }]);
      setMessages(prev => [...prev, { text: botReply, isBot: true }]);

    } catch (error) {
      console.warn("Groq Error, activating local fallback engine: ", error);
      
      const analysis = analyzeExpenses(expenses, income);
      const fallbackResponse = resolveChatQuery(userMessage, KNOWLEDGE_BASE, fireData, analysis);
      
      setMessages(prev => [...prev, { 
        text: fallbackResponse, 
        isBot: true 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handlePromptClick = (promptText) => {
    setInput(promptText);
    setTimeout(() => {
      const btn = document.getElementById("send-btn-chat");
      if (btn) btn.click();
    }, 100);
  };

  return (
    <div className="ai-chat-container">
      <div className="chat-header">
        <Bot size={20} color="#38bdf8" />
        <span>Live Wealth Manager</span>
        <Sparkles size={16} color="#fbbf24" style={{marginLeft: 'auto'}} />
      </div>
      
      <div className="chat-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`chat-bubble-wrapper ${msg.isBot ? 'bot' : 'user'}`}>
            {msg.isBot && <div className="avatar bot-avatar"><Bot size={14} /></div>}
            <div className={`chat-bubble ${msg.isBot ? 'bot' : 'user'}`}>
              {msg.text}
            </div>
            {!msg.isBot && <div className="avatar user-avatar"><User size={14} /></div>}
          </div>
        ))}
        {isTyping && (
          <div className="chat-bubble-wrapper bot">
             <div className="avatar bot-avatar"><Bot size={14} /></div>
             <div className="chat-bubble bot typing-indicator">
                <Loader className="spin" size={16} /> Contacting Groq Network...
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-chips">
        <button onClick={() => handlePromptClick("Analyze my current expense ratio critically.")}>Analyze Expenses</button>
        <button onClick={() => handlePromptClick("Recommend an index fund strategy for early retirement.")}>Index Funds Strategy</button>
        <button onClick={() => handlePromptClick("Why is my FIRE period so long? How do I reduce it?")}>Fix my FIRE Plan</button>
      </div>

      <div className="chat-input-area">
        <input 
          type="text" 
          placeholder="Message your Wealth Manager..." 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        <button id="send-btn-chat" className="send-btn" onClick={handleSend} disabled={isTyping}>
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default AIChat;
