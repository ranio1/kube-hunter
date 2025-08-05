# Kube-hunter UI

A modern, web-based user interface for the kube-hunter Kubernetes security scanner. This project provides an intuitive dashboard for configuring scans, monitoring progress in real-time, and analyzing security vulnerabilities in your Kubernetes clusters.

## Features

### 🎯 **Modern Dashboard**
- Real-time scan progress monitoring
- Interactive vulnerability analysis
- Service discovery visualization
- Security metrics and charts

### 🔧 **Flexible Scan Configuration**
- Remote scanning (IP/DNS targets)
- Internal network scanning
- CIDR range scanning
- Active hunting mode
- Real-time command preview

### 📊 **Comprehensive Results**
- Detailed vulnerability reports
- Service discovery results
- Node analysis
- CVSS scoring
- Export capabilities (JSON)
- Raw data inspection

### ⚡ **Real-time Updates**
- WebSocket-based progress updates
- Live scan status monitoring
- Instant result notifications

### 🎨 **Modern UI/UX**
- Dark theme optimized for security work
- Responsive design (mobile-friendly)
- Material-UI components
- Interactive charts and visualizations

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React UI      │◄──►│   Flask API     │◄──►│   Kube-hunter   │
│   (Port 3000)   │    │   (Port 5000)   │    │   (Python)      │
│                 │    │                 │    │                 │
│ • Dashboard     │    │ • Scan Mgmt     │    │ • Security      │
│ • Config Forms  │    │ • WebSocket     │    │   Scanning      │
│ • Results View  │    │ • Real-time     │    │ • Vuln Tests    │
│ • Charts        │    │   Updates       │    │ • Discovery     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Quick Start

### Option 1: Docker Compose (Recommended)

1. **Clone and start the application:**
   ```bash
   git clone <repository>
   cd kube-hunter
   docker-compose up --build
   ```

2. **Access the application:**
   - Web UI: http://localhost:3000
   - API: http://localhost:5000

### Option 2: Manual Setup

#### Backend Setup
1. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   pip install -r api/requirements.txt
   ```

2. **Start the Flask API:**
   ```bash
   cd api
   python app.py
   ```

#### Frontend Setup
1. **Install Node.js dependencies:**
   ```bash
   cd ui
   npm install
   ```

2. **Start the React development server:**
   ```bash
   npm start
   ```

## Usage Guide

### 1. Dashboard Overview
- View recent scan statistics
- Monitor active scans
- Quick access to start new scans
- Security metrics visualization

### 2. Starting a New Scan

#### Remote Scanning
1. Navigate to "New Scan"
2. Select "Remote Scanning"
3. Add target IP addresses or domain names
4. Configure active hunting (optional)
5. Click "Start Scan"

#### Internal Scanning
1. Select "Internal Scanning"
2. Configure options
3. Start the scan

#### CIDR Range Scanning
1. Select "CIDR Range Scanning"
2. Enter IP range (e.g., `192.168.1.0/24`)
3. Start the scan

### 3. Monitoring Scan Progress
- Real-time progress updates
- Live log viewing
- Scan status indicators
- Stop/cancel functionality

### 4. Analyzing Results
- **Vulnerabilities Tab**: Detailed security findings
- **Services Tab**: Discovered Kubernetes services
- **Nodes Tab**: Cluster node information
- **Raw Data Tab**: Complete scan output

### 5. Export and Sharing
- Export results as JSON
- Share scan reports
- Download detailed findings

## API Endpoints

### Scan Management
- `POST /api/scan` - Start a new scan
- `GET /api/scan/<id>` - Get scan status
- `DELETE /api/scan/<id>` - Stop a scan
- `GET /api/scans` - List all scans
- `GET /api/results/<id>` - Get scan results

### System
- `GET /api/health` - Health check
- `GET /api/hunters` - List available tests

### WebSocket Events
- `scan_status` - Real-time scan updates
- `connected` - Connection confirmation

## Configuration

### Environment Variables

#### Backend (Flask API)
```bash
FLASK_ENV=development
PYTHONPATH=/workspace
```

#### Frontend (React)
```bash
REACT_APP_API_URL=http://localhost:5000
```

### Security Considerations

⚠️ **Important Security Notes:**

1. **Network Access**: Only run scans against clusters you own and have permission to test
2. **Active Hunting**: Use active hunting mode carefully as it can modify cluster state
3. **Firewall**: Ensure proper firewall rules for API access
4. **Authentication**: Consider adding authentication for production deployments

## Development

### Project Structure
```
├── api/                 # Flask backend
│   ├── app.py          # Main API server
│   └── requirements.txt
├── ui/                 # React frontend
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── services/   # API services
│   │   └── hooks/      # Custom React hooks
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml  # Container orchestration
├── Dockerfile.api     # Backend container
└── README-UI.md       # This file
```

### Adding New Features

#### Backend
1. Add new endpoints in `api/app.py`
2. Update the `ScanRunner` class for new scan types
3. Extend WebSocket events for real-time updates

#### Frontend
1. Create new components in `ui/src/components/`
2. Add API calls in `ui/src/services/api.js`
3. Update routing in `ui/src/App.js`

### Running Tests
```bash
# Backend tests
cd api
python -m pytest

# Frontend tests
cd ui
npm test
```

## Troubleshooting

### Common Issues

1. **Connection Refused**
   - Ensure the Flask API is running on port 5000
   - Check firewall settings
   - Verify Docker containers are running

2. **WebSocket Connection Fails**
   - Check CORS settings
   - Verify Socket.IO version compatibility
   - Ensure both frontend and backend are running

3. **Scan Fails to Start**
   - Verify kubehunter dependencies are installed
   - Check scan configuration parameters
   - Review API logs for error details

4. **Permission Denied**
   - Ensure kubehunter has necessary permissions
   - Check file permissions on kube-hunter.py
   - Verify Python path configuration

### Debugging

#### Enable Debug Logging
```bash
# Backend
export FLASK_ENV=development

# Check API logs
docker-compose logs kubehunter-api

# Check UI logs
docker-compose logs kubehunter-ui
```

#### View Real-time Logs
```bash
docker-compose logs -f
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project extends the original kube-hunter tool and follows the same licensing terms.

## Acknowledgments

- Original kube-hunter project by Aqua Security
- Material-UI for the component library
- React and Flask communities

---

For more information about the underlying security scanner, see the [original kube-hunter README](README.md).