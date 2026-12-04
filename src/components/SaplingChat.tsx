import React, { useRef, useState } from 'react';
import { LeafDivider } from './LeafDivider';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

const SUGGESTIONS = [
  'How can I volunteer?',
  'What should I bring?',
  'Do you work with schools?',
];

export function SaplingChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: "Hi, I'm Sapling 🌱 Ask me about our drives, programs or how to volunteer.",
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    setError(null);
    const nextHistory = [...messages, { role: 'user' as const, text: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    requestAnimationFrame(() => {
      if (scrollBoxRef.current) {
        scrollBoxRef.current.scrollTop = scrollBoxRef.current.scrollHeight;
      }
    });

    try {
      const response = await fetch('/api/sapling/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(1),
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Sapling could not answer right now.');
      }

      setMessages((prev) => [...prev, { role: 'model', text: data.reply! }]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Sapling right now.';
      setError(msg);
    } finally {
      setSending(false);
      requestAnimationFrame(() => {
        if (scrollBoxRef.current) {
          scrollBoxRef.current.scrollTop = scrollBoxRef.current.scrollHeight;
        }
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <section className="bg-[#E6F1D8] py-20 md:py-24 border-b border-[#D2E2BE]/70">
      <div className="max-w-6xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left copy */}
        <div className="lg:col-span-5">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#3A7434]">
            ASK SAPLING
          </p>
          <h2 className="font-editorial text-3xl md:text-[38px] leading-[1.15] font-bold text-[#235224] mt-2 text-balance">
            Questions? Ask our assistant.
          </h2>
          <LeafDivider />
          <p className="text-[#41573E] text-[15.5px] leading-relaxed max-w-md mt-3">
            Sapling can tell you how to volunteer, what to bring, how our programs work and how
            to give. Ask in any language.
          </p>
        </div>

        {/* Right chat card */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl border border-[#C8DBC0]/80 shadow-[0_18px_42px_-16px_rgba(35,82,36,0.16)] overflow-hidden">
            {/* Green header */}
            <div className="bg-[#457F3E] px-6 py-4 text-white">
              <div className="font-editorial font-bold text-[18px] leading-tight">Sapling</div>
              <div className="text-[11.5px] text-[#DCECD3] mt-0.5">
                GreenIndia&apos;s assistant
              </div>
            </div>

            {/* Messages area */}
            <div
              ref={scrollBoxRef}
              className="p-5 md:p-6 h-[230px] overflow-y-auto space-y-3 bg-white"
            >
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-2.5 text-[13.5px] leading-relaxed rounded-2xl ${
                      msg.role === 'user'
                        ? 'bg-[#387634] text-white rounded-tr-sm'
                        : 'bg-[#E6F1D8] text-[#263C23] rounded-tl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {sending && (
                <div className="flex justify-start">
                  <div className="bg-[#E6F1D8] text-[#43643E] px-4 py-2 rounded-2xl rounded-tl-sm text-[13px] italic">
                    Sapling is thinking...
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-[#FDF3EE] border border-[#E5B8A5] text-[#8E3219] px-3.5 py-2 rounded-xl text-xs">
                  {error}
                </div>
              )}
            </div>

            {/* Suggestion chips */}
            <div className="px-5 md:px-6 pb-3.5 pt-1 flex flex-wrap gap-2 bg-white">
              {SUGGESTIONS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={sending}
                  onClick={() => void sendMessage(prompt)}
                  className="text-[11.5px] text-[#355A32] bg-[#EFF5E7] hover:bg-[#E1EDD3] border border-[#CCDDBB] rounded-lg px-3 py-1.5 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input bar */}
            <form
              onSubmit={handleSubmit}
              className="px-5 md:px-6 py-3.5 border-t border-[#E3ECD8] flex items-center gap-3 bg-[#FCFDF9]"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about drives, programs..."
                disabled={sending}
                className="flex-1 bg-white border border-[#C7D8BC] rounded-xl px-4 py-2.5 text-[13.5px] text-[#223B20] placeholder:text-[#7D9179] focus:outline-none focus:border-[#387634]"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="bg-[#387634] hover:bg-[#2C6128] text-white text-[13px] font-semibold px-5 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
