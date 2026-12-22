import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Camera, Copy, Download, MessageCircle, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { TreeArt } from "@/components/TreeArt";
import { backgroundById } from "@/lib/tree-options";

type Props = ComponentProps<typeof TreeArt> & { url: string; ownerName: string; background: string };

const toDataUrl = async (src: string) => {
  const blob = await (await fetch(src)).blob();
  return new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error("image failed"));
    img.src = src;
  });

/** Draws a 1080×1920 story picture: background, the real tree and an invitation. */
async function makeStory(svg: SVGSVGElement, ownerName: string, background: string, url: string) {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("viewBox", "0 -45 400 570");
  clone.setAttribute("width", "900");
  clone.setAttribute("height", "1282");
  // An SVG drawn as a picture cannot load other files, so embed them.
  for (const el of Array.from(clone.querySelectorAll("image"))) {
    el.setAttribute("href", await toDataUrl(el.getAttribute("href")!));
  }
  const xml = new XMLSerializer().serializeToString(clone);
  const tree = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`);
  const bg = await loadImage(backgroundById(background).src);

  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const c = canvas.getContext("2d")!;
  const scale = Math.max(1080 / bg.width, 1920 / bg.height);
  c.drawImage(bg, (1080 - bg.width * scale) / 2, (1920 - bg.height * scale) / 2, bg.width * scale, bg.height * scale);
  c.fillStyle = "rgba(3,18,14,0.45)";
  c.fillRect(0, 0, 1080, 1920);
  c.drawImage(tree, 90, 370, 900, 1282);

  c.textAlign = "center";
  c.shadowColor = "rgba(0,0,0,0.7)";
  c.shadowBlur = 16;
  const line = (text: string, y: number, font: string, color: string) => {
    c.font = font;
    c.fillStyle = color;
    c.fillText(text, 540, y, 980);
  };
  line(`${ownerName}’s`, 210, "600 92px Georgia, serif", "#fff8e7");
  line("Christmas Tree", 315, "italic 92px Georgia, serif", "#f3d58a");
  line("Hang an ornament on my tree 🎄", 1730, "600 50px sans-serif", "#ffffff");
  line(url.replace(/^https?:\/\//, ""), 1805, "34px sans-serif", "#f3d58a");

  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.92));
  if (!blob) throw new Error("no picture");
  return new File([blob], "my-everpine-tree.jpg", { type: "image/jpeg" });
}

const btn = "flex cursor-pointer flex-col items-center gap-1 text-[0.7rem] text-white/80 hover:text-white";
const dot = "grid size-12 place-items-center rounded-full text-white transition-transform hover:scale-105";

export function ShareTree({ url, ownerName, background, ...tree }: Props) {
  const artRef = useRef<HTMLDivElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const message = `🎄 I made my Christmas tree! Hang an ornament on it and leave me a secret wish ✨\n${url}`;
  const ornamentKey = tree.ornaments?.map((o) => o.id).join() ?? "";

  // Make the picture ahead of time: phones only open the share menu right after a tap.
  useEffect(() => {
    let live = true;
    let objectUrl = "";
    const svg = artRef.current?.querySelector("svg");
    if (!svg) return;
    makeStory(svg, ownerName, background, url)
      .then((made) => {
        if (!live) return;
        objectUrl = URL.createObjectURL(made);
        setFile(made);
        setPreview(objectUrl);
      })
      .catch(() => toast.error("Could not create the tree picture."));
    return () => {
      live = false;
      URL.revokeObjectURL(objectUrl);
    };
  }, [url, ownerName, background, tree.treeStyle, tree.topper, tree.lightColor, ornamentKey]);

  const copy = () =>
    navigator.clipboard.writeText(message).then(
      () => toast.success("Message and link copied"),
      () => toast.error("Could not copy. Use the share link instead."),
    );

  const share = async () => {
    if (!file) return;
    if (!navigator.canShare?.({ files: [file] })) {
      toast.info("Open this page on your phone, or save the photo and upload it.");
      return;
    }
    void copy();
    try {
      await navigator.share({ files: [file], text: message });
    } catch {
      // The person closed the share menu.
    }
  };

  return (
    <div className="space-y-3 text-center">
      <div ref={artRef} className="hidden">
        <TreeArt {...tree} />
      </div>
      {preview && <img src={preview} alt="Your tree story picture" className="mx-auto w-40 rounded-2xl" />}
      <button type="button" onClick={share} disabled={!file} className="btn-festive h-12 w-full cursor-pointer rounded-full font-semibold">
        {file ? "Share to status or story" : "Making your picture…"}
      </button>
      <div className="grid grid-cols-5 gap-1">
        <a className={btn} href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">
          <span className={`${dot} bg-[#1f9d55]`}><MessageCircle className="size-5" /></span>
          WhatsApp
        </a>
        <a className={btn} href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer">
          <span className={`${dot} bg-[#2563c9]`}><ThumbsUp className="size-5" /></span>
          Facebook
        </a>
        <button type="button" className={btn} onClick={share} disabled={!file}>
          <span className={`${dot} bg-[#c13584]`}><Camera className="size-5" /></span>
          Instagram
        </button>
        {preview && (
          <a className={btn} href={preview} download="my-everpine-tree.jpg">
            <span className={`${dot} bg-white/15`}><Download className="size-5" /></span>
            Save
          </a>
        )}
        <button type="button" className={btn} onClick={copy}>
          <span className={`${dot} bg-white/15`}><Copy className="size-5" /></span>
          Copy
        </button>
      </div>
      <p className="text-xs text-white/65">For an Instagram or Facebook story, add a Link sticker and paste the copied link.</p>
    </div>
  );
}