import React, { useEffect, useMemo, useState } from 'react';
import ChatPanel from './components/ChatPanel.jsx';
import FilterPanel from './components/FilterPanel.jsx';
import RobotHead from './components/RobotHead.jsx';
import {
  askAdvisor,
  fetchConversationHistory,
  fetchHealth
} from './services/api.js';

const STORAGE_KEY = 'tech_support_ai_conversation_uuid';

const DEFAULT_FILTERS = {
  deviceCategory: 'Laptop - Developer / Workstation',
  currency: 'TZS',
  budget: 1500000,
  workType: 'Software Development',
  companyPreference: 'No Preference',
  region: 'Tanzania'
};

function buildStructuredContext(filters) {
  const ctx = {};
  if (filters.deviceCategory) ctx.device_category = filters.deviceCategory.toLowerCase();
  if (filters.workType) ctx.work_type = filters.workType;
  if (filters.companyPreference && filters.companyPreference !== 'No Preference') {
    ctx.company_preference = filters.companyPreference;
  }
  if (Number(filters.budget) > 0) ctx.budget = Number(filters.budget);
  if (filters.currency) ctx.currency = filters.currency;
  if (filters.region.trim()) ctx.region = filters.region.trim();
  return ctx;
}

export default function App() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [conversationUuid, setConversationUuid] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [error, setError] = useState('');
  const [health, setHealth] = useState(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Check backend health on load
  useEffect(() => {
    fetchHealth()
      .then(setHealth)
      .catch(() => setHealth({ status: 'offline' }));
  }, []);

  // Restore saved conversation history if present
  useEffect(() => {
    const savedUuid = localStorage.getItem(STORAGE_KEY);
    if (!savedUuid) return;

    setIsLoadingHistory(true);
    fetchConversationHistory(savedUuid)
      .then((data) => {
        setConversationUuid(data.conversation_uuid);
        setMessages(Array.isArray(data.messages) ? data.messages : []);
      })
      .catch((err) => {
        if (err.status === 404 || err.status === 400) {
          localStorage.removeItem(STORAGE_KEY);
        }
      })
      .finally(() => setIsLoadingHistory(false));
  }, []);

  const activeSummaryChips = useMemo(() => {
    const chips = [
      filters.deviceCategory,
      `${Number(filters.budget || 0).toLocaleString()} ${filters.currency}`,
      filters.workType
    ];
    if (filters.companyPreference && filters.companyPreference !== 'No Preference') {
      chips.push(`Brand: ${filters.companyPreference}`);
    }
    return chips;
  }, [filters]);

  const sendMessage = async (questionText) => {
    setError('');
    setMobileFiltersOpen(false);

    const optimisticUserMsg = {
      role: 'user',
      message: questionText,
      created_at: new Date().toISOString()
    };

    setMessages((prev) => [...prev, optimisticUserMsg]);
    setIsLoading(true);

    try {
      const data = await askAdvisor({
        question: questionText,
        conversationUuid,
        context: buildStructuredContext(filters)
      });

      setConversationUuid(data.conversation_uuid);
      localStorage.setItem(STORAGE_KEY, data.conversation_uuid);

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          message: data.answer,
          created_at: new Date().toISOString()
        }
      ]);
    } catch (err) {
      setError(err.message || 'Unable to reach the advisor API.');
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyzeFilters = () => {
    const brandText =
      filters.companyPreference && filters.companyPreference !== 'No Preference'
        ? `My preferred company/brand is ${filters.companyPreference}.`
        : 'I have no strict brand preference - recommend the best value options.';

    const prompt = `Please analyze my budget of ${Number(filters.budget).toLocaleString()} ${filters.currency} for a ${filters.deviceCategory.toLowerCase()} in ${filters.region || 'my region'}. My main work/use case is ${filters.workType}. ${brandText} Give me Best Value, Balanced, and Stretch options, explain why the specs fit my work, and tell me if I should consider new or refurbished.`;
    sendMessage(prompt);
  };

  const handleNewChat = () => {
    localStorage.removeItem(STORAGE_KEY);
    setConversationUuid(null);
    setMessages([]);
    setError('');
  };

  const statusOk = health?.status === 'ok';
  const dbOk = health?.database?.status === 'ok';
  const aiOk = health?.ai?.configured === true;

  return (
    <div className="app-shell">
      {/* Top Header */}
      <header className="top-bar">
        <div className="brand-group">
          <RobotHead size={40} mood={isLoading ? 'thinking' : 'idle'} />
          <div>
            <div className="brand-title">Tech Support AI</div>
            <div className="brand-subtitle">Budget, Needs &amp; Brand Device Advisor</div>
          </div>
        </div>

        <div className="status-pills" aria-label="Service status">
          <span className={`status-pill ${statusOk && aiOk ? 'status-pill--ok' : 'status-pill--warn'}`}>
            <i />
            Gemini {aiOk ? 'Ready' : 'Pending'}
          </span>
          <span className={`status-pill ${dbOk ? 'status-pill--ok' : 'status-pill--warn'}`}>
            <i />
            Neon DB {dbOk ? 'Connected' : 'Pending'}
          </span>
        </div>
      </header>

      {/* Main Split Workspace: Filters + Chat on the SAME screen */}
      <div className="workspace">
        <FilterPanel
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(DEFAULT_FILTERS)}
          onAnalyze={handleAnalyzeFilters}
          disabled={isLoading}
          isOpenMobile={mobileFiltersOpen}
          onCloseMobile={() => setMobileFiltersOpen(false)}
        />

        {mobileFiltersOpen && (
          <div
            className="mobile-backdrop"
            onClick={() => setMobileFiltersOpen(false)}
            aria-hidden="true"
          />
        )}

        <ChatPanel
          messages={messages}
          isLoading={isLoading}
          isLoadingHistory={isLoadingHistory}
          error={error}
          activeSummaryChips={activeSummaryChips}
          onSend={sendMessage}
          onNewChat={handleNewChat}
          onOpenFiltersMobile={() => setMobileFiltersOpen(true)}
          onDismissError={() => setError('')}
        />
      </div>
    </div>
  );
}
