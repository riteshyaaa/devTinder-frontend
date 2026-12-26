import usePendingToggle from "../hooks/usePendingToggle";
import "./conversation.css";
import { useLayoutEffect, useEffect, useRef, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { getSocket } from "../utils/socket";
import { fetchChatHistory, getErrorMessage } from "../services/api";
import { Spinner } from "./Shimmer";
import CodeBlock from "./CodeBlock";
import VideoCall from "./VideoCall";
import IceBreakers from "./IceBreakers";
import Avatar from "./Avatar";

const EMOJI_OPTIONS = ["👍", "❤️", "😂", "🎉", "🔥", "👀", "💯", "🚀"];

const HEART = "\u2764\ufe0f";
const dateLabel = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" });

function mergeMessages(current, incoming) {
  const byId = new Map(current.map(item => [item.id, item]));
  for (const raw of incoming) {
    const id = raw.messageId || raw._id;
    const previous = byId.get(id);
    byId.set(id, {
      ...raw, id, time: new Date(raw.createdAt || raw.time),
      senderId: raw.senderId?._id || raw.senderId,
      firstName: raw.senderId?.firstName || raw.firstName,
      read: previous?.read || raw.read,
      delivered: previous?.delivered || raw.delivered,
      reactions: previous?.reactions || raw.reactions || {},
    });
  }
  return [...byId.values()].sort((a,b) => a.time - b.time || a.id.localeCompare(b.id));
}

const Chat = () => {
  const { targetId } = useParams();
  return <Conversation key={targetId} targetId={targetId} />;
};

function Conversation({ targetId }) {
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [older, setOlder] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const draft = useRef(null);
  const anchor = useRef(null);
  const receipts = useRef(new Set());
  const initial = useRef(true);
  const [reactionError, setReactionError] = useState(null);
  const { pending, toggle } = usePendingToggle();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [targetUser, setTargetUser] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(null); // message index or null
  const [imagePreview, setImagePreview] = useState(null);
  const socketRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const fileInputRef = useRef(null);

  const [showVideoCall, setShowVideoCall] = useState(false);

  const user = useSelector((state) => state.user);
  const userId = user?._id;

  // Auto-scroll ONLY the chat messages container to the bottom (without jumping the page viewport)
  const scrollToBottom = useCallback(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, []);

  useLayoutEffect(() => {
    const el = messagesContainerRef.current;
    if (!el || loadingHistory) return;
    if (anchor.current) {
      el.scrollTop = el.scrollHeight - anchor.current;
      anchor.current = null;
    } else if (initial.current || messages.at(-1)?.senderId === userId ||
               el.scrollHeight - el.scrollTop - el.clientHeight < 180) {
      scrollToBottom();
    }
    initial.current = false;
  }, [messages.at(-1)?.id, messages[0]?.id, loadingHistory, scrollToBottom, userId]);

  useEffect(() => {
    const root = messagesContainerRef.current;
    if (!root) return;
    const seen = new Set();
    const confirm = (event, ids) => {
      const socket = socketRef.current;
      if (!socket?.connected) return;
      const fresh = ids.filter(id => !receipts.current.has(event + id));
      for (let i = 0; i < fresh.length; i += 50) {
        const batch = fresh.slice(i, i + 50);
        batch.forEach(id => receipts.current.add(event + id));
        socket.timeout(8000).emit(event, { targetId, ids: batch }, (err, response) => {
          if (err || !response?.ok) batch.forEach(id => receipts.current.delete(event + id));
        });
      }
    };
    confirm("messageDelivered", messages.filter(m => m.senderId === targetId && !m.delivered && !m.read).map(m => m.id));
    const flush = () => {
      if (!document.hidden) confirm("messageRead", [...seen]);
    };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const id = entry.target.dataset.unread;
        if (entry.isIntersecting) seen.add(id);
        else seen.delete(id);
      }
      flush();
    }, { root });
    root.querySelectorAll("[data-unread]").forEach(el => observer.observe(el));
    document.addEventListener("visibilitychange", flush);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", flush);
    };
  }, [messages, targetId, loadingHistory]);

  useEffect(() => {
    if (showEmojiPicker !== null) {
      messagesContainerRef.current?.querySelector(".reaction-menu")?.scrollIntoView({ block: "nearest" });
    }
  }, [showEmojiPicker]);

  const loadHistory = useCallback(async before => {
    if (before) setOlder(true);
    setHistoryError("");
    try {
      const { data } = await fetchChatHistory(targetId, before);
      const el = messagesContainerRef.current;
      if (before && el) anchor.current = el.scrollHeight - el.scrollTop;
      setMessages(prev => mergeMessages(prev, data.messages));
      setHasMore(data.hasMore);
      setTargetUser(data.targetUser);
    } catch (err) {
      setHistoryError(getErrorMessage(err));
    } finally {
      setLoadingHistory(false);
      setOlder(false);
    }
  }, [targetId]);

  useEffect(() => {
    if (!userId) return;
    const socket = getSocket();
    socketRef.current = socket;
    const listeners = [];
    const listen = (event, handler) => {
      listeners.push([event, handler]);
      socket.on(event, handler);
    };
    const join = () => {
      receipts.current.clear();
      socket.emit("joinChat", { targetId });
      socket.emit("checkOnline", { targetId });
      loadHistory();
    };
    listen("connect", join);
    listen("disconnect", () => setIsOnline(false));
    if (socket.connected) join();
    else loadHistory();
    listen("messageReceived", message => {
      if (message.senderId !== targetId && message.receiverId !== targetId) return;
      setMessages(prev => mergeMessages(prev, [message]));
    });

    // Typing
    listen("userTyping", ({ firstName: typingName, userId: peer }) => {
      if (peer !== targetId) return;
      setIsTyping(true);
      setTypingUser(typingName);
    });
    listen("userStoppedTyping", ({ userId: peer }) => {
      if (peer !== targetId) return;
      setIsTyping(false);
      setTypingUser("");
    });

    // Online status
    listen("userOnline", ({ userId: uid }) => {
      if (uid === targetId) setIsOnline(true);
    });
    listen("userOffline", ({ userId: uid }) => {
      if (uid === targetId) setIsOnline(false);
    });
    listen("onlineStatus", ({ userId: uid, online }) => {
      if (uid === targetId) setIsOnline(online);
    });

    // Read receipts
    for (const event of ["messagesDelivered", "messagesRead"]) {
      listen(event, ({ readBy, ids }) => {
        if (readBy !== targetId || !Array.isArray(ids)) return;
        const confirmed = new Set(ids);
        setMessages(prev => prev.map(msg => msg.senderId === userId && confirmed.has(msg.id)
          ? { ...msg, delivered: true, read: msg.read || event === "messagesRead" } : msg));
      });
    }

    // Emoji reactions from other user
    listen("reactionReceived", ({ messageId, reactions }) => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, reactions: reactions || {} } : msg
        )
      );
    });

    return () => {
      for (const [event, handler] of listeners) socket.off(event, handler);
      clearTimeout(typingTimeoutRef.current);
      if (socket.connected) socket.emit("leaveChat", { targetId });
    };
  }, [userId, targetId, loadHistory]);

  // Typing emission
  const handleTyping = useCallback(() => {
    const socket = socketRef.current;
    if (!socket) return;
    socket.emit("typing", { targetId });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("stopTyping", { targetId });
    }, 2000);
  }, [targetId]);

  // Send message
  const sendMessage = () => {
    if (sending || (!newMessage.trim() && !imagePreview)) return;
    const socket = socketRef.current;
    if (!socket?.connected) return setSendError("Disconnected. Retry when online.");
    clearTimeout(typingTimeoutRef.current);
    socket.emit("stopTyping", { targetId });
    if (draft.current?.text !== newMessage || draft.current?.imageUrl !== imagePreview) {
      draft.current = { targetId, clientId: crypto.randomUUID(), text: newMessage, imageUrl: imagePreview };
    }
    setSending(true);
    setSendError("");
    socket.timeout(10000).emit("sendMessage", draft.current, (err, result) => {
      setSending(false);
      if (err || !result?.ok) {
        setSendError(result?.error || "Save not confirmed. Send again to retry.");
        return;
      }
      setMessages(prev => mergeMessages(prev, [result.message]));
      draft.current = null;
      setNewMessage("");
      setImagePreview(null);
    });
  };

  const handleReaction = (index, emoji) => {
    const msg = messages[index];
    if (!msg) return;
    setShowEmojiPicker(null);
    setReactionError(null);
    const saved = msg.reactions?.[emoji]?.includes(userId) || false;
    toggle(msg.id + emoji, saved, async active => {
      const socket = socketRef.current;
      if (!socket?.connected) throw new Error("Chat disconnected. Try again when online.");
      const result = await new Promise((resolve, reject) => {
        socket.timeout(7000).emit("addReaction", {
          messageId: msg.id, targetId, emoji, active,
        }, (err, response) => {
          if (err || !response?.ok) reject(new Error("Could not save this reaction. Try again."));
          else resolve(response);
        });
      });
      setMessages(previous => previous.map(item => item.id === msg.id
        ? { ...item, reactions: { ...item.reactions, [emoji]: result.reactions?.[emoji] || [] } }
        : item
      ));
    }, error => setReactionError({ id: msg.id, text: error.message }));
  };

  // Image/file handling
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type) || file.size > 600 * 1024) {
      setSendError("Choose a JPEG, PNG, WebP or GIF up to 600 KB.");
    } else {
      setSendError("");
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result);
      reader.onerror = () => setSendError("Could not read this image.");
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    handleTyping();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const isCodeSnippet = (text) => {
    return text.startsWith("```") || (text.includes("\n") && text.match(/^\s{2,}/m));
  };

  const parseCodeBlock = (text) => {
    if (text.startsWith("```")) {
      const lines = text.split("\n");
      const lang = lines[0].replace("```", "").trim() || "javascript";
      const code = lines.slice(1, lines.at(-1).trim() === "```" ? -1 : undefined).join("\n").replace(/```$/, "");
      return { lang, code };
    }
    return { lang: "text", code: text };
  };

  if (loadingHistory) {
    return <Spinner text="Loading conversation..." />;
  }

  return (
    <section
      className="conversation"
      aria-label="Chat conversation"
    >
      {/* Chat Header */}
      <header className="p-4 border-b border-white/10 bg-white/5 flex items-center justify-between backdrop-blur-md">
        <div className="flex items-center gap-3.5">
          <Link
            to="/connections"
            className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
            aria-label="Back to connections"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </Link>
          <div className="flex items-center gap-3">
            {targetUser && (
              <Avatar
                firstName={targetUser.firstName}
                lastName={targetUser.lastName}
                photoUrl={targetUser.photoUrl}
                size="sm"
              />
            )}
            <div>
              <h1 className="text-sm sm:text-base font-bold text-white tracking-tight">
                {targetUser ? `${targetUser.firstName} ${targetUser.lastName}` : "Developer Chat"}
              </h1>
              <div className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? "bg-emerald-400 animate-pulse" : "bg-slate-500"}`} aria-hidden="true" />
                <span className="text-[11px] font-mono text-slate-400">{isOnline ? "Online Now" : "Offline"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowVideoCall(true)}
            className="px-3.5 py-1.5 rounded-xl bg-ember-600 hover:bg-ember-700 text-white text-xs font-semibold shadow-md shadow-black/10 transition-all flex items-center gap-1.5"
            aria-label="Start video call"
            title="Start peer-to-peer video call"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
            </svg>
            <span className="hidden sm:inline">Call</span>
          </button>
        </div>
      </header>

      {/* Messages Area */}
      <div
        ref={messagesContainerRef}
        className="message-log"
        role="log"
        aria-label="Message history"
        aria-live="polite"
      >
        {historyError && <p role="alert">{historyError} <button onClick={() => loadHistory(messages[0]?.id)}>Retry</button></p>}
        {hasMore && !historyError && <button disabled={older} onClick={() => loadHistory(messages[0]?.id)}>{older ? "Loading..." : "Load earlier messages"}</button>}
        {!historyError && messages.length === 0 && (
          <div className="mt-6 space-y-4 max-w-md mx-auto">
            <img className="mx-auto" width="130" src="/pair.png" alt="" />
            <p className="text-center text-xs font-mono text-slate-400">No messages yet. Send a greeting or pick an icebreaker below!</p>
            {/* AI Ice Breakers */}
            <IceBreakers
              currentUser={user}
              matchedUser={targetUser}
              onSelect={(text) => setNewMessage(text)}
            />
          </div>
        )}

        {messages.map((msg, index) => {
          const isOwn = msg.senderId === userId;
          const reactions = Object.entries(msg.reactions || {}).filter(([emoji, users]) => emoji !== HEART && users?.length);
          const hearts = msg.reactions?.[HEART] || [];
          const liked = pending.get(msg.id + HEART) ?? hearts.includes(userId);
          const peerLiked = hearts.some(id => id !== userId);
          const previous = messages[index - 1];
          const newDay = !previous || previous.time.toDateString() !== msg.time.toDateString();
          const grouped = !newDay && previous.senderId === msg.senderId && msg.time - previous.time < 300000;
          const author = isOwn ? user : targetUser;

          return (
            <div data-unread={!isOwn && !msg.read ? msg.id : undefined} key={msg.id || index} className="message-group" data-grouped={grouped}>
              {newDay && <div className="chat-date">{dateLabel.format(msg.time)}</div>}
              <div className="message-row" data-own={isOwn}>
              {!grouped && <Avatar firstName={author?.firstName || msg.firstName} lastName={author?.lastName || msg.lastName}
                photoUrl={author?.photoUrl} size="xs" className="message-avatar" />}
              <div className="message-meta">
                {!grouped && <strong>{isOwn ? "You" : msg.firstName || targetUser?.firstName || "Developer"}</strong>}
                <time>{formatTime(msg.time)}</time>
                {isOwn && <span>{msg.read ? "Read" : msg.delivered ? "Delivered" : "Sent"}</span>}
              </div>
              <div className="message-line">
                <div className="message-bubble">
                  {/* Image */}
                  {msg.imageUrl && (
                    <div className="mb-2">
                      <img
                        src={msg.imageUrl}
                        alt="Shared media"
                        className="max-w-full max-h-[200px] rounded-xl object-cover cursor-pointer border border-white/10"
                        onClick={() => window.open(msg.imageUrl, "_blank", "noopener,noreferrer")}
                      />
                    </div>
                  )}

                  {/* Text content */}
                  {msg.text && (
                    isCodeSnippet(msg.text) ? (
                      <CodeBlock {...parseCodeBlock(msg.text)} />
                    ) : (
                      <span className="whitespace-pre-wrap break-words">{msg.text}</span>
                    )
                  )}
                </div>

                <div className="message-actions">
                  <button type="button" className="message-like" aria-pressed={liked}
                    title={peerLiked ? "Liked by " + (targetUser?.firstName || "the other developer") : undefined}
                    aria-label={(liked ? "Unlike message" : "Like message") + (peerLiked ? ", also liked by " + (targetUser?.firstName || "the other developer") : "")}
                    onClick={() => handleReaction(index, HEART)}>
                    <span aria-hidden="true">{liked ? "\u2665" : "\u2661"}</span>
                    {peerLiked && <span className="peer-like" aria-hidden="true">&hearts;</span>}
                  </button>
                <button
                  className="reaction-toggle" aria-expanded={showEmojiPicker === index}
                  onClick={() => setShowEmojiPicker(showEmojiPicker === index ? null : index)}
                  aria-label="Add reaction"
                  type="button"
                >
                  😊
                </button>
                </div>
              </div>
              {reactionError?.id === msg.id && <p role="alert">{reactionError.text}</p>}

              {/* Reaction display */}
              {reactions.length > 0 && (
                <div className="flex gap-1 mt-1.5 flex-wrap">
                  {reactions.map(([emoji, users]) => (
                    <button
                      key={emoji}
                      className={`px-2 py-0.5 rounded-full text-[11px] font-mono flex items-center gap-1 border transition-colors ${
                        users.includes(userId)
                          ? "bg-ember-600/30 text-ember-300 border-ember-500/40"
                          : "bg-white/5 text-slate-300 border-white/10"
                      }`}
                      onClick={() => handleReaction(index, emoji)}
                      aria-label={`${emoji} reaction (${users.length})`}
                      type="button"
                    >
                      <span>{emoji}</span>
                      {users.length > 1 && <span>{users.length}</span>}
                    </button>
                  ))}
                </div>
              )}

              {/* Emoji picker dropdown */}
              {showEmojiPicker === index && (
                <div className="reaction-menu" role="group" aria-label="Choose a reaction">
                  {EMOJI_OPTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      className="p-1 rounded-lg hover:bg-white/10 text-sm transition-transform hover:scale-125"
                      onClick={() => handleReaction(index, emoji)}
                      aria-label={`React with ${emoji}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}


              </div>
            </div>
          );
        })}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex items-center gap-2 p-2 rounded-xl bg-white/5 border border-white/5 w-fit">
            <span className="text-xs font-mono text-slate-400">{typingUser || "Peer"} is typing</span>
            <span className="flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-ember-400 animate-pulse" />
              <span className="w-1.5 h-1.5 rounded-full bg-ember-400 animate-pulse [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-ember-400 animate-pulse [animation-delay:0.4s]" />
            </span>
          </div>
        )}
      </div>

      {/* Image Preview (when selected) */}
      {imagePreview && (
        <div className="px-4 py-2 border-t border-white/10 bg-white/5 flex items-center gap-3">
          <div className="relative">
            <img src={imagePreview} alt="Preview" className="h-14 w-14 object-cover rounded-xl border border-white/10" />
            <button
              type="button"
              disabled={sending}
              onClick={() => setImagePreview(null)}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center text-xs hover:bg-rose-500"
              aria-label="Remove image"
            >
              ✕
            </button>
          </div>
          <span className="text-xs text-slate-300">Media ready to send</span>
        </div>
      )}

      {sendError && <p role="alert">{sendError}</p>}
      <form
        className="chat-compose"
        onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
      >
        {/* File/Image upload button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors shrink-0"
          disabled={sending}
          aria-label="Attach image"
          title="Attach image (600 KB max)"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.112 2.13" />
          </svg>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={handleFileSelect}
        />

        <label htmlFor="chat-input" className="sr-only">Type your message</label>
        <textarea
          rows={1}
          id="chat-input"
          maxLength={5000}
          readOnly={sending}
          value={newMessage}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Write a message..."
          className="flex-1"
          aria-label="Message input"
          autoComplete="off"
        />
        <button
          type="submit"
          className="px-4 sm:px-5 py-2.5 rounded-xl bg-ember-600 hover:bg-ember-700 text-white text-xs sm:text-sm font-bold shadow-lg shadow-black/10 transition-all disabled:opacity-40 shrink-0 flex items-center gap-1.5"
          disabled={sending || (!newMessage.trim() && !imagePreview)}
          aria-label="Send message"
        >
          <span>{sending ? "Saving..." : "Send"}</span>
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
          </svg>
        </button>
      </form>

      {/* Video Call Modal */}
      {showVideoCall && (
        <VideoCall
          userId={userId}
          targetId={targetId}
          targetName={targetUser ? `${targetUser.firstName} ${targetUser.lastName}` : "User"}
          isInitiator={true}
          onClose={() => setShowVideoCall(false)}
        />
      )}
    </section>
  );
};

export default Chat;
