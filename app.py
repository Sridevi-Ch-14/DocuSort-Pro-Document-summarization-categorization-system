from flask import Flask, request, jsonify, render_template, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
from werkzeug.exceptions import RequestEntityTooLarge
from document_processor import DocumentProcessor
import os
from datetime import datetime
import json
import hashlib
import logging
from logging.handlers import RotatingFileHandler
from dotenv import load_dotenv
import socket

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=os.getenv('LOG_LEVEL', 'INFO'),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        RotatingFileHandler(
            os.getenv('LOG_FILE', 'logs/app.log'),
            maxBytes=1024 * 1024,  # 1MB
            backupCount=5
        ),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

app = Flask(__name__)

# Enable CORS for all routes
CORS(app, resources={
    r"/*": {
        "origins": "*",
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type"]
    }
})

app.config['UPLOAD_FOLDER'] = os.getenv('UPLOAD_FOLDER', 'uploads')
app.config['MAX_CONTENT_LENGTH'] = int(os.getenv('MAX_CONTENT_LENGTH', 100 * 1024 * 1024))  # 100MB default
app.config['ALLOWED_EXTENSIONS'] = {'pdf', 'docx', 'txt'}
app.config['JSON_SORT_KEYS'] = False  # Keep JSON response order intact

# Ensure required directories exist
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs('storage', exist_ok=True)
os.makedirs('logs', exist_ok=True)

# Initialize document processor
try:
    doc_processor = DocumentProcessor()
    logger.info("Document processor initialized successfully")
except Exception as e:
    logger.error(f"Failed to initialize document processor: {str(e)}")
    raise

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']

def get_file_hash(file_path):
    """Generate SHA-256 hash of the file"""
    sha256_hash = hashlib.sha256()
    with open(file_path, "rb") as f:
        for byte_block in iter(lambda: f.read(4096), b""):
            sha256_hash.update(byte_block)
    return sha256_hash.hexdigest()

@app.route('/api/upload', methods=['POST', 'OPTIONS'])
def upload_file():
    if request.method == 'OPTIONS':
        # Handle preflight request
        response = jsonify({'status': 'preflight'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST, OPTIONS')
        return response

    logger.info("Upload request received")
    
    if 'file' not in request.files:
        logger.error("No file part in request")
        return jsonify({'status': 'error', 'error': 'No file part'}), 400
    
    file = request.files['file']
    if file.filename == '':
        logger.error("No file selected")
        return jsonify({'status': 'error', 'error': 'No selected file'}), 400
    
    if not allowed_file(file.filename):
        logger.error(f"File type not allowed: {file.filename}")
        return jsonify({'status': 'error', 'error': 'File type not allowed'}), 400
    
    filepath = None
    try:
        # Ensure upload directory exists
        os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
        
        # Save the file temporarily
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        logger.info(f"Saving uploaded file to: {filepath}")
        file.save(filepath)
        
        # Process the document
        logger.info("Processing document...")
        result = doc_processor.process_document(filepath)
        
        # Add file metadata
        file_hash = get_file_hash(filepath)
        result.update({
            'status': 'success',
            'filename': filename,
            'file_size': os.path.getsize(filepath),
            'file_hash': file_hash,
            'upload_timestamp': datetime.utcnow().isoformat()
        })
        
        logger.info(f"Document processed successfully. Category: {result.get('category', 'Unknown')}")
        
        response = jsonify(result)
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response
        
    except Exception as e:
        logger.error(f"Error processing file: {str(e)}", exc_info=True)
        response = jsonify({
            'status': 'error',
            'error': f'Failed to process file: {str(e)}',
            'details': str(e) if app.debug else None
        })
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response, 500
        
    finally:
        # Clean up temporary file
        if filepath and os.path.exists(filepath):
            try:
                os.remove(filepath)
                logger.info(f"Temporary file removed: {filepath}")
            except Exception as e:
                logger.error(f"Error removing temporary file {filepath}: {str(e)}")

@app.route('/')
def index():
    """Render the main upload page."""
    return render_template('index.html')

@app.errorhandler(413)
def request_entity_too_large(error):
    """Handle file size limit exceeded error."""
    return jsonify({
        'status': 'error',
        'error': f'File too large. Maximum size is {app.config["MAX_CONTENT_LENGTH"] / (1024 * 1024)}MB.'
    }), 413

@app.errorhandler(500)
def internal_server_error(error):
    """Handle internal server errors."""
    logger.error(f"Internal server error: {str(error)}")
    return jsonify({
        'status': 'error',
        'error': 'An internal server error occurred. Please try again later.'
    }), 500

@app.errorhandler(404)
def not_found_error(error):
    """Handle 404 errors."""
    return jsonify({
        'status': 'error',
        'error': 'The requested resource was not found.'
    }), 404

if __name__ == '__main__':
    # Create logs directory if it doesn't exist
    os.makedirs('logs', exist_ok=True)
    
    # Get port from environment variable or use default
    port = int(os.getenv('PORT', 5000))
    
    # Run the app
    app.run(host='0.0.0.0', port=port, debug=os.getenv('DEBUG', 'False').lower() == 'true')
