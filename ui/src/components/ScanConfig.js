import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  TextField,
  Button,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Switch,
  Grid,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  PlayArrow as PlayArrowIcon,
  Stop as StopIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  ExpandMore as ExpandMoreIcon,
  Security as SecurityIcon,
  NetworkCheck as NetworkCheckIcon,
  Computer as ComputerIcon,
} from '@mui/icons-material';
import { LoadingButton } from '@mui/lab';

const ScanConfig = () => {
  const [scanType, setScanType] = useState('remote');
  const [remoteHosts, setRemoteHosts] = useState(['']);
  const [cidrRange, setCidrRange] = useState('');
  const [activeHunting, setActiveHunting] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanLogs, setScanLogs] = useState([]);

  const handleAddHost = () => {
    setRemoteHosts([...remoteHosts, '']);
  };

  const handleRemoveHost = (index) => {
    const newHosts = remoteHosts.filter((_, i) => i !== index);
    setRemoteHosts(newHosts.length ? newHosts : ['']);
  };

  const handleHostChange = (index, value) => {
    const newHosts = [...remoteHosts];
    newHosts[index] = value;
    setRemoteHosts(newHosts);
  };

  const startScan = async () => {
    setIsScanning(true);
    setScanProgress(0);
    setScanLogs(['Starting Kube-hunter scan...']);

    // Simulate scan progress
    const progressInterval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setIsScanning(false);
          setScanLogs(prev => [...prev, 'Scan completed successfully!']);
          return 100;
        }
        setScanLogs(prev => [...prev, `Scanning progress: ${prev + 10}%`]);
        return prev + 10;
      });
    }, 1000);

    // Here you would make the actual API call to start the scan
    // const response = await fetch('/api/scan', { method: 'POST', body: scanConfig });
  };

  const stopScan = () => {
    setIsScanning(false);
    setScanProgress(0);
    setScanLogs(prev => [...prev, 'Scan stopped by user']);
  };

  const getScanCommand = () => {
    let command = './kube-hunter.py';
    
    switch (scanType) {
      case 'remote':
        const validHosts = remoteHosts.filter(host => host.trim());
        if (validHosts.length) {
          command += ` --remote ${validHosts.join(' ')}`;
        }
        break;
      case 'internal':
        command += ' --internal';
        break;
      case 'cidr':
        if (cidrRange.trim()) {
          command += ` --cidr ${cidrRange}`;
        }
        break;
      default:
        break;
    }
    
    if (activeHunting) {
      command += ' --active';
    }
    
    return command;
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Configure Security Scan
      </Typography>
      <Typography variant="body1" color="textSecondary" sx={{ mb: 4 }}>
        Set up your Kubernetes cluster security scan parameters
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Scan Target
              </Typography>
              
              <FormControl component="fieldset" fullWidth>
                <FormLabel component="legend">Choose scan type:</FormLabel>
                <RadioGroup
                  value={scanType}
                  onChange={(e) => setScanType(e.target.value)}
                  sx={{ mt: 1 }}
                >
                  <FormControlLabel
                    value="remote"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body1">Remote Scanning</Typography>
                        <Typography variant="body2" color="textSecondary">
                          Scan specific IP addresses or domain names
                        </Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="internal"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body1">Internal Scanning</Typography>
                        <Typography variant="body2" color="textSecondary">
                          Scan all local network interfaces
                        </Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="cidr"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body1">CIDR Range Scanning</Typography>
                        <Typography variant="body2" color="textSecondary">
                          Scan a specific IP range (e.g., 192.168.0.0/24)
                        </Typography>
                      </Box>
                    }
                  />
                </RadioGroup>
              </FormControl>

              {scanType === 'remote' && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Remote Hosts
                  </Typography>
                  {remoteHosts.map((host, index) => (
                    <Box key={index} sx={{ display: 'flex', gap: 1, mb: 2 }}>
                      <TextField
                        fullWidth
                        label={`Host ${index + 1}`}
                        placeholder="Enter IP address or domain name"
                        value={host}
                        onChange={(e) => handleHostChange(index, e.target.value)}
                        variant="outlined"
                      />
                      {remoteHosts.length > 1 && (
                        <IconButton
                          onClick={() => handleRemoveHost(index)}
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      )}
                    </Box>
                  ))}
                  <Button
                    startIcon={<AddIcon />}
                    onClick={handleAddHost}
                    variant="outlined"
                  >
                    Add Host
                  </Button>
                </Box>
              )}

              {scanType === 'cidr' && (
                <Box sx={{ mt: 3 }}>
                  <TextField
                    fullWidth
                    label="CIDR Range"
                    placeholder="e.g., 192.168.0.0/24"
                    value={cidrRange}
                    onChange={(e) => setCidrRange(e.target.value)}
                    variant="outlined"
                    helperText="Specify the IP range to scan in CIDR notation"
                  />
                </Box>
              )}
            </CardContent>
          </Card>

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Advanced Options
              </Typography>
              
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Switch
                  checked={activeHunting}
                  onChange={(e) => setActiveHunting(e.target.checked)}
                  color="warning"
                />
                <Box sx={{ ml: 2 }}>
                  <Typography variant="body1">
                    Active Hunting
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Exploit vulnerabilities found to explore further (potentially harmful)
                  </Typography>
                </Box>
              </Box>

              {activeHunting && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    <strong>Warning:</strong> Active hunting can potentially change the state of your cluster 
                    and may be harmful. Only use this on clusters you own and have permission to test.
                  </Typography>
                </Alert>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Scan Control
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                <LoadingButton
                  variant="contained"
                  startIcon={<PlayArrowIcon />}
                  onClick={startScan}
                  disabled={isScanning}
                  loading={isScanning}
                  size="large"
                >
                  Start Scan
                </LoadingButton>
                
                {isScanning && (
                  <Button
                    variant="outlined"
                    startIcon={<StopIcon />}
                    onClick={stopScan}
                    color="error"
                    size="large"
                  >
                    Stop Scan
                  </Button>
                )}
              </Box>

              {isScanning && (
                <Alert severity="info">
                  <Typography variant="body2">
                    Scan in progress... {scanProgress}% completed
                  </Typography>
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Scan Preview
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                Command that will be executed:
              </Typography>
              <Box sx={{ 
                backgroundColor: 'background.default', 
                p: 2, 
                borderRadius: 1,
                border: '1px solid',
                borderColor: 'divider'
              }}>
                <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                  {getScanCommand()}
                </Typography>
              </Box>
            </CardContent>
          </Card>

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Scan Information
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <SecurityIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Security Tests"
                    secondary="Checks for common Kubernetes misconfigurations"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <NetworkCheckIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Service Discovery"
                    secondary="Identifies exposed Kubernetes services"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <ComputerIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Node Analysis"
                    secondary="Analyzes cluster nodes for vulnerabilities"
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>

          {scanLogs.length > 0 && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Scan Logs
                </Typography>
                <Box sx={{ 
                  maxHeight: 300, 
                  overflow: 'auto',
                  backgroundColor: 'background.default',
                  p: 1,
                  borderRadius: 1
                }}>
                  {scanLogs.map((log, index) => (
                    <Typography 
                      key={index} 
                      variant="body2" 
                      sx={{ 
                        fontFamily: 'monospace',
                        fontSize: '0.75rem',
                        color: 'text.secondary',
                        mb: 0.5
                      }}
                    >
                      {log}
                    </Typography>
                  ))}
                </Box>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default ScanConfig;