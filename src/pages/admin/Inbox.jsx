import { useEffect, useState } from "react";
import { LuMail, LuMailOpen } from "react-icons/lu";
import { toast } from "react-toastify";
import { useDocumentTitle } from "../../hooks";
import { api, errorMessage } from "../../lib/api";
import { formatDate } from "../../lib/format";
import Spinner from "../../components/ui/Spinner";

export default function Inbox() {
  useDocumentTitle("Inbox · Admin");
  const [tab, setTab] = useState("messages");
  const [messages, setMessages] = useState(null);
  const [subs, setSubs] = useState(null);

  useEffect(() => {
    let live = true;
    const fail = (e) => toast.error(errorMessage(e), { className: "nm-toast" });
    api.get("/admin/messages").then((r) => live && setMessages(r.data)).catch(fail);
    api.get("/admin/subscribers").then((r) => live && setSubs(r.data)).catch(fail);
    return () => { live = false; };
  }, []);

  const toggleRead = async (m) => {
    const read = !m.read;
    setMessages((list) => list.map((x) => (x._id === m._id ? { ...x, read } : x)));
    try { await api.patch(`/admin/messages/${m._id}`, { read }); } catch (e) { toast.error(errorMessage(e), { className: "nm-toast" }); setMessages((list) => list.map((x) => (x._id === m._id ? { ...x, read: m.read } : x))); }
  };

  const list = tab === "messages" ? messages : subs;
  return (
    <div>
      <h1 className="font-display text-5xl">Inbox</h1>
      <div className="mt-8 flex gap-2">
        {[["messages", `Messages${messages ? ` (${messages.filter((m) => !m.read).length} new)` : ""}`], ["subscribers", `Subscribers${subs ? ` (${subs.length})` : ""}`]].map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`px-4 py-2 text-[11px] font-medium uppercase tracking-wide2 transition ${tab === k ? "bg-ink text-ivory" : "border border-sand bg-white hover:border-ink"}`}>{l}</button>)}
      </div>

      {!list ? <div className="grid min-h-[30vh] place-items-center"><Spinner className="h-7 w-7" /></div> : list.length === 0 ? <p className="mt-10 text-ink-muted">Nothing here yet.</p> : tab === "messages" ? (
        <ul className="mt-6 space-y-3">
          {messages.map((m) => (
            <li key={m._id} className={`border bg-white p-5 ${m.read ? "border-sand" : "border-gold"}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><p className="font-medium">{m.name} <a href={`mailto:${m.email}`} className="ml-2 text-sm font-normal text-ink-muted underline">{m.email}</a></p><p className="text-xs text-ink-muted">{formatDate(m.createdAt)}</p></div>
                <button onClick={() => toggleRead(m)} className="inline-flex items-center gap-2 text-xs uppercase tracking-wide2 text-ink-muted hover:text-ink">{m.read ? <LuMailOpen size={15} /> : <LuMail size={15} />} {m.read ? "Mark unread" : "Mark read"}</button>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{m.message}</p>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-6 divide-y divide-sand border border-sand bg-white">{subs.map((s) => <li key={s._id} className="flex justify-between gap-4 p-4 text-sm"><span>{s.email}</span><span className="text-ink-muted">{formatDate(s.createdAt)}</span></li>)}</ul>
      )}
    </div>
  );
}
