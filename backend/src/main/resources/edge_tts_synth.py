import asyncio
import sys
import edge_tts


async def synthesize(text: str, voice: str, rate: str) -> bytes:
    buf = bytearray()
    communicate = edge_tts.Communicate(text, voice, rate=rate)
    async for chunk in communicate.stream():
        if chunk.get("type") == "audio":
            data = chunk.get("data")
            if data:
                buf.extend(data)
    return bytes(buf)


async def main() -> int:
    voice = sys.argv[1] if len(sys.argv) > 1 else "en-IN-NeerjaExpressiveNeural"
    rate = sys.argv[2] if len(sys.argv) > 2 else "-4%"
    text = sys.stdin.read().strip()
    if not text:
        return 1

    voices = [voice]
    if voice == "en-IN-NeerjaExpressiveNeural":
        voices.append("en-IN-NeerjaNeural")

    for v in voices:
        try:
            audio = await synthesize(text, v, rate)
            if len(audio) > 256:
                sys.stdout.buffer.write(audio)
                sys.stdout.buffer.flush()
                return 0
        except Exception:
            continue
    return 2


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
