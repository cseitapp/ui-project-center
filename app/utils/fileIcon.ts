// An icon for a file, picked from its extension. Drawn from the icon set, so no file-server request.
const KINDS: { icon: string; exts: string[] }[] = [
  { icon: "material-symbols:picture-as-pdf-outline-rounded", exts: ["pdf"] },
  { icon: "material-symbols:description-outline-rounded", exts: ["doc", "docx", "odt", "rtf", "txt", "md"] },
  { icon: "material-symbols:table-outline-rounded", exts: ["xls", "xlsx", "ods", "csv"] },
  { icon: "material-symbols:slideshow-outline-rounded", exts: ["ppt", "pptx", "odp"] },
  { icon: "material-symbols:image-outline-rounded", exts: ["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp"] },
  { icon: "material-symbols:folder-zip-outline-rounded", exts: ["zip", "rar", "7z", "tar", "gz"] },
  { icon: "material-symbols:code-rounded", exts: ["sql", "json", "xml", "yml", "yaml", "js", "ts", "html", "css"] },
  { icon: "material-symbols:android", exts: ["apk", "aab"] },
];
export const FILE_ICON_DEFAULT = "material-symbols:draft-outline-rounded";

export const fileExt = (name: string) => {
  const i = name.lastIndexOf(".");
  return i > 0 ? name.slice(i + 1).toLowerCase() : "";
};

export const fileIconOf = (name: string) => {
  const ext = fileExt(name);
  return KINDS.find((k) => k.exts.includes(ext))?.icon ?? FILE_ICON_DEFAULT;
};
