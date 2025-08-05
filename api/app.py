#!/usr/bin/env python3
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_socketio import SocketIO, emit
import subprocess
import threading
import json
import os
import sys
import time
import uuid
from datetime import datetime
import logging

# Add the kubehunter directory to Python path
sys.path.append('/workspace')

app = Flask(__name__)
app.config['SECRET_KEY'] = 'kubehunter-ui-secret'
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Store active scans
active_scans = {}
scan_results = {}

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class ScanRunner:
    def __init__(self, scan_id, config):
        self.scan_id = scan_id
        self.config = config
        self.process = None
        self.status = 'pending'
        self.progress = 0
        self.results = None
        self.start_time = None
        self.end_time = None

    def build_command(self):
        """Build the kubehunter command based on config"""
        cmd = ['python3', '/workspace/kube-hunter.py']
        
        if self.config.get('scan_type') == 'remote':
            hosts = self.config.get('remote_hosts', [])
            if hosts:
                cmd.extend(['--remote'] + hosts)
        elif self.config.get('scan_type') == 'internal':
            cmd.append('--internal')
        elif self.config.get('scan_type') == 'cidr':
            cidr = self.config.get('cidr_range')
            if cidr:
                cmd.extend(['--cidr', cidr])
        
        if self.config.get('active_hunting'):
            cmd.append('--active')
        
        # Always use JSON output for easier parsing
        cmd.extend(['--report', 'yaml'])
        cmd.extend(['--log', 'INFO'])
        
        return cmd

    def run(self):
        """Execute the scan"""
        try:
            self.start_time = datetime.now()
            self.status = 'running'
            
            # Emit initial status
            socketio.emit('scan_status', {
                'scan_id': self.scan_id,
                'status': self.status,
                'progress': 0,
                'message': 'Starting kubehunter scan...'
            })
            
            cmd = self.build_command()
            logger.info(f"Running command: {' '.join(cmd)}")
            
            # Start the process
            self.process = subprocess.Popen(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                universal_newlines=True,
                cwd='/workspace'
            )
            
            # Monitor progress (simulated for now)
            self.monitor_progress()
            
            # Wait for completion
            stdout, stderr = self.process.communicate()
            
            self.end_time = datetime.now()
            
            if self.process.returncode == 0:
                self.status = 'completed'
                self.results = self.parse_output(stdout)
                socketio.emit('scan_status', {
                    'scan_id': self.scan_id,
                    'status': self.status,
                    'progress': 100,
                    'message': 'Scan completed successfully!',
                    'results': self.results
                })
            else:
                self.status = 'failed'
                socketio.emit('scan_status', {
                    'scan_id': self.scan_id,
                    'status': self.status,
                    'progress': 0,
                    'message': f'Scan failed: {stderr}',
                    'error': stderr
                })
                
        except Exception as e:
            self.status = 'failed'
            logger.error(f"Scan failed: {str(e)}")
            socketio.emit('scan_status', {
                'scan_id': self.scan_id,
                'status': self.status,
                'progress': 0,
                'message': f'Scan failed: {str(e)}',
                'error': str(e)
            })

    def monitor_progress(self):
        """Monitor and emit progress updates"""
        progress_thread = threading.Thread(target=self._progress_updater)
        progress_thread.daemon = True
        progress_thread.start()

    def _progress_updater(self):
        """Update progress periodically"""
        steps = [
            (10, "Initializing scan..."),
            (25, "Discovering network interfaces..."),
            (40, "Scanning for Kubernetes services..."),
            (60, "Analyzing discovered services..."),
            (80, "Running security tests..."),
            (95, "Generating report...")
        ]
        
        for progress, message in steps:
            if self.status != 'running':
                break
            
            time.sleep(2)  # Simulate work
            self.progress = progress
            
            socketio.emit('scan_status', {
                'scan_id': self.scan_id,
                'status': self.status,
                'progress': progress,
                'message': message
            })

    def parse_output(self, output):
        """Parse kubehunter output and convert to structured format"""
        try:
            # Try to parse as YAML first, then fallback to parsing text output
            import yaml
            try:
                data = yaml.safe_load(output)
                if data:
                    return self.convert_yaml_to_json(data)
            except:
                pass
            
            # Fallback: parse text output and create structured data
            return self.parse_text_output(output)
            
        except Exception as e:
            logger.error(f"Failed to parse output: {str(e)}")
            return {
                'scanInfo': {
                    'timestamp': self.start_time.isoformat() if self.start_time else None,
                    'duration': str(self.end_time - self.start_time) if self.start_time and self.end_time else None,
                    'status': 'completed',
                    'raw_output': output
                },
                'nodes': [],
                'services': [],
                'vulnerabilities': []
            }

    def convert_yaml_to_json(self, yaml_data):
        """Convert YAML output to JSON format"""
        # This would depend on the actual YAML structure from kubehunter
        return {
            'scanInfo': {
                'timestamp': self.start_time.isoformat() if self.start_time else None,
                'duration': str(self.end_time - self.start_time) if self.start_time and self.end_time else None,
                'status': 'completed',
                'targetType': self.config.get('scan_type', 'unknown'),
                'targets': self.config.get('remote_hosts', []) or [self.config.get('cidr_range', 'internal')]
            },
            'nodes': yaml_data.get('nodes', []),
            'services': yaml_data.get('services', []),
            'vulnerabilities': yaml_data.get('vulnerabilities', [])
        }

    def parse_text_output(self, output):
        """Parse text output and extract information"""
        lines = output.split('\n')
        nodes = []
        services = []
        vulnerabilities = []
        
        # Simple parsing logic - this could be enhanced
        for line in lines:
            if 'Node/Master' in line:
                # Extract node information
                pass
            elif 'vulnerability' in line.lower():
                # Extract vulnerability information
                pass
            elif 'service' in line.lower():
                # Extract service information
                pass
        
        return {
            'scanInfo': {
                'timestamp': self.start_time.isoformat() if self.start_time else None,
                'duration': str(self.end_time - self.start_time) if self.start_time and self.end_time else None,
                'status': 'completed',
                'targetType': self.config.get('scan_type', 'unknown'),
                'targets': self.config.get('remote_hosts', []) or [self.config.get('cidr_range', 'internal')],
                'totalNodes': len(nodes),
                'totalServices': len(services),
                'totalVulnerabilities': len(vulnerabilities)
            },
            'nodes': nodes,
            'services': services,
            'vulnerabilities': vulnerabilities,
            'raw_output': output
        }

    def stop(self):
        """Stop the scan"""
        if self.process and self.process.poll() is None:
            self.process.terminate()
            self.status = 'stopped'


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'version': '1.0.0'
    })


