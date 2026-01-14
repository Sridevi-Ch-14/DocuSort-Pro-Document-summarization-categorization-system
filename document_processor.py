import os
import re
import shutil
import logging
from typing import Dict
from pathlib import Path
from transformers import pipeline
import PyPDF2
import docx
import magic

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('logs/document_processor.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class DocumentProcessor:
    def __init__(self):
        """Initialize the document processor with the summarization model."""
        logger.info("Initializing DocumentProcessor...")
        self.summarizer = pipeline("summarization", model="facebook/bart-large-cnn")
        self.categories = [
            "HR", "Legal", "Finance", "Technical", "Confidential", "Logs", "Temp", "Archive"
        ]
        self.keyword_mapping = {
            "HR": ["employee", "hire", "termination", "benefits", "policy", "training"],
            "Legal": ["agreement", "contract", "clause", "law", "regulation", "compliance"],
            "Finance": ["invoice", "payment", "budget", "financial", "tax", "audit"],
            "Technical": ["specification", "design", "api", "documentation", "technical"],
            "Confidential": ["confidential", "secret", "proprietary", "nda", "sensitive"],
            "Logs": ["log", "error", "debug", "warning", "exception"],
            "Temp": ["draft", "temporary", "scratch", "temp"],
            "Archive": ["old", "archive", "historical", "backup"]
        }

        # Create category directories if they don't exist
        for category in self.categories:
            os.makedirs(f"storage/{category}", exist_ok=True)

        logger.info("DocumentProcessor initialized successfully")

    def extract_text(self, file_path: str) -> str:
        """Extract text from different file formats."""
        try:
            # detect mime type directly
            file_type = magic.from_file(file_path, mime=True)
            if 'pdf' in file_type.lower():
                return self._extract_from_pdf(file_path)
            elif 'word' in file_type.lower() or file_path.lower().endswith('.docx'):
                return self._extract_from_docx(file_path)
            else:  # Assume plain text
                with open(file_path, 'r', encoding='utf-8') as f:
                    return f.read()
        except Exception as e:
            logger.error(f"Error extracting text from {file_path}: {str(e)}")
            raise ValueError(f"Could not extract text from file: {str(e)}")

    def _extract_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF files."""
        text = ""
        with open(file_path, 'rb') as f:
            reader = PyPDF2.PdfReader(f)
            for page in reader.pages:
                text += page.extract_text() + "\n"
        return text.strip()

    def _extract_from_docx(self, file_path: str) -> str:
        """Extract text from DOCX files."""
        doc = docx.Document(file_path)
        return "\n".join([paragraph.text for paragraph in doc.paragraphs])

    def preprocess_text(self, text: str) -> str:
        """Clean and preprocess the extracted text."""
        if not text or len(text.strip()) < 100:
            raise ValueError("Document content is too short or empty")

        # Remove extra whitespace and newlines
        text = re.sub(r'\s+', ' ', text).strip()
        return text

    def summarize_text(self, text: str) -> str:
        """Generate a summary of the text using BART model."""
        try:
            max_chunk_length = 1024
            chunks = [text[i:i + max_chunk_length] for i in range(0, len(text), max_chunk_length)]

            summaries = []
            for chunk in chunks:
                summary = self.summarizer(chunk, max_length=100, min_length=30, do_sample=False)
                summaries.append(summary[0]['summary_text'])

            return " ".join(summaries)
        except Exception as e:
            logger.error(f"Error during summarization: {str(e)}")
            return text[:200] + "..."

    def categorize_document(self, text: str) -> str:
        """Categorize document based on keywords in the text."""
        text_lower = text.lower()
        category_scores = {category: 0 for category in self.categories}

        for category, keywords in self.keyword_mapping.items():
            for keyword in keywords:
                if keyword.lower() in text_lower:
                    category_scores[category] += 1

        best_category = max(category_scores, key=category_scores.get)
        return best_category if category_scores[best_category] > 0 else "Uncategorized"

    def process_document(self, file_path: str) -> Dict:
        """Process a document: extract text, summarize, categorize, and store it."""
        try:
            text = self.extract_text(file_path)
            processed_text = self.preprocess_text(text)
            summary = self.summarize_text(processed_text)
            category = self.categorize_document(processed_text)

            filename = os.path.basename(file_path)
            target_dir = os.path.join("storage", category)
            os.makedirs(target_dir, exist_ok=True)
            target_path = os.path.join(target_dir, filename)

            shutil.copy(file_path, target_path)
            logger.info(f"Copied {filename} to {target_path}")

            return {
                'status': 'success',
                'summary': summary,
                'category': category,
                'original_file': filename,
                'stored_path': target_path
            }

        except Exception as e:
            logger.error(f"Error processing document {file_path}: {str(e)}")
            return {
                'status': 'error',
                'error': str(e)
            }
