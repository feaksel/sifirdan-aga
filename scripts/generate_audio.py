"""Sahne seslendirmelerini ve kelime zamanlamalarını üretir.

Varsayılan motor: `edge` (Microsoft Edge nöral Türkçe ses `tr-TR-AhmetNeural`,
`WordBoundary` kelime zamanlamaları, ffmpeg yayın mastering'i -16 LUFS, 96 kbps MP3).
İsteğe bağlı motor: `yazgi` (`erkamk/yazgi-tts-1`, yerel nöral Türkçe erkek ses,
faster-whisper kelime hizalama — CPU'da yavaştır, GPU önerilir).

Kullanım:
  py -3.12 scripts/generate_audio.py                       # eksik olanları üret (edge)
  py -3.12 scripts/generate_audio.py --force               # hepsini yeniden üret
  py -3.12 scripts/generate_audio.py --only ch00-s1 ch01-s2
  py -3.12 scripts/generate_audio.py --engine yazgi --voice male-01
  py -3.12 scripts/generate_audio.py --dry-run
"""
import argparse
import asyncio
import json
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NARRATION = ROOT / "script" / "narration.json"
AUDIO_DIR = ROOT / "public" / "audio"
MANIFEST = AUDIO_DIR / "manifest.json"

DEFAULT_ENGINE = "edge"
DEFAULT_EDGE_VOICE = "tr-TR-AhmetNeural"
DEFAULT_EDGE_RATE = "-3%"
DEFAULT_YAZGI_VOICE = "male-01"
CONCURRENCY = 4

# Edge TTS'in Türkçe akıcı okuması için konuşma metnine uygulanan sınırlı düzeltmeler.
# Görünen altyazı ve arayüz metni değişmez; yalnızca sentezlenen metin sadeleşir.
EDGE_TTS_FIXES = [
    ("802.1Q", "sekiz yüz iki nokta bir ku"),
    ("802.3af", "sekiz yüz iki nokta üç a fe"),
    ("802.3at", "sekiz yüz iki nokta üç a te"),
    ("802.3bt", "sekiz yüz iki nokta üç be te"),
    ("N10-009", "en on sıfır sıfır dokuz"),
    ("N10-010", "en on sıfır on"),
    ("200-301", "iki yüz üç yüz bir"),
    ("v1.1", "sürüm bir nokta bir"),
    ("v2.0", "sürüm iki nokta sıfır"),
]

# Yazgi motoru için telaffuz sözlüğü (isteğe bağlı yerel üretim).
NET_PRONUNCIATIONS = {
    "802.1Q": "sekiz yüz iki nokta bir ku",
    "802.3af": "sekiz yüz iki nokta üç a fe",
    "802.3at": "sekiz yüz iki nokta üç a te",
    "802.3bt": "sekiz yüz iki nokta üç be te",
    "802.11ax": "sekiz yüz iki nokta on bir a iks",
    "802.11be": "sekiz yüz iki nokta on bir be e",
    "802.11bn": "sekiz yüz iki nokta on bir be ne",
    "802.11": "sekiz yüz iki nokta on bir",
    "Wi-Fi 6E": "vayfay altı e",
    "Wi-Fi 7": "vayfay yedi",
    "Wi-Fi 6": "vayfay altı",
    "Wi-Fi 8": "vayfay sekiz",
    "Wi-Fi": "vayfay",
    "IPv4": "ay pi ve dört",
    "IPv6": "ay pi ve altı",
    "TCP/IP": "te ce pe ay pi",
    "HTTP/3": "he te te pe üç",
    "SYN-ACK": "sin ek",
    "ACK": "ek",
    "SYN": "sin",
    "IETF": "i e te fe",
    "IEEE": "ay tripıl i",
    "NIST": "nist",
    "CRC-32": "ce re ce otuz iki",
    "QAM": "ku a me",
    "PoE": "pe o e",
    "SNR": "se ne re",
    "IP": "ay pi",
    "QUIC": "kuik",
    "OSI": "osi",
    "EtherType": "etertayp",
    "Ethernet": "eternet",
    "switch": "siviç",
    "VLAN": "vilan",
    "VLAN'lar": "vilanlar",
    "VLAN'ları": "vilanları",
    "trunk": "trank",
    "router": "rautır",
    "roaming": "rouming",
    "peering": "piring",
    "jitter": "citır",
    "Clos": "klo",
    "Shannon": "şenın",
    "Nyquist": "naykvist",
    "Hartley": "hartli",
    "Fourier": "furye",
    "Maxwell": "maksvel",
}

