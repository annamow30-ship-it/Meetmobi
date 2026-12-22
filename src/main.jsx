import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Heart, Sparkles, Copy, MapPin, PartyPopper, Check, MessageCircle } from "lucide-react";
import "./index.css";

const DEFAULT_PHONE = "99371229398";

const GIFS = [
  { label: "Милые котики", url: "https://media.giphy.com/media/MDJ9IbxxvDU1Q/giphy.gif" },
  { label: "Обнимающиеся мишки", url: "https://media.giphy.com/media/3o6wrrnQy9XhW3p6dG/giphy.gif" },
  { label: "Сердечки", url: "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif" }
];

function encodeInvite(data) {
  try {
    const json = JSON.stringify(data);
    const bytes = new TextEncoder().encode(json);
    let binary = "";
    bytes.forEach((b) => (binary += String.fromCharCode(b)));
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  } catch {
    return "";
  }
}

function decodeInvite(str) {
  try {
    const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

function App() {
  const [invite, setInvite] = useState({
    name: "",
    question: "Пойдёшь со мной на свидание?",
    image: GIFS[0].url,
    place: "Уютная кофейня ☕",
    phone: `+${DEFAULT_PHONE}`
  });
  const [createdUrl, setCreatedUrl] = useState("");
  const [active, setActive] = useState(null);
  const [noPos, setNoPos] = useState({ top: "62%", left: "58%" });
  const [yesScale, setYesScale] = useState(1);
  const [accepted, setAccepted] = useState(false);
  const [answer, setAnswer] = useState({ date: "", time: "", place: "" });
  const [saved, setSaved] = useState(false);
  const [copyDone, setCopyDone] = useState(false);

  const encodedParam = useMemo(() => new URLSearchParams(location.search).get("d"), []);

  useEffect(() => {
    if (!encodedParam) return;
    const found = decodeInvite(encodedParam);
    if (found) {
      setActive(found);
      setAnswer((prev) => ({ ...prev, place: found.p || "" }));
    }
  }, [encodedParam]);

  function createInvite(e) {
    e.preventDefault();
    const cleanPhone = invite.phone.replace(/\D/g, "") || DEFAULT_PHONE;
    const payload = {
      n: invite.name.trim(),
      q: invite.question.trim(),
      i: invite.image,
      p: invite.place.trim(),
      w: cleanPhone
    };
    const encoded = encodeInvite(payload);
    const url = `${location.origin}${location.pathname}?d=${encoded}`;
    setCreatedUrl(url);
    setCopyDone(false);
  }

  function runAway() {
    setNoPos({ top: `${12 + Math.random() * 72}%`, left: `${8 + Math.random() * 78}%` });
    setYesScale((s) => Math.min(s + 0.14, 2.15));
  }

  function accept() {
    setAccepted(true);
    setYesScale(1);
  }

  function getWhatsAppUrl() {
    const phone = (active?.w || DEFAULT_PHONE).replace(/\D/g, "");
    const finalPlace = answer.place || active?.p || "Не указано";
    const senderName = active?.n ? ` от ${active.n}` : "";
    const text = `Привет! Я согласна(ен) на свидание${senderName} 💖\n📅 Дата: ${answer.date}\n⏰ Время: ${answer.time}\n📍 Место: ${finalPlace}`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  }

  function saveAnswer(e) {
    e.preventDefault();
    setSaved(true);
    window.location.href = getWhatsAppUrl();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(createdUrl);
      setCopyDone(true);
    } catch {
      window.prompt("Скопируйте ссылку:", createdUrl);
    }
  }

  if (encodedParam && active) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <section className="relative w-full max-w-xl rounded-[2rem] border border-white/80 bg-white/80 p-7 sm:p-10 text-center shadow-[0_25px_80px_-25px_#d99ab8] backdrop-blur-xl">
          <div className="absolute -top-5 left-8 text-3xl floaty">💌</div>
          <div className="absolute -top-4 right-8 text-3xl floaty">✨</div>
          {!accepted ? (
            <>
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-pink-100 text-pink-500 heartbeat">
                <Heart fill="currentColor" size={38} />
              </div>
              <p className="mb-2 text-sm font-bold uppercase tracking-[.25em] text-pink-400">У тебя есть послание</p>
              <h1 className="mb-3 text-3xl font-black leading-tight sm:text-4xl">
                {active.n ? `${active.n}, ` : ""}
                {active.q}
              </h1>
              <p className="mb-5 text-pink-500">Я приготовил(а) кое-что особенное для тебя 🥰</p>
              {active.i && (
                <img
                  src={active.i}
                  alt="Милая гифка"
                  className="mx-auto mb-5 max-h-52 w-auto max-w-full rounded-2xl object-cover shadow-md"
                  onError={(e) => (e.currentTarget.style.display = "none")}
                />
              )}
              <div className="mb-7 inline-flex items-center gap-2 rounded-full bg-rose-50 px-4 py-2 text-sm text-rose-700">
                <MapPin size={16} />
                {active.p}
              </div>
              <div className="relative min-h-24">
                <button
                  onClick={accept}
                  style={{ transform: `scale(${yesScale})` }}
                  className="absolute left-[18%] top-2 z-10 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 px-8 py-3 font-bold text-white shadow-lg shadow-pink-200 transition-transform hover:brightness-105"
                >
                  Да! 💖
                </button>
                <button
                  onMouseEnter={runAway}
                  onClick={runAway}
                  style={{ position: "fixed", top: noPos.top, left: noPos.left }}
                  className="rounded-full border border-rose-200 bg-white px-7 py-3 font-semibold text-rose-500 shadow-md transition-all duration-200"
                >
                  Нет 🙈
                </button>
              </div>
              <p className="mt-4 text-xs text-pink-300">Подсказка: кнопка «Нет» немного стесняется 😉</p>
            </>
          ) : !saved ? (
            <>
              <div className="mb-4 text-5xl">🥳</div>
              <h2 className="mb-2 text-3xl font-black">Ура! Это свидание!</h2>
              <p className="mb-6 text-rose-500">Выбери удобное время и отправь ответ в WhatsApp.</p>
              <form onSubmit={saveAnswer} className="space-y-4 text-left">
                <div className="block text-sm font-semibold">
                  <span>Дата</span>
                  <input
                    required
                    type="date"
                    value={answer.date}
                    onChange={(e) => setAnswer({ ...answer, date: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-100 bg-white p-3 outline-none focus:ring-2 focus:ring-pink-300"
                  />
                </div>
                <div className="block text-sm font-semibold">
                  <span>Время</span>
                  <input
                    required
                    type="time"
                    value={answer.time}
                    onChange={(e) => setAnswer({ ...answer, time: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-rose-100 bg-white p-3 outline-none focus:ring-2 focus:ring-pink-300"
                  />
                </div>
                <div className="block text-sm font-semibold">
                  <span>Место встречи</span>
                  <input
                    required
                    value={answer.place}
                    onChange={(e) => setAnswer({ ...answer, place: e.target.value })}
                    placeholder="Например, кафе у парка"
                    className="mt-1 w-full rounded-xl border border-rose-100 bg-white p-3 outline-none focus:ring-2 focus:ring-pink-300"
                  />
                </div>
                <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-500 p-3.5 font-bold text-white shadow-lg">
                  <MessageCircle size={18} /> Отправить ответ в WhatsApp
                </button>
              </form>
            </>
          ) : (
            <div className="py-6">
              <PartyPopper size={54} className="mx-auto mb-4 text-pink-500" />
              <h2 className="text-3xl font-black">Почти готово!</h2>
              <p className="mt-3 text-rose-500">
                До встречи {answer.date} в {answer.time} — {answer.place || active.p} 💕
              </p>
              <a
                href={getWhatsAppUrl()}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-500 px-6 py-3.5 font-bold text-white shadow-lg"
              >
                <MessageCircle size={18} /> Открыть WhatsApp и отправить
              </a>
            </div>
          )}
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-rose-400 text-white shadow-lg shadow-pink-200 rotate-3">
            <Heart fill="currentColor" size={30} />
          </div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[.3em] text-pink-400">
            Маленький шаг к большой истории
          </p>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
            Пригласи на <span className="text-pink-500">свидание</span>
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-rose-400">
            Создай милое интерактивное приглашение. Пусть ответ «Да» будет самым лёгким решением 💌
          </p>
        </header>
        <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
          <form
            onSubmit={createInvite}
            className="rounded-[2rem] border border-white bg-white/80 p-6 shadow-xl shadow-rose-100/70 backdrop-blur sm:p-8"
          >
            <h2 className="mb-6 flex items-center gap-2 text-xl font-extrabold">
              <Sparkles className="text-pink-500" /> Настрой приглашение
            </h2>
            <div className="mb-4 block text-sm font-bold">
              <span>Имя получателя</span>
              <input
                required
                value={invite.name}
                onChange={(e) => setInvite({ ...invite, name: e.target.value })}
                placeholder="Например, Соня"
                className="mt-2 w-full rounded-xl border border-rose-100 bg-rose-50/40 p-3.5 outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>
            <div className="mb-4 block text-sm font-bold">
              <span>Твой вопрос</span>
              <textarea
                required
                rows="3"
                value={invite.question}
                onChange={(e) => setInvite({ ...invite, question: e.target.value })}
                className="mt-2 w-full resize-none rounded-xl border border-rose-100 bg-rose-50/40 p-3.5 outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>
            <div className="mb-4 block text-sm font-bold">
              <span>Гифка / картинка</span>
              <select
                value={invite.image}
                onChange={(e) => setInvite({ ...invite, image: e.target.value })}
                className="mt-2 w-full rounded-xl border border-rose-100 bg-rose-50/40 p-3.5 outline-none focus:ring-2 focus:ring-pink-300"
              >
                {GIFS.map((g) => (
                  <option key={g.url} value={g.url}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-4 block text-sm font-bold">
              <span>Предлагаемое место</span>
              <input
                required
                value={invite.place}
                onChange={(e) => setInvite({ ...invite, place: e.target.value })}
                placeholder="Кофейня, парк, кино..."
                className="mt-2 w-full rounded-xl border border-rose-100 bg-rose-50/40 p-3.5 outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>
            <div className="mb-6 block text-sm font-bold">
              <span>Твой номер WhatsApp</span>
              <input
                required
                value={invite.phone}
                onChange={(e) => setInvite({ ...invite, phone: e.target.value })}
                placeholder="+99371229398"
                className="mt-2 w-full rounded-xl border border-rose-100 bg-rose-50/40 p-3.5 outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 p-4 font-extrabold text-white shadow-lg shadow-pink-200 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <Heart size={18} fill="currentColor" /> Создать приглашение
            </button>
            {createdUrl && (
              <div className="mt-5 rounded-2xl border border-pink-100 bg-pink-50 p-4">
                <p className="mb-2 text-sm font-bold text-pink-700">Твоя уникальная ссылка готова 💌</p>
                <div className="break-all text-sm text-rose-500">{createdUrl}</div>
                <button
                  type="button"
                  onClick={copyLink}
                  className="mt-3 flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-bold text-pink-600 shadow-sm"
                >
                  {copyDone ? <Check size={16} /> : <Copy size={16} />} {copyDone ? "Скопировано!" : "Скопировать ссылку"}
                </button>
              </div>
            )}
          </form>
          <aside className="flex flex-col justify-center rounded-[2rem] border border-white/80 bg-gradient-to-br from-rose-100/80 via-white/80 to-purple-100/80 p-6 text-center shadow-xl shadow-rose-100/50 sm:p-8">
            <div className="floaty mx-auto mb-5 text-7xl">💌</div>
            <h3 className="text-2xl font-black">Всё начинается с вопроса</h3>
            <p className="mx-auto mt-3 max-w-sm leading-relaxed text-rose-400">
              Персональное приглашение, немного магии и кнопка «Нет», которая никак не хочет нажиматься.
            </p>
            <div className="mx-auto mt-8 flex items-center gap-3 rounded-2xl bg-white/80 px-5 py-4 text-left shadow-sm">
              <div className="rounded-xl bg-pink-100 p-3 text-pink-500">
                <Heart fill="currentColor" />
              </div>
              <div>
                <p className="font-bold">Сделано с любовью</p>
                <p className="text-xs text-rose-400">Каждая ссылка — маленькая история</p>
              </div>
            </div>
          </aside>
        </div>
        <footer className="mt-8 text-center text-xs text-rose-300">С любовью и капелькой романтики ✨</footer>
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
