export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Mini-rendu markdown sécurisé (échappe tout HTML puis applique le formatage, tableaux et cases à cocher inclus). */
export function mdToHtml(md: string): string {
  const lines = escapeHtml(md).split(/\r?\n/);
  const out: string[] = [];
  let list: "ul" | "ol" | null = null;
  let para: string[] = [];
  let tableRows: string[][] = [];

  const inline = (s: string) =>
    s
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");

  const closeList = () => {
    if (list) {
      out.push(`</${list}>`);
      list = null;
    }
  };
  const closePara = () => {
    if (para.length) {
      out.push(`<p>${inline(para.join(" "))}</p>`);
      para = [];
    }
  };
  const closeTable = () => {
    if (!tableRows.length) return;
    const isSep = (cells: string[]) => cells.every((c) => /^:?-{2,}:?$/.test(c));
    let header: string[] | null = null;
    let bodyStart = 0;
    if (tableRows.length >= 2 && isSep(tableRows[1])) {
      header = tableRows[0];
      bodyStart = 2;
    }
    out.push('<div class="table-wrap"><table>');
    if (header) {
      out.push("<thead><tr>" + header.map((c) => `<th>${inline(c)}</th>`).join("") + "</tr></thead>");
    }
    const body = tableRows.slice(bodyStart).filter((r) => !isSep(r));
    if (body.length) {
      out.push(
        "<tbody>" +
          body.map((r) => "<tr>" + r.map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>").join("") +
          "</tbody>"
      );
    }
    out.push("</table></div>");
    tableRows = [];
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    const trimmed = line.trim();

    if (/^\|(.+)\|\s*$/.test(trimmed)) {
      closePara();
      closeList();
      const cells = trimmed
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim());
      tableRows.push(cells);
      continue;
    } else {
      closeTable();
    }

    const h = line.match(/^(#{1,4})\s+(.*)$/);
    const task = line.match(/^\s*[-•]\s+\[([ xX])\]\s+(.*)$/);
    const ul = line.match(/^\s*[-•]\s+(.*)$/);
    const ol = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
    const quote = line.match(/^&gt;\s?(.*)$/);
    if (h) {
      closePara();
      closeList();
      const level = Math.min(h[1].length + 1, 5);
      out.push(`<h${level}>${inline(h[2])}</h${level}>`);
    } else if (task) {
      closePara();
      if (list !== "ul") {
        closeList();
        out.push("<ul>");
        list = "ul";
      }
      const checked = task[1].toLowerCase() === "x";
      out.push(`<li class="task-item">${checked ? "☑" : "☐"} ${inline(task[2])}</li>`);
    } else if (ul) {
      closePara();
      if (list !== "ul") {
        closeList();
        out.push("<ul>");
        list = "ul";
      }
      out.push(`<li>${inline(ul[1])}</li>`);
    } else if (ol) {
      closePara();
      if (list !== "ol") {
        closeList();
        out.push("<ol>");
        list = "ol";
      }
      out.push(`<li>${inline(ol[2])}</li>`);
    } else if (quote) {
      closePara();
      closeList();
      out.push(`<blockquote>${inline(quote[1])}</blockquote>`);
    } else if (/^\s*(---+|\*\*\*+)\s*$/.test(line)) {
      closePara();
      closeList();
      out.push("<hr/>");
    } else if (trimmed === "") {
      closePara();
      closeList();
    } else {
      closeList();
      para.push(trimmed);
    }
  }
  closePara();
  closeList();
  closeTable();
  return out.join("\n");
}

export function timeAgoFr(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  const s = Math.max(1, Math.floor((Date.now() - date.getTime()) / 1000));
  if (s < 60) return "à l'instant";
  const m = Math.floor(s / 60);
  if (m < 60) return `il y a ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `il y a ${h} h`;
  const j = Math.floor(h / 24);
  if (j < 30) return `il y a ${j} j`;
  return date.toLocaleDateString("fr-FR");
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

/** Téléchargement d'un fichier texte côté navigateur. */
export function download(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/** Rasterise un SVG en PNG côté navigateur puis le télécharge. */
export function svgToPng(svg: string, filename: string): void {
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || img.width || 1080;
    canvas.height = img.naturalHeight || img.height || 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = filename;
    a.click();
  };
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "afrileo";
}

const AVATAR_COLORS = ["#f59e0b", "#38bdf8", "#a78bfa", "#34d399", "#fb7185", "#fbbf24", "#22d3ee"];
export function avatarColor(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}