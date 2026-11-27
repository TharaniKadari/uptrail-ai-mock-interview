"""Extract plain text from an uploaded resume (PDF, DOCX or TXT)."""
import io

from pypdf import PdfReader
from docx import Document

MAX_BYTES = 5 * 1024 * 1024      # 5 MB upload limit
MAX_CHARS = 12000                # keep prompts a sensible size
ALLOWED_EXTENSIONS = (".pdf", ".docx", ".txt")


def extract_resume_text(filename: str, data: bytes) -> str:
    name = (filename or "").lower()

    if not name.endswith(ALLOWED_EXTENSIONS):
        raise ValueError("Please upload a PDF, DOCX or TXT file.")

    if len(data) > MAX_BYTES:
        raise ValueError("File is too large. The limit is 5 MB.")

    try:
        if name.endswith(".pdf"):
            reader = PdfReader(io.BytesIO(data))
            text = "\n".join((page.extract_text() or "") for page in reader.pages)

        elif name.endswith(".docx"):
            doc = Document(io.BytesIO(data))
            parts = [p.text for p in doc.paragraphs]
            for table in doc.tables:
                for row in table.rows:
                    parts.append(" | ".join(cell.text for cell in row.cells))
            text = "\n".join(parts)

        else:
            text = data.decode("utf-8", errors="ignore")

    except Exception:
        raise ValueError("Could not read this file. Try exporting it again.")

    text = "\n".join(line.strip() for line in text.splitlines() if line.strip())

    if len(text) < 50:
        raise ValueError(
            "No readable text found. If this is a scanned PDF, "
            "upload a text-based PDF or a DOCX instead."
        )

    return text[:MAX_CHARS]
