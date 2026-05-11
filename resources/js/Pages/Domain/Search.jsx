import { useState, useRef, useCallback } from "react";
import { Head } from "@inertiajs/react";

const WHOIS_API = "/api/domain/whois";
const CONFIG_API = "/api/domain/config";

// ─── Helpers ────────────────────────────────────────────────────────────────

const formatRupiah = (n) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(n);

const parseDomainInput = (raw) => {
    const trimmed = raw
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, "")
        .replace(/\/$/, "");
    const parts = trimmed.split(".");
    if (parts.length >= 2) {
        // has dot → extract keyword
        return { keyword: parts[0], inputExt: parts.slice(1).join(".") };
    }
    return { keyword: trimmed, inputExt: null };
};

const isTruthyAvailable = (value) =>
    value === true || value === 1 || value === "1" || value === "true";

// ─── Status badge ────────────────────────────────────────────────────────────

function StatusBadge({ status }) {
    if (status === "loading") {
        return (
            <span className="flex items-center gap-1.5 text-gray-400 text-sm">
                <span className="inline-block w-3.5 h-3.5 border-2 border-gray-300 border-t-orange-500 rounded-full animate-spin" />
                Pengecekan domain…
            </span>
        );
    }
    if (status === "available") {
        return (
            <span className="flex items-center gap-1.5 text-green-600 text-sm font-medium">
                <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                >
                    <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                    />
                </svg>
                Tersedia
            </span>
        );
    }
    if (status === "unavailable") {
        return (
            <span className="flex items-center gap-1.5 text-red-500 text-sm font-medium">
                <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                >
                    <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                    />
                </svg>
                Domain tidak tersedia
            </span>
        );
    }
    if (status === "error") {
        return <span className="text-yellow-600 text-sm">Gagal mengecek</span>;
    }
    return null;
}

// ─── Domain Row ──────────────────────────────────────────────────────────────