# Yayın kalitesi mastering zinciri (sıcak, net, tutarlı -16 LUFS belgesel anlatımı)
MASTER_FILTER = (
    "highpass=f=65,"
    "equalizer=f=135:t=q:w=1.2:g=1.4,"
    "equalizer=f=320:t=q:w=1.5:g=-1.2,"
    "equalizer=f=3100:t=q:w=1.2:g=1.7,"
    "treble=g=1.0:f=7500,"
    "acompressor=threshold=-20dB:ratio=2.2:attack=12:release=140:makeup=1.2,"
    "loudnorm=I=-16:TP=-1.5:LRA=11,"
    "aresample=44100,asetpts=PTS-STARTPTS"
)


def ffprobe_duration(path: Path) -> float:
    try:
        out = subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
            text=True,
        ).strip()
        return float(out)
    except Exception:  # noqa: BLE001
        return 0.0


def master_wav_to_mp3(wav_path: Path, mp3_path: Path, bitrate: str = "96k") -> None:
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-i", str(wav_path),
        "-af", MASTER_FILTER,
        "-ac", "1", "-ar", "44100",
        "-c:a", "libmp3lame", "-b:a", bitrate,
        str(mp3_path),
    ]
    subprocess.run(cmd, check=True)


def master_mp3_to_mp3(src_path: Path, dst_path: Path, bitrate: str = "96k") -> None:
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-i", str(src_path),
        "-af", MASTER_FILTER,
        "-ac", "1", "-ar", "44100",
        "-c:a", "libmp3lame", "-b:a", bitrate,
        str(dst_path),
    ]
    subprocess.run(cmd, check=True)


def norm_word(s: str) -> str:
    s = s.replace("İ", "i").replace("I", "ı").lower()
    s = re.sub(r"[’']", "", s)
    return re.sub(r"[^a-z0-9çğıöşü]", "", s)


def alignment_coverage(narration: str, words: list[dict]) -> float:
    tokens = [norm_word(t) for t in narration.split() if norm_word(t)]
    if not tokens or not words:
        return 0.0
    wn = [norm_word(w["w"]) for w in words]
    j, matched = 0, 0
    for tok in tokens:
        horizon = min(len(wn), j + 14)
        for k in range(j, horizon):
            tw = wn[k]
            if not tw:
                continue
            if tw == tok or (len(tok) >= 4 and tw.startswith(tok)) or (len(tw) >= 4 and tok.startswith(tw)):
                matched += 1
                j = k + 1
                break
    return matched / len(tokens)


def edge_tts_text(text: str) -> str:
    out = re.sub(r"\s+", " ", text).strip()
    for old, new in EDGE_TTS_FIXES:
        out = out.replace(old, new)
    return out


def decode_16k_mono(audio_path: Path):
    import numpy as np
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", str(audio_path), "-ac", "1", "-ar", "16000", "-f", "f32le", "pipe:1"]
    )
    return np.frombuffer(raw, dtype=np.float32).copy()


def extract_words_whisper(whisper_model, audio_path: Path) -> list[dict]:
    audio_16k = decode_16k_mono(audio_path)
    segments, _ = whisper_model.transcribe(
        audio_16k,
        language="tr",
        beam_size=3,
        word_timestamps=True,
        vad_filter=False,
        condition_on_previous_text=False,
    )
    words = []
    for seg in segments:
        if not seg.words:
            continue
        for w in seg.words:
            txt = (w.word or "").strip()
            if not txt:
                continue
            t0 = max(0.0, round(float(w.start), 3))
            d = max(0.04, round(float(w.end) - float(w.start), 3))
            words.append({"t": t0, "d": d, "w": txt})
    return words


