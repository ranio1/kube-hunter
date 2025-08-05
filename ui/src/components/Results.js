import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Alert,
  Tooltip,
  IconButton,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Security as SecurityIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Computer as ComputerIcon,
  NetworkCheck as NetworkCheckIcon,
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
  Refresh as RefreshIcon,
} from '@mui/material/icons-material';
import ReactJson from 'react-json-view';

const Results = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedVuln, setSelectedVuln] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Mock data representing scan results
  const mockResults = {
    scanInfo: {
      timestamp: '2024-01-15 14:30:00',
      duration: '2m 34s',
      targetType: 'remote',
      targets: ['kubernetes.example.com'],
      totalNodes: 3,
      totalServices: 8,
      totalVulnerabilities: 5
    },
    nodes: [
      {
        id: 1,
        type: 'Master',
        host: '10.0.1.10',
        port: 6443,
        status: 'Active'
      },
      {
        id: 2,
        type: 'Node',
        host: '10.0.1.11',
        port: 10250,
        status: 'Active'
      },
      {
        id: 3,
        type: 'Node',
        host: '10.0.1.12',
        port: 10250,
        status: 'Active'
      }
    ],
    services: [
      {
        id: 1,
        name: 'Kubernetes API Server',
        location: '10.0.1.10:6443',
        description: 'Kubernetes control plane API',
        type: 'API Server',
        secure: true
      },
      {
        id: 2,
        name: 'etcd',
        location: '10.0.1.10:2379',
        description: 'Kubernetes cluster database',
        type: 'Database',
        secure: true
      },
      {
        id: 3,
        name: 'Kubelet',
        location: '10.0.1.11:10250',
        description: 'Node agent',
        type: 'Node Agent',
        secure: false
      },
      {
        id: 4,
        name: 'Kubelet',
        location: '10.0.1.12:10250',
        description: 'Node agent',
        type: 'Node Agent',
        secure: false
      },
      {
        id: 5,
        name: 'Dashboard',
        location: '10.0.1.10:8080',
        description: 'Kubernetes web UI',
        type: 'Web UI',
        secure: false
      }
    ],
    vulnerabilities: [
      {
        id: 1,
        name: 'Exposed Dashboard',
        category: 'Information Disclosure',
        severity: 'High',
        location: '10.0.1.10:8080',
        description: 'Kubernetes Dashboard is accessible without authentication',
        evidence: 'HTTP 200 response received from dashboard endpoint',
        recommendation: 'Configure authentication for the Kubernetes Dashboard',
        cve: null,
        cvss: 7.5
      },
      {
        id: 2,
        name: 'Kubelet API Exposed',
        category: 'Unauthorized Access',
        severity: 'High',
        location: '10.0.1.11:10250',
        description: 'Kubelet API is accessible without proper authentication',
        evidence: 'Successful API call to /pods endpoint',
        recommendation: 'Enable kubelet authentication and authorization',
        cve: 'CVE-2018-1002105',
        cvss: 9.8
      },
      {
        id: 3,
        name: 'Anonymous Auth Enabled',
        category: 'Access Control',
        severity: 'Medium',
        location: '10.0.1.10:6443',
        description: 'Anonymous authentication is enabled on API server',
        evidence: 'API server accepts anonymous requests',
        recommendation: 'Disable anonymous authentication',
        cve: null,
        cvss: 5.3
      },
      {
        id: 4,
        name: 'Service Account Token Exposed',
        category: 'Credential Exposure',
        severity: 'Medium',
        location: '10.0.1.12:10250',
        description: 'Service account tokens are accessible',
        evidence: 'Token found in pod filesystem',
        recommendation: 'Use bound service account tokens',
        cve: null,
        cvss: 6.1
      },
      {
        id: 5,
        name: 'Unencrypted etcd',
        category: 'Data Protection',
        severity: 'Low',
        location: '10.0.1.10:2379',
        description: 'etcd communication is not encrypted',
        evidence: 'Plain HTTP connection successful',
        recommendation: 'Enable TLS encryption for etcd',
        cve: null,
        cvss: 3.7
      }
    ]
  };

  const getSeverityColor = (severity) => {
    switch (severity.toLowerCase()) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity.toLowerCase()) {
      case 'high':
        return <SecurityIcon />;
      case 'medium':
        return <WarningIcon />;
      case 'low':
        return <InfoIcon />;
      default:
        return <InfoIcon />;
    }
  };

  const handleVulnClick = (vuln) => {
    setSelectedVuln(vuln);
    setDetailsOpen(true);
  };

  const exportResults = () => {
    const dataStr = JSON.stringify(mockResults, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `kubehunter-results-${Date.now()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const TabPanel = ({ children, value, index, ...other }) => (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ pt: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Scan Results
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Kubernetes security scan completed on {mockResults.scanInfo.timestamp}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Refresh Results">
            <IconButton>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Export Results">
            <IconButton onClick={exportResults}>
              <DownloadIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Share Results">
            <IconButton>
              <ShareIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <ComputerIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
              <Typography variant="h4" color="primary.main">
                {mockResults.scanInfo.totalNodes}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Cluster Nodes
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <NetworkCheckIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
              <Typography variant="h4" color="success.main">
                {mockResults.scanInfo.totalServices}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Services Found
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <WarningIcon sx={{ fontSize: 40, color: 'error.main', mb: 1 }} />
              <Typography variant="h4" color="error.main">
                {mockResults.scanInfo.totalVulnerabilities}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Vulnerabilities
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <SecurityIcon sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
              <Typography variant="h4" color="warning.main">
                {mockResults.vulnerabilities.filter(v => v.severity === 'High').length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                High Risk
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Scan Information */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Scan Information
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="body2" color="textSecondary">Duration</Typography>
              <Typography variant="body1">{mockResults.scanInfo.duration}</Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="body2" color="textSecondary">Target Type</Typography>
              <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>
                {mockResults.scanInfo.targetType}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="body2" color="textSecondary">Targets</Typography>
              <Typography variant="body1">{mockResults.scanInfo.targets.join(', ')}</Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="body2" color="textSecondary">Status</Typography>
              <Chip label="Completed" color="success" size="small" />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Detailed Results Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={selectedTab} onChange={(e, newValue) => setSelectedTab(newValue)}>
            <Tab label="Vulnerabilities" />
            <Tab label="Services" />
            <Tab label="Nodes" />
            <Tab label="Raw Data" />
          </Tabs>
        </Box>

        <TabPanel value={selectedTab} index={0}>
          <Typography variant="h6" gutterBottom>
            Security Vulnerabilities
          </Typography>
          {mockResults.vulnerabilities.length === 0 ? (
            <Alert severity="success">
              No vulnerabilities found in your cluster!
            </Alert>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Severity</TableCell>
                    <TableCell>Vulnerability</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>CVSS</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockResults.vulnerabilities.map((vuln) => (
                    <TableRow key={vuln.id} hover>
                      <TableCell>
                        <Chip
                          icon={getSeverityIcon(vuln.severity)}
                          label={vuln.severity}
                          color={getSeverityColor(vuln.severity)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {vuln.name}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {vuln.description.substring(0, 60)}...
                        </Typography>
                      </TableCell>
                      <TableCell>{vuln.category}</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                        {vuln.location}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color={vuln.cvss >= 7 ? 'error.main' : vuln.cvss >= 4 ? 'warning.main' : 'success.main'}>
                          {vuln.cvss}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          startIcon={<VisibilityIcon />}
                          onClick={() => handleVulnClick(vuln)}
                        >
                          Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </TabPanel>

        <TabPanel value={selectedTab} index={1}>
          <Typography variant="h6" gutterBottom>
            Discovered Services
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Service</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Security</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {mockResults.services.map((service) => (
                  <TableRow key={service.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {service.name}
                      </Typography>
                    </TableCell>
                    <TableCell>{service.type}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                      {service.location}
                    </TableCell>
                    <TableCell>{service.description}</TableCell>
                    <TableCell>
                      <Chip
                        label={service.secure ? 'Secure' : 'Exposed'}
                        color={service.secure ? 'success' : 'error'}
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={selectedTab} index={2}>
          <Typography variant="h6" gutterBottom>
            Cluster Nodes
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Type</TableCell>
                  <TableCell>Host</TableCell>
                  <TableCell>Port</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {mockResults.nodes.map((node) => (
                  <TableRow key={node.id} hover>
                    <TableCell>
                      <Chip
                        label={node.type}
                        color={node.type === 'Master' ? 'primary' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{node.host}</TableCell>
                    <TableCell>{node.port}</TableCell>
                    <TableCell>
                      <Chip
                        label={node.status}
                        color="success"
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={selectedTab} index={3}>
          <Typography variant="h6" gutterBottom>
            Raw Scan Data
          </Typography>
          <Box sx={{ backgroundColor: 'background.default', p: 2, borderRadius: 1 }}>
            <ReactJson
              src={mockResults}
              theme="monokai"
              collapsed={2}
              displayDataTypes={false}
              displayObjectSize={false}
              name="scanResults"
            />
          </Box>
        </TabPanel>
      </Card>

      {/* Vulnerability Details Dialog */}
      <Dialog 
        open={detailsOpen} 
        onClose={() => setDetailsOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Vulnerability Details
        </DialogTitle>
        <DialogContent>
          {selectedVuln && (
            <Box>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    {selectedVuln.name}
                  </Typography>
                  <Chip
                    icon={getSeverityIcon(selectedVuln.severity)}
                    label={selectedVuln.severity}
                    color={getSeverityColor(selectedVuln.severity)}
                    sx={{ mb: 2 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">Category</Typography>
                  <Typography variant="body1">{selectedVuln.category}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">Location</Typography>
                  <Typography variant="body1" sx={{ fontFamily: 'monospace' }}>
                    {selectedVuln.location}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">CVSS Score</Typography>
                  <Typography variant="body1">{selectedVuln.cvss}</Typography>
                </Grid>
                {selectedVuln.cve && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">CVE</Typography>
                    <Typography variant="body1">{selectedVuln.cve}</Typography>
                  </Grid>
                )}
              </Grid>
              
              <Typography variant="subtitle1" gutterBottom>
                Description
              </Typography>
              <Typography variant="body2" paragraph>
                {selectedVuln.description}
              </Typography>
              
              <Typography variant="subtitle1" gutterBottom>
                Evidence
              </Typography>
              <Box sx={{ 
                backgroundColor: 'background.default', 
                p: 2, 
                borderRadius: 1,
                fontFamily: 'monospace',
                fontSize: '0.85rem'
              }}>
                {selectedVuln.evidence}
              </Box>
              
              <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
                Recommendation
              </Typography>
              <Alert severity="info">
                {selectedVuln.recommendation}
              </Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Results;