import os
import requests
import json

def test_upload(file_path, url='http://localhost:5000/api/upload'):
    """
    Test file upload to the document categorization API.
    
    Args:
        file_path (str): Path to the file to upload
        url (str): API endpoint URL
    """
    try:
        # Check if file exists
        if not os.path.exists(file_path):
            print(f"Error: File '{file_path}' not found.")
            return
        
        # Get file name and extension
        file_name = os.path.basename(file_path)
        file_ext = os.path.splitext(file_name)[1].lower()
        
        # Check if file type is supported
        supported_extensions = {'.pdf', '.docx', '.txt'}
        if file_ext not in supported_extensions:
            print(f"Error: Unsupported file type '{file_ext}'. Supported types: {', '.join(supported_extensions)}")
            return
        
        print(f"Uploading file: {file_name}")
        
        # Prepare the file for upload
        files = {'file': (file_name, open(file_path, 'rb'))}
        
        # Send the request
        response = requests.post(url, files=files)
        
        # Handle the response
        if response.status_code == 200:
            result = response.json()
            print("\nUpload successful!")
            print("-" * 50)
            print(f"File: {result.get('original_file', 'N/A')}")
            print(f"Category: {result.get('category', 'N/A')}")
            print(f"Status: {result.get('status', 'N/A')}")
            print("\nSummary:")
            print("-" * 50)
            print(result.get('summary', 'No summary available'))
            print("\nFull response:")
            print("-" * 50)
            print(json.dumps(result, indent=2))
        else:
            try:
                error_data = response.json()
                print(f"\nError: {error_data.get('error', 'Unknown error occurred')}")
            except ValueError:
                print(f"\nError: {response.status_code} - {response.text}")
    
    except Exception as e:
        print(f"\nAn error occurred: {str(e)}")
    finally:
        # Ensure the file is closed
        if 'files' in locals():
            for file in files.values():
                if hasattr(file[1], 'close'):
                    file[1].close()

if __name__ == "__main__":
    import sys
    
    if len(sys.argv) < 2:
        print("Usage: python test_upload.py <file_path> [api_url]")
        print("Example: python test_upload.py sample.pdf http://localhost:5000/api/upload")
        sys.exit(1)
    
    file_path = sys.argv[1]
    api_url = sys.argv[2] if len(sys.argv) > 2 else 'http://localhost:5000/api/upload'
    
    test_upload(file_path, api_url)