async def synth_edge_one(item, args, sem, manifest):
    import edge_tts

    sid = item["id"]
    mp3 = AUDIO_DIR / f"{sid}.mp3"
    if not args.force and sid in manifest["scenes"] and mp3.exists() and mp3.stat().st_size > 1000:
        print(f"[atla] {sid} ({manifest['scenes'][sid]['duration']:.1f} sn)", flush=True)
        return
    speak_text = edge_tts_text(item["text"])
    async with sem:
        for attempt in range(1, 6):
            raw_path = AUDIO_DIR / f"_{sid}.raw.mp3"
            try:
                t0 = time.time()
                tts = edge_tts.Communicate(speak_text, voice=args.voice, rate=args.rate, boundary="WordBoundary")
                words = []
                audio_bytes = 0
                with open(raw_path, "wb") as f:
                    async for chunk in tts.stream():
                        t = chunk.get("type")
                        if t == "audio":
                            f.write(chunk["data"])
                            audio_bytes += len(chunk["data"])
                        elif t == "WordBoundary":
                            words.append({
                                "t": chunk["offset"] / 1e7,
                                "d": chunk["duration"] / 1e7,
                                "w": chunk["text"],
                            })
                if audio_bytes < 1000 or len(words) < 8:
                    raise RuntimeError(f"boş/eksik çıktı (audio={audio_bytes}, words={len(words)})")

                raw_dur = ffprobe_duration(raw_path)
                if raw_dur <= 0:
                    raw_dur = max(w["t"] + w["d"] for w in words) + 0.15

                # Yayın mastering'i (ses seviyesi ve ton dengesi)
                await asyncio.to_thread(master_mp3_to_mp3, raw_path, mp3, args.bitrate)
                dur = ffprobe_duration(mp3)
                if dur <= 0:
                    dur = raw_dur
                scale = dur / raw_dur
                scaled_words = []
                for w in words:
                    tt = max(0.0, round(w["t"] * scale, 3))
                    dd = max(0.04, round(w["d"] * scale, 3))
                    scaled_words.append({"t": tt, "d": dd, "w": w["w"]})

                if dur < 8.0:
                    raise RuntimeError(f"beklenenden kısa ses ({dur:.1f} sn)")
                wheel = time.time() - t0
                manifest["scenes"][sid] = {
                    "chapter": item["chapter"],
                    "title": item["title"],
                    "file": f"audio/{sid}.mp3",
                    "duration": round(dur, 3),
                    "words": scaled_words,
                }
                manifest["scenes"] = dict(sorted(manifest["scenes"].items()))
                MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
                cov = alignment_coverage(speak_text, scaled_words)
                print(
                    f"[ok] {sid}: {dur:.1f} sn, {len(scaled_words)} kelime, hizalama={cov*100:.0f}%, "
                    f"{mp3.stat().st_size // 1024} KB ({wheel:.1f} sn)",
                    flush=True,
                )
                raw_path.unlink(missing_ok=True)
                return
            except Exception as e:  # noqa: BLE001
                raw_path.unlink(missing_ok=True)
                print(f"[yeniden dene {attempt}] {sid}: {e}", flush=True)
                await asyncio.sleep(1.5 * attempt)
        print(f"[HATA] {sid} üretilemedi", flush=True)