@app.route('/api/scan', methods=['POST'])
def start_scan():
    """Start a new security scan"""
    try:
        config = request.json
        scan_id = str(uuid.uuid4())
        
        # Validate configuration
        if not config.get('scan_type'):
            return jsonify({'error': 'scan_type is required'}), 400
        
        if config['scan_type'] == 'remote' and not config.get('remote_hosts'):
            return jsonify({'error': 'remote_hosts required for remote scan'}), 400
        
        if config['scan_type'] == 'cidr' and not config.get('cidr_range'):
            return jsonify({'error': 'cidr_range required for CIDR scan'}), 400
        
        # Create and start scan
        scanner = ScanRunner(scan_id, config)
        active_scans[scan_id] = scanner
        
        # Start scan in background thread
        scan_thread = threading.Thread(target=scanner.run)
        scan_thread.daemon = True
        scan_thread.start()
        
        return jsonify({
            'scan_id': scan_id,
            'status': 'started',
            'message': 'Scan started successfully'
        })
        
    except Exception as e:
        logger.error(f"Failed to start scan: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/scan/<scan_id>', methods=['GET'])
def get_scan_status(scan_id):
    """Get status of a specific scan"""
    scanner = active_scans.get(scan_id)
    if not scanner:
        return jsonify({'error': 'Scan not found'}), 404
    
    return jsonify({
        'scan_id': scan_id,
        'status': scanner.status,
        'progress': scanner.progress,
        'start_time': scanner.start_time.isoformat() if scanner.start_time else None,
        'end_time': scanner.end_time.isoformat() if scanner.end_time else None,
        'results': scanner.results
    })


@app.route('/api/scan/<scan_id>', methods=['DELETE'])
def stop_scan(scan_id):
    """Stop a running scan"""
    scanner = active_scans.get(scan_id)
    if not scanner:
        return jsonify({'error': 'Scan not found'}), 404
    
    scanner.stop()
    return jsonify({
        'scan_id': scan_id,
        'status': 'stopped',
        'message': 'Scan stopped successfully'
    })


@app.route('/api/scans', methods=['GET'])
def list_scans():
    """List all scans"""
    scans = []
    for scan_id, scanner in active_scans.items():
        scans.append({
            'scan_id': scan_id,
            'status': scanner.status,
            'progress': scanner.progress,
            'start_time': scanner.start_time.isoformat() if scanner.start_time else None,
            'end_time': scanner.end_time.isoformat() if scanner.end_time else None,
            'config': scanner.config
        })
    
    return jsonify({'scans': scans})


@app.route('/api/results/<scan_id>', methods=['GET'])
def get_scan_results(scan_id):
    """Get detailed results for a completed scan"""
    scanner = active_scans.get(scan_id)
    if not scanner:
        return jsonify({'error': 'Scan not found'}), 404
    
    if scanner.status != 'completed':
        return jsonify({'error': 'Scan not completed yet'}), 400
    
    return jsonify(scanner.results)


@app.route('/api/hunters', methods=['GET'])
def list_hunters():
    """List available hunters/tests"""
    try:
        # Run kubehunter with --list flag to get available tests
        cmd = ['python3', '/workspace/kube-hunter.py', '--list']
        result = subprocess.run(cmd, capture_output=True, text=True, cwd='/workspace')
        
        if result.returncode == 0:
            # Parse the output to extract hunter information
            hunters = []
            lines = result.stdout.split('\n')
            current_hunter = None
            
            for line in lines:
                line = line.strip()
                if line.startswith('*'):
                    if current_hunter:
                        hunters.append(current_hunter)
                    current_hunter = {
                        'name': line[1:].strip(),
                        'description': ''
                    }
                elif line and current_hunter:
                    current_hunter['description'] += line + ' '
            
            if current_hunter:
                hunters.append(current_hunter)
            
            return jsonify({'hunters': hunters})
        else:
            return jsonify({'error': 'Failed to list hunters', 'details': result.stderr}), 500
            
    except Exception as e:
        logger.error(f"Failed to list hunters: {str(e)}")
        return jsonify({'error': str(e)}), 500


@socketio.on('connect')
def handle_connect():
    """Handle WebSocket connection"""
    print('Client connected')
    emit('connected', {'data': 'Connected to kubehunter API'})


@socketio.on('disconnect')
def handle_disconnect():
    """Handle WebSocket disconnection"""
    print('Client disconnected')


if __name__ == '__main__':
    socketio.run(app, host='0.0.0.0', port=5000, debug=True)