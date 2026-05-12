import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import {
  CheckCircle2,
  ChevronDown,
  Circle,
  Copy,
  Download,
  FileText,
  LogIn,
  LogOut,
  Minus,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Upload,
  UserPlus,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { auth, db, googleProvider, isFirebaseConfigured } from "@/firebase";
import "./src/album.css";

const STORAGE_KEY = "album-copa-2026-grupos-v2";
const ALBUM_DOC_ID = "copa-2026";

const GROUPS = [
  {
    id: "Especial",
    label: "Especiais",
    teams: [
      {
        name: "Especiais",
        prefix: "FWC",
        flag: "FWC",
        color: "#8c6b16",
        stickers: [
          { id: "00", prefix: "SPECIAL", displayPrefix: "", flag: "★" },
          ...Array.from({ length: 19 }, (_, index) => ({
            id: String(index + 1),
            shareId: `FWC ${index + 1}`,
            prefix: "FWC",
          })),
        ],
      },
    ],
  },
  {
    id: "A",
    teams: [
      { name: "México", prefix: "MEX", flag: "🇲🇽", color: "#0f8f5f", qty: 20 },
      { name: "South Africa", prefix: "RSA", flag: "🇿🇦", color: "#1f8f45", qty: 20 },
      { name: "Korea Republic", prefix: "KOR", flag: "🇰🇷", color: "#c91f3f", qty: 20 },
      { name: "Czechia", prefix: "CZE", flag: "🇨🇿", color: "#2352a3", qty: 20 },
    ],
  },
  {
    id: "B",
    teams: [
      { name: "Canadá", prefix: "CAN", flag: "🇨🇦", color: "#d3222a", qty: 20 },
      { name: "Bosnia-Herzegovina", prefix: "BIH", flag: "🇧🇦", color: "#244aa5", qty: 20 },
      { name: "Qatar", prefix: "QAT", flag: "🇶🇦", color: "#7a1434", qty: 20 },
      { name: "Switzerland", prefix: "SUI", flag: "🇨🇭", color: "#e3222b", qty: 20 },
    ],
  },
  {
    id: "C",
    teams: [
      { name: "Brazil", prefix: "BRA", flag: "🇧🇷", color: "#149447", qty: 20 },
      { name: "Marrocos", prefix: "MAR", flag: "🇲🇦", color: "#bd1f2d", qty: 20 },
      { name: "Haiti", prefix: "HAI", flag: "🇭🇹", color: "#214d9b", qty: 20 },
      { name: "Scotland", prefix: "SCO", flag: "\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}", color: "#1556a4", qty: 20 },
    ],
  },
  {
    id: "D",
    teams: [
      { name: "USA", prefix: "USA", flag: "🇺🇸", color: "#21468b", qty: 20 },
      { name: "Paraguai", prefix: "PAR", flag: "🇵🇾", color: "#d62839", qty: 20 },
      { name: "Australia", prefix: "AUS", flag: "🇦🇺", color: "#1f4e8c", qty: 20 },
      { name: "Turkiye", prefix: "TUR", flag: "🇹🇷", color: "#d7232f", qty: 20 },
    ],
  },
  {
    id: "E",
    teams: [
      { name: "Germany", prefix: "GER", flag: "🇩🇪", color: "#1d1d1d", qty: 20 },
      { name: "Curaçao", prefix: "CUW", flag: "🇨🇼", color: "#1b70b8", qty: 20 },
      { name: "Cote d'Ivoire", prefix: "CIV", flag: "🇨🇮", color: "#f28d22", qty: 20 },
      { name: "Ecuador", prefix: "ECU", flag: "🇪🇨", color: "#e1b22b", qty: 20 },
    ],
  },
  {
    id: "F",
    teams: [
      { name: "Netherlands", prefix: "NED", flag: "🇳🇱", color: "#ef7d22", qty: 20 },
      { name: "Japan", prefix: "JPN", flag: "🇯🇵", color: "#d82f45", qty: 20 },
      { name: "Sweden", prefix: "SWE", flag: "🇸🇪", color: "#2b6fb2", qty: 20 },
      { name: "Tunisia", prefix: "TUN", flag: "🇹🇳", color: "#e22d36", qty: 20 },
    ],
  },
  {
    id: "G",
    teams: [
      { name: "Belgium", prefix: "BEL", flag: "🇧🇪", color: "#e0aa22", qty: 20 },
      { name: "Egypt", prefix: "EGY", flag: "🇪🇬", color: "#cf2634", qty: 20 },
      { name: "IR Iran", prefix: "IRN", flag: "🇮🇷", color: "#24965a", qty: 20 },
      { name: "New Zealand", prefix: "NZL", flag: "🇳🇿", color: "#1f4d88", qty: 20 },
    ],
  },
  {
    id: "H",
    teams: [
      { name: "Spain", prefix: "ESP", flag: "🇪🇸", color: "#d72d2d", qty: 20 },
      { name: "Cabo Verde", prefix: "CPV", flag: "🇨🇻", color: "#244f9f", qty: 20 },
      { name: "Saudi Arabia", prefix: "KSA", flag: "🇸🇦", color: "#128754", qty: 20 },
      { name: "Uruguay", prefix: "URU", flag: "🇺🇾", color: "#4aa3df", qty: 20 },
    ],
  },
  {
    id: "I",
    teams: [
      { name: "France", prefix: "FRA", flag: "🇫🇷", color: "#2654a5", qty: 20 },
      { name: "Senegal", prefix: "SEN", flag: "🇸🇳", color: "#168f59", qty: 20 },
      { name: "Iraq", prefix: "IRQ", flag: "🇮🇶", color: "#be2034", qty: 20 },
      { name: "Norway", prefix: "NOR", flag: "🇳🇴", color: "#ba1f35", qty: 20 },
    ],
  },
  {
    id: "J",
    teams: [
      { name: "Argentina", prefix: "ARG", flag: "🇦🇷", color: "#63aee2", qty: 20 },
      { name: "Algeria", prefix: "ALG", flag: "🇩🇿", color: "#138a4f", qty: 20 },
      { name: "Austria", prefix: "AUT", flag: "🇦🇹", color: "#d12b36", qty: 20 },
      { name: "Jordan", prefix: "JOR", flag: "🇯🇴", color: "#1f7a4f", qty: 20 },
    ],
  },
  {
    id: "K",
    teams: [
      { name: "Portugal", prefix: "POR", flag: "🇵🇹", color: "#bb2532", qty: 20 },
      { name: "Congo DR", prefix: "COD", flag: "🇨🇩", color: "#36a5d8", qty: 20 },
      { name: "Uzbekistan", prefix: "UZB", flag: "🇺🇿", color: "#2795c7", qty: 20 },
      { name: "Colombia", prefix: "COL", flag: "🇨🇴", color: "#e4b52a", qty: 20 },
    ],
  },
  {
    id: "L",
    teams: [
      { name: "England", prefix: "ENG", flag: "\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}", color: "#c72636", qty: 20 },
      { name: "Croatia", prefix: "CRO", flag: "🇭🇷", color: "#d02c37", qty: 20 },
      { name: "Ghana", prefix: "GHA", flag: "🇬🇭", color: "#d8a51e", qty: 20 },
      { name: "Panama", prefix: "PAN", flag: "🇵🇦", color: "#1f5aa6", qty: 20 },
    ],
  },
  {
    id: "Coca-Cola",
    label: "Coca-Cola",
    teams: [
      {
        name: "Coca-Cola",
        prefix: "CC",
        flag: "CC",
        color: "#e51b23",
        stickers: Array.from({ length: 14 }, (_, index) => ({
          id: `CC${index + 1}`,
          prefix: "CC",
        })),
      },
    ],
  },
];

const ALL_TEAMS = GROUPS.flatMap((group) => group.teams.map((team) => ({ ...team, groupId: group.id })));
const TEAM_BY_PREFIX = new Map(ALL_TEAMS.map((team) => [team.prefix, team]));

function buildAlbum() {
  return GROUPS.flatMap((group) =>
    group.teams.flatMap((team) => {
      const stickerIds =
        team.stickers ?? Array.from({ length: team.qty }, (_, index) => ({ id: `${team.prefix} ${index + 1}`, prefix: team.prefix }));

      return stickerIds.map((stickerConfig, index) => ({
        id: stickerConfig.id,
        shareId: stickerConfig.shareId,
        team: team.name,
        groupId: group.id,
        prefix: stickerConfig.prefix ?? team.prefix,
        flag: stickerConfig.flag,
        displayPrefix: stickerConfig.displayPrefix,
        number: index + 1,
        have: false,
        duplicates: 0,
      }));
    })
  );
}

function mergeSavedWithBase(saved) {
  const base = buildAlbum();
  const savedMap = new Map(
    saved.flatMap((sticker) => {
      const normalized = String(sticker.id).replace("-", " ");
      const withoutFwc = normalized.replace(/^FWC /, "");
      const withoutLeadingZero = withoutFwc.replace(/ ([0])(\d)$/, " $2").replace(/^0(\d)$/, "$1");
      const withFwc = /^(?:0?[1-9]|1[0-9])$/.test(withoutLeadingZero) ? `FWC ${Number(withoutLeadingZero)}` : withoutLeadingZero;

      return [
        [sticker.id, sticker],
        [normalized, sticker],
        [withoutFwc, sticker],
        [withoutLeadingZero, sticker],
        [withFwc, sticker],
      ];
    })
  );

  return base.map((sticker) => {
    const previous = savedMap.get(sticker.id);
    return previous
      ? {
          ...sticker,
          have: Boolean(previous.have),
          duplicates: Number(previous.duplicates || 0),
        }
      : sticker;
  });
}

function readLocalAlbum() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? mergeSavedWithBase(JSON.parse(saved)) : buildAlbum();
  } catch {
    return buildAlbum();
  }
}