def run_yazgi(items, args, manifest):
    import soundfile as sf
    import torch
    from faster_whisper import WhisperModel
    from yazgi_tts import RATE, YazgiTTS
    from yazgi_tts.frontend import normalize

    if args.dry_run:
        bad = 0
        for it in items:
            normed = normalize(it["text"], NET_PRONUNCIATIONS)
            leftovers = re.findall(r"[0-9QWXqwx]|[A-ZÇĞİÖŞÜ]{2,}", normed)
            if leftovers:
                bad += 1
                print(f"[UYARI] {it['id']}: {leftovers}")
            if args.only:
                print(f"\n=== {it['id']} ({it['title']}) ===\n{normed}")
        print(f"\n[dry-run] {len(items)} sahne denetlendi, şüpheli kalıntı: {bad}")
        return

    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"[yazgi] Yükleniyor: ses={args.voice}, cihaz={device}...", flush=True)
    tts = YazgiTTS(device=device, pronunciations=NET_PRONUNCIATIONS)
    if args.voice not in tts.voices:
        raise SystemExit(f"Geçersiz ses: {args.voice}. Seçenekler: {list(tts.voices)}")

    whisper_device = "cuda" if torch.cuda.is_available() else "cpu"
    whisper_compute = "float16" if whisper_device == "cuda" else "int8"
    whisper = WhisperModel(args.whisper_model, device=whisper_device, compute_type=whisper_compute)

    manifest["engine"] = "yazgi-tts-1"
    manifest["voice"] = f"yazgi:{args.voice}"
    manifest["rate"] = "1.0x"

    for idx, it in enumerate(items, 1):
        sid = it["id"]
        mp3 = AUDIO_DIR / f"{sid}.mp3"
        if not args.force and sid in manifest["scenes"] and mp3.exists() and mp3.stat().st_size > 1000:
            print(f"[{idx:02d}/{len(items)}] [atla] {sid}", flush=True)
            continue
        import tempfile, zlib
        base_seed = 2026 + (zlib.crc32(sid.encode("utf-8")) % 50000)
        norm_text = normalize(it["text"], NET_PRONUNCIATIONS)
        best = None
        for attempt in range(1, 4):
            t0 = time.time()
            audio = tts.say(it["text"], voice=args.voice, seed=base_seed + (attempt - 1) * 997,
                            temperature=args.temperature, pred_temperature=args.pred_temperature)
            raw_dur = len(audio) / RATE
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
                tmp_wav = Path(tf.name)
            with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tf2:
                tmp_mp3 = Path(tf2.name)
            try:
                sf.write(tmp_wav, audio, RATE)
                master_wav_to_mp3(tmp_wav, tmp_mp3, bitrate=args.bitrate)
                dur = ffprobe_duration(tmp_mp3) or raw_dur
                words = extract_words_whisper(whisper, tmp_mp3)
                cov = max(alignment_coverage(it["text"], words), alignment_coverage(norm_text, words))
                wps = len(norm_text.split()) / max(1.0, dur)
                ok = cov >= 0.78 and 1.3 <= wps <= 3.8 and dur >= 8.0
                cand = (cov, dur, words, tmp_mp3.read_bytes(), time.time() - t0, wps)
                if best is None or cand[0] > best[0]:
                    best = cand
                if ok:
                    break
                print(f"  [tekrar {attempt}] {sid}: dur={dur:.1f}s, cov={cov:.2f}, wps={wps:.2f}", flush=True)
            finally:
                tmp_wav.unlink(missing_ok=True)
                tmp_mp3.unlink(missing_ok=True)
        cov, dur, words, mp3_bytes, elapsed, wps = best
        mp3.write_bytes(mp3_bytes)
        manifest["scenes"][sid] = {
            "chapter": it["chapter"], "title": it["title"], "file": f"audio/{sid}.mp3",
            "duration": round(dur, 3), "words": words,
        }
        manifest["scenes"] = dict(sorted(manifest["scenes"].items()))
        MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(f"[{idx:02d}/{len(items)}] [ok] {sid}: {dur:.1f} sn ({elapsed:.1f}s), hizalama={cov*100:.0f}%", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--engine", choices=["edge", "yazgi"], default=DEFAULT_ENGINE)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--only", nargs="*", default=None)
    ap.add_argument("--voice", default=None)
    ap.add_argument("--rate", default=DEFAULT_EDGE_RATE)
    ap.add_argument("--temperature", type=float, default=0.68)
    ap.add_argument("--pred-temperature", type=float, default=0.28)
    ap.add_argument("--bitrate", default="96k")
    ap.add_argument("--whisper-model", default="small")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    if args.voice is None:
        args.voice = DEFAULT_EDGE_VOICE if args.engine == "edge" else DEFAULT_YAZGI_VOICE

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    items = json.loads(NARRATION.read_text(encoding="utf-8"))
    if args.only:
        wanted = set(args.only)
        items = [x for x in items if x["id"] in wanted]

    if args.engine == "edge" and args.dry_run:
        for it in items:
            print(f"=== {it['id']} ({it['title']}) ===\n{edge_tts_text(it['text'])}\n")
        print(f"[dry-run] {len(items)} sahne")
        return

    if MANIFEST.exists() and not (args.force and not args.only):
        manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    else:
        manifest = {"scenes": {}}
    manifest.setdefault("scenes", {})
    if args.force and not args.only:
        manifest["scenes"] = {}

    if args.engine == "yazgi":
        run_yazgi(items, args, manifest)
    else:
        manifest["engine"] = "edge-tts"
        manifest["voice"] = args.voice
        manifest["rate"] = args.rate
        MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        if sys.platform.startswith("win"):
            asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

        async def _run():
            sem = asyncio.Semaphore(CONCURRENCY)
            await asyncio.gather(*(synth_edge_one(it, args, sem, manifest) for it in items))

        asyncio.run(_run())

    if not args.dry_run:
        scenes = manifest["scenes"]
        total = sum(v["duration"] for v in scenes.values())
        print(f"\n[özet] {len(scenes)} sahne, toplam {total:.1f} sn = {total/60:.1f} dk; ses: {manifest.get('voice')}")


if __name__ == "__main__":
    main()
