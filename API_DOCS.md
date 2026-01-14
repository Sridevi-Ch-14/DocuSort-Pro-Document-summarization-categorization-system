# Document Categorization System API Documentation

This document provides detailed information about the Document Categorization System API, including available endpoints, request/response formats, and examples.

## Base URL

All API endpoints are relative to the base URL:
```
http://localhost:5000/api
```

## Authentication

Currently, the API does not require authentication. However, in a production environment, you should implement proper authentication mechanisms.

## Endpoints

### 1. Upload Document

Upload a document for processing and categorization.

**Endpoint:** `POST /upload`

**Request:**
- **Content-Type:** `multipart/form-data`
- **Parameters:**
  - `file` (required): The document file to upload (PDF, DOCX, or TXT)
  - `category` (optional): Suggest a category for the document

**Response (Success - 200 OK):**
```json
{
  "status": "success",
  "filename": "document.pdf",
  "file_size": 12345,
  "file_hash": "a1b2c3d4e5f6...",
  "upload_timestamp": "2023-11-15T12:34:56.789Z",
  "summary": "This is a summary of the document content...",
  "category": "HR",
  "stored_path": "storage/HR/document.pdf"
}
```

**Response (Error - 400 Bad Request):**
```json
{
  "status": "error",
  "error": "No file part"
}
```

**Response (Error - 413 Payload Too Large):**
```json
{
  "status": "error",
  "error": "File too large. Maximum size is 100MB."
}
```

**Response (Error - 500 Internal Server Error):**
```json
{
  "status": "error",
  "error": "An internal server error occurred."
}
```

## Example Usage

### Using cURL

```bash
curl -X POST -F "file=@document.pdf" http://localhost:5000/api/upload
```

### Using Python with requests

```python
import requests

url = "http://localhost:5000/api/upload"
files = {'file': open('document.pdf', 'rb')}

response = requests.post(url, files=files)
print(response.json())
```

## Error Handling

The API uses standard HTTP status codes to indicate the success or failure of a request:

- `200 OK`: The request was successful
- `400 Bad Request`: The request was invalid or missing required parameters
- `413 Payload Too Large`: The uploaded file exceeds the maximum allowed size
- `500 Internal Server Error`: An error occurred on the server

## Rate Limiting

Currently, there is no rate limiting implemented. In a production environment, you should implement rate limiting to prevent abuse.

## CORS

Cross-Origin Resource Sharing (CORS) is enabled for all origins. In a production environment, you should restrict this to trusted domains.

## File Size Limit

The maximum file size is 100MB by default. This can be configured in the `.env` file.

## Supported File Types

- PDF (`.pdf`)
- Microsoft Word (`.docx`)
- Plain Text (`.txt`)

## Response Times

Response times will vary depending on the size of the document and the current load on the server. For large documents, the response may take several seconds.