function getPersistedStickers(stickers) {
  return stickers.map((sticker) => ({
    id: sticker.id,
    have: Boolean(sticker.have),
    duplicates: Number(sticker.duplicates || 0),
  }));
}

function normalizeText(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function getTeamByName(name) {
  return ALL_TEAMS.find((team) => team.name === name);
}

function getAuthErrorMessage(error, fallback) {
  const code = error?.code;
  const detail = error?.customData?.reason || error?.message;

  if (code === "auth/unauthorized-domain") {
    return "Dominio nao autorizado no Firebase. Adicione localhost e 127.0.0.1 em Authentication > Settings > Authorized domains.";
  }

  if (code === "auth/operation-not-allowed") {
    return "Metodo de login desativado no Firebase. Habilite Email/Password e Google em Authentication > Sign-in method.";
  }

  if (code === "auth/email-already-in-use") {
    return "Este email ja tem uma conta.";
  }

  if (code === "auth/weak-password") {
    return "A senha precisa ter pelo menos 6 caracteres.";
  }

  if (code === "auth/popup-closed-by-user") {
    return "Login com Google cancelado antes de concluir.";
  }

  if (code === "auth/invalid-credential") {
    return "Email ou senha invalidos.";
  }

  if (code) return `${fallback} (${code})`;
  return detail ? `${fallback}: ${detail}` : fallback;
}

function getFirestoreErrorMessage(error, fallback) {
  const code = error?.code;

  if (code === "permission-denied") {
    return "Sem permissao para salvar. Verifique as regras do Firestore para liberar users/{uid}/albums/{albumId}.";
  }

  if (code === "unavailable") {
    return "Firestore indisponivel agora. Tente novamente em alguns segundos.";
  }

  if (code === "not-found") {
    return "Firestore nao encontrado. Crie o Firestore Database no Firebase Console.";
  }

  return code ? `${fallback} (${code})` : fallback;
}

export default function AlbumCopa2026App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  const [albumLoaded, setAlbumLoaded] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ email: "", password: "" });
  const [authError, setAuthError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const saveTimer = useRef(null);
  const [stickers, setStickers] = useState(readLocalAlbum);

  const [query, setQuery] = useState("");
  const [groupFilter, setGroupFilter] = useState("Todos");
  const [teamFilter, setTeamFilter] = useState("Todas");
  const [statusFilter, setStatusFilter] = useState("Todas");
  const [openGroups, setOpenGroups] = useState(() => new Set(GROUPS.map((group) => group.id)));

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) return undefined;

    setPersistence(auth, browserLocalPersistence).catch((error) => {
      setAuthError(getAuthErrorMessage(error, "Nao foi possivel preparar o login."));
    });

    getRedirectResult(auth).catch((error) => {
      setAuthError(getAuthErrorMessage(error, "Nao foi possivel entrar com o Google."));
    });

    return onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);

      if (!nextUser) {
        setAlbumLoaded(false);
        setStickers(buildAlbum());
        setAuthLoading(false);
        return;
      }

      setAuthError("");
      setAuthLoading(true);
      setAlbumLoaded(false);

      try {
        const albumRef = doc(db, "users", nextUser.uid, "albums", ALBUM_DOC_ID);
        const snapshot = await getDoc(albumRef);

        if (snapshot.exists() && Array.isArray(snapshot.data().stickers)) {
          setStickers(mergeSavedWithBase(snapshot.data().stickers));
        } else {
          const migrated = readLocalAlbum();
          setStickers(migrated);
          await setDoc(albumRef, { stickers: getPersistedStickers(migrated), updatedAt: serverTimestamp() }, { merge: true });
          localStorage.removeItem(STORAGE_KEY);
        }

        setAlbumLoaded(true);
      } catch (error) {
        setSaveStatus(getFirestoreErrorMessage(error, "Nao foi possivel carregar seu album."));
        setAlbumLoaded(true);
      } finally {
        setAuthLoading(false);
      }
    });
  }, []);

  useEffect(() => {
    if (!user || !albumLoaded || !db) return undefined;

    window.clearTimeout(saveTimer.current);

    saveTimer.current = window.setTimeout(async () => {
      try {
        setSaveStatus("Salvando...");
        await setDoc(
          doc(db, "users", user.uid, "albums", ALBUM_DOC_ID),
          { stickers: getPersistedStickers(stickers), updatedAt: serverTimestamp() },
          { merge: true }
        );
        setSaveStatus("Salvo na conta");
      } catch (error) {
        setSaveStatus(getFirestoreErrorMessage(error, "Erro ao salvar"));
      }
    }, 500);

    return () => window.clearTimeout(saveTimer.current);
  }, [stickers, user, albumLoaded]);

  const availableTeams = useMemo(() => {
    const teams = groupFilter === "Todos" ? ALL_TEAMS : ALL_TEAMS.filter((team) => team.groupId === groupFilter);
    return ["Todas", ...teams.map((team) => team.name)];
  }, [groupFilter]);

  useEffect(() => {
    if (!availableTeams.includes(teamFilter)) setTeamFilter("Todas");
  }, [availableTeams, teamFilter]);

  const stats = useMemo(() => {
    const total = stickers.length;
    const have = stickers.filter((sticker) => sticker.have).length;
    const missing = total - have;
    const duplicates = stickers.reduce((sum, sticker) => sum + sticker.duplicates, 0);
    const percent = total ? Math.round((have / total) * 100) : 0;
    return { total, have, missing, duplicates, percent };
  }, [stickers]);

  const filtered = useMemo(() => {
    const normalizedQuery = normalizeText(query.trim());

    return stickers.filter((sticker) => {
      const matchesGroup = groupFilter === "Todos" || sticker.groupId === groupFilter;
      const matchesTeam = teamFilter === "Todas" || sticker.team === teamFilter;
      const matchesStatus =
        statusFilter === "Todas" ||
        (statusFilter === "Tenho" && sticker.have) ||
        (statusFilter === "Faltam" && !sticker.have) ||
        (statusFilter === "Repetidas" && sticker.duplicates > 0);
      const searchable = normalizeText(`${sticker.id} ${sticker.team} Grupo ${sticker.groupId} ${sticker.prefix} ${sticker.number}`);
      const matchesQuery = !normalizedQuery || searchable.includes(normalizedQuery);

      return matchesGroup && matchesTeam && matchesStatus && matchesQuery;
    });
  }, [stickers, query, groupFilter, teamFilter, statusFilter]);

  const grouped = useMemo(() => {
    const result = {};

    GROUPS.forEach((group) => {
      const groupStickers = filtered.filter((sticker) => sticker.groupId === group.id);
      if (!groupStickers.length) return;

      result[group.id] = group.teams
        .map((team) => ({
          team,
          stickers: groupStickers.filter((sticker) => sticker.team === team.name),
        }))
        .filter((item) => item.stickers.length);
    });

    return result;
  }, [filtered]);

  function updateSticker(id, patch) {
    setStickers((current) => current.map((sticker) => (sticker.id === id ? { ...sticker, ...patch } : sticker)));
  }

  function toggleHave(sticker) {
    updateSticker(sticker.id, { have: !sticker.have });
  }

  function changeDuplicate(sticker, delta) {
    updateSticker(sticker.id, { duplicates: Math.max(0, sticker.duplicates + delta), have: true });
  }

  function toggleGroup(groupId) {
    setOpenGroups((current) => {
      const next = new Set(current);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  }

  function resetAlbum() {
    const ok = window.confirm("Tem certeza que deseja zerar todo o controle? Essa acao apaga suas figurinhas marcadas e repetidas.");
    if (ok) setStickers(buildAlbum());
  }

  function exportData() {
    const data = JSON.stringify(stickers, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "album-copa-2026.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportReadableList() {
    const data = buildReadableList();
    const blob = new Blob([data], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "lista-figurinhas-copa-2026.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  function importData(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result));
        if (!Array.isArray(imported)) throw new Error("Arquivo invalido");
        setStickers(mergeSavedWithBase(imported));
      } catch {
        alert("Nao foi possivel importar o arquivo.");
      }
    };
    reader.readAsText(file);
  }

  async function submitAuth(event) {
    event.preventDefault();
    if (!auth) return;

    setAuthError("");

    try {
      if (authMode === "signup") {
        await createUserWithEmailAndPassword(auth, authForm.email, authForm.password);
      } else {
        await signInWithEmailAndPassword(auth, authForm.email, authForm.password);
      }
    } catch (error) {
      setAuthError(
        getAuthErrorMessage(error, authMode === "signup" ? "Nao foi possivel criar a conta." : "Email ou senha invalidos.")
      );
    }
  }

  async function signInWithGoogle() {
    if (!auth) return;

    setAuthError("");

    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(getAuthErrorMessage(error, "Nao foi possivel entrar com o Google."));
    }
  }

  async function logout() {
    if (!auth) return;
    await signOut(auth);
  }

  const missing = stickers.filter((sticker) => !sticker.have);
  const duplicates = stickers.filter((sticker) => sticker.duplicates > 0);
  const missingList = buildSectionList(`FALTAM (${missing.length})`, missing, formatSharedStickerId);
  const duplicateList = buildSectionList(
    `REPETIDAS (${stats.duplicates})`,
    duplicates,
    (sticker) => `${formatSharedStickerId(sticker)} (${sticker.duplicates})`
  );
  const readableList = buildReadableList();

  async function copyText(text) {
    const value = text || "Nenhuma figurinha encontrada.";

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        alert("Lista copiada.");
        return;
      }
    } catch {
      // Some mobile browsers block Clipboard API on local network HTTP.
    }

    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-1000px";
    textarea.style.left = "-1000px";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    try {
      const copied = document.execCommand("copy");
      alert(copied ? "Lista copiada." : "Nao foi possivel copiar automaticamente.");
    } finally {
      document.body.removeChild(textarea);
    }
  }

  function buildReadableList() {
    const lines = [
      "Album Copa 2026",
      "",
      missingList,
      "",
      duplicateList,
    ];

    return lines.join("\n");
  }

  function buildSectionList(title, items, formatSticker) {
    const lines = [
      title,
      ...formatStickerSections(items, formatSticker),
    ];

    return lines.join("\n");
  }

  function formatStickerSections(items, formatSticker) {
    if (!items.length) return ["Nenhuma figurinha encontrada."];

    return GROUPS.flatMap((group) =>
      group.teams.flatMap((team) => {
        const teamItems = items.filter((sticker) => sticker.groupId === group.id && sticker.team === team.name);
        if (!teamItems.length) return [];

        const sectionName = group.label ? "Especiais" : `${team.name} (${team.prefix})`;
        const stickerText = teamItems.map(formatSticker).join(", ");
        return ["", `${sectionName}:`, stickerText];
      })
    );
  }

  function formatSharedStickerId(sticker) {
    return sticker.shareId ?? sticker.id;
  }

  if (authLoading) {
    return (
      <div className="album-app">
        <div className="auth-shell">
          <div className="auth-brand-panel">
            <p className="eyebrow">Faltam Quantas?</p>
            <h1>Carregando seu álbum</h1>
            <div className="auth-loader" aria-label="Carregando" />
          </div>
          <Card className="auth-card">
            <CardContent className="auth-content">
              <div className="auth-card-header">
                <p className="eyebrow">Faltam Quantas?</p>
                <h2>Sincronizando progresso</h2>
                <p>Estamos buscando suas figurinhas salvas na conta.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!isFirebaseConfigured) {
    return (
      <div className="album-app">
        <div className="auth-shell">
          <Card className="auth-card">
            <CardContent className="auth-content">
              <p className="eyebrow">Configuracao pendente</p>
              <h1>Firebase nao configurado</h1>
              <p>Crie um arquivo .env com as variaveis do .env.example para ativar login, cadastro e salvamento na conta.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="album-app">
        <div className="auth-shell">
          <div className="auth-brand-panel">
            <h1>Faltam Quantas?</h1>
            <p>Controle de figurinhas do álbum da Copa 2026.</p>
          </div>
          <Card className="auth-card">
            <CardContent className="auth-content">
              <div>
                <h1>{authMode === "signup" ? "Criar conta" : "Entrar"}</h1>
                <p>Seu progresso será salvo na sua conta e sincronizado quando você fizer login.</p>
              </div>

              <form className="auth-form" onSubmit={submitAuth}>
                <label>
                  <span>Email</span>
                  <input
                    type="email"
                    value={authForm.email}
                    onChange={(event) => setAuthForm((current) => ({ ...current, email: event.target.value }))}
                    required
                  />
                </label>

                <label>
                  <span>Senha</span>
                  <input
                    type="password"
                    value={authForm.password}
                    onChange={(event) => setAuthForm((current) => ({ ...current, password: event.target.value }))}
                    minLength={6}
                    required
                  />
                </label>

                {authError && <p className="auth-error">{authError}</p>}

                <Button type="submit">
                  {authMode === "signup" ? <UserPlus size={17} /> : <LogIn size={17} />}
                  {authMode === "signup" ? "Criar conta" : "Entrar"}
                </Button>
              </form>

              <Button onClick={signInWithGoogle} variant="secondary" className="google-button">
                G Entrar com Google
              </Button>

              <button
                type="button"
                className="auth-switch"
                onClick={() => setAuthMode((current) => (current === "signup" ? "login" : "signup"))}
              >
                {authMode === "signup" ? "Ja tenho conta" : "Criar uma conta"}
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="album-app">
      <div className="album-shell">
        <header className="album-hero">
          <div className="hero-copy">
            <div>
              <p className="eyebrow">Controle do álbum</p>
              <h1>Faltam quantas?</h1>
              <p className="hero-subtitle">Copa 2026 organizada por especiais, seleções, faltantes e repetidas.</p>
            </div>
          </div>

          <div className="hero-progress">
            <div className="progress-top">
              <span>Progresso geral</span>
              <strong>{stats.percent}%</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${stats.percent}%` }} />
            </div>
          </div>
        </header>

        <div className="account-bar">
          <div>
            <strong>{user.email ?? user.displayName}</strong>
            <span>{saveStatus || "Salvo na conta"}</span>
          </div>
          <Button onClick={logout} variant="secondary">
            <LogOut size={16} /> Sair
          </Button>
        </div>

        <section className="stats-grid">
          <StatCard label="Tenho" value={stats.have} tone="green" />
          <StatCard label="Faltam" value={stats.missing} tone="red" />
          <StatCard label="Repetidas" value={stats.duplicates} tone="gold" />
          <StatCard label="Total" value={stats.total} tone="blue" />
        </section>

        <Card className="toolbar-card">
          <CardContent className="toolbar-content">
            <div className="search-field">
              <Search size={20} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar grupo, selecao ou codigo. Ex: BRA 10"
              />
            </div>

            <div className="filters-grid">
              <label className="filter-field">
                <span>Grupo</span>
                <select value={groupFilter} onChange={(event) => setGroupFilter(event.target.value)}>
                  <option>Todos</option>
                  {GROUPS.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.label ?? `Grupo ${group.id}`}
                    </option>
                  ))}
                </select>
              </label>

              <label className="filter-field">
                <span>Seleção</span>
                <select value={teamFilter} onChange={(event) => setTeamFilter(event.target.value)}>
                  {availableTeams.map((team) => (
                    <option key={team}>{team}</option>
                  ))}
                </select>
              </label>

              <label className="filter-field">
                <span>Status</span>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                  <option>Todas</option>
                  <option>Tenho</option>
                  <option>Faltam</option>
                  <option>Repetidas</option>
                </select>
              </label>
            </div>

            <div className="actions-grid">
              <Button onClick={exportReadableList} variant="secondary">
                <FileText size={16} /> Lista completa TXT
              </Button>
              <Button onClick={() => copyText(readableList)} variant="secondary">
                <Copy size={16} /> Copiar lista completa
              </Button>
              <Button onClick={() => copyText(missingList)} variant="secondary">
                <Copy size={16} /> Copiar faltantes
              </Button>
              <Button onClick={() => copyText(duplicateList)} variant="secondary">
                <Copy size={16} /> Copiar repetidas
              </Button>
              <Button onClick={exportData} variant="secondary">
                <Download size={16} /> Exportar
              </Button>
              <label className="import-button">
                <Upload size={16} /> Importar
                <input type="file" accept="application/json" onChange={importData} />
              </label>
            </div>
          </CardContent>
        </Card>

        <main className="groups-list">
          {Object.entries(grouped).map(([groupId, teams]) => {
            const group = GROUPS.find((item) => item.id === groupId);
            const groupStickers = stickers.filter((sticker) => sticker.groupId === groupId);
            const groupHave = groupStickers.filter((sticker) => sticker.have).length;
            const groupTotal = groupStickers.length;
            const isOpen = openGroups.has(groupId);

            return (
              <Card key={groupId} className="group-card">
                <CardContent>
                  <button onClick={() => toggleGroup(groupId)} className="group-header">
                    <div className="group-title">
                      <span>{group?.label ?? `Grupo ${groupId}`}</span>
                      <small>
                        {groupHave}/{groupTotal} figurinhas
                      </small>
                    </div>
                    <div className="group-right">
                      <strong>{Math.round((groupHave / groupTotal) * 100)}%</strong>
                      <ChevronDown className={isOpen ? "chevron open" : "chevron"} size={20} />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="teams-list">
                      {teams.map(({ team, stickers: teamStickers }) => (
                        <TeamSection
                          key={team.prefix}
                          team={team}
                          stickers={teamStickers}
                          onToggleHave={toggleHave}
                          onChangeDuplicate={changeDuplicate}
                        />
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </main>

        <div className="reset-bar">
          <Button onClick={resetAlbum} variant="destructive">
            <RotateCcw size={17} /> Zerar controle
          </Button>
        </div>
      </div>
    </div>
  );
}

function TeamSection({ team, stickers, onToggleHave, onChangeDuplicate }) {
  const teamHave = stickers.filter((sticker) => sticker.have).length;
  const teamTotal = stickers.length;
  const percent = Math.round((teamHave / teamTotal) * 100);

  return (
    <section className="team-section" style={{ "--team-color": team.color }}>
      <div className="team-header">
        <div className="team-mark">
          <span className="team-flag">{team.flag}</span>
          <span className="team-prefix">{team.prefix}</span>
        </div>
        <div className="team-info">
          <h3>{team.name}</h3>
          <p>
            {teamHave}/{teamTotal} figurinhas
          </p>
        </div>
        <span className="team-percent">{percent}%</span>
      </div>

      <div className="stickers-grid">
        {stickers.map((sticker) => {
          const meta = TEAM_BY_PREFIX.get(sticker.prefix) ?? getTeamByName(sticker.team);

          return (
            <article key={sticker.id} className={sticker.have ? "sticker-card have" : "sticker-card"}>
              <button onClick={() => onToggleHave(sticker)} className="sticker-toggle">
                <span className="sticker-id">
                  <span className="mini-flag">{sticker.flag ?? meta?.flag}</span>
                  {sticker.id}
                </span>
                {sticker.have ? <CheckCircle2 size={21} /> : <Circle size={21} />}
              </button>

              <div className="duplicate-row">
                <button onClick={() => onChangeDuplicate(sticker, -1)} aria-label={`Remover repetida ${sticker.id}`}>
                  <Minus size={15} />
                </button>
                <span>Rep. {sticker.duplicates}</span>
                <button onClick={() => onChangeDuplicate(sticker, 1)} aria-label={`Adicionar repetida ${sticker.id}`}>
                  <Plus size={15} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function StatCard({ label, value, tone }) {
  return (
    <Card className={`stat-card ${tone}`}>
      <CardContent>
        <ShieldCheck size={18} />
        <p>{label}</p>
        <strong>{value}</strong>
      </CardContent>
    </Card>
  );
}
