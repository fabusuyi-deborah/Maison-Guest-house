import { useState, useEffect, useRef } from "react";
import { useGetMessagesQuery, useSendMessageMutation } from "../api/bookingApi";
import { BOOKING_CODE } from "../constants";
import { formatMessageTime } from "../utils/format";
import Skeleton from "../components/Skeleton";

const quickMessages = [
  "What time is check-in?",
  "What is the Wi-Fi password?",
  "What time is breakfast?",
  "Can I use the terrace?",
];

const MessagesPage = () => {
  // Id of the guest message we're waiting on a reply for. While it's set,
  // we poll for new messages and show the typing indicator.
  const [sentId, setSentId] = useState<number | null>(null);

  const { data, isLoading, isError } = useGetMessagesQuery(BOOKING_CODE, {
    pollingInterval: sentId !== null ? 2000 : 0, // 0 = polling off
    refetchOnMountOrArgChange : true,
  });
  const [sendMessage, { isLoading: isSending }] = useSendMessageMutation();

  const [inputText, setInputText] = useState("");
  const [sendError, setSendError] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);

  const messages = data ?? [];

  // Stop waiting once a host message newer than ours shows up.
  // (Setting state during render, not in an effect, avoids an extra render:
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes)
  if (
    sentId !== null &&
    messages.some((m) => m.sender === "host" && m.id > sentId)
  ) {
    setSentId(null);
  }

  // Give up waiting if no reply arrives within 15 seconds.
  useEffect(() => {
    if (sentId === null) return;
    const timer = setTimeout(() => setSentId(null), 15000);
    return () => clearTimeout(timer);
  }, [sentId]);

  // Show "typing" from the moment Send is pressed, not only after the POST
  // returns.
  const isTyping = isSending || sentId !== null;

  const isBusy = isSending || isTyping;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [data, isTyping]);

  const handleSend = async (text?: string) => {
    const body = (text ?? inputText).trim();

    if (body === "" || isBusy) return;

    setSendError("");
    setInputText(""); // clear right away; the message already shows optimistically

    try {
      const saved = await sendMessage({ code: BOOKING_CODE, body }).unwrap();
      setSentId(saved.id);
    } catch {
      if (!text) setInputText(body); // give typed text back so it can be resent
      setSendError("Your message couldn't be sent. Please try again.");
    }
  };

  return (
    <div className="flex min-h-full flex-col gap-3 px-1 sm:px-0">
      <div className="mb-6">
        <p className="font-dm-mono text-xs uppercase tracking-widest text-neutral-600">
          Messages
        </p>
        <h1 className="font-fraunces text-2xl text-neutral-900 mt-1">
          A note to your host.
        </h1>
      </div>

      {/* Messages */}
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto">
        {isLoading && (
          <div
            role="status"
            aria-label="Loading your conversation"
            className="space-y-3"
          >
            {/* Alternating host (left) and guest (right) placeholder bubbles */}
            {["w-56", "w-40", "w-64", "w-32"].map((width, i) => (
              <div
                key={i}
                className={`flex ${i % 2 ? "justify-end" : "justify-start"}`}
              >
                <Skeleton className={`h-14 max-w-[85%] rounded-2xl ${width}`} />
              </div>
            ))}
          </div>
        )}

        {isError && !data && (
          <p className="font-dm-sans text-sm text-neutral-700">
            We couldn't load your messages. Please try again.
          </p>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.sender === "guest" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[85%] wrap-break-word rounded-2xl px-4 py-2 sm:max-w-xs ${
                message.sender === "guest"
                  ? "bg-terracotta-600 text-neutral-100"
                  : "bg-neutral-100 text-neutral-800"
              }`}
            >
              <p className="font-dm-sans text-sm leading-relaxed">
                {message.body}
              </p>

              <p className="mt-1 text-right font-dm-mono text-[10px] opacity-70">
                {formatMessageTime(message.createdAt)}
              </p>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-neutral-100 px-4 py-3">
              <p className="font-dm-mono text-xs text-neutral-500">
                Maison Soleil is typing...
              </p>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Bottom section */}
      <div className="mt-4 space-y-3">
        {/* Quick messages */}
        <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
          {quickMessages.map((message) => (
            <button
              key={message}
              onClick={() => handleSend(message)}
              disabled={isBusy}
              className="shrink-0 rounded-full border border-neutral-300 px-3 py-1.5 font-dm-sans text-xs text-neutral-600 transition hover:border-terracotta-600 hover:text-terracotta-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {message}
            </button>
          ))}
        </div>

        {sendError && (
          <p className="font-dm-sans text-sm text-terracotta-600">{sendError}</p>
        )}

        {/* Input */}
        <div className="flex w-full gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSend();
              }
            }}
            placeholder="Type a message..."
            disabled={isBusy}
            className="min-w-0 flex-1 rounded-full border border-neutral-300 px-4 py-2 font-dm-sans text-sm outline-none focus:border-terracotta-600 disabled:bg-neutral-50"
          />

          <button
            onClick={() => handleSend()}
            disabled={inputText.trim() === "" || isBusy}
            className="shrink-0 rounded-full bg-terracotta-600 px-4 py-2 font-dm-sans text-sm text-neutral-50 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:px-5"
          >
            Send
          </button>
        </div> 
      </div>
    </div>
  );
};

export default MessagesPage;