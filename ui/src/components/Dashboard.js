import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  LinearProgress,
  Alert,
  Paper,
  Chip,
} from '@mui/material';
import {
  Security as SecurityIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  PlayArrow as PlayArrowIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [scanStatus, setScanStatus] = useState('idle'); // idle, running, completed
  const [scanProgress, setScanProgress] = useState(0);
  const [lastScanResults, setLastScanResults] = useState(null);
  const navigate = useNavigate();

  // Mock data for demonstration
  const mockResults = {
    nodes: 3,
    services: 8,
    vulnerabilities: 5,
    highSeverity: 2,
    mediumSeverity: 2,
    lowSeverity: 1,
    lastScan: '2024-01-15 14:30:00',
    scanDuration: '2m 34s'
  };

  const vulnerabilityData = [
    { name: 'High', value: mockResults.highSeverity, color: '#f44336' },
    { name: 'Medium', value: mockResults.mediumSeverity, color: '#ff9800' },
    { name: 'Low', value: mockResults.lowSeverity, color: '#4caf50' },
  ];

  const serviceData = [
    { name: 'API Server', count: 1 },
    { name: 'etcd', count: 1 },
    { name: 'Kubelet', count: 3 },
    { name: 'Dashboard', count: 1 },
    { name: 'Other', count: 2 },
  ];

  const StatCard = ({ title, value, icon, color, subtitle }) => (
    <Card sx={{ height: '100%', position: 'relative', overflow: 'visible' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography color="textSecondary" gutterBottom variant="overline">
              {title}
            </Typography>
            <Typography variant="h3" component="div" sx={{ color }}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="textSecondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box sx={{ color, opacity: 0.8 }}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Security Dashboard
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Monitor your Kubernetes cluster security status
        </Typography>
      </Box>

      {/* Quick Actions */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Quick Actions
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              startIcon={<PlayArrowIcon />}
              onClick={() => navigate('/scan')}
              size="large"
            >
              Start New Scan
            </Button>
            <Button
              variant="outlined"
              startIcon={<VisibilityIcon />}
              onClick={() => navigate('/results')}
              size="large"
            >
              View Results
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Scan Status */}
      {scanStatus === 'running' && (
        <Alert severity="info" sx={{ mb: 4 }}>
          <Typography variant="body2">
            Scan in progress... {scanProgress}% completed
          </Typography>
          <LinearProgress 
            variant="determinate" 
            value={scanProgress} 
            sx={{ mt: 1 }}
          />
        </Alert>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Cluster Nodes"
            value={mockResults.nodes}
            icon={<SecurityIcon sx={{ fontSize: 40 }} />}
            color="primary.main"
            subtitle="Active nodes"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Discovered Services"
            value={mockResults.services}
            icon={<CheckCircleIcon sx={{ fontSize: 40 }} />}
            color="success.main"
            subtitle="Running services"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Vulnerabilities"
            value={mockResults.vulnerabilities}
            icon={<WarningIcon sx={{ fontSize: 40 }} />}
            color="error.main"
            subtitle="Security issues found"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="High Risk"
            value={mockResults.highSeverity}
            icon={<SecurityIcon sx={{ fontSize: 40 }} />}
            color="error.main"
            subtitle="Critical vulnerabilities"
          />
        </Grid>
      </Grid>

      {/* Charts and Detailed Info */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Vulnerability Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={vulnerabilityData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {vulnerabilityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Service Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={serviceData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#00bcd4" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Last Scan Summary
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="body2" color="textSecondary">
                      Scan Date
                    </Typography>
                    <Typography variant="h6">
                      {mockResults.lastScan}
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="body2" color="textSecondary">
                      Duration
                    </Typography>
                    <Typography variant="h6">
                      {mockResults.scanDuration}
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="body2" color="textSecondary">
                      Status
                    </Typography>
                    <Chip 
                      label="Completed" 
                      color="success" 
                      size="small"
                    />
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="body2" color="textSecondary">
                      Overall Risk
                    </Typography>
                    <Chip 
                      label="Medium" 
                      color="warning" 
                      size="small"
                    />
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;