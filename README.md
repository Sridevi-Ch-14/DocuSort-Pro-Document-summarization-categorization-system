# Document Categorization UI

A modern, responsive React-based user interface for the Intelligent Document Categorization system. This application allows users to upload documents, which are then automatically categorized and summarized using a BART-Large-CNN model.

## Features

- **Drag & Drop File Upload**: Supports PDF, DOCX, and TXT files
- **Real-time Processing**: Shows progress during file upload and processing
- **Document Summary**: Displays a concise summary of the uploaded document
- **Automatic Categorization**: Categorizes documents into predefined categories
- **Responsive Design**: Works on desktop and tablet devices
- **Downloadable Results**: Option to download the generated summary

## Prerequisites

- Node.js (v14 or later)
- npm (v6 or later) or Yarn
- Backend server running (default: http://localhost:5000)

## Installation

1. Clone the repository
2. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
3. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

## Configuration

By default, the application is configured to connect to a backend server at `http://localhost:5000`. To change this, modify the API base URL in the `App.tsx` file.

## Available Scripts

In the project directory, you can run:

### `npm start` or `yarn start`

Runs the app in development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test` or `yarn test`

Launches the test runner in interactive watch mode.

### `npm run build` or `yarn build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

## Environment Variables

To customize the application behavior, you can create a `.env` file in the root of the frontend directory with the following variables:

```
REACT_APP_API_URL=http://localhost:5000
```

## Deployment

To deploy the application, build it for production and serve the static files using a web server like Nginx or Apache.

1. Build the application:
   ```bash
   npm run build
   ```
2. Deploy the contents of the `build` directory to your web server.

## Browser Support

The application is tested and works on the following browsers:

- Chrome (latest)
- Firefox (latest)
- Edge (latest)
- Safari (latest)

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