function DomainRow({ item, onAddToCart, onRecheck, cart }) {
    const inCart = cart.some((c) => c.domain === item.domain);
    const isLoading = item.status === "loading";

    return (
        <div
            className={`flex items-center justify-between px-4 py-3.5 border-b border-gray-100 hover:bg-gray-50/60 transition-colors ${item.isSpotlight ? "bg-orange-50/30" : ""}`}
        >
            {/* Left: domain name */}
            <div className="flex items-center gap-2 min-w-0">
                {item.isSpotlight ? (
                    <span className="text-orange-500 text-xs">★</span>
                ) : (
                    <span className="text-gray-300 text-xs">ⓘ</span>
                )}
                <span
                    className={`text-sm truncate ${item.status === "unavailable" ? "text-gray-400 line-through" : "text-gray-800 font-medium"}`}
                >
                    {item.domain}
                </span>
                {item.group === "sale" && (
                    <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-semibold uppercase tracking-wide">
                        Sale
                    </span>
                )}
                {item.group === "hot" && (
                    <span className="text-[10px] bg-orange-100 text-orange-600 px-1.5 py-0.5 rounded font-semibold uppercase tracking-wide">
                        Hot
                    </span>
                )}
            </div>

            {/* Right: status / price / action */}
            <div className="flex items-center gap-3 shrink-0 ml-4">
                <StatusBadge status={item.status} />

                {item.status === "error" && (
                    <button
                        onClick={() => onRecheck(item)}
                        className="text-xs px-3 py-1.5 border border-gray-300 rounded text-gray-600 hover:bg-gray-100 transition"
                    >
                        Cek Ulang
                    </button>
                )}

                {item.status === "available" && (
                    <>
                        <div className="text-right">
                            {item.gimmick_price && (
                                <div className="text-xs text-gray-400 line-through">
                                    {formatRupiah(item.gimmick_price)}
                                </div>
                            )}
                            <div className="text-sm font-semibold text-gray-800">
                                {formatRupiah(item.register)}
                                <span className="text-xs font-normal text-gray-400">
                                    /thn
                                </span>
                            </div>
                        </div>
                        <button
                            onClick={() => onAddToCart(item)}
                            disabled={inCart}
                            className={`flex items-center gap-1.5 px-4 py-2 rounded text-sm font-medium transition ${
                                inCart
                                    ? "bg-gray-200 text-gray-500 cursor-default"
                                    : "bg-orange-500 hover:bg-orange-600 text-white"
                            }`}
                        >
                            <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                                />
                            </svg>
                            {inCart ? "Di Keranjang" : "Tambah ke keranjang"}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}

// ─── Cart Drawer ─────────────────────────────────────────────────────────────

function CartDrawer({ cart, onRemove, onClose }) {
    const total = cart.reduce((s, i) => s + i.register, 0);

    return (
        <div className="fixed inset-0 z-50 flex">
            <div className="flex-1 bg-black/40" onClick={onClose} />
            <div className="w-full max-w-sm bg-white h-full shadow-2xl flex flex-col">
                <div className="flex items-center justify-between px-5 py-4 border-b">
                    <h2 className="font-bold text-gray-800 text-lg">
                        Keranjang ({cart.length})
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-700 p-1"
                    >
                        ✕
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto divide-y">
                    {cart.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3">
                            <svg
                                className="w-12 h-12"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                                />
                            </svg>
                            <p className="text-sm">Keranjang kosong</p>
                        </div>
                    )}
                    {cart.map((item) => (
                        <div
                            key={item.domain}
                            className="flex items-center justify-between px-5 py-3.5"
                        >
                            <div>
                                <p className="text-sm font-medium text-gray-800">
                                    {item.domain}
                                </p>
                                <p className="text-xs text-gray-400">
                                    {formatRupiah(item.register)}/thn
                                </p>
                            </div>
                            <button
                                onClick={() => onRemove(item.domain)}
                                className="text-red-400 hover:text-red-600 text-sm"
                            >
                                Hapus
                            </button>
                        </div>
                    ))}
                </div>

                {cart.length > 0 && (
                    <div className="px-5 py-4 border-t bg-gray-50">
                        <div className="flex justify-between mb-3">
                            <span className="text-sm text-gray-600">Total</span>
                            <span className="font-bold text-gray-900">
                                {formatRupiah(total)}/thn
                            </span>
                        </div>
                        <button className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2.5 rounded font-semibold transition">
                            Checkout
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function DomainSearch() {
    const [query, setQuery] = useState("");
    const [hasSearched, setHasSearched] = useState(false);
    const [results, setResults] = useState([]); // all domain rows
    const [visibleCount, setVisibleCount] = useState(15);
    const [cart, setCart] = useState([]);
    const [cartOpen, setCartOpen] = useState(false);
    const [configData, setConfigData] = useState(null);
    const [searching, setSearching] = useState(false);

    const abortRef = useRef(null);

    // ── Whois check (called per extension, async) ─────────────────────────

    const checkWhois = useCallback(async (domain) => {
        try {
            const res = await fetch(WHOIS_API, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ domain }),
                signal: abortRef.current?.signal,
            });
            const data = await res.json();

            if (!res.ok || data?.success === false) {
                return { status: "error" };
            }

            // Supported responses:
            // - { available: true/false }
            // - { status: "available"|"unavailable" }
            // - { data: { available: true/false } }
            // - { data: { is_available: true/false } } (proxy format)
            const available =
                isTruthyAvailable(data?.available) ||
                isTruthyAvailable(data?.is_available) ||
                isTruthyAvailable(data?.data?.available) ||
                isTruthyAvailable(data?.data?.is_available) ||
                data?.status === "available" ||
                data?.data?.status === "available";

            return { status: available ? "available" : "unavailable" };
        } catch (err) {
            if (err.name === "AbortError") return { status: "loading" }; // cancelled
            return { status: "error" };
        }
    }, []);

    // ── Fetch config then start async per-extension check ─────────────────

    const handleSearch = useCallback(
        async (rawQuery) => {
            const q = (rawQuery || query).trim();
            if (!q) return;

            // Cancel any previous run
            abortRef.current?.abort();
            abortRef.current = new AbortController();

            setSearching(true);
            setHasSearched(true);
            setResults([]);

            const { keyword } = parseDomainInput(q);

            try {
                // 1. Load config
                let cfg = configData;
                if (!cfg) {
                    const res = await fetch(CONFIG_API);
                    const json = await res.json();
                    cfg = json?.data ?? json;
                    setConfigData(cfg);
                }

                const extensions = cfg.extensions ?? [];
                const spotlight = cfg.config?.SEARCH_DOMAIN_SPOTLIGHT ?? [];
                const limitShow = parseInt(
                    cfg.config?.SEARCH_DOMAIN_LIMIT_SHOW_DOMAIN ?? 15,
                    10,
                );

                setVisibleCount(limitShow);

                // 2. Build initial rows with "loading" state
                const initialRows = extensions.map((ext) => ({
                    domain: `${keyword}.${ext.extension}`,
                    extension: ext.extension,
                    register: parseFloat(
                        Array.isArray(ext.register)
                            ? ext.register[0]
                            : ext.register,
                    ),
                    transfer: parseFloat(
                        Array.isArray(ext.transfer)
                            ? ext.transfer[0]
                            : ext.transfer,
                    ),
                    gimmick_price: ext.gimmick_price
                        ? parseFloat(ext.gimmick_price)
                        : null,
                    group: ext.group ?? "",
                    categories: ext.categories ?? [],
                    isSpotlight: spotlight.includes(`.${ext.extension}`),
                    status: "loading",
                }));

                // Sort: spotlight first
                initialRows.sort(
                    (a, b) => (b.isSpotlight ? 1 : 0) - (a.isSpotlight ? 1 : 0),
                );

                setSearching(false);
                setResults(initialRows);

                // 3. Check each domain asynchronously
                initialRows.forEach((row, idx) => {
                    checkWhois(row.domain).then((result) => {
                        setResults((prev) => {
                            const next = [...prev];
                            if (next[idx])
                                next[idx] = { ...next[idx], ...result };
                            return next;
                        });
                    });
                });
            } catch (err) {
                console.error(err);
                setSearching(false);
            }
        },
        [query, configData, checkWhois],
    );

    const handleRecheck = useCallback(
        (item) => {
            setResults((prev) =>
                prev.map((r) =>
                    r.domain === item.domain ? { ...r, status: "loading" } : r,
                ),
            );
            checkWhois(item.domain).then((result) => {
                setResults((prev) =>
                    prev.map((r) =>
                        r.domain === item.domain ? { ...r, ...result } : r,
                    ),
                );
            });
        },
        [checkWhois],
    );

    const handleKeyDown = (e) => {
        if (e.key === "Enter") handleSearch();
    };

    const handleClear = () => {
        setQuery("");
        setResults([]);
        setHasSearched(false);
        abortRef.current?.abort();
    };

    const addToCart = (item) => {
        setCart((prev) =>
            prev.some((c) => c.domain === item.domain) ? prev : [...prev, item],
        );
    };

    const removeFromCart = (domain) => {
        setCart((prev) => prev.filter((c) => c.domain !== domain));
    };

    const visibleResults = results.slice(0, visibleCount);
    const hasMore = results.length > visibleCount;

    return (
        <>
            <Head title="Cek Domain" />

            {/* ── Navbar ─────────────────────────────────────────────────── */}
            <nav className="sticky top-0 z-40 bg-white border-b border-gray-200">
                <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-orange-500 rounded flex items-center justify-center text-white font-bold text-xs">
                            Jh
                        </div>
                        <span className="font-semibold text-gray-800 text-sm leading-tight">
                            Jagoan
                            <br />
                            Hosting_
                        </span>
                    </div>

                    {/* Nav links */}
                    <div className="hidden md:flex items-center gap-6 text-sm text-gray-600">
                        <a
                            href="#"
                            className="hover:text-orange-500 flex items-center gap-1"
                        >
                            Website{" "}
                            <span className="text-[10px] bg-orange-100 text-orange-600 px-1 rounded font-bold">
                                NEW
                            </span>
                        </a>
                        <a href="#" className="hover:text-orange-500">
                            Hosting
                        </a>
                        <a href="#" className="hover:text-orange-500">
                            Domain
                        </a>
                        <a href="#" className="hover:text-orange-500">
                            VPS
                        </a>
                        <a href="#" className="hover:text-orange-500">
                            Email
                        </a>
                        <a href="#" className="hover:text-orange-500">
                            Add-on
                        </a>
                    </div>

                    {/* Right */}
                    <div className="flex items-center gap-3">
                        {/* Cart */}
                        <button
                            onClick={() => setCartOpen(true)}
                            className="relative p-2 text-gray-600 hover:text-orange-500 transition"
                        >
                            <svg
                                className="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                                />
                            </svg>
                            {cart.length > 0 && (
                                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-orange-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                                    {cart.length}
                                </span>
                            )}
                        </button>
                        <button className="border border-gray-300 text-sm px-4 py-1.5 rounded-full text-gray-700 hover:border-orange-400 hover:text-orange-500 transition">
                            Login
                        </button>
                    </div>
                </div>
            </nav>

            {/* ── Search Bar ─────────────────────────────────────────────── */}
            <div className="bg-white border-b border-gray-200 py-4">
                <div className="max-w-5xl mx-auto px-4 flex gap-2">
                    <div className="relative flex-1">
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Cari nama domain kamu, cth: namabisnis.com"
                            className="w-full border border-gray-300 rounded px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent pr-9"
                        />
                        {query && (
                            <button
                                onClick={handleClear}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                    <button
                        onClick={() => handleSearch()}
                        disabled={searching || !query.trim()}
                        className="bg-gray-900 hover:bg-gray-700 disabled:bg-gray-300 text-white px-6 py-2.5 rounded text-sm font-medium transition"
                    >
                        {searching ? "Mencari…" : "Cek Domain"}
                    </button>
                </div>
            </div>

            {/* ── Results ────────────────────────────────────────────────── */}
            <main className="max-w-5xl mx-auto px-4 py-8">
                {!hasSearched && (
                    <div className="flex flex-col items-center justify-center py-24 text-gray-400">
                        <svg
                            className="w-16 h-16 mb-4 text-gray-200"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                            />
                        </svg>
                        <p className="text-base">
                            Mencari domain terbaik untuk bisnismu
                        </p>
                    </div>
                )}

                {hasSearched && results.length > 0 && (
                    <>
                        <h2 className="text-base font-semibold text-gray-800 mb-4">
                            Rekomendasi ekstensi domain lainnya
                        </h2>

                        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                            {visibleResults.map((item) => (
                                <DomainRow
                                    key={item.domain}
                                    item={item}
                                    cart={cart}
                                    onAddToCart={addToCart}
                                    onRecheck={handleRecheck}
                                />
                            ))}
                        </div>

                        {hasMore && (
                            <div className="mt-4 text-center">
                                <button
                                    onClick={() =>
                                        setVisibleCount((v) => v + 15)
                                    }
                                    className="px-6 py-2.5 border border-orange-400 text-orange-500 rounded text-sm font-medium hover:bg-orange-50 transition"
                                >
                                    Tampilkan lebih banyak (
                                    {results.length - visibleCount} lagi)
                                </button>
                            </div>
                        )}
                    </>
                )}
            </main>

            {/* ── Cart Drawer ─────────────────────────────────────────────── */}
            {cartOpen && (
                <CartDrawer
                    cart={cart}
                    onRemove={removeFromCart}
                    onClose={() => setCartOpen(false)}
                />
            )}
        </>
    );
}
