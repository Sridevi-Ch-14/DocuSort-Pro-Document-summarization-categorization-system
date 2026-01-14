# Keyword Extraction for Document Summary (Python Backend)

To return a summary as keywords instead of a generic text summary, add the following to your Flask backend:

## 1. Install KeyBERT
```bash
pip install keybert
```

## 2. Add Keyword Extraction to Your Backend

```python
from keybert import KeyBERT

kw_model = KeyBERT()

def extract_keywords(text, top_n=10):
    keywords = kw_model.extract_keywords(text, top_n=top_n)
    return [kw[0] for kw in keywords]

# Example usage in your upload endpoint:
@app.route('/api/upload', methods=['POST'])
def upload():
    # ...existing code to get document text...
    text = ... # Extracted text from uploaded file
    # Instead of summary = bart_summarize(text)
    keywords = extract_keywords(text, top_n=10)
    summary = ', '.join(keywords)  # Or return as a list
    # ...existing code...
    return jsonify({
        # ...other fields...
        'summary': summary,
        # ...other fields...
    })
```

## 3. Result
- The frontend will now display a comma-separated list of keywords as the summary.
- You can style the summary as a tag list or bullet list for better UX.

---

**Let me know if you want the frontend to display keywords as tags or chips instead of plain text!**
